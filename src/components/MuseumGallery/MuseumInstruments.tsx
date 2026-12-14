import {useFrame} from '@react-three/fiber';
import {memo, useEffect, useMemo} from 'react';
import {DoubleSide, Vector3} from 'three';
import {getMuseumHallDefinition} from '../../data/museum/museumBuildingRuntime';
import {museumCollectionStudy} from '../../data/museum/museumCoherentPilot';
import {atriumFinish} from './museumAtriumSurface';
import {dreamShadow, makeDream} from './museumInstrumentDream';
import {makeBilliards, makeMusicBox} from './museumInstrumentMechanisms';
import {makeSisyphus} from './museumInstrumentSisyphus';
import {makeVeil} from './museumInstrumentVeil';
import {useAtriumMotion} from './museumAtriumMotion';
import {useMuseumSound} from './museumPeopleAudio';
import {MUSEUM_INSTRUMENT_VISITS} from '../../data/museum/museumVisitGuide';
import {camusRelief, dreamRelief, musicBoxX, MUSEUM_CAMUS_VISIT, rawlsRelief,
  MUSEUM_RAWLS_VISIT} from '../../data/museum/museumInstrumentGeometry';
import type {MuseumSupplementalExhibitRef} from '../../data/museum/museumWorldTypes';

type InstrumentProps = {
  node: string;
  hallIds: readonly string[];
  running: boolean;
  reduced: boolean;
  sound: boolean;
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

// Two short, decaying partials with a common attack. Nothing is scheduled
// ahead of the moving hammer. The usual visitor mix owns pause and mute.
function chime(output: GainNode, frequency: number, pan: number, distance: number) {
  const context = output.context;
  if (context.state !== 'running') return;
  const stereo = context.createStereoPanner();
  stereo.pan.value = pan;
  stereo.connect(output);
  const now = context.currentTime;
  const level = .017 / (1 + (distance / 2.65)**2);
  for (const fundamental of [true,false]) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.frequency.value = frequency * (fundamental ? 1 : 3.025);
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(level*(fundamental ? 1 : .22), now+.008);
    gain.gain.exponentialRampToValueAtTime(.00001,now+(fundamental ? .81 : .19));
    osc.connect(gain).connect(stereo);
    osc.start(now);
    osc.stop(now+.83);
    if (fundamental) osc.onended = () => stereo.disconnect();
  }
}

function Demonstration({create, active, sound, running, reduced, compact}:
  InstrumentProps & {active: boolean; create: typeof makeMusicBox | typeof makeBilliards | typeof makeSisyphus | typeof makeVeil}) {
  const clock = useAtriumMotion();
  const audio = useMuseumSound();
  const music = create === makeMusicBox;
  const model = useMemo(() => create(), [create]);
  const state = useMemo(() => ({
    local: new Vector3(), projected: new Vector3(), start: -1, previous: 0,
  }), [model]);
  useEffect(() => () => model.dispose(), [model]);
  useFrame(({camera}) => {
    if (reduced || !active) {
      if (create === makeVeil) model.sample(reduced ? model.duration : 0);
      else if (state.previous > 0) model.sample(0);
      state.start = -1;
      state.previous = 0;
      return;
    }
    if (!running) return;
    const {local,projected} = state;
    local.copy(camera.position);
    model.group.worldToLocal(local);
    const distance = Math.hypot(local.x,local.z);
    model.group.localToWorld(projected.set(0,music ? 1.62 : create === makeBilliards ? .78 : 0,0)).project(camera);
    const margin = music ? .66 : .98;
    // Each mechanism faces into a single unobstructed room. A back view
    // through the partition or a neighbouring doorway cannot trigger one.
    if (local.z < .25 || distance > (music ? 3.7 : 6) || projected.z > 1 ||
      Math.abs(projected.x) > margin || Math.abs(projected.y) > margin) {
      state.start = -1;
      return;
    }
    const now = clock.time.value;
    if (state.start < 0) {
      state.start = now;
      state.previous = 0;
    }
    if (state.previous >= model.duration) return;
    const t = Math.min(now - state.start,model.duration);
    const note = model.sample(t,state.previous);
    state.previous = t;
    const output = note && sound && Math.abs(projected.x) < .42 ? audio() : undefined;
    if (output && note) chime(output,note,projected.x,distance);
    if (t < model.duration) clock.request(compact ? 57 : distance < 4 ? 32 : 46);
  });
  return <primitive object={model.group} position-x={music ? musicBoxX : 0}/>;
}

const installations = [...MUSEUM_INSTRUMENT_VISITS, MUSEUM_CAMUS_VISIT];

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
        {exhibit === 'china-zhuangzi-butterfly-dream' ? <ButterflyDream open={open}/> :
         relief ?
          <group position={[relief.x,relief.y,relief.z]} onClick={event => {
            if (event.delta > 7 || event.eventObject.worldToLocal(event.ray.origin.clone()).z < 0) return;
            event.stopPropagation();
            open();
          }}>
            <WallShadow relief={relief === camusRelief ? 'camus' : 'rawls'}/>
            <Demonstration create={relief === camusRelief ? makeSisyphus : makeVeil} active={active} {...props}/>
          </group> :
          <Demonstration create={exhibit === 'husserl-time-consciousness' ? makeMusicBox : makeBilliards}
            active={active} {...props}/>}
      </group>
    </group>;
  })}</>;
});
