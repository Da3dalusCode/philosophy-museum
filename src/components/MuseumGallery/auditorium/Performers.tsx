import {useContext, useEffect, useLayoutEffect, useMemo, useRef} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import {Group, Mesh, Vector3} from 'three';
import {moderatorSide,type Performance} from '../../../data/museum/museumRehearsal';
import {loadMuseumMotion,loadMuseumPerson} from '../museumPersonModel';
import {CurtainContext} from './useHouseCurtain';
import {stageMotion} from './stageMotion';
import {stageHair} from './stageHair';
import {fitSpectacles} from './spectacles';
import {portraitFor,sculptPortrait} from './portraits';
import {wardrobeFor} from './actorCostume';
import {castKey} from './actorTypes';
import {moderatorBlocking} from './moderatorBlocking';
import {moderatorModel,moderatorMotion} from './moderatorMotion';
import {moderatorDesk} from './moderatorProps';
import type {HouseLighting} from './houseLighting';

async function actor(show:Performance,side:0|1,male:ReturnType<typeof loadMuseumMotion>,lights:HouseLighting) {
  const [role,rig,coat]=show.cast[side].model;
  const {source:name}=portraitFor(role);
  const motion=await (rig==='male'?male:loadMuseumMotion(rig));
  const model=await loadMuseumPerson(name,true,'performer',coat,wardrobeFor(name));
  model.root.name=show.cast[side].name;
  model.detail('near');
  const animate=stageMotion(model,motion,side,name,lights);
  sculptPortrait(model.scene,role);
  const grooming=stageHair(model.head,role);
  const frames=fitSpectacles(model.scene,model.head,role,lights);
  return {root:model.root,animate,dispose(){
    frames();
    grooming();
    model.dispose();
  }};
}

async function moderator(show:Performance,male:ReturnType<typeof loadMuseumMotion>,lights:HouseLighting) {
  const [motion,seated]=await Promise.all([male,loadMuseumMotion('seated-male')]);
  const model=await loadMuseumPerson(moderatorModel,true,'performer','#304944',wardrobeFor(moderatorModel));
  model.root.name=show.moderator.name;
  model.detail('near');
  const host=moderatorMotion(model,[...motion,...seated],lights);
  const desk=moderatorDesk(lights);
  return {root:model.root,desk,animate:host.animate,dispose(){
    host.dispose();
    desk.removeFromParent();
    desk.traverse(mesh=>{
      if(mesh instanceof Mesh){mesh.geometry.dispose();mesh.material.dispose()}
    });
    model.dispose();
  }};
}

type Actor=Awaited<ReturnType<typeof actor>>;
export function Performers({lift,lights}:{lift:{value:number};lights:HouseLighting}) {
  const {show,player,paused,reduce,setCast,raised,changing,staging}=useContext(CurtainContext);
  const cast=castKey(show);
  const blocking=useMemo(()=>moderatorBlocking(show),[show]);
  const group=useRef<Group>(null);
  const actors=useRef<Actor[]>([]);
  const host=useRef<Awaited<ReturnType<typeof moderator>>|null>(null);
  const time=useRef(0);
  const bearing=useRef(new Vector3());
  const still=useRef(0);
  const gl=useThree(s=>s.gl);
  const camera=useThree(s=>s.camera);
  const scene=useThree(s=>s.scene);
  const invalidate=useThree(s=>s.invalidate);
  useEffect(()=>{
    let active=true;
    setCast('loading');
    const male=loadMuseumMotion('male');
    void Promise.allSettled([actor(show,0,male,lights),actor(show,1,male,lights),moderator(show,male,lights)]).then(async results=>{
      const [left,right,chair]=results;
      if(!active || left.status==='rejected' || right.status==='rejected' || chair.status==='rejected'){
        for(const result of results)if(result.status==='fulfilled')result.value.dispose();
        if(active)setCast('failed');
        return;
      }
      // Link against the live scene's lights behind the drape. A separate
      // group keeps a late completion from warming the next cast by mistake.
      const prepared=new Group();
      prepared.add(left.value.root,right.value.root,chair.value.root,chair.value.desk);
      if(gl.extensions.has('KHR_parallel_shader_compile')){
        await gl.compileAsync(prepared,camera,scene).catch(()=>undefined);
      }
      if(!active){
        left.value.dispose();right.value.dispose();chair.value.dispose();
        return;
      }
      actors.current=[left.value,right.value];
      host.current=chair.value;
      group.current!.add(left.value.root,right.value.root,chair.value.root,chair.value.desk);
      setCast('ready');
      invalidate();
    });
    return ()=>{
      active=false;
      actors.current.forEach(person=>person.dispose());
      actors.current=[];
      host.current?.dispose();
      host.current=null;
    };
  },[cast,invalidate,setCast,lights,gl,camera,scene]);
  useLayoutEffect(()=>{
    time.current=-1;
    still.current=0;
    invalidate();
  },[show,staging,reduce,invalidate]);
  useEffect(()=>player?.subscribe(invalidateFrame),[player,invalidate]);
  function invalidateFrame(){invalidate()}
  useFrame(({camera},delta)=>{
    if(!group.current)return;
    group.current.visible=raised||lift.value>0;
    if(!group.current.visible||paused||changing||!host.current)return;
    const state=player?.get();
    const dt=Math.min(delta,.08);
    if(state?.phase==='paused' && time.current===player?.time)return;
    const turn=state?.turn??0;
    const active=state?.phase==='playing'||state?.phase==='paused';
    const line=show.score.lines[turn];
    const elapsed=player?.lineTime??0;
    const speaker=active ? line.side : -1;
    const mouth=speaker<0 ? 0 : parseInt(line.mouth[Math.floor(elapsed*20)]??'0',16)/15;
    time.current=active ? player!.time : time.current+dt;
    const t=state?.phase==='ready'?(lift.value-1)*5.8:state?.phase==='ended'?player!.duration:time.current;
    const {entrance}=show.score;
    host.current.desk.visible=staging==='desk'||staging==='chair';
    const cue=blocking(t,staging==='floor',reduce);
    const last=entrance.breaks[1];
    host.current.desk.userData.seat.position.z=host.current.animate(t,dt,staging,cue,speaker,mouth,reduce,
      entrance.returnAt,last.at+last.duration<entrance.returnAt+4);
    const source=speaker===moderatorSide?host.current:actors.current[speaker];
    if(source?.root.visible){
      const local=camera.worldToLocal(source.root.getWorldPosition(bearing.current));
      player?.faceStage(local.x/Math.max(.01,local.length()));
    }else if(active)player?.faceStage(0);
    const chair=speaker===moderatorSide&&host.current.root.visible?host.current.root.position:undefined;
    actors.current.forEach((person,i)=>person.animate(t,dt,i===speaker,mouth,turn,elapsed,reduce,
      show.directions[turn+1],chair,cue.side===(i?1:-1)?cue.gesture:0,entrance.guests[i]));
    lights.track(actors.current[0].root,actors.current[1].root,host.current.root);
    // Let the last gesture settle, then return to demand rendering.
    still.current=state?.phase==='ended' ? still.current+dt : 0;
    if(raised && state?.phase!=='paused' && still.current<1.2)invalidate();
  });
  return <group ref={group} visible={false}/>;
}
