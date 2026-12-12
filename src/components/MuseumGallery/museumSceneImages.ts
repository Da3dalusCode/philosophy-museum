import {museumRenderExperiment} from './museumRenderExperiment';

type SceneImage = ImageBitmap | HTMLImageElement;
type SceneRequest = {abort: AbortController; response: Promise<Blob | HTMLImageElement>; expiry: number; nativeBytes?: number};
type Source = {abort: AbortController; image: Promise<SceneImage>; mounts: number};

// Ahead of the React commit, keep at most 32 compressed WebPs (under
// 4 MiB for the current scene inventory). Bound the HTML path separately
// since a native image can already own decoded pixels before it is mounted.
const mounted = new Map<string, Source>();
const warming = new Map<string, SceneRequest>();
const MAX_WARM_REQUESTS = 32;
const MAX_NATIVE_WARM_BYTES = 4 * 1024 * 1024;
const REQUEST_TIMEOUT = 12_000;
const useBitmap = () => museumRenderExperiment() !== 'off' && typeof createImageBitmap === 'function';

// Two galleries currently fit in 4 MiB / 68 files. Keep only the compressed
// responses for a return walk. The decoded pixels still die with the mount.
const recentFiles = new Map<string, Blob>();
const MAX_RECENT_FILES = 72;
const MAX_RECENT_BYTES = 4 * 1024 * 1024;
let recentBytes = 0;

function rememberFile(url: string, file: Blob) {
  if (file.size > MAX_RECENT_BYTES) return;
  recentBytes -= recentFiles.get(url)?.size ?? 0;
  recentFiles.delete(url);
  recentFiles.set(url, file);
  recentBytes += file.size;
  for (const [oldest, entry] of recentFiles) {
    if (recentBytes <= MAX_RECENT_BYTES && recentFiles.size <= MAX_RECENT_FILES) break;
    recentFiles.delete(oldest);
    recentBytes -= entry.size;
  }
}

async function loadFile(url: string, signal: AbortSignal) {
  const recent = recentFiles.get(url);
  if (recent) return recent;
  const response = await fetch(url, {signal});
  if (!response.ok) throw new Error(`Museum image ${response.status}`);
  return response.blob();
}

function requestImage(url: string, bitmap = useBitmap()): SceneRequest {
  const abort = new AbortController();
  const response = bitmap ? loadFile(url, abort.signal) : loadElement(url, abort.signal);
  const expiry = window.setTimeout(() => {
    warming.delete(url);
    abort.abort();
  }, REQUEST_TIMEOUT);
  return {abort, response, expiry};
}

/** Warm the local file, even if the scene or lighting is still being loaded.
 * Only one network result, including a 404, is handed to the first mount. */
export async function warmMuseumSceneImage(url: string, width: number, height: number) {
  if (typeof Image === 'undefined') return;
  const source = mounted.get(url);
  if (source) {
    await source.image;
    return;
  }
  let request = warming.get(url);
  if (!request) {
    // Beyond the handoff allowance, load directly from the real mount.
    // Its pending-material entry still holds the doorway until committed.
    if (warming.size >= MAX_WARM_REQUESTS) return;
    const bitmap = useBitmap();
    if (bitmap && recentFiles.has(url)) return;
    const nativeBytes = bitmap ? 0 : width * height * 4;
    if (nativeBytes) {
      let bytes = nativeBytes;
      for (const pending of warming.values()) bytes += pending.nativeBytes ?? 0;
      if (bytes > MAX_NATIVE_WARM_BYTES) return;
    }
    request = requestImage(url, bitmap);
    request.nativeBytes = nativeBytes;
    warming.set(url, request);
  }
  await request.response;
}

function loadElement(url: string, signal: AbortSignal): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const image = new Image();
    const cancel = () => {
      image.src = '';
      reject(signal.reason);
    };
    signal.addEventListener('abort', cancel, {once: true});
    image.decoding = 'async';
    image.onload = () => {
      void image.decode().catch(() => undefined).then(() => {
        signal.removeEventListener('abort', cancel);
        resolve(image);
      });
    };
    image.onerror = () => {
      signal.removeEventListener('abort', cancel);
      reject(new Error('Unable to load Museum scene image.'));
    };
    image.src = url;
  });
}

async function decode(response: Blob | HTMLImageElement, signal: AbortSignal): Promise<SceneImage> {
  signal.throwIfAborted();
  if (!(response instanceof Blob)) return response;
  try {
    return await createImageBitmap(response, {
      imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none',
    });
  } catch {
    // Reuse the response if the browser cannot decode this bitmap format.
    signal.throwIfAborted();
  }
  const local = URL.createObjectURL(response);
  try {return await loadElement(local, signal);}
  finally {URL.revokeObjectURL(local);}
}

function drop(url: string, source: Source) {
  if (mounted.get(url) !== source || source.mounts) return;
  mounted.delete(url);
  source.abort.abort();
  void source.image.then(image => {
    if ('close' in image) image.close();
  }, () => undefined);
}

function sourceFor(url: string): Source {
  const existing = mounted.get(url);
  if (existing) return existing;
  const {abort, response, expiry} = warming.get(url) ?? requestImage(url);
  warming.delete(url);
  window.clearTimeout(expiry);
  // createImageBitmap itself cannot be cancelled. Reject on timeout without
  // waiting for it, and close a late result even after the mount is gone.
  const image = new Promise<SceneImage>((resolve, reject) => {
    const timer = window.setTimeout(() => abort.abort(), REQUEST_TIMEOUT);
    const cancel = () => reject(abort.signal.reason);
    abort.signal.addEventListener('abort', cancel, {once: true});
    void response.then(async file => {
      const result = await decode(file, abort.signal);
      if (abort.signal.aborted) {
        if ('close' in result) result.close();
        return;
      }
      if (file instanceof Blob) rememberFile(url, file);
      resolve(result);
    }).catch(reject).finally(() => {
      window.clearTimeout(timer);
      abort.signal.removeEventListener('abort', cancel);
    });
  });
  const source = {abort, image, mounts: 0};
  mounted.set(url, source);
  return source;
}

/** The material owns a Texture. The last mounted copy releases its pixels. */
export function acquireMuseumSceneImage(url: string) {
  const source = sourceFor(url);
  source.mounts++;
  let released = false;
  return {image: source.image, release() {
    if (released) return;
    released = true;
    source.mounts--;
    if (!source.mounts) queueMicrotask(() => drop(url, source));
  }};
}
