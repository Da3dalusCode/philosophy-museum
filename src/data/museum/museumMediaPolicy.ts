import type {MuseumMediaMountDefinition, MuseumSupplementalExhibitLayout} from './museumWorldTypes';

export const MUSEUM_SCENE_IMAGE_PLANE_Z = .061;
export const MUSEUM_FRAME_RAIL_FRONT_Z = .055;
export const MUSEUM_SCENE_IMAGE_FACING = 'positive-z';
export const MUSEUM_SCENE_IMAGE_FILTERING = 'linear-no-mipmaps-keyed-material';
export const MUSEUM_SCENE_MEDIA_MATERIAL_MODE = 'unlit-srgb';
export const MUSEUM_SCENE_MEDIA_LOADING_COLOR = '#8b857a';

/** Keep the print inside the visible part of its frame. Some tall formats
 * extend behind the projecting title rail or below the stone plinth. The
 * frame, supports, baked illumination and physical footprint stay put. */
export function museumPrintArea(mount: MuseumMediaMountDefinition, label?: MuseumSupplementalExhibitLayout['label']) {
  const full = {width: mount.width, height: mount.height, offsetY: 0};
  if (!label || mount.kind !== 'wall-frame' || mount.rotation.some(angle => angle !== 0)) return full;
  const center = mount.position[1];
  const high = center + mount.height / 2, low = center - mount.height / 2;
  // Allow for the 60 mm label surround and the oblique view from eye height.
  const ceiling = label.position[1] - label.height / 2 - .11;
  if (high <= ceiling && low >= .26) return full;
  const top = Math.min(high, ceiling) - .035;
  const bottom = Math.max(low, .26) + .035;
  const height = top - bottom;
  return {width: mount.width * height / mount.height, height, offsetY: (top + bottom) / 2 - center};
}
