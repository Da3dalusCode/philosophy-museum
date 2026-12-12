import {useCallback, useSyncExternalStore} from 'react';
import {gallery02StudyPack, museumCollectionStudy} from './gallery02LampStudy';
import collectionIndex from '../../data/museum/lighting/collection/index.json';
import studyIndex from '../../data/museum/lighting/studies/index.json';
import lightingIndex from '../../data/museum/lighting/index.json';
import {museumHallHasCoherentPilot} from '../../data/museum/museumCoherentPilot';
import type {SupplementalLightingPart, SupplementalLightingProfile} from '../../data/museum/museumSupplementalLightingGeometry';
import type {MuseumAtlasWallRecord, MuseumPackedReceiverAtlas} from './museumCoherentWallAtlas';

export const museumLightingDesign = lightingIndex;
type Grid = {values: Uint8Array};
type MediaGrid = Grid & {width: number; height: number; nx: number; ny: number};
type CeilingGrid = Grid & {bounds: {minX: number; maxX: number; minZ: number; maxZ: number}; y: number; nx: number; nz: number};
type Frame = {irradiance: Uint8Array};
type StructureRecord = {
  id: string; exhibitId: string; kind: 'backing' | 'plinth';
  size: [number, number, number]; matrix: number[]; segments: [number, number, number];
  atlasOversample: number;
};
export type PartRecord = SupplementalLightingPart & {
  exhibitId: string; profile: SupplementalLightingProfile; segments: number[]; atlasOversample: number;
};
type LightingHall = {
  version: number;
  id: string;
  walls: MuseumAtlasWallRecord[];
  wallAtlas: MuseumPackedReceiverAtlas;
  structures: StructureRecord[];
  structureAtlas: MuseumPackedReceiverAtlas;
  ceilings: CeilingGrid[];
  frameParts: Record<string, Frame>;
  media: Record<string, MediaGrid>;
  supplementalParts: PartRecord[];
  supplementalAtlases: Record<string, MuseumPackedReceiverAtlas>;
};

/** Uncompressed file is a length-prefixed JSON directory followed by raw
 * arrays. Subarrays share a single allocation for the life of this hall. */
export function decodeMuseumLighting(id: string, data: ArrayBuffer,
  entry: {bytes: number} = lightingIndex.halls[id as keyof typeof lightingIndex.halls]): LightingHall {
  if (!entry || data.byteLength !== entry.bytes) throw Error('Invalid lighting data size for ' + id);
  const size = new DataView(data).getUint32(0, true);
  const header = new TextDecoder().decode(new Uint8Array(data, 4, size));
  const hall: LightingHall = JSON.parse(header);
  if (hall.version !== 1 || hall.id !== id) throw Error('Invalid lighting data for ' + id);
  function bytes(reference: Uint8Array) {
    const {offset, length} = reference as unknown as {offset: number; length: number};
    return new Uint8Array(data, 4 + size + offset, length);
  }
  for (const atlas of [hall.wallAtlas, hall.structureAtlas, ...Object.values(hall.supplementalAtlases)]) {
    atlas.pixels = bytes(atlas.pixels);
    if (atlas.pixels.length !== atlas.width * atlas.height * 2) throw Error('Invalid atlas for ' + id);
  }
  for (const grid of [...hall.ceilings, ...Object.values(hall.media)]) grid.values = bytes(grid.values);
  for (const frame of Object.values(hall.frameParts)) frame.irradiance = bytes(frame.irradiance);
  return hall;
}

// Only the URLs are in the JS graph. No dynamic-import module cache keeps
// a visited hall's pixel arrays or their source strings alive indefinitely.
const urls = import.meta.glob(['../../data/museum/lighting/*.bin', '../../data/museum/lighting/studies/*.bin', '../../data/museum/lighting/collection/*.bin'], {eager: true, query: '?url', import: 'default'}) as Record<string, string>;
const halls = new Map<string, LightingHall>();
export const museumLightingHall = (id: string) => halls.get(id);
export const mediaLighting = new Map<string, MediaGrid>();
export const frameLighting = new Map<string, Frame>();
export const installationLighting = new Set<string>();
export const supplementalLighting = new Map<string, {parts: PartRecord[]; atlas: MuseumPackedReceiverAtlas}>();

export function indexMuseumLighting(hall: LightingHall) {
  halls.set(hall.id, hall);
  for (const [key, grid] of Object.entries(hall.media)) mediaLighting.set(key, grid);
  for (const [key, frame] of Object.entries(hall.frameParts)) {
    frameLighting.set(key, frame);
    installationLighting.add(key.slice(0, key.indexOf('|')));
  }
  for (const [id, atlas] of Object.entries(hall.supplementalAtlases)) supplementalLighting.set(id, {parts: [], atlas});
  for (const part of hall.supplementalParts) supplementalLighting.get(part.exhibitId)!.parts.push(part);
  return () => {
    halls.delete(hall.id);
    for (const key of Object.keys(hall.media)) mediaLighting.delete(key);
    for (const key of Object.keys(hall.frameParts)) {
      frameLighting.delete(key);
      installationLighting.delete(key.slice(0, key.indexOf('|')));
    }
    for (const key of Object.keys(hall.supplementalAtlases)) supplementalLighting.delete(key);
  };
}

type Status = 'loading' | 'ready' | 'fallback';
type Owner = {status: Status; listeners: Set<() => void>; abort: AbortController; release?: () => void};
const owners = new Map<string, Owner>();
async function load(id: string, owner: Owner) {
  const timeout = window.setTimeout(() => owner.abort.abort(), 8000);
  try {
    const study = gallery02StudyPack(id);
    const collection = museumCollectionStudy() ? (collectionIndex as Record<string, {bytes: number}>)[id] : undefined;
    const file = collection ? 'collection/' + id : study ? 'studies/' + study : id;
    const url = urls['../../data/museum/lighting/' + file + '.bin'];
    if (!url) throw Error('Missing Museum lighting pack');
    const response = await fetch(url, {signal: owner.abort.signal});
    if (!response.ok || !response.body) throw Error('Lighting HTTP ' + response.status);
    const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
    const data = await new Response(stream).arrayBuffer();
    if (owners.get(id) !== owner) return;
    owner.release = indexMuseumLighting(decodeMuseumLighting(id, data, collection ?? (study && studyIndex[study])));
    owner.status = 'ready';
  } catch (error) {
    if (owners.get(id) !== owner) return;
    // A missing optional lighting pack cannot close a gallery.
    console.warn('Using base Museum finishes for ' + id, error);
    owner.status = 'fallback';
  } finally {
    window.clearTimeout(timeout);
  }
  for (const listener of owner.listeners) listener();
}

function subscribe(id: string, listener: () => void) {
  let owner = owners.get(id);
  if (!owner) {
    owner = {status: 'loading', abort: new AbortController(), listeners: new Set()};
    owners.set(id, owner);
    void load(id, owner);
  }
  owner.listeners.add(listener);
  return () => {
    owner.listeners.delete(listener);
    // A same-commit handoff or StrictMode remount can reuse this exact pack.
    queueMicrotask(() => {
      if (owner.listeners.size || owners.get(id) !== owner) return;
      owners.delete(id);
      owner.abort.abort();
      owner.release?.();
    });
  };
}

/** Permanent architecture and retained content share ownership. A distant
 * shell never subscribes and keeps its original geometry and base materials. */
export function useMuseumLighting(id: string, resident = true): Status {
  const enabled = resident && museumHallHasCoherentPilot(id);
  const listen = useCallback((listener: () => void) =>
    enabled ? subscribe(id, listener) : () => {}, [id, enabled]);
  return useSyncExternalStore(listen, () => enabled ? owners.get(id)?.status ?? 'loading' : 'fallback', () => 'fallback' as const);
}
