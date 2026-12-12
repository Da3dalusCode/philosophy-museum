import {MUSEUM_BUILDING_MANIFEST as building} from './museumBuildingManifest';
import type {MuseumWallDefinition} from './museumWorldTypes';

// Only the six full-width connections along the spine. Side doors into
// galleries, turn courts and the two solid end walls keep their headers.
const seams = new Set(building.connections
  .filter(connection => connection.routeRole === 'crosscut')
  .flatMap(({a, b}) => [a, b].map(({nodeId, slotId}) => nodeId + ':' + slotId)));

export function isCrosscutSlot(nodeId: string, slotId: string) {
  return seams.has(nodeId + ':' + slotId);
}

export function isCrosscutLintel(nodeId: string, wall: MuseumWallDefinition) {
  if (!wall.bottom || !wall.openingId) return false;
  // Circulation walls qualify the slot with its node. The Forum uses local ids.
  return nodeId === building.forumNodeId
    ? isCrosscutSlot(nodeId, wall.openingId)
    : seams.has(wall.openingId);
}
