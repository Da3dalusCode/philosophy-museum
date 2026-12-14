import {isMuseumCoherentPilotEnabled} from '../../data/museum/museumCoherentPilot';
import {MUSEUM_ATRIUM} from '../../data/museum/museumEntranceAtrium';
import {drawAtriumPlantShadows} from './museumAtriumPlantShadows';
import {directSun} from './museumDaylight';
import {museumCollectionStudy} from './gallery02LampStudy';
import {addMuseumStoneGrain} from './museumMineralSurface';
import {drawMuseumFloorContacts, useMuseumStoneFinish, type FloorContact} from './museumFloorFinish';
import {useEffect, useMemo} from 'react';
import {CanvasTexture, SRGBColorSpace} from 'three';
import type {MuseumLightingDefinition, MuseumSpatialCell, MuseumWallDefinition} from '../../data/museum/museumWorldTypes';
import {MEDITERRANEAN_ORIENTATION_DISPLAY} from '../../data/museum/mediterraneanGalleryCuration';
import {MUSEUM_VISITOR_MAP_KIOSK} from '../../data/museum/museumVisitorMapKioskDefinition';
import {MUSEUM_TEXTURE_SPECS} from '../../data/museum/museumTexturePolicy';
import {isMuseumOriginalFirstRoomFloorEnabled, MUSEUM_ORIGINAL_FIRST_ROOM_ID} from '../../data/museum/museumSurfacePilot';
import {
  MUSEUM_GRAND_ENTRANCE_FRONT_DESK,
  MUSEUM_GRAND_ENTRANCE_PILASTER_SYSTEM,
} from '../../data/museum/museumGrandEntranceFurnishings';

// Opt-in surface pilot. These are authored static lighting hints, not a GI bake.
// The coherent path also gives the stone a view-dependent finish.

function canvasTexture(width: number, height: number, name: string) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  const texture = new CanvasTexture(canvas);
  texture.name = `entrance-pilot:${name}`;
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 2;
  return {canvas, context, texture};
}

function makeWallMap() {
  const spec = MUSEUM_TEXTURE_SPECS.surfacePilotEntranceWall;
  const {context, texture} = canvasTexture(spec.width, spec.height, 'plaster-contact');
  const gradient = context.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, '#b5afa4');
  gradient.addColorStop(.08, '#f4f0e7');
  gradient.addColorStop(.5, '#ffffff');
  gradient.addColorStop(.92, '#efebe3');
  gradient.addColorStop(1, '#aba59b');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 256);
  // Seeded fine aggregate: subtle enough to preserve the canonical pale finish.
  let seed = 73;
  for (let i = 0; i < 1600; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    context.fillStyle = 'rgba(85,75,60,0.035)';
    context.fillRect(seed % 64, (seed >>> 8) % 256, 1, 1);
  }
  return texture;
}

/** One wall map per entrance, shared by all of its wall materials. */
export function useMuseumPilotWallMap(enabled: boolean) {
  const map = useMemo(() => enabled ? makeWallMap() : null, [enabled]);
  useEffect(() => () => map?.dispose(), [map]);
  return map;
}

type FloorProps = {
  cell: MuseumSpatialCell;
  walls: readonly MuseumWallDefinition[];
  entrance?: boolean;
  color: string;
  contacts?: readonly FloorContact[];
  lighting?: MuseumLightingDefinition;
};

// Returning from the Forum remounts the entrance floor at the first band.
// Keep just its two immutable CPU fields (1.5 MiB) so this crossing never
// repeats the roof ray tracing. The canvas and GPU map still release normally.
const daylightFields = new WeakMap<MuseumSpatialCell['bounds'], {field: ImageData; direct: ImageData}>();

function atriumDaylight(ctx: CanvasRenderingContext2D, bounds: MuseumSpatialCell['bounds']) {
  const {centerX, centerZ, soffit, radius, sunSlope} = MUSEUM_ATRIUM;
  const {width, height} = ctx.canvas;
  const cached = daylightFields.get(bounds);
  if (cached && cached.field.width === width && cached.field.height === height) {
    ctx.putImageData(cached.field, 0, 0);
    return cached.direct;
  }
  const field = ctx.createImageData(width, height);
  const direct = ctx.createImageData(width, height);
  const h2 = soffit * soffit, r2 = radius * radius;
  const smooth = (a: number, b: number, value: number) => {
    const t = Math.min(1, Math.max(0, (value - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  // Project the direction of the upper-left daylight through the well.
  const shiftX = sunSlope * soffit, shiftZ = -shiftX;
  for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) {
    const x = bounds.minX + (i + .5) / width * (bounds.maxX - bounds.minX);
    const z = bounds.minZ + (j + .5) / height * (bounds.maxZ - bounds.minZ);
    const dx = x - centerX, dz = z - centerZ;
    // Normalized diffuse view factor of the circular aperture over a
    // parallel floor. This component extends well past the sunlit patch.
    const k = h2 + dx * dx + dz * dz - r2;
    const sky = .5 * (1 - k / Math.sqrt(k * k + 4 * h2 * r2)) * (h2 + r2) / r2;
    const u = dx - shiftX, v = dz - shiftZ;
    const distance = Math.sqrt(u * u + v * v);
    const patch = 1 - smooth(.63 * radius, 1.13 * radius, distance);
    const edge = Math.min(x - bounds.minX, bounds.maxX - x, z - bounds.minZ, bounds.maxZ - z);
    const wash = Math.exp(-edge * edge / 23) + .28 * Math.exp(-((edge - 1) ** 2) / 1.7);
    const index = (j * width + i) * 4;
    field.data[index] = 143 + 43 * sky + 39 * patch + 35 * wash;
    field.data[index + 1] = 137 + 48 * sky + 38 * patch + 26 * wash;
    field.data[index + 2] = 128 + 54 * sky + 36 * patch + 17 * wash;
    field.data[index + 3] = 255;
    direct.data[index + 3] = 128 + 127 * directSun(dx, dz);
  }
  daylightFields.set(bounds, {field, direct});
  ctx.putImageData(field, 0, 0);
  return direct;
}

function makeFloorMaps(cell: MuseumSpatialCell, walls: readonly MuseumWallDefinition[], entrance: boolean, originalFirstRoom: boolean, atrium: boolean, contacts?: readonly FloorContact[]) {
  const bounds = cell.renderBounds ?? cell.bounds;
  const width = bounds.maxX - bounds.minX;
  const depth = bounds.maxZ - bounds.minZ;
  const spec = entrance
    ? MUSEUM_TEXTURE_SPECS.surfacePilotEntranceFloor
    : originalFirstRoom
      ? MUSEUM_TEXTURE_SPECS.surfacePilotOriginalFirstRoomFloor
      : MUSEUM_TEXTURE_SPECS.surfacePilotGalleryFloor;
  const {width: mapWidth, height: mapHeight} = spec;
  const albedo = canvasTexture(mapWidth, mapHeight, `${cell.id}:stone-and-light`);
  const light = canvasTexture(atrium ? 384 : 256, atrium ? 512 : 256, `${cell.id}:bounce`);
  const ctx = albedo.context;
  const sx = mapWidth / width, sz = mapHeight / depth;
  ctx.fillStyle = '#eeeae3';
  ctx.fillRect(0, 0, mapWidth, mapHeight);
  // Large honed slabs. Joints are a color cue, with no overlapping geometry.
  const slab = 2;
  for (let x = Math.floor(bounds.minX / slab); x <= Math.ceil(bounds.maxX / slab); x++) {
    for (let z = Math.floor(bounds.minZ / slab); z <= Math.ceil(bounds.maxZ / slab); z++) {
      const value = 224 + ((Math.imul(x + 43, 17) ^ Math.imul(z + 61, 31)) & 15);
      ctx.fillStyle = `rgb(${value},${value},${value})`;
      ctx.fillRect((x * slab - bounds.minX) * sx, (z * slab - bounds.minZ) * sz, slab * sx, slab * sz);
      ctx.strokeStyle = 'rgba(40,35,29,.14)';
      ctx.lineWidth = .6;
      ctx.strokeRect((x * slab - bounds.minX) * sx, (z * slab - bounds.minZ) * sz, slab * sx, slab * sz);
    }
  }
  if (isMuseumCoherentPilotEnabled()) addMuseumStoneGrain(ctx, width, depth);
  let seed = 19;
  const grainCount = isMuseumCoherentPilotEnabled() ? 0 : entrance || originalFirstRoom ? 24000 : Math.round(mapWidth * mapHeight * .09);
  for (let i = 0; i < grainCount; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    ctx.fillStyle = 'rgba(65,59,50,.045)';
    ctx.fillRect(seed % mapWidth, (seed >>> 10) % mapHeight, 1, 1);
  }
  // Contact darkness follows actual solid footprints, leaving door openings clear.
  const contact = (x: number, z: number, w: number, d: number, angle = 0) => {
    ctx.save();
    ctx.scale(sx, sz);
    ctx.translate(x - bounds.minX, z - bounds.minZ);
    ctx.rotate(-angle);
    for (let step = 10; step >= 0; step--) {
      const spread = step * .055;
      ctx.fillStyle = 'rgba(22,18,13,.035)';
      ctx.fillRect(-w / 2 - spread, -d / 2 - spread, w + spread * 2, d + spread * 2);
    }
    ctx.restore();
  };
  for (const wall of walls) {
    if ((wall.bottom ?? 0) > 0) continue;
    const center = wall.renderCenter ?? wall.center;
    const size = wall.renderSize ?? wall.size;
    contact(center.x, center.z, size.width, size.depth, wall.rotation);
  }
  if (contacts) drawMuseumFloorContacts(ctx, cell, contacts);
  if (entrance) {
    for (const p of MUSEUM_GRAND_ENTRANCE_PILASTER_SYSTEM.placements) contact(p.x, p.z, 1.5, .8, p.rotation);
    const desk = MUSEUM_GRAND_ENTRANCE_FRONT_DESK;
    contact(desk.center.x, desk.center.z, desk.size.width, desk.size.depth, desk.rotation);
    if (atrium) {
      for (const {center,size,rotation} of [MEDITERRANEAN_ORIENTATION_DISPLAY,MUSEUM_VISITOR_MAP_KIOSK]) {
        contact(center.x,center.z,size.width,size.depth,rotation);
      }
      contact(-19.8,MUSEUM_ATRIUM.auditoriumZ,.24,4.32);
      drawAtriumPlantShadows(ctx, bounds);
    }
  }
  // Broad bounce under the existing ceiling emitters; gentle field at the portal.
  const lc = light.context;
  lc.fillStyle = '#99958d';
  lc.fillRect(0, 0, lc.canvas.width, lc.canvas.height);
  const pool = (x: number, z: number, rx: number, rz: number, strength: number) => {
    lc.save();
    lc.translate((x - bounds.minX) * lc.canvas.width / width, (z - bounds.minZ) * lc.canvas.height / depth);
    lc.scale(rx * lc.canvas.width / width, rz * lc.canvas.height / depth);
    const gradient = lc.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, `rgba(245,222,182,${strength})`);
    gradient.addColorStop(.5, `rgba(218,200,169,${strength * .55})`);
    gradient.addColorStop(1, 'rgba(218,200,169,0)');
    lc.fillStyle = gradient;
    lc.fillRect(-1, -1, 2, 2);
    lc.restore();
  };
  const direct = atrium ? atriumDaylight(lc, bounds) : undefined;
  if (atrium) {
    pool(-19, 14, 5, 5, .4);
    const desk = MUSEUM_GRAND_ENTRANCE_FRONT_DESK;
    pool(desk.center.x, desk.center.z, 4.8, 6.4, .22);
  } else if (entrance) {
    for (const x of [-12, 0, 12]) for (const z of [-13, 12]) pool(x, z, 8, 14, .9);
    pool(-19, 14, 5, 5, .4);
  } else {
    if (originalFirstRoom) {
      // Exact first delivered Gallery 01 treatment, before the four-room change.
      for (const x of [-5, 5]) pool(x, 21, 7, 10, .9);
      pool(0, 28, 5, 5, .4);
    } else {
      const centerZ = (bounds.minZ + bounds.maxZ) / 2;
      for (const x of [-5, 5]) pool(x, centerZ, 7, depth * .7, .9);
      // Matching fields at both ends keep the connected rooms continuous.
      pool(0, bounds.minZ, 5, 5, .4);
      pool(0, bounds.maxZ, 5, 5, .4);
    }
    if (originalFirstRoom || cell.id === 'med-plato-aristotle') {
      // Preserve the original first-room exit fade and the later gallery exit.
      const fade = lc.createLinearGradient(0, 256, 0, 0);
      fade.addColorStop(0, 'rgba(0,0,0,0)');
      fade.addColorStop(.65, 'rgba(0,0,0,0)');
      fade.addColorStop(1, '#918a79');
      lc.fillStyle = fade;
      lc.fillRect(0, 0, 256, 256);
    }
  }
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(light.canvas, 0, 0, mapWidth, mapHeight);
  if (direct) {
    // Store the sunlight mask in the opaque floor's unused alpha. Keep
    // alpha above half for precision during premultiplied canvas storage.
    lc.putImageData(direct, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(light.canvas, 0, 0, mapWidth, mapHeight);
  }
  light.texture.dispose();
  return albedo.texture;
}

export function MuseumPilotFloorMaterial({cell, walls, entrance = false, color, contacts, lighting}: FloorProps) {
  const originalFirstRoom = !entrance && cell.id === MUSEUM_ORIGINAL_FIRST_ROOM_ID
    && isMuseumOriginalFirstRoomFloorEnabled();
  const atrium = entrance && museumCollectionStudy();
  const map = useMemo(() => makeFloorMaps(cell, walls, entrance, originalFirstRoom, atrium, contacts), [cell, walls, entrance, originalFirstRoom, atrium, contacts]);
  const finish = useMuseumStoneFinish(cell, walls, lighting, contacts, entrance, isMuseumCoherentPilotEnabled());
  useEffect(() => () => map.dispose(), [map]);
  return <meshBasicMaterial {...finish} color={color} map={map} toneMapped={false}/>;
}
