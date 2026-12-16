import {studyDimensions} from '../../data/museum/museumTextureBudget';
import {useFrame, useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {LinearFilter, Mesh, type MeshBasicMaterial, type MeshStandardMaterial, Quaternion, Raycaster, type Scene, SRGBColorSpace, Texture, Vector2, Vector3} from 'three';
import {getMuseumAsset, museumAssetUrl} from '../../data/museum/museumAssets';
import type {MuseumAssetRecord} from '../../data/museum/museumAssetTypes';
import type {MuseumSceneRuntimeProps} from './museumRuntime';

// A scene image can arrive after the eye has stopped and the idle check
// has run. Coalesce completions into one retry on the next rendered frame.
const arrivals = new WeakSet<Scene>();
export function studyImageReady(scene: Scene) {
  arrivals.add(scene);
}

const centre = new Vector2();
type Picture = Mesh & {material: MeshBasicMaterial | MeshStandardMaterial};
type Focus = {picture: Picture; asset: MuseumAssetRecord};

// Pause in front of a work or deliberately use the lens. The camera never
// moves to meet the picture. Ordinary walking only updates the idle clock.
export function useStudyTarget(enabled: boolean, inputRef: MuseumSceneRuntimeProps['inputRef'], hall?: string) {
  const [focus, setFocus] = useState<Focus>();
  const ray = useMemo(() => new Raycaster(undefined, undefined, .08, 6), []);
  const last = useMemo(() => ({
    eye: new Vector3(), facing: new Quaternion(), magnifying: false,
    due: 0, timer: 0, checked: false,
  }), []);
  useLayoutEffect(() => {
    last.checked = false;
    last.due = 0;
    setFocus(undefined);
    return () => { clearTimeout(last.timer); last.timer = 0; };
  }, [enabled, hall, last]);

  useFrame(({camera, scene, invalidate, gl}) => {
    if (!enabled) return;
    const magnifying = Boolean(inputRef.current.magnify);
    // The entrance has no automatic requests, even while a visitor waits.
    if (!hall && !magnifying && !focus) return;
    const moved = last.eye.distanceToSquared(camera.position) > .0025;
    const turned = Math.abs(last.facing.dot(camera.quaternion)) < .99995;
    const now = performance.now();
    const range = magnifying ? 6 : 3.3;
    if (!last.due || moved || turned || magnifying !== last.magnifying) {
      last.eye.copy(camera.position);
      last.facing.copy(camera.quaternion);
      last.magnifying = magnifying;
      last.due = now + (magnifying ? 210 : 520);
      last.checked = false;
      // Preserve the detail while looking across the same surface.
      if (focus) {
        ray.setFromCamera(centre, camera);
        ray.far = range;
        if (moved || !focus.picture.parent || !ray.intersectObject(focus.picture, false).length) setFocus(undefined);
      }
    }
    if (focus) return;
    if (last.checked && !arrivals.has(scene)) return;
    // The empty museum can stop drawing entirely. Wake it once after a
    // pause, without forcing the GPU to draw throughout the dwell.
    if (now < last.due) {
      if (!last.timer) last.timer = window.setTimeout(() => {
        last.timer = 0;
        invalidate();
      }, last.due - now + 1);
      return;
    }
    arrivals.delete(scene);
    last.checked = true;
    ray.setFromCamera(centre, camera);
    ray.far = range;
    let picture: Picture | undefined;
    scene.traverseVisible(object => {
      if (!(object instanceof Mesh) || !object.userData.studyAsset || !object.material.map) return;
      const hit = ray.intersectObject(object, false)[0];
      if (hit && hit.distance < ray.far) {
        picture = object as Picture;
        ray.far = hit.distance;
      }
    });
    if (!picture) return;
    const asset = getMuseumAsset(picture.userData.studyAsset);
    // A distant or small picture may already have more samples than pixels.
    // Mesh.raycast normally computes this sphere during the hit test.
    if (!picture.geometry.boundingSphere) picture.geometry.computeBoundingSphere();
    const span = picture.geometry.boundingSphere!.radius * 2;
    const pixels = span * camera.projectionMatrix.elements[5] * gl.domElement.height / (2 * ray.far);
    const {width, height} = asset.variants.scene;
    if ((magnifying || pixels > .96 * Math.hypot(width, height)) && studyDimensions(asset, false)) {
      setFocus({picture, asset});
    }
  }, -.4);
  return enabled ? focus : undefined;
}

export function MuseumArtStudy({focus, compact, available}: {focus?: Focus; compact: boolean; available: number}) {
  const gl = useThree(state => state.gl);
  const invalidate = useThree(state => state.invalidate);
  // Browsers can't cancel createImageBitmap. Serialize that step even when
  // two quick changes of attention straddle an outstanding decode.
  const decoding = useRef(Promise.resolve());
  useLayoutEffect(() => {
    if (!focus || typeof createImageBitmap !== 'function') return;
    const {asset, picture} = focus;
    const size = studyDimensions(asset, compact, available);
    if (!size) return;
    const material = picture.material;
    const original = material.map;
    if (!original || original.name !== museumAssetUrl(asset.variants.scene)) return;
    const url = museumAssetUrl(asset.variants.panel);
    const abort = new AbortController();
    const {signal} = abort;
    let detail: Texture | undefined;
    let bitmap: ImageBitmap | undefined;
    const timer = window.setTimeout(() => abort.abort(), 8000);
    const load = async () => {
      const response = await fetch(url, {signal});
      if (!response.ok) return;
      const file = await response.blob();
      decoding.current = decoding.current.then(async () => {
        if (signal.aborted) return;
        const pixels = await createImageBitmap(file, {
          imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none',
          resizeWidth: size.width, resizeHeight: size.height, resizeQuality: 'high',
        });
        if (signal.aborted || pixels.width !== size.width || pixels.height !== size.height ||
          picture.material !== material || material.map !== original || !picture.parent) {
          pixels.close();
          return;
        }
        bitmap = pixels;
        detail = new Texture(bitmap);
        detail.name = url;
        detail.colorSpace = SRGBColorSpace;
        detail.anisotropy = Math.min(compact ? 1 : 4, gl.capabilities.getMaxAnisotropy());
        detail.generateMipmaps = false;
        detail.minFilter = detail.magFilter = LinearFilter;
        detail.needsUpdate = true;
        material.map = detail;
        invalidate();
      }).catch(() => { /* A failed optional decode leaves the original in place. */ });
      await decoding.current;
    };
    void load().catch(() => { /* Network failure or a cancelled look. */ }).finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      abort.abort();
      if (detail && material.map === detail) material.map = original;
      detail?.dispose();
      bitmap?.close();
      if (detail) invalidate();
    };
  }, [focus, compact, available, gl, invalidate]);
  return null;
}
