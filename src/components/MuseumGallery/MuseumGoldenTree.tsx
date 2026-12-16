import {useCallback, useEffect, useLayoutEffect, useMemo} from 'react';
import {useFrame, useThree, type ThreeEvent} from '@react-three/fiber';
import {Vector3} from 'three';
import {MUSEUM_TREE_VISIT as visit,treeMount} from '../../data/museum/museumTreeGeometry';
import {useAtriumMotion} from './museumAtriumMotion';
import {registerMuseumInstrument, updateMuseumInstrument, type InstrumentAction} from './museumInstrumentExperience';
import {createTreeMotion, makeGoldenTree} from './museumGoldenTreeMechanism';
import {guidedSequence, mountLongDisplay} from './museumLongVisitDisplays';
import type {MuseumDocentFrame} from './museumDocentFrame';

type Props = {
  anchor:{x:number; z:number};
  active:boolean;
  running:boolean;
  touring?:boolean;
  tour?:MuseumDocentFrame;
  reduced:boolean;
  compact:boolean;
  open:()=>void;
};

export default function MuseumGoldenTree({anchor,active,running,touring,tour,reduced,compact,open}:Props) {
  const clock=useAtriumMotion();
  const invalidate=useThree(state=>state.invalidate);
  const model=useMemo(()=>makeGoldenTree(true),[]);
  const state=useMemo(()=>({
    motion:createTreeMotion(),local:new Vector3(),direction:new Vector3(),last:-1,allowed:false,
  }),[]);
  useEffect(()=>()=>model.dispose(),[model]);
  useEffect(()=>{
    let frame=requestAnimationFrame(function prepare(){
      if (!model.prepare()) frame=requestAnimationFrame(prepare);
      else invalidate();
    });
    return ()=>cancelAnimationFrame(frame);
  },[model,invalidate]);
  const command=useCallback((action:InstrumentAction)=>{
    if (!state.allowed || !running || touring || (action!=='play' && action!=='right')) return;
    state.motion.advance(action==='right');
    if (reduced) state.motion.tick(0,true);
    model.sample(state.motion);
    state.last=-1;
    invalidate();
  },[state,model,invalidate,running,reduced,touring]);
  useLayoutEffect(()=>{
    state.last=-1;
    if (active && tour?.tourId==='first') return mountLongDisplay('first-19',()=>model.group.visible);
    if (active && !touring) return registerMuseumInstrument(visit.id,command);
  },[active,state,command,touring,tour,model]);
  useLayoutEffect(()=>{
    state.motion.reset();
    state.allowed=false;
    if (model.group.visible) model.sample(state.motion);
    invalidate();
  },[active,touring,tour,state,model,invalidate]);

  useFrame(({camera})=>{
    if (!active || !running) return;
    const {local,direction,motion}=state;
    const mount=model.group.parent!;
    mount.worldToLocal(local.copy(camera.position));
    // The partition is solid behind the tree. Skip its draw calls in
    // both subsequent rooms, even when it falls in the camera frustum.
    mount.visible=local.z>0;
    if (!model.group.visible && local.z>0 && local.z<9) model.sample(motion);
    if (tour?.tourId==='first' && tour.exhibit===visit.id) {
      guidedSequence('first-19',motion,tour.seconds ?? 0,reduced);
      model.sample(motion);
      return;
    }
    if (touring) return;
    camera.getWorldDirection(direction).add(camera.position);
    mount.worldToLocal(direction).sub(local);
    // The print is the fixed reader and guide target. Operate the tree
    // only from its own face, with the sightline crossing the gilded crown.
    const allowed=local.z>.28 && local.z<7.6 && Math.abs(local.x)<3.8 && direction.z<-.28 &&
      Math.abs(local.x-local.z*direction.x/direction.z)<1.771;
    if (!allowed) {
      if (state.allowed) updateMuseumInstrument(visit.id);
      state.allowed=false;
      state.last=-1;
      return;
    }
    state.allowed=true;
    const now=clock.time.value;
    if (motion.moving) {
      motion.tick(state.last<0 ? 0 : Math.max(0,Math.min(.16,now-state.last)),reduced);
      model.sample(motion);
      if (motion.moving) clock.request(compact ? 52:29);
    }
    state.last=now;
    updateMuseumInstrument(visit.id,{
      phase:motion.moving?'playing':'waiting',step:motion.step,reduced,sound:false,quiet:true,
    });
  });

  return <group visible={active}
    position={[anchor.x-treeMount.x,treeMount.y,anchor.z-treeMount.z]}
    onClick={(event:ThreeEvent<MouseEvent>)=>{
      if (event.delta>7 || !active || !running || touring) return;
      if (model.group.worldToLocal(event.ray.origin.clone()).z<0) return;
      event.stopPropagation();
      if (!state.allowed) return open();
      const right=model.group.worldToLocal(event.point.clone()).x>0;
      command(state.motion.step===4 && right ? 'right':'play');
    }}>
    <primitive object={model.group}/>
  </group>;
}
