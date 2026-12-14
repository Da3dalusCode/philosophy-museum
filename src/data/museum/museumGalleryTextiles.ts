import {getMuseumManifestHallNode} from './museumBuildingManifest';
import type {MuseumHallDefinition} from './museumWorldTypes';

// Original geometric studies for the textile pairs. The palette and pattern
// belong to the collection, independently of route order and direction.
export const designs = ['orrery', 'laurel', 'rose', 'horizon', 'fan', 'lattice', 'spiral', 'branch'] as const;
export type Design = typeof designs[number];
const cloth: Record<string, [Design, number]> = {
  'mediterranean-beginnings-classical': ['orrery', 0x145052],
  'hellenistic-roman-ways': ['laurel', 0x792f32],
  'late-antiquity-inheritance': ['rose', 0x453565],
  'classical-south-asian-worlds': ['fan', 0x904025],
  'buddhist-philosophies': ['horizon', 0x903832],
  'classical-chinese-traditions': ['branch', 0x26584a],
  'east-asian-continuities': ['fan', 0x234662],
  'islamic-philosophical-worlds': ['lattice', 0x145465],
  'jewish-philosophy': ['rose', 0x273b69],
  'latin-christian-scholastic': ['lattice', 0x622944],
  'core-questions-forum': ['orrery', 0x182e53],
  'renaissance-humanism-new-method': ['laurel', 0x314d40],
  'rationalism-mind-nature-system': ['orrery', 0x4c365e],
  'empiricism-science-political-order': ['horizon', 0x275268],
  'enlightenment-revolution-kant': ['fan', 0x66332d],
  'german-idealism-afterlives': ['spiral', 0x334362],
  'utility-liberty-history-capital': ['lattice', 0x2f5744],
  'faith-pessimism-life-value': ['branch', 0x663046],
  'pragmatism-democratic-inquiry': ['horizon', 0x4a5232],
  'analytic-traditions': ['spiral', 0x195462],
  'phenomenology-existence-embodiment': ['branch', 0x445335],
  'critique-power-deconstruction': ['spiral', 0x753331],
  'moral-life-practical-reason': ['rose', 0x17524f],
  'justice-democratic-reason': ['laurel', 0x2c4464],
  'feminist-philosophies': ['fan', 0x592952],
  'colonialism-race-liberation': ['horizon', 0x854324],
};

// The first internal partition in a long hall has clear wall beyond its
// exhibits. In a crossroads the narrower strips beside the two doors are
// outside the exhibit bays. All coordinates describe the plaster surface.
export function galleryHangings({id, layout, entrances}: MuseumHallDefinition) {
  const route = getMuseumManifestHallNode(id)!.routePortals!;
  const entry = entrances.find(p => p.id === route.entry)!;
  const [design, color] = cloth[id];
  const pair = [-1, 1];
  if (entry.inwardNormal.x) {
    return entrances.filter(p => p.id === route.entry || p.id === route.exit).flatMap(p =>
      pair.map(side => ({
        x: p.position.x + p.inwardNormal.x * .18, z: side * 2.98, yaw: p.inwardNormal.x * Math.PI / 2,
        width: 1.36, height: 3.41, top: 4.45, side, design, color,
      })));
  }
  const {minX, maxX} = layout.bounds;
  const z = entry.inwardNormal.z < 0
    ? Math.max(...layout.spatialCells.map(c => c.bounds.minZ)) + .18
    : Math.min(...layout.spatialCells.map(c => c.bounds.maxZ)) - .18;
  const narrow = maxX - minX < 22;
  return pair.map(side => ({
    x: side * (narrow ? 8.12 : 9.91), z, yaw: entry.inwardNormal.z < 0 ? 0 : Math.PI,
    width: narrow ? 1.64 : 1.98, height: 3.94, top: 4.81, side, design, color,
  }));
}
