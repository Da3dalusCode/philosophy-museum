import {MathUtils,Quaternion,Vector3,type AnimationClip} from 'three';
import {house,stageY} from '../../../data/museum/museumAuditorium';
import {moderatorSide} from '../../../data/museum/museumRehearsal';
import type {MuseumPersonModel} from '../museumPersonModel';
import {createEyeMotion,visitorPlayer} from '../museumVisitorMotion';
import {dressActor} from './actorCostume';
import type {Staging} from './actorTypes';
import {floorMark} from './curtain';
import {moderatorArms} from './moderatorArms';
import {takeChair} from './entrances';
import {lane,type Blocking} from './moderatorBlocking';
import {deskMark,microphone} from './moderatorProps';
import type {HouseLighting} from './houseLighting';

const {clamp,damp,smoothstep}=MathUtils;
const up=new Vector3(0,1,0),straight=new Quaternion(.5,.5,.5,.5);
export const moderatorModel='Male_Adult_13';

export function moderatorMotion(model:MuseumPersonModel,motion:AnimationClip[],lights?:HouseLighting) {
  const {root,scene,head,expression}=model;
  dressActor(scene,-.46,moderatorModel,lights);
  const bone=(name:string)=>scene.getObjectByName('Bip01_'+name)!;
  const middle=bone('Spine1'),chest=bone('Spine2'),neck=bone('Neck');
  const player=visitorPlayer(model,motion,true);
  player.bind(['idle_breathe','walk','turn_left_90','turn_right_90','sit_table_idle']);
  player.correct(middle,chest,neck,head);
  const hands=moderatorArms(model,player),eyes=createEyeMotion(head,player);
  const hand=bone('R_Hand'),mic=microphone(hand);
  const grip=mic.position.clone(),handle=mic.quaternion.clone();
  const rest=new Vector3(-.331,.808,.53);
  const horizontal=new Quaternion().setFromUnitVectors(up,new Vector3(.91,.084,.4).normalize());
  const deskSpace=new Quaternion(),point=new Vector3();
  // The lowest part of each shoe rolls from heel to toe. During take-up
  // and braking a blend can put the toe through the deck. Follow the
  // measured contact points of this shoe, in the two local bone frames.
  const shoes=['L','R'].map((side,i)=>{
    const foot=bone(side+'_Foot'),toe=bone(side+'_Toe0'),sign=i?1:-1;
    return ()=>{
      toe.updateWorldMatrix(true,false);
      const f=foot.matrixWorld.elements,t=toe.matrixWorld.elements;
      return Math.min(
        f[13]+.102*f[1]-.055*f[5]+sign*.043*f[9],
        f[13]+.101*f[1]-.054*f[5]-sign*.034*f[9],
        f[13]+.103*f[1]+.051*f[5]+sign*.065*f[9],
        t[13]-.007*t[1]-.001*t[5]+sign*.066*t[9],
        t[13]+.030*t[1]-.002*t[5]+sign*.057*t[9],
        t[13]-.033*t[1]-.001*t[5]+sign*.068*t[9],
        t[13]+.082*t[1]+.004*t[5]+sign*.006*t[9],
        t[13]-.044*t[1]+.001*t[5]-sign*.045*t[9],
      );
    };
  });
  const frame=new Quaternion(),temporary=new Quaternion(),target=new Vector3(),origin=new Vector3();
  let previous=-Infinity,prior:Staging='voice',attention=0,notes=0,volume=0;
  const animate=(time:number,dt:number,staging:Staging,cue:Blocking,speaker:number,mouth:number,reduce:boolean,returnAt=0,speakingWhileWalking=false)=>{
    const move=staging==='chair'?takeChair(time-returnAt,cue,reduce,speakingWhileWalking):null;
    if(move)cue=move;
    const sit=move?.sit??Number(staging==='desk');
    const desk=sit===1,floor=staging==='floor';
    root.visible=!!move||desk||floor||(staging==='walk'&&cue.onStage);
    if(!root.visible){previous=-Infinity;return 0}
    const reset=time<previous||time-previous>.3||prior!==staging;
    prior=staging;
    previous=time;
    mic.visible=!!move||!desk;
    const t=reduce?0:time+6;

    const {walk,pivot,side,gesture}=cue;
    const speaking=speaker===moderatorSide;
    const voice=speaking?mouth:0;
    volume=reduce?0:damp(volume,voice,6.8,reset?5:dt);
    if(move && !desk)root.position.set(move.u,stageY-.002-sit*.003,move.v);
    else if(desk)root.position.set(deskMark.u,stageY-.005,deskMark.v);
    else if(floor)root.position.set(floorMark.u,house.bowl-.002,floorMark.v);
    else root.position.set(cue.u,stageY-.002,lane);
    root.rotation.y=desk?0:cue.yaw;
    player.begin();
    if(sit){
      player.pose('idle_breathe',t*.74,1-sit);
      player.pose('sit_table_idle',t*.33,sit);
    }
    else if(pivot){
      const clip=pivot>0?'turn_right_90':'turn_left_90';
      const phase=Math.abs(pivot);
      const blend=smoothstep(phase,0,.16)*(1-smoothstep(phase,.84,1));
      player.pose('idle_breathe',t*.74,1-blend);
      player.pose(clip,phase*player.actions[clip].getClip().duration,blend);
    }else{
      player.pose('idle_breathe',t*.74,1-walk);
      player.pose('walk',cue.gait,walk);
    }
    player.apply(0);
    if(!desk && (walk||pivot||sit)){
      const floorY=(floor?house.bowl:stageY)+root.parent!.matrixWorld.elements[13];
      root.position.y+=floorY-Math.min(shoes[0](),shoes[1]());
      // The toe rolls further on the outward turn than on the return.
      if(pivot<0)root.position.y+=.0016*Math.sin(Math.PI*pivot)**2;
    }

    // From the desk or the stalls, follow the person who has the floor.
    // During welcomes, turn to the guest on their name, then back to the house.
    const listener=speaker===0?-1:speaker===1?1:0;
    const facing=root.rotation.y;
    const guest=listener||side;
    const bearing=Math.atan2(guest*2.22-root.position.x,house.lecternV-.516-root.position.z);
    const toward=Math.atan2(Math.sin(bearing-facing),Math.cos(bearing-facing));
    const drift=.15*Math.sin(.51*t)+.098*Math.sin(.16*t);
    const audience=clamp(drift-facing,-.88,.88);
    const focus=reduce?-.14:listener?clamp(toward,-1.54,1.54):
      MathUtils.lerp(audience,clamp(toward,-1.28,1.28),side?.86*gesture:0);
    const glance=desk&&listener&&!reduce?.55*smoothstep(Math.sin(.31*t),.81,1):0;
    // A handover may reverse his sightline while he is turning on the
    // floor, or interrupt a glance at the notes. Let the chin catch up.
    attention=reset||reduce?focus:attention+clamp(damp(0,focus-attention,5.9,dt),-3.3*dt,3.3*dt);
    notes=reset||reduce?glance:damp(notes,glance,8,dt);
    const gaze=desk?attention:(1-.79*walk*(move?1:1-cue.raise))*attention;
    const nod=reduce?0:.049*gesture+.023*volume+.014*Math.sin(t*1.18);
    middle.rotateX(gaze*.18);
    middle.rotateZ(.019+.028*volume+.72*sit*(1-sit));
    chest.rotateX(gaze*.25);
    neck.rotateX(gaze*.22);
    root.getWorldQuaternion(frame);
    head.parent!.getWorldQuaternion(temporary);
    head.quaternion.copy(temporary.invert()).multiply(frame)
      .multiply(temporary.setFromAxisAngle(up,gaze*.91)).multiply(straight);
    head.rotateZ((floor?.102:.19)+nod+notes);
    const elevation=listener&&!reduce?(floor?.26:desk?.17:.02):-.052;
    target.set(Math.sin(gaze),elevation-notes,Math.cos(gaze)).multiplyScalar(4).applyQuaternion(frame);
    eyes(target.add(head.getWorldPosition(origin)),1,.31);
    hands(desk||move?.reach===1,cue,move?.reach??Number(desk));
    // Put the portable microphone beside the notes as the desk mic takes over.
    // Keep it attached to the same object for rewinds and staging changes.
    mic.position.copy(grip);
    mic.quaternion.copy(handle);
    if(move && move.reach>0){
      const release=smoothstep(move.sit,.32,.96);
      // The grille and butt both touch the desk. Root height varies while
      // his feet are planted and his weight transfers onto the cushion.
      rest.y=stageY-root.position.y+.804;
      hand.worldToLocal(root.localToWorld(point.copy(rest)));
      mic.position.lerp(point,release);
      hand.getWorldQuaternion(deskSpace).invert().multiply(frame).multiply(horizontal);
      mic.quaternion.slerp(deskSpace,release);
    }
    const blink=(t+.34*Math.sin(.69*t))%3.94;
    const lids=reduce?0:smoothstep(blink,0,.079)*(1-smoothstep(blink,.092,.207));
    expression.set(lids,.09+.157*gesture+.078*volume,voice*.73);
    player.raiseBrows(.002*gesture+.0016*volume);
    model.ground(1);
    return move?.slide??0;
  };
  return {animate,dispose(){
    mic.geometry.dispose();
    mic.material.dispose();
  }};
}
