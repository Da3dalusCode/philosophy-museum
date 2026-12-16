import {resolveMuseumWallRenderGeometry} from '../../data/museum/museumWallGeometry';
import type {MuseumLightingDefinition, MuseumWallDefinition} from '../../data/museum/museumWorldTypes';
import {museumDisplayBounce, gallery02LampStudy, museumCollectionStudy} from './gallery02LampStudy';
import {applySatinFinish} from './museumMaterialFinish';
import {applyCeilingInlay} from './museumWallWash';
import {ClampToEdgeWrapping, Color, DataTexture, Float32BufferAttribute, LinearFilter, MeshStandardMaterial, NoColorSpace, RGBAFormat, UnsignedByteType, type BufferGeometry, type MeshStandardMaterialParameters} from 'three';
import {frameLighting as frameParts, installationLighting as installationReceivers, mediaLighting as media, museumLightingDesign as design, museumLightingHall} from './museumLightingResource';
import {MUSEUM_COHERENT_EXHIBIT_RESPONSE} from './museumCoherentAtlasMaterial';
import {MUSEUM_FRAME_BACK_COLOR} from '../../data/museum/museumInstallationDetailGeometry';

type Grid = {values: Uint8Array};
type CeilingGrid = {bounds: {minX: number; maxX: number; minZ: number; maxZ: number}};
const tint = new Color(design.color);
const decoded = new WeakMap<Grid, Float32Array>();
export const hasMuseumCoherentMediaLighting = (mountId: string): boolean => media.has(mountId);
export const hasMuseumCoherentInstallationLighting = (receiverId: string): boolean => installationReceivers.has(receiverId);
const CEILING_MAP_SIZE = 128;
const ceilingBounds = (grids: readonly CeilingGrid[]) => ({
  minX: Math.min(...grids.map(grid => grid.bounds.minX)), maxX: Math.max(...grids.map(grid => grid.bounds.maxX)),
  minZ: Math.min(...grids.map(grid => grid.bounds.minZ)), maxZ: Math.max(...grids.map(grid => grid.bounds.maxZ)),
});
function values(grid: Grid) {
  let result = decoded.get(grid);
  if (!result) {
    const bytes = grid.values, view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    result = new Float32Array(bytes.length / 2);
    for (let i = 0; i < result.length; i++) result[i] = view.getUint16(i * 2, true) / design.encodingScale;
    decoded.set(grid, result);
  }
  return result;
}
function sample(grid: Grid, nx: number, ny: number, u: number, v: number) {
  const x = Math.max(0, Math.min(nx, u * nx)), y = Math.max(0, Math.min(ny, v * ny));
  const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(nx, x0 + 1), y1 = Math.min(ny, y0 + 1);
  const a = values(grid), fx = x - x0, fy = y - y0;
  return (a[y0 * (nx + 1) + x0] * (1 - fx) + a[y0 * (nx + 1) + x1] * fx) * (1 - fy)
    + (a[y1 * (nx + 1) + x0] * (1 - fx) + a[y1 * (nx + 1) + x1] * fx) * fy;
}

// Approximate light returned from the illuminated walls. Fixtures shine
// downward, so there is no luminous disc on the ceiling around each one.
function ceilingSpill(lighting: MuseumLightingDefinition, hallId: string, bounds: CeilingGrid['bounds'], walls: readonly MuseumWallDefinition[], height: number) {
  const size = CEILING_MAP_SIZE;
  const field = new Float32Array(size * size);
  const dx = (bounds.maxX - bounds.minX) / (size - 3);
  const dz = (bounds.maxZ - bounds.minZ) / (size - 3);
  function stamp(cx: number, cz: number, w: number, d: number, radius: number, amount: number) {
    const x = (cx - bounds.minX) / dx + 1, z = (cz - bounds.minZ) / dz + 1;
    const rx = (radius + w / 2) / dx, rz = (radius + d / 2) / dz;
    for (let j = Math.max(1, Math.floor(z - rz)); j <= Math.min(size - 2, z + rz); j++) {
      for (let i = Math.max(1, Math.floor(x - rx)); i <= Math.min(size - 2, x + rx); i++) {
        const u = Math.max(0, Math.abs(i - x) * dx - w / 2);
        const v = Math.max(0, Math.abs(j - z) * dz - d / 2);
        const r = Math.max(0, 1 - Math.sqrt(u * u + v * v) / radius);
        if (amount > 0) field[j * size + i] += r * r * amount;
        else field[j * size + i] *= 1 + amount * r * r;
      }
    }
  }
  const study = gallery02LampStudy(hallId);
  const returned = study === 'focused' || museumCollectionStudy() ? museumDisplayBounce(lighting) : undefined;
  const daylight = Boolean(lighting.ambientDiffusers?.length);
  if (!returned) for (const {target} of lighting.fixtures ?? []) stamp(target.x, target.z, 1.1, 1.1, 5, .14);
  const fill = study === 'daylight' ? .58 : study === 'track' ? .41 : .14;
  for (let j = 1; j < size - 1; j++) for (let i = 1; i < size - 1; i++) {
    const edge = Math.min(Math.min(i - 1, size - 2 - i) * dx, Math.min(j - 1, size - 2 - j) * dz);
    const index = j * size + i;
    const reflected = returned
      ? (daylight ? .26 : .02) + Math.min(.61, returned(bounds.minX + (i - 1) * dx, height, bounds.minZ + (j - 1) * dz) * 9)
      : fill + Math.min(.27, field[index]);
    field[index] = reflected * (1 - .42 * Math.exp(-edge * 2.8));
  }
  // Use the actual wall runs. Cell edges often pass through open aisles.
  for (const wall of walls) {
    if (wall.height + (wall.bottom ?? 0) < height - .02) continue;
    const {center, size} = resolveMuseumWallRenderGeometry(wall);
    const rotate = Math.abs(Math.sin(wall.rotation)) > .99;
    if (!rotate && Math.abs(Math.cos(wall.rotation)) < .99) continue;
    stamp(center.x, center.z, rotate ? size.depth : size.width, rotate ? size.width : size.depth, .83, -.52);
  }
  return field;
}

/** One small light map per hall, shared by its original ceiling meshes. No
 * topology/tessellation changes. r184 adds lightMap texels directly to
 * irradiance; the values must not be divided or multiplied by PI. */
export function createMuseumCoherentCeilingResources(hallId: string, parameters: MeshStandardMaterialParameters, lighting: MuseumLightingDefinition,
  walls: readonly MuseumWallDefinition[]) {
  const grids = museumLightingHall(hallId)?.ceilings;
  if (!grids?.length) throw Error(`No coherent ceiling data for ${hallId}`);
  const bounds = ceilingBounds(grids), size = CEILING_MAP_SIZE;
  const pixels = new Uint8Array(size * size * 4);
  const spill = ceilingSpill(lighting, hallId, bounds, walls, grids[0].y);
  for (let i = 3; i < pixels.length; i += 4) pixels[i] = 255;
  // A black border reserves a zero-light texel for upper/vertical faces. UVs
  // for the actual underside span interior texel centers, never the border.
  for (let iz = 1; iz < size - 1; iz++) for (let ix = 1; ix < size - 1; ix++) {
    const x = bounds.minX + (ix - 1) / (size - 3) * (bounds.maxX - bounds.minX);
    const z = bounds.minZ + (iz - 1) / (size - 3) * (bounds.maxZ - bounds.minZ);
    let nearest = grids[0], best = Infinity;
    for (const grid of grids) {
      const b = grid.bounds, dx = Math.max(b.minX - x, 0, x - b.maxX), dz = Math.max(b.minZ - z, 0, z - b.maxZ);
      const distance = dx * dx + dz * dz;
      if (distance < best) {nearest = grid; best = distance;}
    }
    const b = nearest.bounds;
    const irradiance = sample(nearest, nearest.nx, nearest.nz, (x - b.minX) / (b.maxX - b.minX), (z - b.minZ) / (b.maxZ - b.minZ));
    const index = (iz * size + ix) * 4;
    const bounce = spill[index / 4];
    pixels[index] = Math.round(Math.min(1, irradiance * tint.r + bounce) * 255);
    pixels[index + 1] = Math.round(Math.min(1, irradiance * tint.g + bounce * .94) * 255);
    pixels[index + 2] = Math.round(Math.min(1, irradiance * tint.b + bounce * .84) * 255);
  }
  const map = new DataTexture(pixels, size, size, RGBAFormat, UnsignedByteType);
  map.name = `coherent-ceiling:${hallId}`;
  map.colorSpace = NoColorSpace;
  map.channel = 1;
  map.minFilter = LinearFilter; map.magFilter = LinearFilter;
  map.wrapS = ClampToEdgeWrapping; map.wrapT = ClampToEdgeWrapping;
  map.generateMipmaps = false; map.flipY = false; map.needsUpdate = true;
  const material = new MeshStandardMaterial({...parameters, lightMap: map, lightMapIntensity: 1});
  if (gallery02LampStudy(hallId) === 'focused' || museumCollectionStudy()) {
    const fill = lighting.ambientDiffusers?.length ? .76 : .50;
    material.customProgramCacheKey = () => 'museum-indirect-ceiling-v3';
    material.onBeforeCompile = shader => {
      shader.uniforms.museumCeilingFill = {value: fill};
      if (museumCollectionStudy()) applyCeilingInlay(shader, hallId);
      shader.fragmentShader = 'uniform float museumCeilingFill;\n' + shader.fragmentShader.replace(
        '#include <lights_fragment_maps>', 'irradiance *= museumCeilingFill;\n#include <lights_fragment_maps>');
    };
  }
  let disposed = false;
  return {material, map, dispose: () => {
    if (disposed) return;
    disposed = true; material.dispose(); map.dispose();
  }};
}

/** Original hall-oriented geometry, mesh-position offset, shared hall atlas.
 * Only UV1 is added; positions, normals, indices, cutouts and UV0 stay exact. */
export function applyMuseumCoherentCeilingUv(geometry: BufferGeometry, hallId: string, offset: readonly [number, number, number] = [0, 0, 0]): boolean {
  const grids = museumLightingHall(hallId)?.ceilings;
  if (!grids?.length) return false;
  const bounds = ceilingBounds(grids), positions = geometry.getAttribute('position'), normals = geometry.getAttribute('normal');
  const uv = new Float32Array(positions.count * 2), size = CEILING_MAP_SIZE;
  for (let i = 0; i < positions.count; i++) {
    if (normals.getY(i) > -.5) {uv[i * 2] = .5 / size; uv[i * 2 + 1] = .5 / size; continue;}
    const x = Math.max(0, Math.min(1, (positions.getX(i) + offset[0] - bounds.minX) / (bounds.maxX - bounds.minX)));
    const z = Math.max(0, Math.min(1, (positions.getZ(i) + offset[2] - bounds.minZ) / (bounds.maxZ - bounds.minZ)));
    uv[i * 2] = (1.5 + x * (size - 3)) / size;
    uv[i * 2 + 1] = (1.5 + z * (size - 3)) / size;
  }
  geometry.setAttribute('uv1', new Float32BufferAttribute(uv, 2));
  return true;
}

/** Geometry is in the existing mount-local XY plane. A subdivided 8×8 plane
 * retains the precomputed physical illumination variation at any view angle. */
export function applyMuseumCoherentMediaLighting(geometry: BufferGeometry, mountId: string, physicalArtwork = false): boolean {
  const grid = media.get(mountId);
  if (!grid) return false;
  const positions = geometry.getAttribute('position'), attribute = new Float32Array(positions.count * 3);
  const response = MUSEUM_COHERENT_EXHIBIT_RESPONSE;
  for (let i = 0; i < positions.count; i++) {
    const irradiance = sample(grid, grid.nx, grid.ny, positions.getX(i) / grid.width + .5, positions.getY(i) / grid.height + .5);
    if (physicalArtwork) {
      attribute[i * 3] = irradiance * tint.r;
      attribute[i * 3 + 1] = irradiance * tint.g;
      attribute[i * 3 + 2] = irradiance * tint.b;
      continue;
    }
    const t = Math.min(1, Math.max(0, irradiance / response.mediaReferenceIrradiance));
    const gain = response.mediaExposureMinimum + (response.mediaExposureMaximum - response.mediaExposureMinimum) * t * t * (3 - 2 * t);
    // Neutral gain leaves image hues intact. It is an authored exposure
    // presentation, not an assertion that the source image has measured albedo.
    attribute.fill(gain, i * 3, i * 3 + 3);
  }
  geometry.setAttribute(physicalArtwork ? 'museumIrradiance' : 'color', new Float32BufferAttribute(attribute, 3));
  return true;
}

/** Actual box faces sampled offline in the shared source/occluder field.
 * Offset and size identify the existing part inside its rotated mount group. */
export function applyMuseumCoherentInstallationLighting(geometry: BufferGeometry, mountId: string, offset: readonly [number, number, number], size: readonly [number, number, number]): boolean {
  const key = `${mountId}|${offset.join(',')}|${size.join(',')}`;
  const record = frameParts.get(key);
  if (!record) throw Error(`Missing physical frame receiver: ${key}`);
  const packed = record.irradiance;
  const count = geometry.getAttribute('position').count;
  if (packed.length !== count * 6) throw Error(`Stale frame receiver geometry: ${key}`);
  const view = new DataView(packed.buffer, packed.byteOffset, packed.byteLength), attribute = new Float32Array(count * 3);
  for (let i = 0; i < attribute.length; i++) attribute[i] = view.getUint16(i * 2, true) / design.encodingScale;
  geometry.setAttribute('museumIrradiance', new Float32BufferAttribute(attribute, 3));
  return true;
}

/** Geometry is already oriented in hall-local axes; offset is mesh.position.
 * Only the ceiling underside receives the sampled one-bounce irradiance. */
export function applyMuseumCoherentCeilingLighting(geometry: BufferGeometry, hallId: string, offset: readonly [number, number, number] = [0, 0, 0]): boolean {
  const grids = museumLightingHall(hallId)?.ceilings;
  if (!grids?.length) return false;
  const positions = geometry.getAttribute('position'), normals = geometry.getAttribute('normal'), attribute = new Float32Array(positions.count * 3);
  for (let i = 0; i < positions.count; i++) {
    if (normals.getY(i) > -.5) continue;
    const x = positions.getX(i) + offset[0], z = positions.getZ(i) + offset[2], y = positions.getY(i) + offset[1];
    let nearest = grids[0], best = Infinity;
    for (const grid of grids) {
      const b = grid.bounds, dx = Math.max(b.minX - x, 0, x - b.maxX), dz = Math.max(b.minZ - z, 0, z - b.maxZ);
      const distance = dx * dx + dz * dz + (y - grid.y) ** 2;
      if (distance < best) {nearest = grid; best = distance;}
    }
    const b = nearest.bounds;
    const irradiance = sample(nearest, nearest.nx, nearest.nz, (x - b.minX) / (b.maxX - b.minX), (z - b.minZ) / (b.maxZ - b.minZ));
    attribute.set([irradiance * tint.r, irradiance * tint.g, irradiance * tint.b], i * 3);
  }
  geometry.setAttribute('museumIrradiance', new Float32BufferAttribute(attribute, 3));
  return true;
}

/** Existing one-attribute exhibit field with the shared exhibit response.
 * Room-light specular reflection is untouched. No runtime lights or new maps. */
export function configureMuseumCoherentDiffuseMaterial(material: MeshStandardMaterial, frame = false): void {
  material.customProgramCacheKey = () => frame ? 'museum-coherent-frame-r184-v2' : 'museum-coherent-diffuse-r184-v2';
  material.onBeforeCompile = shader => {
    if (!shader.fragmentShader.includes('#include <lights_fragment_end>')) throw Error('Review coherent lighting for this Three version');
    shader.vertexShader = 'attribute vec3 museumIrradiance;\nvarying vec3 vMuseumIrradiance;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMuseumIrradiance = museumIrradiance;');
    shader.uniforms.museumBaseFill = {value: MUSEUM_COHERENT_EXHIBIT_RESPONSE.baseFill};
    shader.uniforms.museumFixtureGain = {value: MUSEUM_COHERENT_EXHIBIT_RESPONSE.fixtureGain};
    shader.fragmentShader = 'uniform float museumBaseFill;\nuniform float museumFixtureGain;\nvarying vec3 vMuseumIrradiance;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', 'reflectedLight.directDiffuse *= museumBaseFill;\nirradiance = irradiance * museumBaseFill + vMuseumIrradiance * museumFixtureGain;\n#include <lights_fragment_end>');
    if (frame) {
      applySatinFinish(shader, 'exhibit');
      // Only the metalwork picks up the nearby highlight. Keep the backing dark.
      shader.uniforms.museumFrameBack = {value: new Color(MUSEUM_FRAME_BACK_COLOR)};
      shader.vertexShader = 'attribute vec3 museumFrameFinish;\nflat varying vec3 vMuseumFrameFinish;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMuseumFrameFinish = museumFrameFinish;');
      shader.fragmentShader = 'uniform vec3 museumFrameBack;\nflat varying vec3 vMuseumFrameFinish;\n' + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        roughnessFactor = vMuseumFrameFinish.x;
        metalnessFactor = vMuseumFrameFinish.y;
        diffuseColor.rgb = mix(diffuseColor.rgb, museumFrameBack, vMuseumFrameFinish.z);`);
    }
  };
  material.needsUpdate = true;
}
