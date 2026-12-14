import {useFrame, useThree} from '@react-three/fiber';
import {createContext, useContext, useLayoutEffect, useMemo, type ReactNode} from 'react';
import {Frustum, Matrix4, RepeatWrapping, RGFormat, Texture, TextureLoader, Vector3, type Camera, type Mesh, type Object3D} from 'three';
import cloudsUrl from '../../data/museum/atriumClouds.webp';
import {MUSEUM_ATRIUM as dome} from '../../data/museum/museumEntranceAtrium';
import {museumOpeningImage} from './museumOpeningImages';

// One clock per canvas. Three only calls the mesh callbacks below after the
// museum's occlusion pass and its own frustum test. The fastest visible
// detail sets the next deadline. An input frame supersedes that deadline.
function createMotion(invalidate: () => void, compact: boolean) {
  const time = {value: 0}, clouds = {value: null as Texture | null};
  const frustum = new Frustum(), projection = new Matrix4(), point = new Vector3();
  let running = false, entrance = false, origin = 0, frame = 0, interval = Infinity;
  let deadline = Infinity, timer: number | undefined;

  function schedule(at: number) {
    clearTimeout(timer);
    deadline = at;
    timer = window.setTimeout(() => {
      deadline = Infinity;
      timer = undefined;
      if (!running || !Number.isFinite(interval) || document.hidden) return;
      const due = frame + interval;
      if (due > performance.now() + 2) schedule(due);
      else invalidate();
    }, Math.max(0, at - performance.now()));
  }

  function request(ms: number) {
    if (!running || interval <= ms) return;
    interval = ms;
    if (frame + ms < deadline) schedule(frame + ms);
  }

  // A shallow dome has a much larger bounding sphere than its actual
  // opening. All visible sky rays must also intersect the circular well.
  function seesDisc(camera: Camera, radius: number) {
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    return frustum.planes.every(p => p.distanceToPoint(point) >= -radius * Math.hypot(p.normal.x, p.normal.z));
  }

  // A sliver of a ring, or a pot with only a few leaves in a corner,
  // needn't request the same rate as an object under close inspection.
  function viewMargin(camera: Camera) {
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    let margin = Infinity;
    for (const p of frustum.planes) margin = Math.min(margin, p.distanceToPoint(point));
    return margin;
  }

  return {
    time, clouds,
    request,
    start(inEntrance: boolean) {
      running = true;
      entrance = inEntrance;
      origin = performance.now() - time.value * 1000;
      invalidate();
      return () => {
        running = false;
        clearTimeout(timer);
        timer = undefined;
        deadline = interval = Infinity;
      };
    },
    beginFrame() {
      if (!running) return;
      frame = performance.now();
      time.value = (frame - origin) / 1000;
      interval = Infinity;
    },
    showArmillary(this: Mesh, _renderer: unknown, _scene: unknown, camera: Camera) {
      if (!running || !entrance) return;
      const distance = point.setFromMatrixPosition(this.matrixWorld).distanceTo(camera.position);
      const margin = viewMargin(camera);
      if (margin < -2.22) return;
      if (margin < -1.6) request(200);
      else if (margin < -.4) request(95);
      else request(distance < 10 ? (compact ? 65 : 44) : distance < 17 ? 65 : 96);
    },
    showPlant(this: Mesh, _renderer: unknown, _scene: unknown, camera: Camera) {
      if (!running) return;
      // Aim at the foliage, including the low leaves just above the pot.
      const crown = this.geometry.boundingBox?.max.y ?? 3.2;
      point.setFromMatrixPosition(this.matrixWorld).y += (.65 + crown) * .5 * this.scale.y;
      const distance = point.distanceTo(camera.position);
      // At a distance the few millimetres of leaf travel are subpixel.
      if (distance < 8 && viewMargin(camera) > -1.05) request(distance < 4 ? 115 : 220);
    },
    showSky(this: Mesh, _renderer: unknown, _scene: unknown, camera: Camera) {
      if (!running || !entrance || !clouds.value) return;
      point.setFromMatrixPosition(this.matrixWorld).y = dome.spring;
      if (seesDisc(camera, dome.radius)) request(compact ? 120 : 95);
    },
    showSun(_renderer: unknown, _scene: unknown, camera: Camera, _geometry: unknown, object: Object3D) {
      if (!running || !entrance || !clouds.value) return;
      const shift = dome.soffit * dome.sunSlope;
      point.set(dome.centerX + shift, .1, dome.centerZ - shift).applyMatrix4(object.matrixWorld);
      if (seesDisc(camera, dome.radius)) request(500);
    },
  };
}

export const AtriumDetailsResident = createContext(false);
export const AtriumMotion = createContext<ReturnType<typeof createMotion> | undefined>(undefined);
export function useAtriumMotion() {
  return useContext(AtriumMotion)!;
}

export function AtriumMotionProvider({running, inEntrance, detailed, compact, children}: {
  running: boolean; inEntrance: boolean; detailed: boolean; compact: boolean; children: ReactNode;
}) {
  const invalidate = useThree(state => state.invalidate);
  const renderable = useThree(state => state.frameloop === 'demand');
  const motion = useMemo(() => createMotion(invalidate, compact), [invalidate, compact]);
  useLayoutEffect(() => {
    if (running && renderable) return motion.start(inEntrance);
  }, [motion, running, renderable, inEntrance]);
  useFrame(motion.beginFrame, -1);

  useLayoutEffect(() => {
    if (!detailed) return;
    // A missing pack leaves clear blue glazing. Never suspend the visit.
    let active = true;
    const image = museumOpeningImage(cloudsUrl);
    const texture = image ? new Texture(image) : new TextureLoader().load(cloudsUrl, loaded => {
      if (!active) return;
      motion.clouds.value = loaded;
      invalidate();
    });
    texture.name = 'atrium-clouds';
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.flipY = false;
    texture.format = RGFormat;
    if (image) {
      texture.needsUpdate = true;
      motion.clouds.value = texture;
    }
    return () => {
      active = false;
      motion.clouds.value = null;
      texture.dispose();
    };
  }, [detailed, invalidate, motion]);
  return <AtriumMotion.Provider value={motion}>
    <AtriumDetailsResident.Provider value={detailed}>{children}</AtriumDetailsResident.Provider>
  </AtriumMotion.Provider>;
}
