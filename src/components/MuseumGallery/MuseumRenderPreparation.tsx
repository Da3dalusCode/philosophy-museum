import {useEffect, useMemo, useRef} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import {
  BatchedMesh, BoxGeometry, BufferAttribute, BufferGeometry, Color, DirectionalLight, InstancedBufferAttribute, InstancedMesh, Light,
  Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Scene, SRGBColorSpace, Texture, type WebGLRenderer, type Camera, type Object3D,
} from 'three';
import {isMuseumCoherentPilotEnabled, museumOption} from '../../data/museum/museumCoherentPilot';
import {configureMuseumCoherentDiffuseMaterial} from './museumCoherentLighting';
import {configureMuseumCoherentAtlasMaterial, MUSEUM_COHERENT_ATLAS_PROGRAM, MUSEUM_COHERENT_BEVEL_ATLAS_PROGRAM} from './museumCoherentAtlasMaterial';
import {createMuseumPhysicalArtworkMaterial, museumPhysicalArtworkRequested} from './MuseumPhysicalArtworkMaterial';
import {isMuseumExhibitBevelEnabled} from './museumExhibitBevel';
import {MUSEUM_FAST_WALK_SPEED} from './museumMovement';
import type {MuseumSceneRuntimeProps} from './museumRuntime';
import type {MuseumDocentFrame} from './museumDocentFrame';
import {createMuseumRenderClock, needsMotionScaling} from './museumMotionPressure';

export const museumPreparationEnabled = () => {
  const mode = museumOption('museumProof');
  return mode === '1' || mode === 'prepare' || isMuseumCoherentPilotEnabled();
};

const resourcesReadyEvent = 'museum-proof-resources-ready';
export const notifyMuseumPreparationChanged = () => window.dispatchEvent(new Event(resourcesReadyEvent));

// Uniform values do not change compiled shader code. Everything else is kept
// in the signature conservatively, even if it produces redundant preparation.
const uniformProperties = new Set([
  'id', 'uuid', 'name', 'version', 'opacity', 'roughness', 'metalness',
  'emissiveIntensity', 'lightMapIntensity', 'aoMapIntensity', 'bumpScale',
  'displacementScale', 'displacementBias', 'reflectivity', 'refractionRatio',
  'envMapIntensity', 'wireframeLinewidth', 'linewidth', 'polygonOffsetFactor',
  'polygonOffsetUnits',
]);
const preparedTypes = ['MeshBasicMaterial', 'MeshStandardMaterial', 'MeshPhysicalMaterial'];
const textureSignature = (texture: Texture) => [
  texture.type, texture.mapping, texture.channel, texture.format, texture.colorSpace,
];

/** A shader descriptor owns no source pixel data, including custom uniforms. */
export function createMuseumPreparationMaterial(material: Material): Material {
  const clone = material.clone();
  const beveledAtlas = material.customProgramCacheKey() === MUSEUM_COHERENT_BEVEL_ATLAS_PROGRAM;
  const atlasFamily = beveledAtlas || material.customProgramCacheKey() === MUSEUM_COHERENT_ATLAS_PROGRAM;
  if (!atlasFamily) {
    clone.onBeforeCompile = material.onBeforeCompile;
    clone.customProgramCacheKey = material.customProgramCacheKey;
  }
  for (const [name, value] of Object.entries(clone)) {
    if (!(value instanceof Texture)) continue;
    const texture = new Texture();
    texture.type = value.type; texture.mapping = value.mapping;
    texture.channel = value.channel; texture.format = value.format;
    texture.colorSpace = value.colorSpace;
    (clone as unknown as Record<string, unknown>)[name] = texture;
  }
  if (atlasFamily) {
    const descriptor = new Texture();
    configureMuseumCoherentAtlasMaterial(clone as MeshStandardMaterial, descriptor, new Color(), 0, undefined, beveledAtlas);
  }
  return clone;
}

function materialSignature(material: Material): string {
  const values: Record<string, unknown> = {};
  for (const name in material) {
    if (!Object.hasOwn(material, name) || uniformProperties.has(name)) continue;
    const value = material[name as keyof Material];
    if (value instanceof Texture) values[name] = textureSignature(value);
    else if (typeof value === 'boolean' || typeof value === 'number' || typeof value === 'string') values[name] = value;
  }
  values.defines = (material as Material & {defines?: unknown}).defines;
  values.program = material.customProgramCacheKey();
  return JSON.stringify(values);
}

/** Known coherent material families must be prepared before content admission.
 * These descriptors own no artwork/canvases and are never added to the world. */
function coherentPreparationSeeds(): Mesh[] {
  if (!isMuseumCoherentPilotEnabled()) return [];
  const frameGeometry = new BoxGeometry(1, 1, .1);
  frameGeometry.setAttribute('museumIrradiance', new BufferAttribute(new Float32Array(frameGeometry.attributes.position.count * 3), 3));
  const frameMaterial = new MeshStandardMaterial();
  configureMuseumCoherentDiffuseMaterial(frameMaterial);
  const hardwareGeometry = frameGeometry.clone();
  hardwareGeometry.setAttribute('museumFrameFinish', new BufferAttribute(new Float32Array(hardwareGeometry.attributes.position.count * 3), 3));
  const hardwareMaterial = new MeshStandardMaterial();
  configureMuseumCoherentDiffuseMaterial(hardwareMaterial, true);
  const imageGeometry = new PlaneGeometry(1, 1);
  imageGeometry.setAttribute('color', new BufferAttribute(new Float32Array(imageGeometry.attributes.position.count * 3), 3));
  const imageMap = new Texture(); imageMap.colorSpace = SRGBColorSpace;
  const imageMaterial = new MeshBasicMaterial({map: imageMap, vertexColors: true, toneMapped: false});
  const floorGeometry = new BoxGeometry(1, .22, 1);
  floorGeometry.setAttribute('uv1', floorGeometry.attributes.uv.clone());
  const floorMap = new Texture(); floorMap.colorSpace = SRGBColorSpace;
  const floorLightMap = new Texture(); floorLightMap.channel = 1;
  const floorMaterial = new MeshBasicMaterial({map: floorMap, lightMap: floorLightMap, toneMapped: false});
  const seeds: Mesh[] = [
    new Mesh(frameGeometry, frameMaterial), new Mesh(hardwareGeometry, hardwareMaterial),
    new Mesh(imageGeometry, imageMaterial), new Mesh(floorGeometry, floorMaterial),
  ];
  if (isMuseumExhibitBevelEnabled()) {
    const geometry = new BoxGeometry(1, 1, .1), material = new MeshStandardMaterial({vertexColors: true});
    geometry.setAttribute('color', new BufferAttribute(new Float32Array(geometry.attributes.position.count * 3), 3));
    for (const name of ['museumWallUv', 'museumWallUv2', 'museumWallUv3', 'museumBevelBlend', 'museumFinish']) {
      geometry.setAttribute(name, new BufferAttribute(new Float32Array(geometry.attributes.position.count * 2), 2));
    }
    configureMuseumCoherentAtlasMaterial(material, new Texture(), new Color(), 0, undefined, true);
    seeds.push(new Mesh(geometry, material));
  }
  if (museumPhysicalArtworkRequested()) {
    const artworkGeometry = new PlaneGeometry(1, 1);
    artworkGeometry.setAttribute('museumIrradiance', new BufferAttribute(new Float32Array(artworkGeometry.attributes.position.count * 3), 3));
    const artworkMap = new Texture(); artworkMap.colorSpace = SRGBColorSpace;
    seeds.push(new Mesh(artworkGeometry, createMuseumPhysicalArtworkMaterial(artworkMap)));
  }
  return seeds;
}

type PreparationStats = {
  seededFamilies: number;
  scannedObjects: number; representatives: number; queued: number; completed: number;
  scanMs: number; submitMs: number; maxSubmitMs: number; firstSubmitAt?: number;
  lastReadyAt?: number; parallelCompile: boolean; errors: string[]; skipped: number;
};

function createPreparation(gl: WebGLRenderer, scene: Scene, camera: Camera, moving: () => boolean) {
  const seeds = coherentPreparationSeeds();
  const retained = new Map<string, Mesh>();
  // Thousands of instances use the same few descriptors. Intern the complete
  // signatures once, so subsequent scans compare short IDs rather than copying
  // and hashing each material's full JSON for both lighting variants.
  const signatures = new Map<string, number>();
  const signatureId = (key: string) => {
    const existing = signatures.get(key);
    if (existing !== undefined) return existing;
    const id = signatures.size;
    signatures.set(key, id);
    return id;
  };
  const materialKeys = new WeakMap<Material, {version: number; key: number}>();
  const geometryKeys = new WeakMap<BufferGeometry, {
    key: number; hasUv1: boolean;
    lastShape?: {materialKey: number; family: string; key: string};
  }>();
  const queue: {mesh: Mesh; lighting: Scene}[] = [];
  const pending = new Set<Promise<unknown>>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let scanTimer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  const stats: PreparationStats = {
    seededFamilies: seeds.length,
    scannedObjects: 0, representatives: 0, queued: 0, completed: 0,
    scanMs: 0, submitMs: 0, maxSubmitMs: 0,
    parallelCompile: gl.extensions.has('KHR_parallel_shader_compile'), errors: [], skipped: 0,
  };
  scene.userData.museumPreparation = stats;

  function prepare(item: {mesh: Mesh; lighting: Scene}) {
    stats.firstSubmitAt ??= performance.now();
    const start = performance.now();
    try {
      // Each detached material is used for only one lighting variant. Visible
      // rendering cannot change its currentProgram while compileAsync polls it.
      const promise = gl.compileAsync(item.mesh, camera, item.lighting);
      pending.add(promise);
      void promise.then(() => {
        stats.completed++;
        stats.lastReadyAt = performance.now();
      }).catch(error => stats.errors.push(String(error))).finally(() => pending.delete(promise));
    } catch (error) {
      stats.errors.push(String(error));
    }
    const elapsed = performance.now() - start;
    stats.submitMs += elapsed;
    stats.maxSubmitMs = Math.max(stats.maxSubmitMs, elapsed);
  }

  function submit() {
    timer = undefined;
    if (stopped) return;
    // Without parallel linking even a single speculative program can block
    // the next visible frame. Keep the queue intact until the camera rests.
    if (!stats.parallelCompile && moving()) {
      timer = setTimeout(submit, 250);
      return;
    }
    const item = queue.shift();
    if (!item) return;
    prepare(item);
    // Without KHR_parallel_shader_compile, Three cannot poll the driver.
    // Firefox can queue many links before the next visible frame, then
    // block on all of them when it reads a program's uniforms. Space out
    // speculative work only. Visible materials still compile on demand.
    if (queue.length) timer = setTimeout(submit, stats.parallelCompile ? 0 : 250);
  }

  function lightingVariants(lights: Light[]) {
    // The kiosk stays in the light layout at zero intensity outside reception.
    // A low-power device still gains a directional key on leaving the entrance.
    const selected = lights;
    const hallKey = selected.some(light => light instanceof DirectionalLight) ? null : DirectionalLight;
    return (hallKey ? [hallKey,null] : [null]).map(ExtraLight => {
      const signature = selected.map(light => [light.type, light.castShadow]);
      if (ExtraLight) signature.push(['DirectionalLight', false]);
      const lightKey = signatureId(JSON.stringify(signature.sort()));
      // Most admission events reuse every shader family. In that case avoid
      // cloning the light rig and its shadow cameras just to compute its key.
      let target: Scene | undefined;
      return {
        lightKey,
        get lighting() {
          if (target) return target;
          target = new Scene();
          target.environment = scene.environment;
          target.fog = scene.fog;
          for (const light of selected) target.add(light.clone());
          if (ExtraLight) target.add(new ExtraLight());
          return target;
        },
      };
    });
  }

  function scan() {
    if (stopped) return;
    const start = performance.now();
    const lights: Light[] = [];
    const shapes = new Map<string, {object: Mesh; material: Material; batchColor: boolean}>();
    const visit = (object: Object3D) => {
      stats.scannedObjects++;
      if (!(object instanceof Mesh)) return;
      // This pilot prepares the Museum's static mesh families. Unknown
      // shaders and animated geometry keep Three's normal rendering path.
      if ('isSkinnedMesh' in object || Object.keys(object.geometry.morphAttributes).length) {stats.skipped++; return;}
      const sourceGeometry: BufferGeometry = object.geometry;
      // Perforated ceilings retain their triangulation and gain light-map UVs
      // on first admission. Do not reuse the pre-admission descriptor.
      const hasUv1 = sourceGeometry.hasAttribute('uv1');
      let geometryKey = geometryKeys.get(sourceGeometry);
      if (!geometryKey || geometryKey.hasUv1 !== hasUv1) {
        const attributes = Object.entries(sourceGeometry.attributes).map(([name, attribute]) => [name, attribute.itemSize]);
        geometryKey = {key: signatureId(JSON.stringify(attributes.sort())), hasUv1};
        geometryKeys.set(sourceGeometry, geometryKey);
      }
      const batched = object instanceof BatchedMesh;
      // Match Three r184's program flag. getColorAt returns white even
      // when no instance-color texture exists, so it cannot detect this.
      const batchColor = batched && (object as BatchedMesh & {_colorsTexture: Texture | null})._colorsTexture !== null;
      const family = batched ? batchColor ? 'batch-color' : 'batch'
        : object instanceof InstancedMesh ? object.instanceColor ? 'instance-color' : 'instance' : 'mesh';
      const materials = object.material;
      const count = Array.isArray(materials) ? materials.length : 1;
      for (let i = 0; i < count; i++) {
        const material = Array.isArray(materials) ? materials[i] : materials;
        if (!preparedTypes.includes(material.type)) {stats.skipped++; continue;}
        let cached = materialKeys.get(material);
        if (!cached || cached.version !== material.version) {
          cached = {version: material.version, key: signatureId(materialSignature(material))};
          materialKeys.set(material, cached);
        }
        const last = geometryKey.lastShape;
        const shapeKey = last && last.materialKey === cached.key && last.family === family
          ? last.key : `${cached.key}:${geometryKey.key}:${family}`;
        if (last?.key !== shapeKey) geometryKey.lastShape = {materialKey: cached.key, family, key: shapeKey};
        if (!shapes.has(shapeKey)) shapes.set(shapeKey, {object, material, batchColor});
      }
    };
    // Match traverseVisible for lights and traverse for meshes in one pass.
    // Retained content can be hidden now and become visible on the next step.
    function collect(object: Object3D, parentVisible: boolean) {
      const visible = parentVisible && object.visible;
      if (visible && object instanceof Light && object.layers.test(camera.layers)) lights.push(object);
      visit(object);
      for (const child of object.children) collect(child, visible);
    }
    seeds.forEach(visit);
    collect(scene, true);
    const variants = lightingVariants(lights);
    for (const [shapeKey, {object, material, batchColor}] of shapes) {
      const sourceGeometry = object.geometry;
      const batched = object instanceof BatchedMesh;
      for (const variant of variants) {
        const key = `${variant.lightKey}:${shapeKey}`;
        if (retained.has(key)) continue;
        const geometry = new BufferGeometry();
        for (const [name, attribute] of Object.entries(sourceGeometry.attributes)) {
          geometry.setAttribute(name, new BufferAttribute(new Float32Array(attribute.itemSize * 3), attribute.itemSize));
        }
        // Keep shader feature descriptors, not source images or GPU texture
        // allocations. These proxies are compiled but are never rendered.
        const clone = createMuseumPreparationMaterial(material);
        let proxy: Mesh;
        if (batched) {
          // Preserve Three's batching shader family without retaining source
          // wall buffers. These detached three-vertex proxies never render.
          const batch = new BatchedMesh(1, 3, 0, clone);
          const instance = batch.addInstance(batch.addGeometry(geometry));
          if (batchColor) batch.setColorAt(instance, new Color());
          geometry.dispose();
          proxy = batch;
        } else {
          proxy = object instanceof InstancedMesh
            ? new InstancedMesh(geometry, clone, 1)
            : new Mesh(geometry, clone);
        }
        if (proxy instanceof InstancedMesh && object instanceof InstancedMesh && object.instanceColor) {
          proxy.instanceColor = new InstancedBufferAttribute(new Float32Array(3), 3);
        }
        retained.set(key, proxy);
        const item = {mesh: proxy, lighting: variant.lighting};
        const program = material.customProgramCacheKey();
        // Keep the shared structure programs alive across the gap between
        // two halls. The last real material can be released before the next
        // one is ready, while speculative preparation is paused for motion.
        if (!stats.parallelCompile && (
          program === MUSEUM_COHERENT_ATLAS_PROGRAM || program === MUSEUM_COHERENT_BEVEL_ATLAS_PROGRAM
          || program.startsWith('museum-indirect-ceiling-') || program.startsWith('museum-honed-floor-')
          || program === 'museum-distant-tile-v1'
        )) prepare(item);
        else queue.push(item);
        stats.queued++;
      }
    }
    stats.representatives = retained.size;
    stats.scanMs += performance.now() - start;
    if (queue.length && timer === undefined) timer = setTimeout(submit, 0);
  }

  function dispose() {
    stopped = true;
    if (timer !== undefined) clearTimeout(timer);
    if (scanTimer !== undefined) clearTimeout(scanTimer);
    if (scene.userData.museumPreparation === stats) delete scene.userData.museumPreparation;
    queue.length = 0;
    // compileAsync still polls material ownership: release after it settles.
    void Promise.allSettled([...pending]).then(() => {
      for (const proxy of [...retained.values(), ...seeds]) {
        if (proxy instanceof BatchedMesh) proxy.dispose();
        else proxy.geometry.dispose();
        const material = proxy.material as Material;
        for (const value of Object.values(material)) if (value instanceof Texture) value.dispose();
        material.dispose();
        if (proxy instanceof InstancedMesh) proxy.dispose();
      }
      retained.clear();
    });
  }
  function requestScan() {
    if (stopped || scanTimer !== undefined) return;
    scanTimer = setTimeout(() => {scanTimer = undefined; scan();}, 0);
  }
  return {requestScan, dispose};
}

type MotionResolution = (dpr: number | undefined) => void;

/** Only count consecutive camera frames. Idle visitor redraws are intentionally
 * slow, and should never lower resolution. Hold one scale until motion stops. */
function useCameraMotion(camera: Camera, inputRef: MuseumSceneRuntimeProps['inputRef'], guided: MuseumDocentFrame|undefined, onResolution?: MotionResolution) {
  const state = useMemo(() => ({
    view: camera.matrixWorld.clone(), until: 0, moving: false, guided: false, samples: 0, late: 0, slow: 0,
    interval: createMuseumRenderClock(),
    timer: undefined as number | undefined,
  }), [camera]);
  useEffect(() => () => {
    window.clearTimeout(state.timer);
    state.timer = undefined;
    state.moving = false;
  }, [state, onResolution]);
  useFrame(({gl, size, viewport}, delta) => {
    const interval = state.interval(gl.info.render.frame, delta);
    if (interval === undefined) return;
    // Parallel compilation affects shader preparation, not how quickly the
    // GPU can draw the next frame. Measure actual consecutive motion here.
    if (state.view.equals(camera.matrixWorld)) {
      state.moving = false;
      return;
    }
    state.view.copy(camera.matrixWorld);
    // The tour deliberately sleeps between arrival, stationary and answering
    // frames. Ignore the sleep itself, including the first frame after it.
    const {walkingSpeed,forward,strafe}=inputRef.current;
    const automatic=!!guided && !forward && !strafe;
    if (!onResolution || !needsMotionScaling(state,performance.now(),interval,automatic,!!guided?.continuousDraw)) return;
    // Only a fast walk that actually missed frames on a large drawing buffer
    // warrants the lower tier. Keep detail for turns in place and guided visits.
    const pixels = size.width * size.height;
    const sprint = walkingSpeed >= MUSEUM_FAST_WALK_SPEED && (forward !== 0 || strafe !== 0)
      && pixels * viewport.dpr ** 2 > 2_000_000;
    // A school laptop can struggle even at 1366 × 768, below both pixel
    // budgets. Require sustained slow frames before softening a small view.
    const target = state.slow >= 6 && pixels * viewport.dpr ** 2 <= 1_600_000
      ? viewport.dpr * .8
      : sprint
      ? Math.max(viewport.dpr * .53, Math.sqrt(1_060_000 / pixels))
      : Math.max(viewport.dpr * .6, Math.sqrt(1_440_000 / pixels));
    if (target >= viewport.dpr * .95) return;
    onResolution(target);
    // Demand rendering can sleep indefinitely after key-up.
    function restore() {
      // A compositor gap can exceed half a second even while keys are
      // still down. Don't immediately resize twice as drawing resumes.
      const input = inputRef.current;
      const grace = sprint && (input.forward || input.strafe) ? 350 : 0;
      const settling = state.until - performance.now();
      const remaining = settling > 0 ? settling : settling + grace;
      if (remaining > 0) {
        state.timer = window.setTimeout(restore, remaining);
        return;
      }
      state.timer = undefined;
      onResolution?.(undefined);
    }
    state.timer = window.setTimeout(restore, 500);
  });
  return state;
}

/** Share compiled programs across transitions without changing displayed light or content. */
export function MuseumRenderPreparation({revision, inputRef, guided, onResolution}: {
  revision: string;
  guided?: MuseumDocentFrame;
  inputRef: MuseumSceneRuntimeProps['inputRef'];
  onResolution?: MotionResolution;
}) {
  const {gl, scene, camera} = useThree();
  const preparation = useRef<ReturnType<typeof createPreparation> | null>(null);
  const motion = useCameraMotion(camera, inputRef, guided, onResolution);
  useEffect(() => {
    const instance = createPreparation(gl, scene, camera, () => performance.now() < motion.until);
    preparation.current = instance;
    window.addEventListener(resourcesReadyEvent, instance.requestScan);
    return () => {
      window.removeEventListener(resourcesReadyEvent, instance.requestScan);
      instance.dispose(); preparation.current = null;
    };
  }, [gl, scene, camera, motion]);
  useEffect(() => {
    // Child layout effects have committed the lazy content before this scan.
    preparation.current?.requestScan();
  }, [gl, scene, camera, revision]);
  return null;
}
