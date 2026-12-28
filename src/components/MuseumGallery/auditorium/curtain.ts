import type {MuseumPose, MuseumRuntimeNodeDefinition} from '../../../data/museum/museumWorldTypes';

export const dropV=-16.46;
export const halfDrop=8.72;
const halfDepth=.302;
export const floorMark={u:-1.05,v:-14.11};
const podium={width:1.05,depth:1.05};

// Movement lives in plan coordinates (x longitudinal, z transverse).
export function clearOfCurtain(p:MuseumPose,radius:number) {
  return Math.abs(p.x-dropV)>halfDepth+radius+.03 || Math.abs(p.z)>halfDrop+radius+.03;
}
export function clearOfModerator(p:MuseumPose,radius:number) {
  return !!p.auditoriumStorey || Math.abs(p.x-floorMark.v)>podium.width/2+radius+.03 ||
    Math.abs(p.z+floorMark.u)>podium.depth/2+radius+.03;
}
export function withCurtain(node:MuseumRuntimeNodeDefinition,passable:boolean,fromFloor=false) {
  if(node.kind!=='auditorium' || (passable && !fromFloor))return node;
  const rail={
    id:node.id+':drop',center:{x:dropV,z:0},size:{width:halfDepth*2,depth:halfDrop*2},rotation:0,
  };
  const obstacles=[...node.layout.obstacleColliders];
  if(!passable)obstacles.push(rail);
  if(fromFloor)obstacles.push({
    id:node.id+':moderator',center:{x:floorMark.v,z:-floorMark.u},size:podium,rotation:0,
  });
  return {...node,layout:{...node.layout,obstacleColliders:obstacles}};
}
