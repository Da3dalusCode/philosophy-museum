import {MathUtils,Matrix4,Quaternion,Vector3,type Object3D} from 'three';
import type {MuseumPersonModel} from '../museumPersonModel';
import type {MuseumVisitorPlayer} from '../museumVisitorMotion';
import {armReach} from './actorArms';
import type {Blocking} from './moderatorBlocking';

const {lerp}=MathUtils;
const up=new Vector3(0,1,0),xAxis=new Vector3(1,0,0),zAxis=new Vector3(0,0,1);

export function moderatorArms({scene,root}:MuseumPersonModel,player:MuseumVisitorPlayer) {
  const lip=scene.getObjectByName('Bip01_MUpperLip')!;
  const world=new Quaternion(),palm=new Quaternion(),scratch=new Quaternion();
  const frame=new Matrix4(),basis=new Matrix4();
  const wrist=new Vector3(),finger=new Vector3(),across=new Vector3(),bent=new Vector3();
  const angle=(yaw:number,pitch:number,roll:number)=>{
    finger.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    across.crossVectors(up,finger).normalize();
    palm.setFromRotationMatrix(basis.makeBasis(finger,bent.crossVectors(across,finger),across));
    palm.multiply(scratch.setFromAxisAngle(xAxis,roll));
  };
  function fit(arm:'L'|'R') {
    const {joint,upper,lower,hand,place}=armReach(scene,arm,1);
    const side=arm==='L'?1:-1;
    const fingers=[1,2,3,4].map(i=>[joint('Finger'+i),joint('Finger'+i+'1'),joint('Finger'+i+'2')]);
    const thumb=joint('Finger0'),mid=joint('Finger01'),tip=joint('Finger02');
    const neutral=thumb.quaternion.clone();
    const chain=[upper,lower,hand,thumb,mid,tip,...fingers.flat()];
    player.correct(...chain);
    const rest=chain.map(()=>new Quaternion());
    return (desk:boolean,{raise,gesture,side:guest}:Blocking,reach:number)=>{
      if(reach>0 && reach<1){
        chain.forEach((bone,i)=>rest[i].copy(bone.quaternion));
      }
      const grip=!desk && side<0 && reach<.68;
      const lift=desk && side!==(guest||1)?0:gesture;
      if(reach>0 && reach<1){
        // Let the unoccupied arm swing, then catch the edge of the desk.
        if(grip){
          angle(.28,.11,1.60);
          wrist.set(-.182,1.041,.233);
          place(frame,world,wrist,palm,.08);
          chain.forEach((bone,i)=>rest[i].copy(bone.quaternion));
        }
        angle(-side*.31,-.09,0);
        wrist.set(side*.242,.841+.80*reach*(1-reach),.298);
      }else if(grip){
        // Hold the grille under the lower lip. As the speaker turns, follow
        // the jaw with the wrist and lower the microphone after the cue.
        angle(lerp(.28,.67,raise),lerp(.11,.54,raise),1.60);
        lip.getWorldPosition(wrist).applyMatrix4(frame);
        wrist.add(finger.set(-.045,-.055,.107));
        wrist.sub(finger.set(.0806,.0573,.113).applyQuaternion(palm));
        wrist.lerp(finger.set(-.182,1.041,.233),1-raise);
      }else if(desk){
        angle(side*lerp(-.31,.82,lift),lerp(-.09,.3,lift),-side*2.69*lift);
        wrist.set(side*lerp(.242,.421,lift),lerp(.841,1.087,lift),lerp(.298,.367,lift));
      }else{
        // Keep the captured arm swing until he asks for the floor.
        if(!lift)return;
        chain.forEach((bone,i)=>rest[i].copy(bone.quaternion));
        angle(guest===1?1.01:.29,.35,-2.44);
        wrist.set(guest===1?.492:.322,guest?1.33:1.39,.308);
      }
      place(frame,world,wrist,palm,grip?.08:lift);
      for(let i=0;i<4;i++){
        const [knuckle,middle,end]=fingers[i];
        const fold=grip?.83+.066*i:.092+.045*lift+.012*i;
        knuckle.quaternion.setFromAxisAngle(zAxis,fold);
        if(!grip)knuckle.quaternion.multiply(scratch.setFromAxisAngle(up,side*(1.5-i)*(.027+.041*lift)));
        middle.quaternion.setFromAxisAngle(zAxis,grip?1.42:1.22*fold);
        end.quaternion.setFromAxisAngle(zAxis,grip?.88:.71*fold);
      }
      thumb.quaternion.copy(neutral).multiply(scratch.setFromAxisAngle(zAxis,grip?.68:.23*lift));
      mid.quaternion.setFromAxisAngle(zAxis,grip?.69:.29+.14*lift);
      tip.quaternion.setFromAxisAngle(zAxis,grip?.49:.16);
      if(reach>0 && reach<1)chain.forEach((bone,i)=>bone.quaternion.slerp(rest[i],1-reach));
      else if(!grip&&!desk)chain.forEach((bone:Object3D,i)=>bone.quaternion.slerp(rest[i],1-lift));
    };
  }
  const left=fit('L'),right=fit('R');
  return (desk:boolean,cue:Blocking,reach=Number(desk))=>{
    root.getWorldQuaternion(world);
    frame.copy(root.matrixWorld).invert();
    left(desk,cue,reach);
    right(desk,cue,reach);
  };
}
