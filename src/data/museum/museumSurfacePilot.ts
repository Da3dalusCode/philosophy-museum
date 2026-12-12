import type {MuseumPublicHallId} from '../museumCatalog';
import type {MuseumSpatialCell} from './museumWorldTypes';
import {isMuseumCoherentPilotEnabled, museumOption, museumSearch} from './museumCoherentPilot';
import {MUSEUM_TEXTURE_SPECS, type MuseumDecodedTextureSpec} from './museumTexturePolicy';

/** Bounded live experiment. Expansion requires visual and device validation. */
export const MUSEUM_SURFACE_PILOT_HALL_IDS = [
  'mediterranean-beginnings-classical',
  'phenomenology-existence-embodiment',
] as const satisfies readonly MuseumPublicHallId[];

export const museumHallHasSurfacePilot = (hallId: string): boolean =>
  MUSEUM_SURFACE_PILOT_HALL_IDS.some(id => id === hallId);

/** Same production build supports an ordinary visit and an explicit pilot link. */
export const isMuseumSurfacePilotEnabled = (
  search = museumSearch(),
): boolean => isMuseumCoherentPilotEnabled(search) || museumOption('museumSurfaces', search) === 'pilot';

export const MUSEUM_ORIGINAL_FIRST_ROOM_ID = 'med-orientation-nature';

/** Recover the first delivered floor in either explicitly selected proof. */
export const isMuseumOriginalFirstRoomFloorEnabled = (
  search = museumSearch(),
): boolean => (isMuseumSurfacePilotEnabled(search)
  && museumOption('museumRender', search) === 'pilot')
  || isMuseumCoherentPilotEnabled(search);

/** Shared high-frequency stone detail: 64 px/m, with four 2 m slabs per axis. */
export const MUSEUM_COHERENT_FLOOR_ALBEDO_SPEC = {width: 512, height: 512, mipmaps: true} as const;
export const MUSEUM_COHERENT_FLOOR_TILE_METERS = 8;
export const MUSEUM_PLASTER_TEXTURE_SIZE = 256;
/** Four low-frequency wall elevations for the stone's broad reflection. */
export const MUSEUM_FLOOR_REFLECTION_SPEC = {width: 128, height: 64, mipmaps: true} as const;

/**
 * Unique cell texture: only soft light/contact, never grain or slab joints.
 * The .55 m contact taper spans at least five texels in the current cells.
 * Its dimensions preserve the cell's aspect; the common stone detail above
 * has a separate, fixed world scale. Budget the shared albedo ONCE, and this
 * retained cell map once per cell. The recovered reference is self-contained.
 */
export const museumCoherentFloorTextureSpec = (cell: MuseumSpatialCell): MuseumDecodedTextureSpec => {
  if (cell.id === MUSEUM_ORIGINAL_FIRST_ROOM_ID) return MUSEUM_TEXTURE_SPECS.surfacePilotOriginalFirstRoomFloor;
  const bounds = cell.renderBounds ?? cell.bounds;
  const width = bounds.maxX - bounds.minX;
  const depth = bounds.maxZ - bounds.minZ;
  const pixelsPerMeter = 256 / Math.max(width, depth);
  const dimension = (meters: number) => Math.max(128, Math.ceil(meters * pixelsPerMeter / 32) * 32);
  return {
    width: dimension(bounds.maxX - bounds.minX),
    height: dimension(bounds.maxZ - bounds.minZ),
    mipmaps: true,
  };
};
