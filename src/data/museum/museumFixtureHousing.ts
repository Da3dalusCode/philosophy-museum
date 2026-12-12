import {GALLERY_02_RECESS_PROFILE} from './galleryLightingPrototypes';
import type {MuseumLightingFixtureDefinition} from './museumWorldTypes';

/** Dimensions in metres, shared by the visible recess and offline source model.
 * The gimbal remains entirely above the ceiling at the 50° design limit. */
export const MUSEUM_AIMED_RECESS = {
  ...GALLERY_02_RECESS_PROFILE,
  opticCenterInset: .135,
  cutoutRadius: .208,
  trimInnerRadius: .205,
  trimOuterRadius: .214,
} as const;

/** An asymmetric wall washer. Center the opening where the beam meets
 * the ceiling so shallow rays clear the trim without hiding the tilted lens.
 * The concealed cylindrical sleeve encloses both the gimbal and the cutout. */
export function museumAimedRecess(fixture: MuseumLightingFixtureDefinition) {
  const {mountPosition: mount, target} = fixture;
  const {opticCenterInset, cutoutRadius, opticOuterRadius} = MUSEUM_AIMED_RECESS;
  const projection = opticCenterInset / (mount.y - target.y);
  const dx = (target.x - mount.x) * projection;
  const dz = (target.z - mount.z) * projection;
  const distance = Math.hypot(dx, dz);
  const radius = Math.max(cutoutRadius, (distance + cutoutRadius + opticOuterRadius) / 2);
  const offset = distance ? Math.min(1, (radius - opticOuterRadius) / distance) : 0;
  return {
    x: mount.x + dx, z: mount.z + dz,
    sleeveX: mount.x + offset * dx, sleeveZ: mount.z + offset * dz,
    // Allow for the inscribed 24-sided rollout cylinder.
    sleeveRadius: radius + .005,
  };
}
