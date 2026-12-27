import {useContext,useEffect,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Group,MathUtils,Quaternion,Vector3} from 'three';
import {centerSeat,house,stageY} from '../../../data/museum/museumAuditorium';
import {loadMuseumMotion,loadMuseumPerson} from '../museumPersonModel';
import {visitorPlayer} from '../museumVisitorMotion';
import {CurtainContext} from './useHouseCurtain';

const guests=[
  ['Female_Adult_05',6,-7,'#444160'],
  ['Male_Adult_08',4,1,'#4f5751'],
  ['Female_Adult_07',4,2,'#773633'],
] as const;

async function prepare(index:number,motion:ReturnType<typeof loadMuseumMotion>){
  const [name,row,number,coat]=guests[index];
  const seat=centerSeat(row,number);
  const clips=await motion;
  const model=await loadMuseumPerson(name,true,'spectator',coat);
  const {root,head}=model;
  root.name='Audience member '+(index+1);
  root.position.set(seat.u,seat.y+.016,seat.v);
  root.rotation.y=Math.PI+seat.yaw;
  root.translateZ(.069);
  model.detail('listener');
  const player=visitorPlayer(model,clips,false);
  player.bind(['sit_chair_idle']);
  player.correct(head);
  const look=new Vector3(),forward=new Vector3(),aim=new Vector3();
  const base=new Quaternion(),parent=new Quaternion(),adjust=new Quaternion();
  let turn=0;
  function pose(t:number,side:number){
    player.begin();
    // Different people hold still for different stretches of the same take.
    const beat=.29*t+2.71*index;
    player.pose('sit_chair_idle',t*(.36+.049*index)+1.17*Math.sin(beat)+2.47+index*6.18,1);
    player.apply(0);
    // Direct the attention in the seated take toward the actual desks.
    // Each person picks up a new speaker at a slightly different pace.
    turn=MathUtils.lerp(turn,side,.22+index*.035);
    look.set(turn*house.lectern,stageY+1.6,house.lecternV);
    root.parent?.localToWorld(look);
    head.getWorldQuaternion(base);
    forward.set(0,1,0).applyQuaternion(base);
    head.getWorldPosition(aim).sub(look).normalize().negate();
    adjust.setFromUnitVectors(forward,aim);
    head.parent!.getWorldQuaternion(parent);
    head.quaternion.slerp(parent.invert().multiply(adjust).multiply(base),.91);
  }
  pose(0,0);
  model.ground(1);
  return {root,pose,dispose:model.dispose};
}

// Spectators share one idle take
// and never keep the demand-rendered room awake on their own.
export function Spectators(){
  const {player,paused,reduce}=useContext(CurtainContext);
  const group=useRef<Group>(null);
  const people=useRef<Awaited<ReturnType<typeof prepare>>[]>([]);
  const clock=useRef(0),sample=useRef(0);
  const invalidate=useThree(s=>s.invalidate);
  useEffect(()=>{
    let active=true;
    const motion=loadMuseumMotion('seated-female');
    guests.forEach((_,i)=>{
      void prepare(i,motion).then(person=>{
        if(!active)return person.dispose();
        people.current.push(person);
        group.current!.add(person.root);
        invalidate();
      }).catch(()=>{ /* A missing guest never holds the curtain. */ });
    });
    return ()=>{
      active=false;
      people.current.forEach(person=>person.dispose());
      people.current=[];
    };
  },[invalidate]);
  useFrame((_,dt)=>{
    if(paused||reduce||player?.get().phase==='paused')return;
    clock.current+=Math.min(dt,.1);
    if(clock.current<sample.current)return;
    sample.current=clock.current+.09;
    const state=player?.get();
    const speaker=state?.phase==='playing' ? player?.line.side : undefined;
    const side=speaker===0 ? -1 : speaker===1 ? 1 : 0;
    for(const person of people.current)person.pose(clock.current,side);
  });
  return <group ref={group}/>;
}
