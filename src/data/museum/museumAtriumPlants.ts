import {MUSEUM_GRAND_ENTRANCE_WELCOME_COMPOSITION} from './museumGrandEntranceFurnishings';
import type {MuseumFurnishingDefinition} from './museumWorldTypes';

const welcome = MUSEUM_GRAND_ENTRANCE_WELCOME_COMPOSITION.centerlineZ;

// The collision footprint follows the stoneware lip. The leaves can spread
// higher up without closing the aisle on either side of the counter.
type AtriumPlant = MuseumFurnishingDefinition & {species: 'strelitzia' | 'palm' | 'fig'};
function planter(id: string, species: AtriumPlant['species'], x: number, z: number, rotation: number): AtriumPlant {
  return {
    id: 'atrium-planter-' + id, kind: 'planter', species, center: {x, z}, rotation,
    size: {width: .94, depth: .94}, height: .82,
  };
}

export const MUSEUM_ATRIUM_PLANTS = [
  planter('reception-left', 'strelitzia', -16.25, welcome + 4.65, 0),
  planter('reception-right', 'strelitzia', -16.25, welcome - 4.65, 0),
  planter('entry-left', 'palm', 15.35, -5.2, Math.PI),
  planter('entry-right', 'palm', 15.35, 5.2, Math.PI),
  planter('north', 'fig', -5.5, 25.7, Math.PI / 2),
  planter('south', 'fig', -5.5, -25.7, -Math.PI / 2),
];
