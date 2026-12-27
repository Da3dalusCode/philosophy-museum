import {MUSEUM_BUILDING_MANIFEST} from './museumBuildingManifest';

// The auditorium shares only the entrance's x=89 wall, at z=-105.6.
// It ends at z=-84, two metres short of Gallery 01, with no door into it.
// Its only view out is back into the Entrance. A sightline from
// the Entrance into the rest of the building must cross both x=89 and x=5
// within the same four-metre aperture in z [-72, -68]. Even extrapolated to
// the far edge at x=-153 it cannot reach z=-56 (the next gallery band).
// The public exit faces outwards beyond x=129. Keep the entire first band,
// including both ends of its turn, and fail open on any unaudited plan.
const auditedPlan = '883329edb7037b34a5bc7ad97abbe2cebd497029df18b7c4257bc8bea8e9004d';
const auditedNodes = MUSEUM_BUILDING_MANIFEST.source.plan.sha256 === auditedPlan
  ? MUSEUM_BUILDING_MANIFEST.nodes
  : [];
const hiddenFrom = new Set(auditedNodes
  .filter(({bounds}) => bounds.minZ >= -56 && bounds.minX >= -153 && bounds.maxX <= 129)
  .map(({id}) => id));

export const museumEntranceMayBeVisible = (activeNodeId?: string): boolean =>
  activeNodeId === undefined || !hiddenFrom.has(activeNodeId);

// The map lies off the main axis. From Gallery 02 onward even a visitor
// in the transition collar must look through x=47 and x=89, both z=-70±2.
// At the kiosk (x<98), every such ray stays above z=-73. Both screen faces
// end at z=-76.75. Keep both loaded throughout Gallery 01 for the return.
const kioskHiddenFrom = new Set(auditedNodes
  .filter(({bounds}) => bounds.maxX <= 33)
  .map(({id}) => id));

export const museumKioskScreenMayBeVisible = (activeNodeId?: string): boolean =>
  activeNodeId === undefined || (museumEntranceMayBeVisible(activeNodeId) && !kioskHiddenFrom.has(activeNodeId));
