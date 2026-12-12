import sharedWalls from './lighting/sharedWalls.json';
import index from './lighting/index.json';

// Generated and checked against wall faces by scripts/auditMuseumResidency.mjs.
export const museumSharedWallOwners = (id: string): readonly string[] =>
  Object.hasOwn(sharedWalls, id) ? sharedWalls[id as keyof typeof sharedWalls] : [];

export const MUSEUM_FORUM_SUPPLEMENTAL_VISUAL_SCALE = .88;

/** The default renderer follows the packaged inventory, including all physical wall owners. */
export const MUSEUM_COHERENT_PILOT_HALL_IDS = Object.keys(index.halls);

// Offline authoring and legacy layout audits have no browser location. In a
// browser, a normal visit (including a link with tracking parameters) uses
// the finished collection. Preserve explicit comparison and recovery links.
export const museumSearch = () => typeof window === 'undefined' ? '?museumProof=legacy' : window.location.search;
let previous: {search: string; params: URLSearchParams} | undefined;

export function museumOption(key: string, search = museumSearch()) {
  if (previous?.search !== search) previous = {search, params: new URLSearchParams(search)};
  return previous.params.get(key);
}

export function isMuseumCoherentPilotEnabled(search = museumSearch()): boolean {
  const proof = museumOption('museumProof', search);
  if (proof !== null) return proof === 'coherent';
  return museumOption('museumSurfaces', search) === null && museumOption('museumRender', search) === null;
}

// The physical layout, lighting packs and display meshes must agree.
export const museumCollectionStudy = (search = museumSearch()): boolean =>
  isMuseumCoherentPilotEnabled(search) && (museumOption('museumLamps', search) ?? 'collection') === 'collection';

export const museumHallHasCoherentPilot = (hallId: string): boolean =>
  isMuseumCoherentPilotEnabled() && Object.hasOwn(index.halls, hallId);
