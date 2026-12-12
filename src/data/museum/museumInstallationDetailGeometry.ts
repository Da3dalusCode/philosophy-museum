import type {MuseumMediaMountDefinition, MuseumSceneVolume} from './museumWorldTypes';
import {MUSEUM_FRAME_RAIL_FRONT_Z} from './museumMediaPolicy';

type BoxPart = {
  position: [number, number, number];
  size: [number, number, number];
};

type MediaSupportPart = BoxPart & {
  rotation?: [number, number, number];
  metalness: number;
  roughness: number;
};

export const museumMediaSupportLightingId = (mountId: string) => `${mountId}:support`;
export const MUSEUM_FRAME_BACK_COLOR = '#171b1d';

/** Frame pieces share the image tilt. The supports below stay upright. */
export function museumMediaFrameParts({width, height, frameDepth}: MuseumMediaMountDefinition): (MediaSupportPart & {back?: boolean})[] {
  const rail = .065, depth = .09, z = MUSEUM_FRAME_RAIL_FRONT_Z - depth / 2;
  return [
    {position: [0, 0, -frameDepth / 2], size: [width + .18, height + .18, frameDepth], roughness: .8, metalness: .12, back: true},
    {position: [0, height / 2 + rail / 2, z], size: [width + .2, rail, depth], roughness: .4, metalness: .62},
    {position: [0, -height / 2 - rail / 2, z], size: [width + .2, rail, depth], roughness: .4, metalness: .62},
    {position: [-width / 2 - rail / 2, 0, z], size: [rail, height, depth], roughness: .4, metalness: .62},
    {position: [width / 2 + rail / 2, 0, z], size: [rail, height, depth], roughness: .4, metalness: .62},
  ];
}

/** Exact support geometry in the outer mount group, before the image tilt. */
export function museumMediaSupportParts(mount: MuseumMediaMountDefinition): MediaSupportPart[] {
  if (mount.kind === 'wall-frame') return [-mount.width * .32, mount.width * .32].map(x => ({
    position: [x, 0, -.17], size: [.055, mount.height * .72, .28], metalness: .66, roughness: .4,
  }));

  const postY = -mount.height / 2 - mount.supportHeight / 2;
  const footY = -mount.height / 2 - mount.supportHeight;
  if (mount.kind === 'lectern') return [
    {position: [0, postY, -.05], size: [.09, mount.supportHeight, .09], metalness: .65, roughness: .42},
    {position: [0, footY, .02], size: [.56, .08, .42], metalness: .58, roughness: .48},
    {position: [0, -mount.height / 2 - .02, .02], size: [mount.width * .72, .07, .32], rotation: [-.35, 0, 0], metalness: .62, roughness: .42},
  ];

  const offsets = [-mount.width * .31, mount.width * .31];
  return [
    ...offsets.map((x): MediaSupportPart => ({position: [x, postY, -.04], size: [.075, mount.supportHeight, .075], metalness: .62, roughness: .44})),
    ...offsets.map((x): MediaSupportPart => ({position: [x, footY, .02], size: [.32, .07, .42], metalness: .56, roughness: .48})),
  ];
}

export const museumMediterraneanBackAccentLightingId = (hallId: string, exhibitId: string) =>
  `primary-object:${hallId}:${exhibitId}:rear-accent`;

export const museumRenaissanceBackAccentLightingId = museumMediterraneanBackAccentLightingId;

export function museumMediterraneanFinishedBackGeometry(backing: MuseumSceneVolume) {
  const width = Math.min(backing.size.width - .34, 2.25);
  const height = .64;
  const position: BoxPart['position'] = [backing.center.x, backing.center.y, backing.center.z - backing.size.depth / 2 - .012];
  const rotationY = Math.PI;
  const accent: BoxPart = {position: [0, -height / 2 - .1, .01], size: [width * .78, .035, .018]};
  return {width, height, position, rotationY, accent};
}

/** The Renaissance brass strip sits on a full-height rear panel. */
export function museumRenaissanceFinishedBackGeometry(backing: MuseumSceneVolume) {
  const width = backing.size.width - .28;
  const height = backing.size.height - .28;
  const position: BoxPart['position'] = [backing.center.x, backing.center.y, backing.center.z - backing.size.depth / 2 - .014];
  const rotationY = Math.PI;
  const accent: BoxPart = {position: [0, -height * .34, .008], size: [width * .7, .04, .025]};
  return {width, height, position, rotationY, accent};
}
