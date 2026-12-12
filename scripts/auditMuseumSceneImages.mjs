import assert from 'node:assert/strict';
import {setImmediate as settle} from 'node:timers/promises';
import {createServer} from 'vite';

// Exercise the real loader without starting a browser, a listener or a network request.
const vite = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  optimizeDeps: {noDiscovery: true, include: []},
  server: {middlewareMode: true, hmr: false, ws: false, watch: null},
});

try {
  const {acquireMuseumSceneImage: mount, warmMuseumSceneImage: warm} =
    await vite.ssrLoadModule('/src/components/MuseumGallery/museumSceneImages.ts');
  const timers = new Set();
  globalThis.window = {
    location: {search: '?museumRender=pilot'},
    setTimeout(fn) { timers.add(fn); return fn; },
    clearTimeout(fn) { timers.delete(fn); },
  };
  globalThis.Image = class {};
  const requests = new Map();
  globalThis.fetch = async url => {
    requests.set(url, (requests.get(url) ?? 0) + 1);
    if (url === 'missing' && requests.get(url) === 1) return new Response(null, {status: 404});
    const size = url.startsWith('large-') ? 2 * 1024 * 1024 : 1;
    return new Response(new Uint8Array(size));
  };
  const images = [];
  globalThis.createImageBitmap = async file => {
    assert.ok(file instanceof Blob);
    const image = {closes: 0, close() { this.closes++; }};
    images.push(image);
    return image;
  };
  const visit = async url => {
    const source = mount(url);
    const image = await source.image;
    source.release();
    await settle();
    assert.equal(image.closes, 1);
    return image;
  };

  await Promise.all([warm('hero', 640, 400), warm('hero', 640, 400)]);
  assert.equal(images.length, 0, 'prefetch should keep only compressed files');
  const first = mount('hero'), second = mount('hero');
  const bitmap = await first.image;
  assert.equal(bitmap, await second.image);
  first.release();
  first.release();
  await settle();
  assert.equal(bitmap.closes, 0, 'another material still uses these pixels');
  second.release();
  const replacement = mount('hero');
  assert.equal(await replacement.image, bitmap, 'a same-commit remount should share the image');
  replacement.release();
  await settle();
  assert.equal(bitmap.closes, 1);
  await warm('hero', 640, 400);
  assert.notEqual(await visit('hero'), bitmap, 'a true return must decode a fresh bitmap');
  assert.equal(requests.get('hero'), 1, 'the return must reuse the compressed file');

  await assert.rejects(warm('missing', 640, 400), /404/);
  const missing = mount('missing');
  await assert.rejects(missing.image, /404/);
  missing.release();
  await settle();
  assert.equal(requests.get('missing'), 1, 'an unavailable image should use a single fallback');
  await visit('missing');
  assert.equal(requests.get('missing'), 2, 'a later visit should retry an unavailable image');

  for (let i = 0; i < 72; i++) await visit('small-' + i);
  for (const id of [0, 72, 0, 1]) await visit('small-' + id);
  assert.equal(requests.get('small-0'), 1);
  assert.equal(requests.get('small-1'), 2, 'the 73rd file should evict the oldest');
  for (const id of ['a', 'b', 'a', 'c', 'a', 'b']) await visit('large-' + id);
  assert.equal(requests.get('large-a'), 1);
  assert.equal(requests.get('large-b'), 2, 'the 4 MiB limit admits two 2 MiB files');
  assert.ok(images.every(image => image.closes === 1));
  assert.equal(timers.size, 0);
  console.log('Museum scene image audit passed for prefetch, release, return, recovery and both cache limits.');
} finally {
  await vite.close();
}
