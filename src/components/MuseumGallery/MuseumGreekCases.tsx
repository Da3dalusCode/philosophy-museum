import {useEffect, useLayoutEffect, useMemo} from 'react';
import {useFrame, useThree, type ThreeEvent} from '@react-three/fiber';
import {DoubleSide, Vector3} from 'three';
import {getMuseumRuntimeHallNode} from '../../data/museum/museumBuildingRuntime';
import {greekCases, greekHall} from '../../data/museum/museumGreekCases';
import {useAtriumMotion} from './museumAtriumMotion';
import type {MuseumDocentFrame} from './museumDocentFrame';
import {makeCave} from './museumCaveMechanism';
import {makeZeno} from './museumZenoMechanism';
import {dreamShadow} from './museumInstrumentDream';
import {registerMuseumInstrument, updateMuseumInstrument, type InstrumentPhase} from './museumInstrumentExperience';
import {guidedLamp, guidedRunner, mountLongDisplay, runnerStills} from './museumLongVisitDisplays';

type Controls = {
  active: boolean;
  running: boolean;
  compact: boolean;
  reduced: boolean;
  tour?: MuseumDocentFrame;
};

function Case({entry,active,running,compact,reduced,tour}: Controls & {
  entry: typeof greekCases[number];
}) {
  const {id,position} = entry;
  const cave = id === 'plato-cave-book-vii';
  const first = tour?.tourId === 'first';
  const clock = useAtriumMotion();
  const invalidate = useThree(s=>s.invalidate);
  const model = useMemo(()=>cave ? makeCave() : makeZeno(),[cave]);
  const shadow = useMemo(dreamShadow,[]);
  useEffect(()=>()=>shadow.dispose(),[shadow]);
  const stage = useMemo(()=>({
    local:new Vector3(), projected:new Vector3(),
    visible:false, last:-1, elapsed:0, step:0, paused:false, manual:false,
    light:0, goal:0, phase:undefined as InstrumentPhase | undefined,
  }),[model]);
  useEffect(()=>()=>model.dispose(),[model]);

  function publish() {
    const phase = stage.elapsed >= model.duration ? 'finished' : stage.paused ? 'paused' : 'playing';
    if (phase === stage.phase) return;
    stage.phase = phase;
    updateMuseumInstrument(id,{phase,reduced,step:stage.step,sound:false,quiet:true});
  }
  function act() {
    if (!running || !stage.visible) return;
    stage.manual = true;
    if (cave) {
      stage.goal = stage.goal <= 0 ? .246 : -.246;
      if (reduced) stage.light = stage.goal;
    } else if (stage.elapsed >= model.duration) {
      stage.elapsed = stage.step = 0;
      stage.paused = false;
    } else if (reduced) {
      stage.elapsed = runnerStills[stage.step++] ?? model.duration;
    } else stage.paused = !stage.paused;
    stage.last = -1;
    publish();
    invalidate();
  }

  useLayoutEffect(()=>{
    stage.last = -1;
    stage.phase = undefined;
    if (!active) return;
    if (first) return mountLongDisplay(cave ? 'first-07' : 'first-04');
    return registerMuseumInstrument(id,act);
  },[active,running,stage,id,reduced,invalidate,first,cave]);
  useLayoutEffect(()=>{
    Object.assign(stage,{elapsed:(first ? cave : reduced) ? entry.still : 0,step:0,light:0,goal:0,
      manual:false,paused:false,visible:false,last:-1,phase:undefined});
    model.sample(stage.elapsed);
    invalidate();
  },[active,model,entry,stage,reduced,tour,invalidate,first,cave]);

  useFrame(({camera})=>{
    if (!active || !running) return;
    const {local,projected} = stage;
    const guided = tour?.exhibit === id;
    if (first) {
      if (!guided) return;
      const seconds=tour.seconds ?? 0;
      // The horse and jar must stay put while their shadows cross the wall.
      if (cave) model.sample(entry.still,guidedLamp(seconds,reduced));
      else model.sample(guidedRunner(seconds,reduced));
      return;
    }
    model.group.worldToLocal(local.copy(camera.position));
    const distance = Math.hypot(local.x,local.z);
    model.group.localToWorld(projected.set(0,0,0)).project(camera);
    const visible = local.z>.28 && distance<7.1 && projected.z<1 &&
      Math.abs(projected.x)<1.02 && Math.abs(projected.y)<1.04;
    if (!visible || (tour && !guided)) {
      if (stage.visible) {
        updateMuseumInstrument(id);
        stage.phase = undefined;
        stage.visible = false;
        stage.last = -1;
        if (!tour && !stage.manual && !reduced) stage.elapsed = 0;
      }
      return;
    }
    const now = clock.time.value;
    const dt = stage.last<0 ? 0 : Math.min(.1,Math.max(0,now-stage.last));
    stage.visible = true;
    stage.last = now;
    if (guided && !reduced && !stage.manual) {
      stage.elapsed = Math.min(model.duration,Math.max(0,(tour.seconds ?? 0)-entry.start));
    } else if (!reduced && !stage.paused) {
      stage.elapsed = Math.min(model.duration,stage.elapsed+dt);
    }
    if (cave && stage.manual) {
      stage.light += Math.sign(stage.goal-stage.light)*Math.min(.52*dt,Math.abs(stage.goal-stage.light));
    }
    model.sample(stage.elapsed,cave && stage.manual ? stage.light : undefined);
    publish();
    if (!reduced && ((!stage.paused && stage.elapsed < model.duration) || stage.light !== stage.goal)) {
      clock.request(compact ? 55 : distance<4.5 ? 32 : 48);
    }
  });
  return <group position={position} userData={{museumInstrument:id}}>
    <mesh geometry={shadow} scale={cave ? [3,2.48,1] : [3.02,1.75,1]} position-z={.066}>
      <meshBasicMaterial transparent depthWrite={false} vertexColors toneMapped={false} side={DoubleSide}/>
    </mesh>
    <primitive object={model.group}
    onClick={(event:ThreeEvent<MouseEvent>)=>{
      if (event.delta > 7 || !stage.visible || !active || !running) return;
      event.stopPropagation();
      act();
    }}/>
  </group>;
}

export function MuseumGreekCases(props: Controls) {
  const hall = getMuseumRuntimeHallNode(greekHall)!;
  const {x,z,yaw} = hall.worldTransform;
  return <group position={[x,0,z]} rotation={[0,yaw,0]}>
    {greekCases.map(entry=><Case key={entry.id} entry={entry} {...props}/>)}
  </group>;
}
