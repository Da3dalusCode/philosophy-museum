import {useContext, useEffect, useRef} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import {Group, Vector3} from 'three';
import {moderatorSide,type Performance} from '../../../data/museum/museumRehearsal';
import {loadMuseumMotion,loadMuseumPerson} from '../museumPersonModel';
import {CurtainContext} from './useHouseCurtain';
import {stageMotion} from './stageMotion';

async function actor(show:Performance,side:0|1) {
  const [name,rig,coat]=show.cast[side].model;
  const motion=await loadMuseumMotion(rig);
  const model=await loadMuseumPerson(name,true,'performer',coat);
  model.root.name=show.cast[side].name;
  model.detail('near');
  return {root:model.root,animate:stageMotion(model,motion,side),dispose:model.dispose};
}

type Actor=Awaited<ReturnType<typeof actor>>;
export function Performers({lift}:{lift:{value:number}}) {
  const {show,player,paused,reduce,setCast,raised}=useContext(CurtainContext);
  const group=useRef<Group>(null);
  const actors=useRef<Actor[]>([]);
  const time=useRef(0);
  const bearing=useRef(new Vector3());
  const still=useRef(0);
  const invalidate=useThree(s=>s.invalidate);
  useEffect(()=>{
    let active=true;
    setCast('loading');
    void Promise.allSettled([actor(show,0),actor(show,1)]).then(results=>{
      const pair=results.flatMap(r=>r.status==='fulfilled'?[r.value]:[]);
      if(!active || pair.length!==2){
        pair.forEach(person=>person.dispose());
        if(active)setCast('failed');
        return;
      }
      actors.current=pair;
      pair.forEach(person=>group.current!.add(person.root));
      setCast('ready');
      invalidate();
    });
    return ()=>{
      active=false;
      actors.current.forEach(person=>person.dispose());
      actors.current=[];
    };
  },[show,invalidate,setCast]);
  useEffect(()=>player?.subscribe(invalidateFrame),[player,invalidate]);
  function invalidateFrame(){invalidate()}
  useFrame(({camera},delta)=>{
    if(!group.current)return;
    group.current.visible=raised||lift.value>0;
    if(!group.current.visible||paused)return;
    const state=player?.get();
    const dt=Math.min(delta,.08);
    if(state?.phase==='paused' && time.current===player?.time)return;
    const turn=state?.turn??0;
    const active=state?.phase==='playing'||state?.phase==='paused';
    const line=show.score.lines[turn];
    const elapsed=player?.lineTime??0;
    const speaker=active && line.side!==moderatorSide ? line.side : -1;
    const mouth=speaker<0 ? 0 : parseInt(line.mouth[Math.floor(elapsed*20)]??'0',16)/15;
    time.current=active ? player!.time : time.current+dt;
    if(speaker>=0 && actors.current[speaker]){
      const local=camera.worldToLocal(actors.current[speaker].root.getWorldPosition(bearing.current));
      player?.faceStage(local.x/Math.max(.01,local.length()));
    }else if(active)player?.faceStage(0);
    actors.current.forEach((person,i)=>person.animate(time.current,dt,i===speaker,mouth,turn,elapsed,reduce,show.directions[turn+1]));
    // Let the last gesture settle, then return to demand rendering.
    still.current=state?.phase==='ended' ? still.current+dt : 0;
    if(raised && state?.phase!=='paused' && still.current<1.2)invalidate();
  });
  return <group ref={group} visible={false}/>;
}
