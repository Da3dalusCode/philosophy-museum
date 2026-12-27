import type {DocentTour} from '../../data/museum/museumDocentTours';
import type {MuseumPose, MuseumRuntimeNodeDefinition} from '../../data/museum/museumWorldTypes';
import {getMuseumRuntimeHallNode, getMuseumRuntimeNode} from '../../data/museum/museumBuildingRuntime';
import {MUSEUM_BUILDING_MANIFEST} from '../../data/museum/museumBuildingManifest';
import {museumPoseFromWorld} from './museumWorldTransform';
import {isValidMuseumPosition} from './museumMovement';

type Node = MuseumRuntimeNodeDefinition;
export type TourArrival = {targetNode: Node; arrival: MuseumPose};

export function tourRecordingKey(tour: DocentTour, index: number) {
  if (tour.longVisit) return tour.id+'-'+String(index).padStart(2,'0');
  if (!index) return 'intro-'+tour.id;
  const id = tour.stops[index-1].id;
  return tour.continuous ? tour.id+'-'+id : id;
}

export function tourNode(tour: DocentTour, index: number) {
  if (!index && tour.continuous) return getMuseumRuntimeNode(MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId);
  return getMuseumRuntimeHallNode(tour.stops[index-1]?.hallId ?? tour.hallId);
}

export function tourIncludes(tour: DocentTour, node: Node) {
  if (!tour.continuous) return node.publicHallId === tour.hallId;
  return node.kind === 'entrance' || node.id === 'crossing:band-01' ||
    tour.stops.some(stop => stop.hallId && stop.hallId === node.publicHallId);
}

// Visitors can step into the auditorium from reception while the group
// waits on its route. Rejoining still targets the group's original position.
export function canKeepTourSession(tour: DocentTour, node: Node) {
  return tourIncludes(tour,node) || (node.kind === 'auditorium' && Boolean(tour.continuous));
}

// Movement and interaction both use the current room's coordinates. The
// transient reader target has a position and heading of its own.
export function localTourView(node: Node, world: MuseumPose): MuseumPose {
  const pose = museumPoseFromWorld(node,world);
  if (world.arrival) pose.arrival = {id:world.arrival.id,x:pose.x,z:pose.z,yaw:pose.yaw};
  return pose;
}

// Only explicit skips, rejoining, and reduced motion can change rooms in
// one frame. Normal walks always use the same doorway test as free walking.
export function findTourArrival(tour: DocentTour, index: number, goal: MuseumPose, walking: boolean): TourArrival | undefined {
  const target = tourNode(tour,index);
  const nodes = walking && index
    ? [tourNode(tour,index-1), getMuseumRuntimeNode('crossing:band-01'), target]
    : [target];
  for (const node of nodes) {
    if (!node) continue;
    const p = localTourView(node,goal);
    const {playerRadius,bounds,wallColliders,obstacleColliders,spatialCells} = node.layout;
    if (!isValidMuseumPosition(p,playerRadius,bounds,[...wallColliders,...obstacleColliders],spatialCells)) continue;
    // The doorway is shared by two collision layouts. In their overlap
    // choose the one on the visitor's actual side of the threshold.
    if (walking && node.entrances.some(({position,inwardNormal,transitionBounds}) => {
      const dx=p.x-position.x, dz=p.z-position.z;
      return Math.abs(dx)<=transitionBounds.size.width/2 && Math.abs(dz)<=transitionBounds.size.depth/2 &&
        dx*inwardNormal.x+dz*inwardNormal.z<0;
    })) continue;
    return {targetNode:node,arrival:p};
  }
}

const bookmark = 'philosophy-atlas.museum.tour.';

// Store a stable exhibit ID, never time in an audio file that may change.
// Re-enter at the beginning of a thought, with its experiment reset.
export function readTourBookmark(tour: DocentTour) {
  try {
    const id = localStorage.getItem(bookmark+tour.id);
    return tour.stops.findIndex(stop=>stop.id===id)+1;
  } catch { return 0; }
}

export function saveTourBookmark(tour: DocentTour,index: number) {
  if (!tour.continuous) return;
  try {
    const stop = tour.stops[index-1];
    if (stop) localStorage.setItem(bookmark+tour.id,stop.id);
    else localStorage.removeItem(bookmark+tour.id);
  } catch { /* The chapter list also works without storage. */ }
}
