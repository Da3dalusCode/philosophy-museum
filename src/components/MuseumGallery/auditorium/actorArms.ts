import {MathUtils, Matrix4, Quaternion, Vector3, type Object3D} from 'three';
import type {Gesture, StageDirection} from './actorTypes';

const {smoothstep, lerp} = MathUtils;
const up = new Vector3(0,1,0), rollAxis = new Vector3(1,0,0), curlAxis = new Vector3(0,0,1);

// Work in the frame of the furniture (or the moving actor). Keep the wrist
// reachable and solve both segments without stretching either bone.
export function armReach(scene:Object3D,arm:'L'|'R',scale:number) {
  const joint=(n:string)=>scene.getObjectByName('Bip01_'+arm+'_'+n)!;
  const upper=joint('UpperArm'), lower=joint('Forearm'), hand=joint('Hand');
  const a=scale*lower.position.length(), b=scale*hand.position.length();
  const side=arm==='L'?1:-1;
  const shoulder = new Vector3(), elbow = new Vector3(), pole = new Vector3();
  const reach = new Vector3(), upperX = new Vector3(), lowerX = new Vector3(), normal = new Vector3();
  const across = new Vector3(), point=new Vector3(), basis = new Matrix4();
  const first = new Quaternion(), second = new Quaternion(), rotation = new Quaternion();

  function place(frame:Matrix4,world:Quaternion,wrist:Vector3,palm:Quaternion,weight:number) {
    upper.getWorldPosition(shoulder).applyMatrix4(frame);
    reach.copy(wrist).sub(shoulder);
    const d=MathUtils.clamp(reach.length(),Math.abs(a-b)+.01,a+b-.006);
    reach.normalize();
    pole.set(side*(.24+.22*weight),-1,-.48);
    pole.addScaledVector(reach,-pole.dot(reach)).normalize();
    const run=(d*d+a*a-b*b)/(2*d);
    elbow.copy(shoulder).addScaledVector(reach,run).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-run*run)));
    point.copy(shoulder).addScaledVector(reach,d);
    upperX.copy(elbow).sub(shoulder).normalize();
    lowerX.copy(point).sub(elbow).normalize();
    normal.crossVectors(lowerX,upperX).normalize();
    first.setFromRotationMatrix(basis.makeBasis(upperX,across.crossVectors(normal,upperX),normal));
    second.setFromRotationMatrix(basis.makeBasis(lowerX,across.crossVectors(normal,lowerX),normal));
    hand.quaternion.copy(rotation.copy(second).invert().multiply(palm));
    lower.quaternion.copy(rotation.copy(first).invert().multiply(second));
    upper.parent!.getWorldQuaternion(rotation);
    upper.quaternion.copy(rotation.invert().multiply(world).multiply(first));
  }
  return {upper,lower,hand,joint,place};
}

// Positions in metres from the lectern centre. Turn the thumb up before
// opening the palm. Keep the elbow on the same side of the ribcage.
type Pose = {
  hand:'inside'|'outside'|'pair';
  x:number; height:number; z:number;
  across:number; lift:number; roll:number; curl:number;
  rise:number; fall:number;
};
const poses:Record<Gesture,Pose> = {
  offer:    {hand:'inside',  x:.38, height:1.425,z:-.235,across:.6,  lift:.27,roll:2.81,curl:.16,rise:.66,fall:.81},
  question: {hand:'outside', x:.34, height:1.455,z:-.226,across:.27, lift:.56,roll:2.39,curl:.21,rise:.59,fall:.74},
  weigh:    {hand:'pair',    x:.37, height:1.442,z:-.23, across:.27, lift:.29,roll:2.76,curl:.19,rise:.71,fall:.84},
  heart:    {hand:'outside', x:.144,height:1.427,z:-.29, across:-1.5,lift:.51,roll:1.55,curl:.09,rise:.55,fall:.81},
  cut:      {hand:'inside',  x:.265,height:1.449,z:-.194,across:.21, lift:.16,roll:.38, curl:.05,rise:.39,fall:.56},
  pinch:    {hand:'inside',  x:.242,height:1.464,z:-.29, across:-.07,lift:1.03,roll:1.76,curl:.54,rise:.49,fall:.64},
  count:    {hand:'outside', x:.245,height:1.471,z:-.266,across:-.19,lift:1.13,roll:1.77,curl:.88,rise:.5,fall:.67},
  sweep:    {hand:'outside', x:.501,height:1.437,z:-.238,across:1.01,lift:.34,roll:2.32,curl:.16,rise:.79,fall:.98},
  both:     {hand:'pair',    x:.411,height:1.474,z:-.29, across:.12, lift:.52,roll:1.64,curl:.13,rise:.67,fall:.91},
};

export function actorArms(scene:Object3D, sign:number, scale:number,palmOffset=0) {
  const wrist = new Vector3();
  const across = new Vector3(), finger = new Vector3(), bent = new Vector3();
  const basis = new Matrix4(), third = new Quaternion();
  const rotation = new Quaternion(), frame = new Matrix4();

  function fit(arm:'L'|'R') {
    const {joint,place}=armReach(scene,arm,scale);
    const side=arm==='L'?1:-1;
    const inside=side===-sign;
    const fingers = [1,2,3,4].map(i=>[joint('Finger'+i),joint('Finger'+i+'1'),joint('Finger'+i+'2')]);
    const thumb=joint('Finger0'), thumbMid=joint('Finger01'), thumbTip=joint('Finger02');
    const thumbBase=thumb.quaternion.clone();

    return (world:Quaternion, gesture:Gesture, weight:number, travel:number, variation:number)=>{
      const p=poses[gesture];
      if(p.hand!=='pair' && p.hand!==(inside?'inside':'outside'))weight=0;
      // The second palm trails the first, then settles below it.
      if(p.hand==='pair' && !inside)weight*=.55+.45*weight;
      const balance=gesture==='weigh' ? (inside?1:-1)*Math.cos(travel*5) :
        gesture==='both'&&!inside ? -.64 : 0;
      const settle=.011*smoothstep(travel,.65,1);
      // The wrist clears the raised book stop, the fingertips rest on
      // leather. Pull back through the arc to miss the reading lamp.
      const spread=p.x+variation*.025+.018*sign-(gesture==='sweep'?.27*(1-travel):0);
      const arc=weight*(1-weight);
      wrist.set(side*lerp(inside?.206:.234,spread,weight),
        lerp(1.167+(scale-1.027)*.08+palmOffset,p.height+variation*.026+balance*.066-settle,weight)+arc*.08,
        lerp(-.305,p.z,weight)-arc*.157);
      // The palm turns after the elbow moves, and folds in before landing.
      const open=weight-.53*arc;
      const yaw=side*lerp(-.15,p.across,open);
      const pitch=lerp(-.105,p.lift+.11*variation+.12*balance,open);
      finger.set(Math.sin(yaw)*Math.cos(pitch), Math.sin(pitch), Math.cos(yaw)*Math.cos(pitch));
      across.crossVectors(up,finger).normalize();
      third.setFromRotationMatrix(basis.makeBasis(finger,bent.crossVectors(across,finger),across));
      third.multiply(rotation.setFromAxisAngle(rollAxis,-side*open*p.roll));
      place(frame,world,wrist,third,weight);

      for(let i=0;i<4;i++){
        const [knuckle, middle, tip]=fingers[i];
        const curl=gesture==='count'&&i===0?.03:p.curl+i*.054;
        const fold=lerp(.107,curl,open);
        knuckle.quaternion.setFromAxisAngle(curlAxis,fold);
        knuckle.quaternion.multiply(rotation.setFromAxisAngle(up,side*(1.5-i)*(.033+.052*weight)));
        middle.quaternion.setFromAxisAngle(curlAxis,fold*1.28);
        tip.quaternion.setFromAxisAngle(curlAxis,fold*.63);
      }
      const pinch=gesture==='pinch'?weight:0;
      thumb.quaternion.copy(thumbBase).multiply(rotation.setFromAxisAngle(curlAxis,.19*weight+.28*pinch));
      thumbMid.quaternion.setFromAxisAngle(curlAxis,.22+.26*weight+.18*pinch);
      thumbTip.quaternion.setFromAxisAngle(curlAxis,.16+.15*weight);
    };
  }

  const left=fit('L'),right=fit('R');
  let last:Gesture='offer', lift=0, path=0, inflection=0;
  return (origin:Vector3, world:Quaternion, elapsed:number, score:StageDirection, turn:number, active:boolean, delta:number)=>{
    frame.makeRotationFromQuaternion(world).setPosition(origin).invert();
    let gesture:Gesture='offer', strongest=0, travel=0, variation=0;
    if(active && score.gestures)for(const [peak,kind,hold=.34] of score.gestures){
      const p=poses[kind], t=elapsed-peak;
      const speed=(sign>0?.94:1.05)+.066*Math.sin(peak+turn*3.51);
      const start=-speed*p.rise, end=hold+speed*p.fall;
      if(t<=start || t>=end)continue;
      const weight=smoothstep(t,start,0)*(1-smoothstep(t,hold,end));
      if(weight>strongest){
        strongest=weight; gesture=kind;
        variation=Math.sin(1.71*turn+peak*3.13);
        travel=smoothstep(t,start,hold+.22);
      }
    }
    // A short interruption can cut across a held beat. Ease out the
    // unfinished movement. A seek or reduced motion resets it at once.
    if(!strongest && lift>0 && delta<.3){
      gesture=last;
      strongest=Math.max(0,lift-1.94*delta);
      travel=path;
      variation=inflection;
    }
    last=gesture; lift=strongest; path=travel; inflection=variation;
    left(world,gesture,strongest,travel,variation);
    right(world,gesture,strongest,travel,variation);
  };
}
