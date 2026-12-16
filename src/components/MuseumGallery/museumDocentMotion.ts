import type {DocentTour, Formation, TourPoint} from '../../data/museum/museumDocentTours';
import type {MuseumDocentRecording} from '../../data/museum/museumDocentScript';
import type {MuseumPose, MuseumRuntimeNodeDefinition} from '../../data/museum/museumWorldTypes';
import type {MuseumDocentFrame, MuseumEscortActor} from './museumDocentFrame';
import {museumPointToWorld} from './museumWorldTransform';
import {arc, docentLeg, ease, mix} from './museumDocentPath';
import {createProcession, sampleTourWalker} from './museumProcession';

export function speakerAt(recording: MuseumDocentRecording, seconds: number) {
  let actor = 0;
  for (const cue of recording.speakers ?? []) {
    if (cue.at > seconds) break;
    actor = cue.actor;
  }
  return actor;
}

const bearing = (from: TourPoint, to: TourPoint) => Math.atan2(to[0]-from[0], to[1]-from[1]);
const turn = (a: number, b: number, u: number) => a + arc(a,b)*u;
const beat = (t: number, start: number, end: number, fade = .6) =>
  ease(t,start,start+fade)*(1-ease(t,end-fade,end));

// The voice clock and the decoded, 20 Hz jaw track use the same origin.
// Don't keep conversational body motion running through a silent study.
function articulate(person:MuseumEscortActor,track:MuseumDocentRecording,seconds:number) {
  const u=seconds*20, i=Math.floor(u);
  const a=track.mouth;
  if (!a) return;
  person.mouth=mix(a[i] ?? 0,a[i+1] ?? 0,u-i);
  person.speaking=false;
  for (let j=i-5;j<=i+5;j++) {
    if (a[j]>.026) { person.speaking=true; break; }
  }
}
const actor = (): MuseumEscortActor => ({
  x: 0, z: 0, yaw: 0, speed: 0, distance: 0, turn: 0, gesture: 0,
  focus: [0,1.6,0], mouth: 0, speaking: false,
});

export function meetingView(tour: DocentTour): MuseumPose {
  const [mira,,,viewer] = tour.gathering;
  return {x: viewer[0], z: viewer[1], yaw: bearing(mira,viewer), pitch: -.12};
}

export function createDocentMotion(tour: DocentTour, origin: MuseumRuntimeNodeDefinition) {
  // The long walk is authored across six connected spaces. Actor geometry
  // always uses world metres, including when the camera changes rooms.
  const node = tour.continuous ? {...origin,worldTransform:{x:0,z:0,yaw:0}} : origin;
  const frame: MuseumDocentFrame = {tourId:tour.id, time: 0, actors: [actor(),actor(),actor()], ready: false};
  const pathsByLeg = tour.stops.map((_,i) => docentLeg(tour,i));
  const party = tour.id === 'witness' ? createProcession(frame,tour,pathsByLeg,node) : undefined;
  // An explicit Next may leave one or two last steps to finish before
  // departure. Keep the authored leg times independent of that wait.
  const legs = party ? pathsByLeg.map(leg=>({...leg})) : pathsByLeg;
  const place = party?.place ?? ((actor: number) => actor);
  const places = [tour.gathering,...tour.stops.map(s=>s.places)];
  const objects: TourPoint[] = [tour.gathering[0], ...tour.stops.map(s=>[s.object[0],s.object[2]] as TourPoint)];
  const toWorld = ([x,z]: TourPoint, height: number): [number,number,number] => {
    const point = museumPointToWorld(node,{x,z});
    return [point.x,height,point.z];
  };
  const targets = objects.map((p,i)=>toWorld(p,i ? tour.stops[i-1].object[1] : 1.55));
  const details = tour.stops.map(({detail}) => detail &&
    toWorld([detail.object[0],detail.object[2]],detail.object[1]));
  const indications = targets.map(p=>[...p] as [number,number,number]);
  const world = places.map(spot=>spot.map(p=>toWorld(p,1.58)));
  const facing = places.map((formation: Formation,i) => formation.map((p,j) => {
    const listener = bearing(p,formation[j ? 0 : 3]);
    return i ? turn(listener,bearing(p,objects[i]),j ? .56 : .26) : listener;
  }));
  const yaw = node.worldTransform.yaw;

  // The visitor's view stays level while walking. At the stop, leave space
  // for the guide at the edge of a wide screen. In portrait, favor the work.
  function view(index: number, aspect: number, seconds = 0, reduced = false, exchange = 0): MuseumPose {
    if (!index) {
      const pose=meetingView(tour);
      if (tour.longVisit) {
        const first=tour.id==='first';
        const look=first ? beat(seconds,2.2,12.35,3.1) : beat(seconds,18.2,38.6,3.8);
        const sign=first ? ease(seconds,29.8,33.1) : 0;
        const model=reduced ? Number(look>=.5) : look;
        pose.yaw+=.9*model-.89*(reduced ? Number(sign>=.5) : sign);
        pose.pitch-=.089*model;
      }
      return pose;
    }
    const {id,object,detail} = tour.stops[index-1];
    const [mira,,,[cx,cz]] = places[index];
    let x = cx, z = cz;
    if (tour.longVisit) {
      const {portrait,looks,address} = tour.stops[index-1];
      const narrow = portrait ? 1-ease(aspect,.72,1.17) : 0;
      let heading = bearing([object[0],object[2]],[cx,cz]);
      let pitch = Math.atan2(object[1]-node.layout.eyeHeight,Math.hypot(object[0]-cx,object[2]-cz));
      if (portrait) {
        x=mix(cx,portrait[0],narrow);
        z=mix(cz,portrait[1],narrow);
        heading=turn(heading,portrait[2],narrow);
        pitch=mix(pitch,portrait[3],narrow);
      }
      // A few pairs of objects cannot share one frame. With reduced
      // motion, use two still views instead of losing the second subject.
      for (const {from,until,wide,narrow:phone,transition} of looks ?? []) {
        if (seconds<from || seconds>=until) continue;
        const approach=phone?.length===4 ? phone : undefined;
        const amount=reduced ? 1 : beat(seconds,from,until,mix(Math.min(3.25,transition),transition,narrow));
        if (approach) {
          x=mix(x,mix(wide[0],approach[0],narrow),amount);
          z=mix(z,mix(wide[1],approach[1],narrow),amount);
        } else {
          x=mix(x,wide[0],amount*(1-narrow));
          z=mix(z,wide[1],amount*(1-narrow));
        }
        heading=turn(heading,turn(wide[2],approach?.[2] ?? phone?.[0] ?? heading,narrow),amount);
        pitch=mix(pitch,mix(wide[3],approach?.[3] ?? phone?.[1] ?? pitch,narrow),amount);
      }
      if (!reduced) {
        const guide=bearing(mira,[x,z]);
        const offset=arc(heading,guide);
        if (Math.abs(offset)<1.29) {
          const shared=address?.reduce((sum,[start,end])=>Math.max(sum,beat(seconds,start,end,3.4)),0) ?? 0;
          const toward=Math.max(shared*.32*ease(aspect,1.25,1.63),exchange*.95);
          heading=turn(heading,guide,toward);
          pitch=mix(pitch,-.073,toward);
        }
      }
      return {x,z,yaw:heading,pitch,arrival:{id,x,z,yaw:heading}};
    }
    const dream = id === 'china-zhuangzi-butterfly-dream';
    if (dream && !reduced) {
      // The two faces are constructed for eyes 94 cm either side of
      // centre. Merely panning in place would show the same face twice.
      const approach = ease(seconds,0,1.8);
      const sweep = ease(seconds,3.5,6.6)-ease(seconds,11.6,14.5);
      x = mix(cx, object[0]-.94 + 1.88*sweep,approach);
      z = mix(cz,object[2]+2.30,approach);
    }
    // The waiter is an invitation to notice the guide's own role. Come
    // close enough to read her badge, then make room for the departure.
    const badge = !reduced && id === 'sartre-bad-faith' ? beat(seconds,15.25,24.25,2.68) : 0;
    x = mix(x, mira[0], badge*.565);
    z = mix(z, mira[1], badge*.565);
    // Walk a few paces toward the detail named in the recording. The
    // reduced view holds both the plaque and the adjacent case in frame.
    const study = detail ? beat(seconds,detail.from,detail.until,3.75) : 0;
    let tx = object[0], ty = object[1], tz = object[2];
    if (detail) {
      const u = reduced ? .5 : study;
      if (!reduced) {
        x = mix(cx,detail.at[0],study);
        z = mix(cz,detail.at[1],study);
      }
      tx = mix(tx,detail.object[0],u);
      ty = mix(ty,detail.object[1],u);
      tz = mix(tz,detail.object[2],u);
    }
    const center = bearing([tx,tz],[x,z]);
    const bias = ease(aspect,.69,1.58) * (id === 'jainism' ? .03 : dream ? .075 : reduced && detail ? .06 : .24*(1-study));
    const attention = reduced ? 0 : Math.max(badge,exchange);
    let heading = turn(center,bearing(mira,[x,z]),mix(bias,.97,attention));
    let pitch = mix(Math.atan2(ty-node.layout.eyeHeight, Math.hypot(tx-x,tz-z)), -.13,attention);
    // Kit's story about her brother returns at the very end of the tour.
    // Look at her on both lines, whichever side of the bronze she took.
    if (tour.continuous && !reduced && (id === 'seneca' || id === 'south-ashoka-public-dhamma')) {
      const kit = places[index][place(2)];
      const close = id === 'seneca' ? beat(seconds,30.4,42.2,2.25) : beat(seconds,21.45,32.6,2.65);
      const amount = close * (1-attention) * mix(.97,.795,ease(aspect,.67,1.52));
      heading = turn(heading,bearing(kit,[x,z]),amount);
      pitch = mix(pitch,-.092,amount);
      if (id !== 'seneca') {
        const thanks = ease(seconds,30.1,33.65);
        heading = turn(heading,bearing(mira,[x,z]),thanks*.94);
        pitch = mix(pitch,-.09,thanks);
      }
    }
    return {x,z,yaw:heading,pitch,arrival:{id,x,z,yaw:heading}};
  }

  function rest(index: number, seconds: number, viewer: MuseumPose, recording?: MuseumDocentRecording, reduced = false, answering = false) {
    const eye = toWorld([viewer.x,viewer.z],1.62);
    const stop = tour.stops[index-1];
    const speech = !reduced && recording;
    const badge = !tour.longVisit && stop?.id === 'sartre-bad-faith';
    const speaker = speech ? speakerAt(speech,seconds) : 0;
    const sceneTime = answering ? frame.seconds ?? seconds : seconds;
    party?.cue(index,sceneTime,reduced);
    const bronze = !tour.longVisit && !answering && speech && stop?.id === 'jainism';
    const exchange = bronze ? beat(seconds,22.7,26.4,.88) : 0;
    let pointing = 0;
    if (speech && stop && !answering) {
      for (const [start,end] of stop.indicate) pointing = Math.max(pointing,beat(seconds,start,end));
    }
    const detail = details[index-1];
    const subject = indications[index];
    const study = stop?.detail && !answering ? beat(seconds,stop.detail.from,stop.detail.until,3.75) : 0;
    if (detail) for (let k=0;k<3;k++) subject[k] = mix(targets[index][k],detail[k],study);
    for (let i = 0; i < 3; i++) {
      const state = frame.actors[i];
      const lane = place(i);
      const [x,,z] = world[index][lane];
      state.x = x;
      state.z = z;
      state.speed = state.turn = state.mouth = state.gesture = 0;
      state.turnPhase = undefined;
      state.badge = state.exchange = 0;
      state.answering = !i && answering;
      state.yaw = facing[index][lane]+yaw;
      state.subject = index ? subject : undefined;
      state.speaking = Boolean(i === speaker && speech && seconds < speech.duration);
      const focus = state.focus;
      if (i === speaker && speech) {
        const samples = speech.mouth;
        const u = seconds*20, k = Math.floor(u);
        state.mouth = samples ? mix(samples[k] ?? 0,samples[k+1] ?? 0,u-k) : 0;
        if (tour.longVisit) articulate(state,speech,seconds);
        if (!i) state.gesture = pointing;
        if (badge && !answering) state.badge = beat(seconds,17.35,21.55,.65);
        if (answering || !index) {
          state.exchange = Math.max(beat(seconds,.4,3.25,.8),answering ? .7*beat(seconds,6.7,9.4) : 0);
        }
        if (party && !answering && !i && index === tour.stops.length) {
          state.exchange = beat(seconds,31.55,35.56,.87);
        }
      }
      const glance = i === 0
        ? pointing
        : index && !reduced && !answering ? .1 + .89*beat((seconds+i*1.9)%10.7,2,8.1,1.15) : 0;
      const partner = i ? world[index][0] : eye;
      const other = world[index][lane === 1 ? 2 : 1];
      const checkIn = !i && speech && !answering ? beat(seconds,5.7,8.2,1.1) : 0;
      for (let j = 0; j < 3; j++) {
        const audience = mix(partner[j],world[index][1+index%2][j],checkIn);
        const listening = speaker && i !== speaker ? world[index][place(speaker)][j] : mix(audience,subject[j],glance);
        focus[j] = i && exchange ? mix(listening,other[j],exchange) : listening;
      }
      if (i && bronze) {
        // The horse is on Jon's left, the jar on Kit's right. Both look
        // into the middle only when the guide asks them to.
        const screens = beat(seconds,i === 1 ? .6 : 8.2,18.25,1.2) + beat(seconds,49.2,56.9,1);
        const look = Math.max(screens,beat(seconds,16.8,23.25,1.1));
        for (let j=0;j<3;j++) focus[j] = mix(focus[j],subject[j],look);
        focus[2] += screens*(lane === 1 ? 1.03 : -1.03);
      }
      if (party && i === 2 && speech && !answering) {
        // Kit catches our eye while telling the story about her brother.
        // Let the smile arrive with the punch line, then return at the
        // final stop. Leave enough time for her to turn to Jon's question.
        const seneca = stop?.id === 'seneca', finalStop = stop?.id === 'south-ashoka-public-dhamma';
        const look = seneca ? beat(seconds,31.55,35.95,.86) + beat(seconds,37.95,41.43,.91)
          : finalStop ? beat(seconds,24.32,31.68,1.14) : 0;
        state.exchange = seneca ? beat(seconds,38.63,41.54,.86) : finalStop ? beat(seconds,27.25,32.2,1.28) : 0;
        if (look) for (let j=0;j<3;j++) focus[j] = mix(focus[j],eye[j],look);
      }
    }
    party?.rest(index,sceneTime,reduced,facing[index]);
  }

  function walk(index: number, clock: number, aspect: number, speed: number, recording?: MuseumDocentRecording, speechTime = 0) {
    const {paths,duration} = pathsByLeg[index-1];
    const wait = party?.depart(index,facing[index-1]) ?? 0;
    if (party) legs[index-1].duration = duration + wait;
    const t = Math.max(0,clock-wait);
    const viewer = paths[3].sample(t);
    const lead = paths[0].sample(t);
    for (let i = 0; i < 3; i++) {
      sampleTourWalker(frame.actors[place(i)],node,paths[i],t,duration,speed,
        party?.outgoing(i,facing[index-1][i]) ?? facing[index-1][i],
        facing[index][i],world[index][i ? 0 : 3],i ? undefined : lead);
    }
    if (recording && speechTime < recording.duration) {
      const speaker = frame.actors[speakerAt(recording,speechTime)];
      speaker.speaking = true;
      speaker.mouth = recording.mouth?.[Math.floor(speechTime*20)] ?? 0;
      if (tour.longVisit) articulate(speaker,recording,speechTime);
    }
    party?.walk(index,t,speed,clock);
    const goal = view(index,aspect);
    if (t >= duration) return goal;
    const end = ease(t,duration-3.4,duration-.1);
    const look = Math.atan2(viewer.x-lead.x,viewer.z-lead.z);
    const pose = {x:viewer.x,z:viewer.z,yaw:turn(look,goal.yaw,end),pitch:mix(-.14,goal.pitch,end)};
    if (tour.longVisit) {
      const before = view(index-1,aspect,index===1 ? 36 : 0);
      const leave = 1-ease(t,0,2.5), settle = ease(t,duration-2.5,duration);
      pose.x += (before.x-places[index-1][3][0])*leave+(goal.x-places[index][3][0])*settle;
      pose.z += (before.z-places[index-1][3][1])*leave+(goal.z-places[index][3][1])*settle;
      pose.yaw = turn(pose.yaw,before.yaw,leave);
      pose.pitch = mix(pose.pitch,before.pitch,leave);
    }
    return pose;
  }

  rest(0,0,meetingView(tour));
  return {frame,legs,rest,walk,view};
}
