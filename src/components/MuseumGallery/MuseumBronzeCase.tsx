import {useCallback, useEffect, useLayoutEffect, useMemo} from 'react';
import {useFrame, useThree, type ThreeEvent} from '@react-three/fiber';
import {Vector3} from 'three';
import {getMuseumRuntimeHallNode} from '../../data/museum/museumBuildingRuntime';
import {bronzeCase, bronzeSightline, MUSEUM_BRONZE_VISIT as visit} from '../../data/museum/museumInstrumentGeometry';
import {useAtriumMotion} from './museumAtriumMotion';
import {createBronzePlayback, makeBronze} from './museumBronzeMechanism';
import type {MuseumDocentFrame} from './museumDocentFrame';
import {registerMuseumInstrument, updateMuseumInstrument, type InstrumentAction} from './museumInstrumentExperience';
import {guidedBronze, mountLongDisplay} from './museumLongVisitDisplays';

export function MuseumBronzeCase({active,running,compact,reduced,tour}: {
  active:boolean; running:boolean; compact:boolean; reduced:boolean; tour?: MuseumDocentFrame;
}) {
  const hall = getMuseumRuntimeHallNode(visit.hallId)!;
  const {x,z,yaw} = hall.worldTransform;
  const clock = useAtriumMotion();
  const invalidate = useThree(state=>state.invalidate);
  const model = useMemo(()=>makeBronze(true),[]);
  const stage = useMemo(()=>({
    local:new Vector3(), projected:new Vector3(), motion:createBronzePlayback(),
    last:-1, visible:false, allowed:false, lastStep:-1, wasMoving:false,
  }),[]);
  useEffect(()=>()=>model.dispose(),[model]);
  useEffect(()=>{
    if (active) return;
    let frame = requestAnimationFrame(function prepare() {
      if (!model.prepare()) frame = requestAnimationFrame(prepare);
    });
    return ()=>cancelAnimationFrame(frame);
  },[active,model]);

  const command = useCallback((action:InstrumentAction)=>{
    if (action==='tour') stage.motion.restart();
    else if (action==='play' && running && stage.allowed) stage.motion.advance();
    else return;
    stage.last = -1;
    invalidate();
  },[stage,running,invalidate]);
  useLayoutEffect(()=>{
    stage.last = stage.lastStep = -1;
    if (active && tour?.tourId==='first') return mountLongDisplay('first-26');
    if (active) return registerMuseumInstrument(visit.id,command);
  },[active,stage,command,reduced,tour]);
  useLayoutEffect(()=>{
    stage.motion.restart();
    stage.visible = stage.allowed = false;
    if (active) model.sample(1,0,0);
    invalidate();
  },[active,tour,model,stage,invalidate]);

  useFrame(({camera})=>{
    if (!active) return;
    const {local,projected,motion} = stage;
    model.group.worldToLocal(local.copy(camera.position));
    const z = local.z+bronzeCase.z;
    model.group.visible = z>=bronzeSightline.rear && z<=bronzeSightline.front;
    if (!running) return;
    if (tour?.tourId==='first') {
      if (tour.exhibit===visit.id) model.sample(...guidedBronze(tour.seconds ?? 0,reduced));
      return;
    }
    model.group.localToWorld(projected.set(0,0,0)).project(camera);
    const visible = local.z>.27 && local.z<7.8 && Math.abs(local.x)<4.8 && projected.z<1 &&
      Math.abs(projected.x)<1.16 && Math.abs(projected.y)<1.24;
    if (!visible) {
      if (stage.visible) updateMuseumInstrument(visit.id);
      stage.last = stage.lastStep = -1;
      stage.visible = stage.allowed = false;
      return;
    }
    const now = clock.time.value;
    const dt = stage.last<0 ? 0 : Math.max(0,Math.min(.1,now-stage.last));
    stage.last = now;
    stage.visible = true;
    const guided = tour?.exhibit===visit.id;
    const seconds = guided ? tour.seconds ?? 0 : undefined;
    const moving = motion.tick(dt,reduced,seconds);
    model.sample(motion.left,motion.right,motion.turn);
    if (moving && !reduced) clock.request(compact ? 51 : 27);

    // Let both guests report what they saw before offering the tilt.
    stage.allowed = !tour || (guided && (seconds!>=22 || motion.manual));
    const step = stage.allowed ? motion.step : -1;
    if (step===stage.lastStep && moving===stage.wasMoving) return;
    stage.lastStep = step;
    stage.wasMoving = moving;
    updateMuseumInstrument(visit.id,stage.allowed ?
      {phase:moving?'playing':'waiting',reduced,step,sound:false,quiet:true} : undefined);
  });

  return <group visible={active} position={[x,0,z]} rotation={[0,yaw,0]}>
    <primitive object={model.group} userData={{museumInstrument:visit.id}}
      position={[bronzeCase.x,bronzeCase.y,bronzeCase.z]}
      onClick={(event:ThreeEvent<MouseEvent>)=>{
        if (event.delta>7 || !active || !running || !stage.allowed) return;
        event.stopPropagation();
        command('play');
      }}/>
  </group>;
}
