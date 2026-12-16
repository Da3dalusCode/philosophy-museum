import type {MuseumPose} from './museumWorldTypes';

// Mounted directly on the north face of the first partition. The matching
// print has its own earlier target and remains the address of the reader.
export const treeMount = {x:9.56,y:2.15,z:-9.532};
export const MUSEUM_TREE_VISIT = {
  hallId:'late-antiquity-inheritance', id:'porphyrian-tree-classification',
  title:'Porphyry · The golden tree',
  invitation:'Wake the lion and watch the branches change. Then follow a dog to a fork with three paths.',
  pose:{x:treeMount.x,z:-12.93,yaw:Math.PI,pitch:.124},
} as const;

export function facingGoldenTree(pose:MuseumPose) {
  const dz=treeMount.z-pose.z, dx=pose.x-treeMount.x;
  return dz>.28 && dz<7.6 && Math.abs(dx)<3.8 && Math.abs(pose.pitch)<.88 &&
    Math.cos(pose.yaw)<-.43 && Math.abs(dx+dz*Math.tan(pose.yaw))<1.76;
}

export function treeArrival(pose:MuseumPose,aspect:number):MuseumPose {
  if (pose.arrival || !(aspect>0)) return pose;
  // Short portrait displays leave only the strip between the gallery
  // heading and the touch actions for the faces and ANIMAL engraving.
  const compact=Math.max(0,Math.min(1,(aspect-.54)/.16,(.94-aspect)/.16));
  const widthFit=.27+2.89/aspect;
  const distance=Math.min(7.46,widthFit+(6.54-widthFit)*compact);
  if (distance<=treeMount.z-pose.z) return pose;
  // Allow for the corner of Plotinus’s installation at the east wall.
  const x=9.39;
  return {...pose,x,z:treeMount.z-distance,yaw:Math.PI+Math.atan((treeMount.x-x)/distance),
    pitch:Math.atan2(.43,distance)-.128*Math.min(1,(1.1-aspect)/.33)-.031*compact};
}
