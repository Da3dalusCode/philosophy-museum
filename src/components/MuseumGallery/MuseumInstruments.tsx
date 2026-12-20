import {useFrame, useThree, type ThreeEvent} from '@react-three/fiber';
import {lazy, memo, Suspense, useCallback, useEffect, useLayoutEffect, useMemo} from 'react';
import {CanvasTexture, DoubleSide, SRGBColorSpace, Vector3} from 'three';
import {getMuseumHallDefinition} from '../../data/museum/museumBuildingRuntime';
import {museumCollectionStudy} from '../../data/museum/museumCoherentPilot';
import {atriumFinish} from './museumAtriumSurface';
import {dreamShadow, makeDream} from './museumInstrumentDream';
import {makeBilliards, makeMusicBox, makePerspective} from './museumInstrumentMechanisms';
import {carillonKeyAt, carillonNotes} from './museumInstrumentCarillon';
import {createInstrumentAudio} from './museumInstrumentAudio';
import type {MuseumDocentFrame} from './museumDocentFrame';
import {giantsBilliardsKey, guidedBilliards, mountLongDisplay} from './museumLongVisitDisplays';
import {
  createInstrumentPlayback, guidedInstrumentTiming, registerMuseumInstrument, updateMuseumInstrument,
  type InstrumentAction,
} from './museumInstrumentExperience';
import {makeSisyphus} from './museumInstrumentSisyphus';
import {makeVeil} from './museumInstrumentVeil';
import {useAtriumMotion} from './museumAtriumMotion';
import {useMuseumSound} from './museumPeopleAudio';
import {MUSEUM_INSTRUMENT_VISITS} from '../../data/museum/museumVisitGuide';
import {MUSEUM_TREE_VISIT} from '../../data/museum/museumTreeGeometry';
import {
  berkeleyCase, camusRelief, dreamRelief, humeTable, musicBoxX, musicBoxZ, rawlsRelief,
  sisyphusTitle, workingExhibitCredit,
  MUSEUM_BERKELEY_VISIT, MUSEUM_CAMUS_VISIT, MUSEUM_HUME_VISIT, MUSEUM_HUSSERL_VISIT, MUSEUM_NYAYA_VISIT, MUSEUM_RAWLS_VISIT,
} from '../../data/museum/museumInstrumentGeometry';
import type {MuseumSupplementalExhibitRef} from '../../data/museum/museumWorldTypes';

type InstrumentProps = {
  raphael?: {width:number;height:number};
  node: string;
  hallIds: readonly string[];
  running: boolean;
  reduced: boolean;
  sound: boolean;
  quiet?: boolean;
  narrating?: boolean;
  touring?: boolean;
  tour?: MuseumDocentFrame;
  compact: boolean;
  onSelectSupplementalExhibit: (ref: MuseumSupplementalExhibitRef) => void;
};

function WallShadow({relief}: {relief?: 'camus'|'rawls'}) {
  const shadow = useMemo(dreamShadow, []);
  useEffect(() => () => shadow.dispose(), [shadow]);
  return <mesh geometry={shadow} scale={relief === 'camus' ? [2.72,2.02,1] : relief ? [2.13,1.85,1] : 1} position-z={relief ? .065 : 0}>
    <meshBasicMaterial transparent depthWrite={false} vertexColors toneMapped={false} side={DoubleSide}/>
  </mesh>;
}

// The painting to the left has its own plaque. Keep this credit on the
// relief's wall, including in a quiet visit with the controls hidden.
function SisyphusLabel() {
  const map = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 112;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#122d30';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#d8a55a';
    ctx.lineWidth = 3;
    ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe6ad';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText(sisyphusTitle, 384, 51);
    ctx.fillStyle = '#fff7e3';
    ctx.font = '28px Arial, sans-serif';
    ctx.fillText(workingExhibitCredit, 384, 89);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  return <mesh position={[0, -1.29, .055]}>
    <planeGeometry args={[2.4, .35]}/>
    <meshBasicMaterial map={map} toneMapped={false}/>
  </mesh>;
}

function ButterflyDream({open}: {open: () => void}) {
  const relief = useMemo(makeDream, []);
  useEffect(() => () => relief.dispose(), [relief]);
  // Face of the adjacent baffle is 1.02 m behind this installation.
  const {x,y,z} = dreamRelief;
  return <group position={[x,y,z]}>
    <mesh geometry={relief} onClick={event => {
      if (event.delta > 7 || event.object.worldToLocal(event.ray.origin.clone()).z < 0) return;
      event.stopPropagation();
      open();
    }}>
      <meshBasicMaterial {...atriumFinish} vertexColors toneMapped={false} side={DoubleSide}/>
    </mesh>
    <WallShadow/>
  </group>;
}

function Demonstration({create, active, running, reduced, compact, touring, tour}:
  InstrumentProps & {active: boolean; create: typeof makeSisyphus | typeof makeVeil}) {
  const invalidate = useThree(state => state.invalidate);
  const clock = useAtriumMotion();
  const model = useMemo(() => create(), [create]);
  const state = useMemo(() => ({
    local: new Vector3(), projected: new Vector3(), previous: 0, last: -1, cued: false,
  }), [model]);
  useEffect(() => () => model.dispose(), [model]);
  useLayoutEffect(() => {
    if (!running) state.last = -1;
  }, [running,state]);
  useLayoutEffect(() => {
    if (!active || reduced) {
      model.sample(create===makeVeil && reduced ? model.duration : 0);
      state.last = -1;
      state.previous = 0;
    }
  }, [active,reduced,model,state,create]);
  useLayoutEffect(() => {
    if (create !== makeSisyphus || !active) return;
    if (!touring) state.cued = false;
    return registerMuseumInstrument(MUSEUM_CAMUS_VISIT.id, () => {
      state.previous = 0;
      state.last = -1;
      state.cued = true;
      invalidate();
    });
  }, [active,create,invalidate,state,touring]);
  useFrame(({camera}) => {
    if (reduced || !active || !running || (touring && create===makeSisyphus && !state.cued)) return;
    const {local,projected} = state;
    model.group.worldToLocal(local.copy(camera.position));
    const distance = Math.hypot(local.x,local.z);
    model.group.localToWorld(projected.set(0,0,0)).project(camera);
    if (local.z < .25 || distance > 6 || projected.z > 1 ||
      Math.abs(projected.x) > .98 || Math.abs(projected.y) > .98) {
      state.last = -1;
      if (!touring) state.previous = 0;
      return;
    }
    const now = clock.time.value;
    if (state.previous >= model.duration) return;
    const delta = state.last < 0 ? 0 : Math.max(0,now - state.last);
    state.last = now;
    const guided=create===makeSisyphus && tour?.exhibit===MUSEUM_CAMUS_VISIT.id;
    state.previous = Math.min(guided ? tour.seconds ?? 0 : state.previous+delta,model.duration);
    model.sample(state.previous);
    if (state.previous < model.duration) clock.request(compact ? 57 : distance < 4 ? 32 : 46);
  });
  return <primitive object={model.group}/>;
}

const instruments = {
  [MUSEUM_BERKELEY_VISIT.id]: {create: makePerspective, ...berkeleyCase, centre: 0, range: 6.9},
  [MUSEUM_HUME_VISIT.id]: {create: makeBilliards, x: 0, y: 0, z: humeTable.z, centre: .84, range: 8.75},
  [MUSEUM_HUSSERL_VISIT.id]: {create: makeMusicBox, x: musicBoxX, y: 0, z: musicBoxZ, centre: 1.78, range: 5.7},
};

function WorkingInstrument({id, active, sound, running, reduced, compact, quiet = false,
  narrating = false, touring = false, tour, open}:
  InstrumentProps & {active: boolean; id: keyof typeof instruments; open: () => void}) {
  const mount = instruments[id];
  const giants = tour?.tourId==='giants' && id===MUSEUM_HUME_VISIT.id;
  const music = id===MUSEUM_HUSSERL_VISIT.id, optics = id===MUSEUM_BERKELEY_VISIT.id;
  const clock = useAtriumMotion();
  const audio = useMuseumSound();
  const invalidate = useThree(state => state.invalidate);
  const model = useMemo(() => mount.create(), [mount]);
  const playback = useMemo(() => createInstrumentPlayback(model),[model]);
  const mix = useMemo(createInstrumentAudio,[]);
  const state = useMemo(() => ({
    local: new Vector3(), projected: new Vector3(), visible: false, cued: false, guided: false,
    chimes: undefined as boolean | undefined,
    manual: Array<number>(6).fill(-Infinity), age: Array<number>(6).fill(Infinity),
    lastSample: -1,
  }),[model]);
  const audible = useCallback(() => !quiet && !optics && (state.chimes ?? (sound || (music && narrating))),
    [state, sound, quiet, music, optics, narrating]);
  const restart = useCallback((tour = false) => {
    const cue = tour && !reduced ? guidedInstrumentTiming[id] : undefined;
    state.guided = !!cue;
    playback.restart(cue?.delay,cue?.wait);
    state.lastSample = -1;
    state.manual.fill(-Infinity);
    state.age.fill(Infinity);
  }, [playback, state, id, reduced]);
  const command = useCallback((action: InstrumentAction) => {
    if (action === 'tour') {
      state.cued = true;
      restart(true);
    } else {
      if (!running || !state.visible) return;
      if (action === 'sound' && music && !quiet) {
        state.chimes = !audible();
        if (state.chimes) {
          mix.connect(audio());
          restart();
        } else mix.play(false);
      } else if (action === 'play') {
        state.guided = false;
        if (playback.phase()==='finished') restart();
        else playback.act(reduced);
      } else if (typeof action === 'number' && music && carillonNotes[action] && playback.phase()==='finished') {
        if (reduced) state.manual.fill(-Infinity);
        state.manual[action] = clock.time.value;
        if (audible()) mix.strike(true,carillonNotes[action],(action-2.5)*.075,
          Math.hypot(state.local.x,state.local.z),audio());
      }
    }
    invalidate();
  }, [state,running,music,quiet,reduced,clock,mix,audio,audible,playback,restart,invalidate]);
  useLayoutEffect(() => {
    if (!active || !running) playback.suspend();
    if (quiet) state.chimes = undefined;
    if (!active || quiet) mix.dispose();
    else mix.play(running && state.visible && audible());
  }, [active,running,quiet,mix,playback,state,audible]);
  useLayoutEffect(() => {
    state.cued = false;
    state.visible = false;
  }, [active,touring,state,giants]);
  useLayoutEffect(() => {
    restart(touring && state.cued);
    if (giants) model.sample(0);
  }, [active,touring,state,restart,giants,model]);
  useLayoutEffect(() => {
    if (!active) return;
    if (giants) return mountLongDisplay(giantsBilliardsKey);
    return registerMuseumInstrument(id,command);
  }, [id,active,command,giants]);
  useEffect(() => () => {
    model.dispose();
    mix.dispose();
  }, [model,mix]);

  useFrame(({camera}) => {
    if (!active || !running || (giants ? tour.exhibit!==id : touring && !state.cued)) return;
    // The guide starts by the photograph, turning to Berkeley's model a
    // few seconds later. Her clock continues while a visitor looks around.
    const now = clock.time.value;
    if (touring && !giants) {
      if (state.guided && tour?.exhibit===id) playback.follow(tour.seconds ?? 0,guidedInstrumentTiming[id]);
      else playback.tick(now,reduced);
    }
    const {local,projected} = state;
    model.group.worldToLocal(local.copy(camera.position));
    model.group.localToWorld(projected.set(0,mount.centre,0)).project(camera);
    const distance = Math.hypot(local.x,local.z);
    const range = Math.abs(local.x)<1.35 || touring ? mount.range : 5.3;
    const margin = state.visible ? 1.06 : .90;
    if (local.z<.27 || distance>range || projected.z>1 || Math.abs(projected.x)>margin || Math.abs(projected.y)>margin ||
      (optics && playback.preparing)) {
      if (state.visible) {
        state.visible = false;
        mix.play(false);
        updateMuseumInstrument(id);
        if (!touring) restart();
      }
      if (state.lastSample<0) {
        model.sample(0);
        state.lastSample = 0;
      }
      return;
    }
    if (!state.visible && audible()) mix.connect(audio());
    state.visible = true;
    if (!touring) playback.tick(now,reduced);
    const phase = playback.phase();
    const enabled = audible();
    const moving = phase==='playing' || phase==='released';
    mix.play(phase!=='paused' && enabled);
    let playingKey = false;
    if (music) {
      for (let i=0;i<6;i++) {
        const age = state.age[i] = now - state.manual[i];
        if (age < 2.05) playingKey = true;
      }
    }
    const sample = giants ? guidedBilliards(tour.seconds ?? 0,reduced,model,guidedInstrumentTiming[id].wait) : playback.time;
    if (playingKey || state.lastSample !== sample) {
      // Seeking or switching to stills should never produce a delayed strike.
      const previous = giants ? (reduced || sample-state.lastSample>.25 ? sample : state.lastSample) : playback.consumePrevious();
      state.lastSample = sample;
      const hit = model.sample(sample,previous,state.age);
      if (hit && enabled) {
        const pan = projected.x*.63 + (music ? (carillonNotes.indexOf(hit)-2.5)*.057 : 0);
        mix.strike(music,hit,pan,distance,audio());
      }
    }
    if (giants) return;
    updateMuseumInstrument(id,{phase,reduced,step:playback.step,sound:enabled,quiet});
    if (!reduced && (moving || playingKey || phase==='waiting' && playback.timedWait)) {
      clock.request(compact ? 48 : 27);
    }
  });
  return <primitive object={model.group} position={[mount.x,mount.y,mount.z]}
    onClick={(event: ThreeEvent<MouseEvent>) => {
      if (event.delta>7 || !active || !running || giants) return;
      event.stopPropagation();
      if (!state.visible) return open();
      if (music && playback.phase()==='finished') {
        const p = model.group.worldToLocal(event.point.clone());
        const key = carillonKeyAt(p.x,p.y);
        if (key !== undefined) return command(key);
      }
      command('play');
    }}/>;
}

const RaphaelCase = lazy(() => import('./MuseumRaphaelCase'));
const RidgeCase = lazy(() => import('./MuseumRidgeCase'));
const GoldenTree = lazy(() => import('./MuseumGoldenTree'));
const installations = [...MUSEUM_INSTRUMENT_VISITS, MUSEUM_CAMUS_VISIT, MUSEUM_NYAYA_VISIT, MUSEUM_TREE_VISIT,
  {hallId:'mediterranean-beginnings-classical',id:'greek-philosophy-reception'} as const];

// The existing supplemental installation remains the authority for placement,
// the facing direction, picking and the guided viewpoint.
export const MuseumInstruments = memo(function MuseumInstruments(props: InstrumentProps) {
  if (!museumCollectionStudy()) return null;
  return <>{installations.map(({hallId:id,id:exhibit}) => {
    if (!props.hallIds.includes(id)) return null;
    const hall = getMuseumHallDefinition(id);
    const anchor = hall?.layout.supplementalExhibits?.find(e => e.id === exhibit);
    if (!hall || !anchor) return null;
    const {x,z,yaw} = hall.worldTransform;
    const active = hall.physicalNodeId === props.node;
    const open = () => props.onSelectSupplementalExhibit({hallId:id, supplementalExhibitId:exhibit});
    const relief = exhibit === MUSEUM_CAMUS_VISIT.id ? camusRelief : exhibit === MUSEUM_RAWLS_VISIT.id ? rawlsRelief : null;
    return <group key={exhibit} position={[x,0,z]} rotation={[0,yaw,0]}>
      <group userData={{museumInstrument:exhibit}} position={[anchor.position.x,0,anchor.position.z]}
        rotation={[0,anchor.rotationY,0]}>
        {exhibit === 'greek-philosophy-reception' ?
          active && (!props.touring || props.tour?.tourId==='first') && <Suspense fallback={null}>
            <RaphaelCase anchor={anchor} running={props.running} reduced={props.reduced} tour={props.tour} level={props.raphael}/>
          </Suspense> :
         exhibit === MUSEUM_NYAYA_VISIT.id ?
          <Suspense fallback={null}><RidgeCase anchor={anchor.position} open={open} active={active} {...props}/></Suspense> :
         exhibit === MUSEUM_TREE_VISIT.id ?
          <Suspense fallback={null}><GoldenTree anchor={anchor.position} open={open} active={active} {...props}/></Suspense> :
         exhibit === 'china-zhuangzi-butterfly-dream' ? <ButterflyDream open={open}/> :
         relief ?
          <group position={[relief.x,relief.y,relief.z]} onClick={event => {
            if (event.delta > 7 || event.eventObject.worldToLocal(event.ray.origin.clone()).z < 0) return;
            event.stopPropagation();
            open();
          }}>
            <WallShadow relief={relief === camusRelief ? 'camus' : 'rawls'}/>
            {relief === camusRelief && <SisyphusLabel/>}
            <Demonstration create={relief === camusRelief ? makeSisyphus : makeVeil} active={active} {...props}/>
          </group> :
          exhibit === MUSEUM_HUME_VISIT.id || exhibit === MUSEUM_HUSSERL_VISIT.id || exhibit === MUSEUM_BERKELEY_VISIT.id ?
            <WorkingInstrument id={exhibit} open={open} active={active} {...props}/> : null}
      </group>
    </group>;
  })}</>;
});
