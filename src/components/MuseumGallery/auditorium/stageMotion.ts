import {MathUtils, Quaternion, Vector3, type AnimationClip} from 'three';
import {house,stageY} from '../../../data/museum/museumAuditorium';
import type {MuseumPersonModel} from '../museumPersonModel';
import {createEyeMotion,visitorPlayer} from '../museumVisitorMotion';
import {dressActor} from './actorCostume';
import {actorArms} from './actorArms';
import type {StageDirection} from './actorTypes';

const {damp, smoothstep, clamp} = MathUtils;
const up=new Vector3(0,1,0), straight=new Quaternion(.5,.5,.5,.5);
const silent:StageDirection={};
const pulse=(time:number,length:number)=>time>0 && time<length?Math.sin(Math.PI*time/length)**2:0;

export function stageMotion(model:MuseumPersonModel,motion:AnimationClip[],side:0|1) {
  const sign=side ? 1 : -1;
  const {root,head,scene,expression}=model;
  const scale=side?1.054:1.027;
  const lectern=new Vector3(sign*house.lectern,stageY,house.lecternV);
  const angle=new Quaternion().setFromAxisAngle(up,-sign*.31);
  root.position.set(0,-.002,-.542).applyQuaternion(angle).add(lectern);
  root.rotation.y=-sign*.464;
  root.scale.setScalar(scale);
  dressActor(scene,sign);

  const joint=(n:string)=>scene.getObjectByName('Bip01_'+n)!;
  const middle=joint('Spine1'), chest=joint('Spine2'), neck=joint('Neck');
  const player=visitorPlayer(model,motion,false);
  player.bind(['idle_breathe']);
  player.correct(middle,chest,neck,head);
  const hands=actorArms(scene,sign,scale);
  const eyes=createEyeMotion(head,player);
  const origin=new Vector3(), target=new Vector3();
  const world=new Quaternion(), frame=new Quaternion(), parent=new Quaternion();
  const lip=joint('MUpperLip'), lipBase=lip.position.clone();
  const cheeks=['L','R'].map(prefix=>{
    const corner=joint(prefix+'MouthCorner');
    const brow=joint(prefix+'InnerEyebrow'), outer=joint(prefix+'OuterEyebrow');
    return {corner,brow,outer,base:corner.position.clone(),inner:brow.position.x,end:outer.position.x};
  });
  const centre=joint('MMiddleEyebrow'), browBase=centre.position.x;
  let attention=1, down=0, torso=.8, drive=0, volume=0, emphasis=0;
  let previous=-1;

  return (time:number,dt:number,talking:boolean,mouth:number,turn:number,elapsed:number,reduce:boolean,
          score:StageDirection=silent)=>{
    const reset=previous<0||time<previous||time-previous>.3;
    previous=time;
    const delta=reset?5:dt;
    const t=reduce?0:time*(side?.907:1.041)+(side?3.51:.73);
    const voice=talking?clamp(mouth,0,1):0;
    let focus=talking ? score.focus??'partner' : score.listeningFocus??'partner';
    if(talking && score.looks)for(const [at,look] of score.looks)if(elapsed>=at)focus=look;
    let nod=0, doubt=0, consider=0, agree=0, accent=0;
    if(!reduce && !talking && score.replies)for(const [at,kind] of score.replies){
      const d=elapsed-at;
      if(kind==='agree'){
        agree=pulse(d,1.36);
        nod+=pulse(d,.54)+.54*pulse(d-.47,.44);
      }else if(kind==='nod')nod+=pulse(d,.59);
      else if(kind==='consider')consider=pulse(d,1.75);
      else doubt=pulse(d,1.35);
    }
    if(!reduce && talking && score.gestures)for(const [at] of score.gestures){
      accent=Math.max(accent,pulse(elapsed-at+.49,.96));
    }
    const warm=score.tone==='warm'&&talking;
    const firm=score.tone==='firm'&&talking;
    const curious=score.tone==='curious'&&talking;
    const quiet=score.tone==='quiet'&&talking;
    // A considered reply briefly breaks eye contact. An objection keeps it.
    const away=consider*(side?.46:.72);
    const gaze=focus==='partner'?1-away:focus==='house'?0:.23;
    attention=damp(attention,gaze,5.5,delta);
    down=damp(down,focus==='down'?1:.83*consider,4.9,delta);
    torso=damp(torso,attention,3.4,delta);
    drive=damp(drive,talking?1:0,4.1,delta);
    volume=damp(volume,voice,8,delta);
    emphasis=damp(emphasis,volume,4,delta);

    // The hips and planted feet come from one quiet take. The spine
    // carries the argument toward the other lectern, or out to the stalls.
    player.begin();
    player.pose('idle_breathe',t*.88+.25*Math.sin(.61*t),1);
    player.apply(0);
    root.parent!.getWorldQuaternion(world);
    frame.copy(world).multiply(angle);
    const weight=reduce?0:.032*Math.sin(.47*t)+.03*Math.sin(.84*t+.4)+.029*sign*(drive-.5);
    const lean=.063+(reduce?0:.085*emphasis+.039*accent+.077*down+.017*Math.sin(1.16*t)-.065*doubt+.032*agree);
    const twist=-sign*(.355*torso-.136);
    // In this Biped hierarchy the thighs also descend from Spine.
    // Start the weight shift one joint higher to leave both shoes planted.
    middle.rotateY(weight*1.36);
    middle.rotateX(twist*.39);
    middle.rotateZ(.83*lean);
    chest.rotateX(twist*.61);
    chest.rotateZ(.32*lean);
    neck.rotateX(-sign*(.49*attention-.176));
    neck.rotateZ(.13*down+.043*nod);

    // Aim at a real seat section or the other actor. The eyes lead,
    // then the chin catches up, with a little asymmetry on a challenge.
    const section=.156+.22*Math.sin(.67*turn+.3*sign);
    const bearing=-sign*(section*(1-attention)+1.567*attention);
    const small=reduce?0:.027*Math.sin(1.17*t)+.014*Math.sin(2.27*t);
    const yaw=bearing+sign*.093*attention+small+.06*doubt;
    const dip=.157+.53*down+.136*nod+.061*accent+(quiet?.035:0)-.056*doubt;
    head.parent!.getWorldQuaternion(parent);
    head.quaternion.copy(parent.invert()).multiply(world).multiply(parent.setFromAxisAngle(up,yaw)).multiply(straight);
    head.rotateZ(dip+small+(reduce?0:.048*(volume-emphasis)));
    head.rotateY(sign*(.031+.127*doubt+.065*consider+.025*agree)+small);
    const eyeYaw=bearing-sign*clamp(gaze-attention,-.16,.16);
    target.set(Math.sin(eyeYaw),.024-.011*sign*attention-down*.88,Math.cos(eyeYaw)).multiplyScalar(4.32).applyQuaternion(world);
    eyes(target.add(head.getWorldPosition(origin)),1,.31);
    root.parent!.localToWorld(origin.copy(lectern));
    hands(origin,frame,elapsed,score,turn,talking&&!reduce,reduce?5:delta);

    // The opening follows the recorded amplitude directly. Slower cheeks
    // and quicker lip corners distinguish the attack from the release.
    const blinkClock=t+.41*Math.sin(.79*t)+.72*Math.sin(.28*t);
    const blink=blinkClock%(side?3.97:3.33);
    const lids=reduce?0:smoothstep(blink,0,.078)*(1-smoothstep(blink,.098,.208));
    const smile=.054+.117*agree+(warm?.165:0)+.062*emphasis;
    expression.set(Math.max(lids,.095*consider+.11*doubt),smile,.73*voice);
    const brow=(curious?.003:firm?-.0018:0)+.0034*accent+.002*emphasis+.0015*agree;
    centre.position.x=browBase+brow;
    const press=voice-volume;
    lip.position.copy(lipBase);
    lip.position.x+=.0024*voice;
    lip.position.y+=.0023*press;
    for(let i=0;i<2;i++){
      const {corner,brow:inner,outer,base,inner:start,end}=cheeks[i];
      const challenge=i===side?doubt:-doubt*.48;
      inner.position.x=start+brow+.004*challenge;
      outer.position.x=end+.74*brow+.004*challenge;
      corner.position.copy(base);
      corner.position.z+=(i?-1:1)*(.0035*press-.0018*voice);
      corner.position.x+=.0015*voice-.002*challenge;
    }
    model.ground(1);
  };
}
