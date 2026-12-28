import {CatmullRomCurve3,MathUtils,Vector3} from 'three';
import type {Blocking} from './moderatorBlocking';
import {deskMark} from './moderatorProps';

const {clamp,lerp,smoothstep}=MathUtils;
export const guestWalk=5.43, seatedAfter=6.14;

// Sample by distance along the stage, so a footfall lasts the same number
// of metres on a corner as on a straight. Every pose can be sought directly.
function route(points:number[][],duration:number,ramp:number) {
  const path=new CatmullRomCurve3(points.map(([x,z])=>new Vector3(x,0,z)));
  const length=path.getLength();
  const p=new Vector3(),dir=new Vector3();
  return (time:number)=>{
    const t=clamp(time,0,duration);
    const distance=t<ramp ? .5*t*t/ramp : t>duration-ramp
      ? duration-ramp-.5*(duration-t)**2/ramp : t-.5*ramp;
    const fraction=distance/(duration-ramp);
    path.getPointAt(fraction,p);
    path.getTangentAt(fraction,dir);
    const walk=smoothstep(t,0,ramp)*(1-smoothstep(t,duration-ramp,duration));
    return {u:p.x,v:p.z,metres:length*fraction,yaw:Math.atan2(dir.x,dir.z),walk};
  };
}

export function toLectern(side:number,mark:Vector3){
  const s=side?1:-1;
  const sample=route([[8.68*s,-20.28],[6.53*s,-20.26],[4.67*s,-19.93],
    [mark.x+.46*s,mark.z-.86],[mark.x,mark.z]],guestWalk,.42);
  return (t:number)=>{
    const pose=sample(t);
    pose.yaw=lerp(pose.yaw,-s*.464,smoothstep(t,guestWalk-.57,guestWalk));
    return pose;
  };
}

const {u,v}=deskMark;
const aroundDesk=route([[u-.13,-17.52],[-.62,-17.58],[-.99,-17.96],[-1,-18.8],
  [-.64,-19.15],[u-.21,-19.145],[u,v]],3.96,.39);

export function takeChair(time:number,base:Blocking,reduce:boolean,speakingWhileWalking=false) {
  const t=reduce?(time<0?-1:seatedAfter):time;
  const pose=aroundDesk(t-.78);
  const turn=smoothstep(t,0,1);
  // atan2 wraps at the back of the desk. Unwrap for the initial turn
  // only and pivot toward the house as he backs into the chair.
  const sit=smoothstep(t,4.83,seatedAfter);
  const yaw=lerp(0,pose.yaw,turn)*(1-smoothstep(t,4.04,4.99));
  const slide=-.54*smoothstep(t,1,3)*(1-smoothstep(t,4.67,6.04));
  const reach=smoothstep(t,4.25,5.62);
  return {...base,...pose,yaw,slide,sit,reach,onStage:true,
    gait:pose.metres/1.011556,pivot:t>0&&t<.8?t/.8:0,
    raise:speakingWhileWalking?1-smoothstep(t,3.39,4.26):1-smoothstep(t,-.45,.41),gesture:base.gesture*(1-turn+sit),side:t>0&&sit<1?0:base.side};
}
