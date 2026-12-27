import type {MuseumPose, MuseumRuntimeNodeDefinition} from '../../../data/museum/museumWorldTypes';

export const dropV=-16.46;
export const halfDrop=8.72;
const halfDepth=.302;

// Movement lives in plan coordinates (x longitudinal, z transverse).
export function clearOfCurtain(p:MuseumPose,radius:number) {
  return Math.abs(p.x-dropV)>halfDepth+radius+.03 || Math.abs(p.z)>halfDrop+radius+.03;
}
export function withCurtain(node:MuseumRuntimeNodeDefinition,passable:boolean) {
  if(node.kind!=='auditorium' || passable)return node;
  const rail={
    id:node.id+':drop',center:{x:dropV,z:0},size:{width:halfDepth*2,depth:halfDrop*2},rotation:0,
  };
  return {...node,layout:{...node.layout,obstacleColliders:[...node.layout.obstacleColliders,rail]}};
}
