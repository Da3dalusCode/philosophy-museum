import {useCallback, useEffect, useLayoutEffect, useMemo} from 'react';
import {useFrame, useThree, type ThreeEvent} from '@react-three/fiber';
import {Vector3} from 'three';
import {ridgeCase, MUSEUM_NYAYA_VISIT as visit} from '../../data/museum/museumInstrumentGeometry';
import {useAtriumMotion} from './museumAtriumMotion';
import {registerMuseumInstrument, updateMuseumInstrument, type InstrumentAction} from './museumInstrumentExperience';
import {createRidgeMotion} from './museumRidgeMotion';
import {makeRidge} from './museumRidge';
import {guidedSequence, mountLongDisplay} from './museumLongVisitDisplays';
import type {MuseumDocentFrame} from './museumDocentFrame';

type Props = {
  anchor: {x:number; z:number};
  active:boolean;
  running:boolean;
  touring?:boolean;
  tour?:MuseumDocentFrame;
  reduced:boolean;
  compact:boolean;
  open:()=>void;
};

export default function MuseumRidgeCase({anchor,active,running,touring,tour,reduced,compact,open}: Props) {
  const clock = useAtriumMotion();
  const invalidate = useThree(state=>state.invalidate);
  const model = useMemo(()=>makeRidge(true),[]);
  const stage = useMemo(()=>({
    motion:createRidgeMotion(), local:new Vector3(), projected:new Vector3(), direction:new Vector3(),
    last:-1, elapsed:0, attention:0, allowed:false,
  }),[]);
  useEffect(()=>()=>model.dispose(),[model]);
  useEffect(()=>{
    let frame=requestAnimationFrame(function prepare(){
      if (!model.prepare()) frame=requestAnimationFrame(prepare);
      else invalidate();
    });
    return ()=>cancelAnimationFrame(frame);
  },[model,invalidate]);
  const command = useCallback((action:InstrumentAction)=>{
    if (!stage.allowed || !running || touring || (action!=='play' && action!=='right')) return;
    stage.motion.advance(action==='right');
    stage.last = -1;
    stage.attention = 0;
    invalidate();
  },[stage,invalidate,running,touring]);
  useLayoutEffect(()=>{
    stage.last = -1;
    if (active && tour?.tourId==='first') return mountLongDisplay('first-24',()=>model.group.visible);
    if (active && !touring) return registerMuseumInstrument(visit.id,command);
  },[active,stage,command,touring,tour,model]);
  useLayoutEffect(()=>{
    stage.motion.reset();
    stage.allowed = false;
    stage.attention = stage.elapsed = 0;
    if (model.group.visible) model.sample(stage.motion,0);
    invalidate();
  },[active,touring,tour,stage,model,invalidate]);

  useFrame(({camera})=>{
    if (!active || !running) return;
    const {local,projected,direction,motion} = stage;
    if (tour?.tourId==='first' && tour.exhibit===visit.id) {
      const seconds=tour.seconds ?? 0;
      guidedSequence('first-24',motion,seconds,reduced);
      model.sample(motion,reduced ? 0 : seconds);
      return;
    }
    const mount=model.group.parent!;
    mount.worldToLocal(local.copy(camera.position));
    mount.localToWorld(projected.set(0,0,0)).project(camera);
    const visible = local.z>.28 && local.z<17 && projected.z<1 &&
      (local.z<3 || Math.abs(projected.x)<1.25 && Math.abs(projected.y)<1.35);
    if (!visible) {
      if (stage.allowed) updateMuseumInstrument(visit.id);
      stage.allowed = false;
      stage.last = -1;
      stage.attention = 0;
      return;
    }
    if (!model.group.visible) model.sample(motion,0);
    if (touring) return;
    // Aim at the model itself. The adjoining photograph shares this reader
    // but ought never to offer the controls for an off-screen experiment.
    camera.getWorldDirection(direction).add(camera.position);
    mount.worldToLocal(direction).sub(local);
    const allowed = local.z<7.49 && Math.abs(local.x)<3.86 && direction.z<-.3 &&
      Math.abs(local.x - local.z*direction.x/direction.z)<1.76;
    if (allowed && !stage.allowed) stage.attention = 0;
    if (!allowed && stage.allowed) updateMuseumInstrument(visit.id);
    stage.allowed = allowed;
    const now = clock.time.value;
    const dt = stage.last<0 ? 0 : Math.max(0,Math.min(.16,now-stage.last));
    stage.last = now;
    stage.attention += dt;
    // Short-lived curls on approach. No perpetual frame loop in a quiet
    // room. Maps, panels and reduced motion leave the scene readable.
    const drift = !reduced && stage.attention < (allowed ? 10 : 5);
    if (drift) stage.elapsed += dt;
    if (motion.moving || drift) {
      motion.tick(dt,reduced);
      model.sample(motion,stage.elapsed);
      if (!reduced) clock.request(motion.moving ? (compact ? 52 : 30) : allowed ? (compact ? 95 : 62) : 140);
    }
    if (allowed) updateMuseumInstrument(visit.id,{
      phase:motion.moving ? 'playing':'waiting',reduced,step:motion.step,sound:false,quiet:true,
    });
  });

  return <group visible={active}
    position={[anchor.x-ridgeCase.x,ridgeCase.y,anchor.z-ridgeCase.z]}
    onClick={(event:ThreeEvent<MouseEvent>)=>{
      if (event.delta>7 || !active || !running || touring) return;
      if (model.group.worldToLocal(event.ray.origin.clone()).z<0) return;
      event.stopPropagation();
      if (!stage.allowed) return open();
      const side = model.group.worldToLocal(event.point.clone()).x;
      command(side>0 ? 'right' : 'play');
    }}>
    <primitive object={model.group}/>
  </group>;
}
