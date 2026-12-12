import {museumCollectionStudy, museumHallHasCoherentPilot, museumOption} from '../../data/museum/museumCoherentPilot';
import type {MuseumLightingDefinition} from '../../data/museum/museumWorldTypes';

const GALLERY_01 = 'mediterranean-beginnings-classical';
const GALLERY_02 = 'hellenistic-roman-ways';
export {museumCollectionStudy};
export const gallery02Focused = () => gallery02LampStudy(GALLERY_02) === 'focused';

export function gallery02LampStudy(hallId: string) {
  if (hallId !== GALLERY_02 || !museumHallHasCoherentPilot(hallId)) return;
  if (museumCollectionStudy()) return 'focused';
  const study = museumOption('museumLamps');
  return study === 'track' || study === 'focused' || study === 'daylight' ? study : undefined;
}

// One wall facing Gallery 02 is owned and loaded by Gallery 01.
export function gallery02StudyPack(hallId: string) {
  if (hallId !== GALLERY_01 && hallId !== GALLERY_02) return;
  const study = gallery02LampStudy(GALLERY_02);
  if (!study) return;
  const pack = study === 'focused' ? 'track' : study;
  return hallId === GALLERY_01 ? `${pack}-g01` as const : pack;
}

// Broad secondary light from each lit display. Approximate a diffuse patch
// using the two projected cosines and inverse square distance. The patch has
// finite area, so the response stays soft even at the base of a display.
export function museumDisplayBounce(lighting: MuseumLightingDefinition) {
  const patches = (lighting.fixtures ?? []).map(({mountPosition, target}) => {
    const x = mountPosition.x - target.x, z = mountPosition.z - target.z;
    const sideways = Math.abs(x) > Math.abs(z);
    return {target, nx: sideways ? Math.sign(x) : 0, nz: sideways ? 0 : Math.sign(z)};
  });
  return (x: number, y: number, z: number) => {
    let sum = 0;
    for (const {target, nx, nz} of patches) {
      const dx = x - target.x, dz = z - target.z, dy = Math.abs(y - target.y);
      const facing = dx * nx + dz * nz;
      if (facing <= 0) continue;
      const d2 = dx * dx + dz * dz + dy * dy + 1.6;
      sum += facing * dy / (d2 * d2);
    }
    return sum;
  };
}
