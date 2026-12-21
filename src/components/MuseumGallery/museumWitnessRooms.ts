import {getMuseumHallCatalog} from '../../data/museumCatalog';
import type {DocentStop, DocentTour} from '../../data/museum/museumDocentTours';
import type {MuseumDocentRecording} from '../../data/museum/museumDocentScript';
import {getMuseumRuntimeHallNode} from '../../data/museum/museumBuildingRuntime';
import {getMuseumSupplementalExhibitsForHall} from '../../data/museum/museumSupplementalExhibits';
import {getMuseumAsset} from '../../data/museum/museumAssets';
import type {MuseumExhibitLayout, MuseumNavigationLayout, MuseumPoint, MuseumPose, MuseumSupplementalExhibitLayout} from '../../data/museum/museumWorldTypes';
import {museumRouteViewpoint} from './museumExhibitArrival';
import {circleIntersectsCollider, isValidMuseumPosition} from './museumMovement';
import {museumPointFromWorld} from './museumWorldTransform';

// Metres right and forward in the work's study view. Share the room
// with the waiting group without moving a guest or hiding a person.
// The ordinary, unaccompanied route keeps its existing centre lines.
const withCompany: Record<string, readonly [number,number]> = {
  'ancient-greek': [-1,.06],
  parmenides: [-.14,.1],
  socrates: [-.44,0],
  plato: [.12,0],
  ramanuja: [2.4,.48],
  'shankara-aitareya-bhasya': [1.4,.3],
  'vaiseshika-pramana': [-.7,.1],
  'jain-jambudvipa-moral-geography': [2.2,.38],
  'mahavira-kalpasutra-transmission': [-.9,.1],
  'south-sarva-darsana-compendium': [-.7,.1],
};

// On the two long visits the same work can be approached from several
// different stops. The party stays at the current stop, so the clear side
// of the work depends both on the anchor and on the width of the screen.
function adjustForWaitingGroup(layout:MuseumNavigationLayout, pose:MuseumPose,
  item:MuseumExhibitLayout | MuseumSupplementalExhibitLayout, guests:MuseumPoint[]) {
  const target=item.position;
  const distance=Math.hypot(pose.x-target.x,pose.z-target.z);
  const colliders=[...layout.wallColliders,...layout.obstacleColliders];
  function unobstructed(x:number,z:number,yaw:number,d:number) {
    const c=Math.cos(yaw),s=Math.sin(yaw);
    for (const guest of guests) {
      const dx=guest.x-x,dz=guest.z-z;
      const forward=-dx*s-dz*c;
      if (Math.hypot(dx,dz)<1.09 ||
        (forward>0 && forward<d-.3 && Math.abs(dx*c-dz*s)<.33+.29*forward)) return false;
    }
    if (!isValidMuseumPosition({x,z},layout.playerRadius,layout.bounds,colliders,layout.spatialCells)) return false;
    for (let t=.12;t<d-.55;t+=.16) {
      const p={x:x-s*t,z:z-c*t};
      if (colliders.some(b=>b.id!==item.collider.id && circleIntersectsCollider(p,.08,b))) return false;
    }
    return true;
  }
  if (unobstructed(pose.x,pose.z,pose.yaw,distance)) return;
  function stand(x:number,z:number,minDistance:number,minCosine=.72) {
    const yaw=Math.atan2(x-target.x,z-target.z),d=Math.hypot(x-target.x,z-target.z);
    if (d<minDistance || Math.cos(yaw-pose.yaw)<minCosine || !unobstructed(x,z,yaw,d)) return false;
    pose.x=x;
    pose.z=z;
    pose.yaw=yaw;
    pose.pitch=Math.atan(Math.tan(pose.pitch)*distance/d);
    // From the side, the near corner of the panel's title rises higher
    // than the centre. Leave it room below the tour controls.
    if ('label' in item) {
      const {position,width,height}=item.label;
      const angle=yaw-item.rotationY;
      const near=d-position[2]*Math.cos(angle)-width/2*Math.abs(Math.sin(angle));
      const top=Math.atan2(position[1]+height/2-layout.eyeHeight,near);
      pose.pitch+=Math.min(.08,Math.max(0,top-layout.cameraFov*Math.PI/180*.41-pose.pitch));
    }
    pose.arrival={id:item.id,x,z,yaw};
    return true;
  }
  // Both Epicurean stops leave the same narrow pocket between the group
  // and the wall. Even on phones the clearest view is from beside the guide.
  if (item.id==='epicurean-philodemus-library' && stand(11.65,-8.9,3.7)) return;
  // Look diagonally past the two listeners at the kiln on a narrow phone.
  if (item.id==='vaiseshika-pramana' && distance>6.3 && stand(5.25,3.55,6.5)) return;
  // Elsewhere keep close to the normal reading position. Avoid steep
  // angles and stepping so far forward that the label is cropped.
  // If the audience fills the usual viewing area, look for a closer
  // position between the front of the group and the neighbouring work.
  for (const [minDistance,minCosine] of [[distance-.36,.72],[1.8,.53]]) {
    for (let radius=.2;radius<=5.81;radius+=.2) {
      for (let i=0;i<64;i++) {
        const angle=pose.yaw+i*Math.PI/32;
        if (stand(pose.x+radius*Math.cos(angle),pose.z-radius*Math.sin(angle),minDistance,minCosine)) return;
      }
    }
  }
}

// Derive the cabinet list from the installed works. This also includes
// works in the room that are absent from the hall's main catalogue.
export function witnessRoom(stop: DocentStop, recordings: Record<string,MuseumDocentRecording> = {},
  tour?: DocentTour, aspect=1, party:readonly MuseumPoint[] = []) {
  const hallId = stop.hallId;
  const node = hallId && getMuseumRuntimeHallNode(hallId);
  if (!node || !hallId) return;
  const {layout} = node;
  const hall = getMuseumHallCatalog(hallId);
  const panels = getMuseumSupplementalExhibitsForHall(hallId);
  const installed = [...layout.exhibits,...layout.supplementalExhibits ?? []];
  const anchor = installed.find(work => work.id === stop.id);
  if (!anchor) return;
  const zone = hall.zones.find(zone => zone.id === anchor.zoneId);
  const others = installed.filter(item => item.zoneId === anchor.zoneId && item !== anchor &&
    !(tour?.longVisit && tour.stops.some(other => other.id === item.id)));
  const guests = tour?.longVisit ? party.map(p=>museumPointFromWorld(node,p)) : undefined;
  // Go round the walls in a single direction, starting next to the group.
  const centre = [anchor,...others].reduce((p,{position:q}) =>
    ({x:p.x+q.x/(1+others.length),z:p.z+q.z/(1+others.length)}),{x:0,z:0});
  const bearing = (p:typeof centre) => Math.atan2(p.z-centre.z,p.x-centre.x);
  const turn = (p:typeof centre) => (bearing(p)-bearing(anchor.position)+2*Math.PI)%(2*Math.PI);
  others.sort((a,b) => turn(a.position)-turn(b.position));
  const works = others.flatMap(item => {
    const {id} = item;
    const primary = hall.exhibits.find(item => item.id === id);
    const panel = panels.find(item => item.exhibit.id === id)?.exhibit;
    const object = primary ?? panel;
    const pose = museumRouteViewpoint(layout,id,tour?.longVisit ? aspect : 1);
    if (!object || !pose) return [];
    if (guests) adjustForWaitingGroup(layout,pose,item,guests);
    const step = !tour?.longVisit && withCompany[id];
    if (step) {
      const [right,forward] = step;
      const c=Math.cos(pose.yaw), s=Math.sin(pose.yaw);
      pose.x += right*c-forward*s;
      pose.z -= right*s+forward*c;
      pose.yaw = Math.atan2(pose.x-item.position.x,pose.z-item.position.z);
      pose.pitch += Math.max(0,Math.min(.029,Math.abs(right)*.025-.01));
      pose.arrival = {id,x:pose.x,z:pose.z,yaw:pose.yaw};
    }
    // Some panels use a different picture in their reading drawer.
    const assetId = 'assetId' in item ? item.assetId : item.scene.mediaMounts[0]?.assetId;
    return [{
      id, title:object.displayName, question:object.question, pose,
      asset:assetId ? getMuseumAsset(assetId) : undefined,
      recording:recordings[id] as MuseumDocentRecording | undefined,
    }];
  });
  return {hallId, anchor:stop.id, title:zone?.title ?? stop.title, works};
}

export type WitnessRoom = NonNullable<ReturnType<typeof witnessRoom>>;
export type RoomVisit = {room:WitnessRoom; position:number; playAll?:boolean};
