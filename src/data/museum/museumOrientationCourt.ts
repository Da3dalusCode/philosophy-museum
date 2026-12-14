import type {MuseumFurnishingDefinition} from './museumWorldTypes';

// Grand Entrance local metres. The two long sides and both ends of the
// model are viewing positions. The meeting point stands clear of them.
export const MUSEUM_ORIENTATION_MODEL = {
  id: 'entrance-architectural-model',
  kind: 'orientation-plinth',
  center: {x: 5.5, z: 17.9},
  size: {width: 5.2, depth: 3.8},
  rotation: 0,
  height: 1.2,
} as const satisfies MuseumFurnishingDefinition;

export const MUSEUM_ORIENTATION_SIGN = {
  id: 'entrance-tour-meeting-point',
  kind: 'threshold-marker',
  center: {x: -1.8, z: 19.3},
  size: {width: 1.4, depth: .72},
  rotation: 0,
  height: 2.4,
} as const satisfies MuseumFurnishingDefinition;

export const MUSEUM_ORIENTATION_BENCHES = [2.5, 11].map((x, i) => ({
  id: 'entrance-orientation-bench-' + i,
  kind: 'bench',
  center: {x, z: 24},
  size: {width: 3.25, depth: .76},
  rotation: 0,
  height: .9,
} as const satisfies MuseumFurnishingDefinition));

export const MUSEUM_ORIENTATION_FURNISHINGS = [
  MUSEUM_ORIENTATION_MODEL, MUSEUM_ORIENTATION_SIGN, ...MUSEUM_ORIENTATION_BENCHES,
];
