import type {MuseumFurnishingDefinition} from './museumWorldTypes';

export type GallerySpecies = 'palm' | 'fig' | 'calathea' | 'sansevieria' | 'dracaena';
export type GalleryPlant = MuseumFurnishingDefinition & {species: GallerySpecies};

// Local metres and yaw in radians. Each crossroads has four diagonal ways
// into the bays. Keep both the pots and the canopies beyond those approaches,
// in the pockets between installations on the two outer walls.
type Placement = readonly [species: GallerySpecies, x: number, z: number, rotation: number];
const placements: Record<string, readonly Placement[]> = {
  'mediterranean-beginnings-classical': [['fig', 10.48, 17, -3.14], ['sansevieria', -10.5, -12.25, -1.27], ['palm', 10.45, -25.5, .6]],
  'hellenistic-roman-ways': [['palm', -12.78, -12.78, -.73], ['calathea', 12.83, 12.83, 1.14]],
  'late-antiquity-inheritance': [['dracaena', 10.45, 12.75, 1.68], ['fig', -10.55, -24.75, -2.73]],
  'classical-south-asian-worlds': [['calathea', -10.5, 18.25, -2.19], ['palm', 10.45, -4, -.32], ['sansevieria', -10.45, -18.25, 1.55]],
  'buddhist-philosophies': [['palm', 10.45, -18.25, .22], ['fig', -10.45, -4, 2.09], ['dracaena', 10.55, 18.25, -2.33]],
  'classical-chinese-traditions': [['fig', 12.78, -12.78, 2.63], ['sansevieria', -12.83, 12.83, -1.79]],
  'east-asian-continuities': [['calathea', 10.5, -13.5, -1.25], ['dracaena', -10.5, 12.75, .62]],
  'islamic-philosophical-worlds': [['sansevieria', -10.55, -18.25, 1.16], ['palm', 10.5, -4, 3.03], ['fig', -10.5, 26.5, -1.38]],
  'jewish-philosophy': [['dracaena', 8.5, 10, -2.71], ['calathea', -8.5, -10, -.84]],
  'latin-christian-scholastic': [['fig', -10.5, 15.75, -.3], ['calathea', 10.45, -11.75, 1.57], ['sansevieria', -10.55, -25.75, -2.84]],
  'core-questions-forum': [['palm', -12.5, -12.5, 2.11], ['fig', 12.5, 12.5, -2.3]],
  'renaissance-humanism-new-method': [['fig', -10.5, 12.75, -1.76], ['dracaena', 10.55, -24.75, .11]],
  'rationalism-mind-nature-system': [['sansevieria', 10.5, 12.75, .65], ['palm', -10.45, -24.75, 2.52]],
  'empiricism-science-political-order': [['calathea', -10.5, -13.5, 3.06], ['fig', 10.5, 12.75, -1.36]],
  'enlightenment-revolution-kant': [['dracaena', -12.78, 12.78, -.82], ['sansevieria', 12.83, -12.83, 1.05]],
  'german-idealism-afterlives': [['palm', -10.5, -16.25, 1.59], ['fig', 10.45, 11.75, -2.82], ['calathea', 10.55, 25.75, -.95]],
  'utility-liberty-history-capital': [['dracaena', 10.45, -16.25, -2.28], ['sansevieria', -10.55, 11.75, -.41], ['fig', 10.55, 16.25, 1.46]],
  'faith-pessimism-life-value': [['fig', -10.5, -13.5, .13], ['calathea', 10.5, 12.75, 2]],
  'pragmatism-democratic-inquiry': [['sansevieria', 10.55, 16.25, 2.54], ['dracaena', -10.45, -11.75, -1.87], ['palm', 10.5, -25.75, 0]],
  'analytic-traditions': [['dracaena', -10.45, 18.25, -1.33], ['calathea', 10.55, -4, .54], ['sansevieria', -10.45, -18.25, 2.41]],
  'phenomenology-existence-embodiment': [['palm', 10.45, 18.25, 1.08], ['fig', -10.5, 4, 2.95], ['calathea', 10.55, -26.5, -1.47]],
  'critique-power-deconstruction': [['sansevieria', -12.83, -12.83, -2.8], ['dracaena', 12.78, 12.78, -.93]],
  'moral-life-practical-reason': [['calathea', 12.83, -12.83, -.39], ['palm', -12.78, 12.78, 1.48]],
  'justice-democratic-reason': [['dracaena', -10.45, -13.5, 2.02], ['palm', 10.5, 12.25, -2.39]],
  'feminist-philosophies': [['fig', 12.78, 12.78, -1.85], ['calathea', -12.83, -12.83, .02]],
  'colonialism-race-liberation': [['palm', 10.5, -13.5, .56], ['dracaena', -10.45, 12.75, 2.43]],
};

const byHall = new Map<string, readonly GalleryPlant[]>();
for (const [hallId, locations] of Object.entries(placements)) {
  byHall.set(hallId, locations.map(([species, x, z, rotation], i) => ({
    id: `${hallId}:planter-${i+1}`, kind: 'planter', species, center: {x, z},
    size: {width: .72, depth: .72}, height: .65, rotation,
  })));
}

const none: readonly GalleryPlant[] = [];
export function galleryPlants(hallId: string): readonly GalleryPlant[] {
  return byHall.get(hallId) ?? none;
}
