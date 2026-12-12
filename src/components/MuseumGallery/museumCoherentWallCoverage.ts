import baked from '../../data/museum/generatedCoherentLightingPilot.json';
import type {MuseumAtlasWallRecord, MuseumPackedReceiverAtlas} from './museumCoherentWallAtlas';

type WallCoverage = {walls: MuseumAtlasWallRecord[]; wallAtlas: MuseumPackedReceiverAtlas};
const data = baked as unknown as {
  halls: Record<string, WallCoverage>;
  boundaryWalls?: Record<string, WallCoverage>;
};
const boundaryIds = new Map<string, ReadonlySet<string>>(Object.entries(data.boundaryWalls ?? {}).map(([hallId, coverage]) =>
  [hallId, new Set(coverage.walls.map(wall => wall.id))]));

/** Wall records stay in the physical wall owner's original local coordinates. */
export const museumCoherentWallCoverage = (hallId: string): WallCoverage | undefined =>
  data.halls[hallId] ?? data.boundaryWalls?.[hallId];

export const museumCoherentBoundaryWallIds = (hallId: string): ReadonlySet<string> | undefined =>
  boundaryIds.get(hallId);
