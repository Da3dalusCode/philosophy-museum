import {longVisitParty, stageGiants} from './museumLongVisitParty';
import type {DocentTour, Formation, TourPoint} from '../../data/museum/museumDocentTours';
import {museumDocentScript, type MuseumDocentRecording} from '../../data/museum/museumDocentScript';
import {spokenCue} from '../../data/museum/museumSpokenCue';
import type {MuseumPose, MuseumRuntimeNodeDefinition} from '../../data/museum/museumWorldTypes';
import type {MuseumDocentFrame, MuseumEscortActor} from './museumDocentFrame';
import {museumPointToWorld} from './museumWorldTransform';
import {arc, docentLeg, ease, mix} from './museumDocentPath';
import {createProcession, sampleTourWalker} from './museumProcession';
import {raphaelId, raphaelMoving, raphaelView} from './museumRaphaelStudy';
import {visitComposition,visitFocus} from './museumVisitFocus';
import {createTourListening, listeningBearing} from './museumTourListening';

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

// Resolve these beats once from the performed lines, never during animation.
const waiter=museumDocentScript['sartre-bad-faith'];
const badgeStart=spokenCue(waiter,'Look at my badge') ?? 18;
const badgeEnd=spokenCue(waiter,'Could it tell you') ?? waiter.duration-3;
const waking=spokenCue(museumDocentScript['china-zhuangzi-butterfly-dream'],'Then he wakes') ?? 11.6;
const seneca=museumDocentScript['witness-seneca'];
const lions=museumDocentScript['witness-south-ashoka-public-dhamma'];
const message=spokenCue(seneca,'My brother sent') ?? 32;
const concern=spokenCue(seneca,'Is he all right') ?? 36;
const recipe=spokenCue(seneca,'He wanted Dad') ?? 37.5;
const postcard=spokenCue(lions,'My brother') ?? 24;
const half=spokenCue(lions,'I’m leaving him half') ?? 28;
const farewell=spokenCue(lions,'Thank you for walking') ?? lions.duration-2.8;

function reception(tour:DocentTour) {
  if (!tour.longVisit) return;
  const key=tour.id+'-00';
  const track=tour.longVisit.recordings[key];
  const [,model,,door]=tour.longVisit.directions[key];
  if (tour.id==='giants') {
    // Finish the two private questions before indicating the model. Stay
    // through the line about the building and return for the departure.
    const start=door.at;
    const point=spokenCue(track,'Over the next fifty minutes') ?? door.end;
    return {start,end:track.duration,fade:3.05,point,sign:undefined};
  }
  return {start:Math.max(.2,model.at-2.85),end:model.end+3.1,fade:3.1,sign:door,point:undefined};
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
  if (tour.id === 'giants') tour = stageGiants(tour);
  const welcome=reception(tour);
  const recordings = new Map<MuseumDocentRecording, string>();
  for (const [id, clip] of Object.entries(tour.longVisit?.recordings ?? {})) {
    if (clip) recordings.set(clip, id);
  }
  // Stop numbers are shared by introductions, answers and exhibit narration.
  // Bind to the actual take and let only the current speaker articulate.
  function guideClock(clip: MuseumDocentRecording | undefined, at: number) {
    const guide = frame.actors[0];
    const id = clip && at < clip.duration && !speakerAt(clip, at) ? recordings.get(clip) : undefined;
    guide.firstLine = id === 'first-00' ? at : id === 'walk-first-01' ? 40 + at : -1;
    guide.spokenStop = id;
    guide.spokenTime = at;
  }
  // Some visitors speak from beside or behind the viewing mark. Turn
  // during the preceding silence and stay to hear the start of the reply.
  const speakers=tour.stops.map((stop,i)=>{
    const track=tour.longVisit?.recordings[tour.id+'-'+String(i+1).padStart(2,'0')];
    const turns=track?.speakers;
    const n=turns?.findIndex(c=>c.actor!==0) ?? -1;
    if (!track || !turns || n<0) return;
    const start=turns[n].at, reply=turns[n+1]?.at ?? track.duration;
    // A scored scene already frames both speakers and controls the return
    // to the exhibit. Do not start a second competing camera movement.
    if (stop.shots) return;
    const showWork=stop.looks?.some(({from,until})=>from<=reply && reply<until);
    return {start,listener:turns[n].actor,
      from:start-(showWork ? 2.17 : 3.25), front:start+(showWork ? 1.02 : .55),
      end:showWork ? reply-4 : Math.min(reply+3,track.duration-4.3),
      stillEnd:showWork ? reply : Math.min(reply+3,track.duration-4.3)};
  });
  // The reception take is zero. Include the final stop for the farewell.
  const visit=tour.longVisit;
  const endings=visit ? Array.from({length:tour.stops.length+1},(_,i)=>
    visit.recordings[tour.id+'-'+String(i).padStart(2,'0')].duration) : [];
  const party = tour.id === 'first' || tour.id === 'giants'
    ? longVisitParty(frame,tour,pathsByLeg,node)
    : tour.id === 'witness' ? createProcession(frame,tour,pathsByLeg,node) : undefined;
  // An explicit Next may leave one or two last steps to finish before
  // departure. Keep the authored leg times independent of that wait.
  const legs = party ? pathsByLeg.map(leg=>({...leg})) : pathsByLeg;
  const place = party?.place ?? ((actor: number) => actor);
  const places = [tour.gathering,...tour.stops.map(s=>s.places)];
  const listening = tour.longVisit && createTourListening(tour,frame);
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
    if (i && j && j<3 && listening) {
      const asks = visit?.recordings[tour.id+'-'+String(i).padStart(2,'0')].speakers?.some(c=>c.actor===j);
      return listeningBearing(listener,bearing(p,objects[i]),asks);
    }
    return i ? turn(listener,bearing(p,objects[i]),j ? .56 : .26) : listener;
  }));
  const yaw = node.worldTransform.yaw;

  // The visitor's view stays level while walking. At the stop, leave space
  // for the guide at the edge of a wide screen. In portrait, favor the work.
  function view(index: number, aspect: number, seconds = 0, reduced = false, exchange = 0): MuseumPose {
    if (!index) {
      const pose=meetingView(tour);
      if (welcome) {
        const look=beat(seconds,welcome.start,welcome.end,welcome.fade);
        const sign=welcome.sign ? ease(seconds,welcome.sign.at-.8,welcome.sign.end+1) : 0;
        const model=reduced ? Number(look>=.5) : look;
        // Turn to the little painting on the atrium board before leaving.
        const turn=reduced ? Number(seconds>=30.6) : ease(seconds,28.35,30.98);
        const glance=tour.id==='first' ? 1.144*turn : 0;
        if(tour.id==='first')pose.pitch+=.131*turn;
        pose.yaw+=.9*model-glance;
        pose.pitch-=.089*model;
      }
      return pose;
    }
    const {id,object,detail} = tour.stops[index-1];
    const [mira,,,[cx,cz]] = places[index];
    let x = cx, z = cz;
    if (tour.longVisit) {
      const {portrait,looks,address,indicate,shots,setback} = tour.stops[index-1];
      const narrow = portrait ? 1-ease(aspect,.72,shots?.length ? 1.46 : 1.17) : 0;
      let heading = bearing([object[0],object[2]],[cx,cz]);
      let pitch = Math.atan2(object[1]-node.layout.eyeHeight,Math.hypot(object[0]-cx,object[2]-cz));
      if (portrait) {
        // Leave room for the title rail and Anna in staged pictures.
        // Start farther along the same sightline without shifting the
        // destination of a later walk towards an exhibit.
        const back=setback ?? (shots?.length ? .85 : 0);
        const framing=mix(Math.min(1,back/(Math.hypot(portrait[0]-cx,portrait[1]-cz)||1)),1,narrow);
        x=mix(cx,portrait[0],framing);
        z=mix(cz,portrait[1],framing);
        heading=turn(heading,portrait[2],narrow);
        pitch=mix(pitch,portrait[3],narrow);
      }
      // A few pairs of objects cannot share one frame. With reduced
      // motion, use two still views instead of losing the second subject.
      // Measure the guide once from the arrival mark. Recomputing this
      // test during a dolly can cross the framing threshold in one frame.
      const guideOffset=arc(heading,bearing(mira,[x,z]));
      let studying=0;
      for (const {from,until,wide,narrow:phone,transition} of looks ?? []) {
        if (seconds<from || seconds>=until) continue;
        const approach=phone?.length===4 ? phone : undefined;
        // The longer walk from the rear of the group to the Ideal City
        // needs the full approach time on a wide screen too.
        const wideTime=id==='plato-republic' ? transition : Math.min(3.25,transition);
        const amount=reduced ? 1 : beat(seconds,from,until,mix(wideTime,transition,narrow));
        studying=Math.max(studying,amount);
        if (approach) {
          // In portrait the visitor starts behind the audience. Pass
          // between the two rows before turning toward the second panel.
          const aisle=id==='plato-cave-book-vii' ? narrow : 0;
          const across=mix(amount,1-(1-amount)**1.65,aisle);
          const forward=mix(amount,amount**2,aisle);
          x=mix(x,mix(wide[0],approach[0],narrow),across);
          z=mix(z,mix(wide[1],approach[1],narrow),forward);
        } else {
          x=mix(x,wide[0],amount*(1-narrow));
          z=mix(z,wide[1],amount*(1-narrow));
        }
        heading=turn(heading,turn(wide[2],approach?.[2] ?? phone?.[0] ?? heading,narrow),amount);
        pitch=mix(pitch,mix(wide[3],approach?.[3] ?? phone?.[1] ?? pitch,narrow),amount);
      }
      if (shots?.length) {
        const aim=visitComposition(tour.stops[index-1],seconds,reduced,x,z,node.layout.eyeHeight,aspect,exchange);
        return {x,z,yaw:aim.yaw,pitch:aim.pitch,arrival:{id,x,z,yaw:aim.yaw}};
      }
      if (tour.id==='first' && id===raphaelId) {
        const shot=raphaelView(tour,seconds,reduced,x,z,node.layout.eyeHeight,heading,pitch);
        heading=shot.yaw;
        pitch=shot.pitch;
        // Let visitors see who is presenting the painting. Leave room for
        // the full arch as the argument turns to Raphael's perspective.
        if (!reduced) {
          const share=ease(aspect,1.28,1.71)*(1-ease(seconds,7.1,10.8));
          heading-=.302*share;
          pitch-=.054*share;
        }
      }
      if (!reduced) {
        if (Math.abs(guideOffset)<1.29) {
          const shared=address?.reduce((sum,[start,end])=>Math.max(sum,beat(seconds,start,end,3.4)),0) ?? 0;
          // Open in a two-shot when the first words introduce the work.
          // Holding through linked phrases avoids panning to every gesture.
          // Reserve the full frame for a closer look or an optical study.
          const first=indicate[0];
          const introduce=id!==raphaelId && first && first[0]<10 &&
            (!looks?.length || looks[0].from>2);
          const linked=indicate[1] && indicate[1][0]<26 ? indicate[1] : first;
          const through=id==='anaximander' ? 52 : linked ? linked[1]+1.35 : 0;
          // Come back from the doorway for Anna's closing question.
          const closing=tour.id==='first' && index===tour.stops.length
            ? ease(seconds,endings[index]-11.7,endings[index]-7.5) : 0;
          const opening=introduce ? Math.max(1-ease(seconds,through,through+3.75),closing) : 0;
          const room=Math.max(0,Math.min(.36,1-.625/Math.max(.01,Math.abs(guideOffset))));
          // In a resting wide shot the guide is often standing exactly
          // on the edge. Keep her shoulders in the frame as she talks.
          // The perspective demonstration needs a straight central axis.
          const edge=Math.abs(guideOffset);
          const together=id===raphaelId || edge>1.09 ? 0
            : Math.max(0,Math.min(.34,1-.665/Math.max(.01,edge)));
          const present=Math.max(shared*(id==='jainism' ? .265 : .375),opening*room,together)
            *(1-studying)*ease(aspect,1.3,1.68);
          heading+=guideOffset*present;
          pitch=mix(pitch,-.073,present);
        }
        const guide=bearing(mira,[x,z]);
        if (exchange && Math.abs(arc(heading,guide))<1.29) {
          heading=turn(heading,guide,exchange*.95);
          pitch=mix(pitch,-.073,exchange*.95);
        }
      }
      const study=visitFocus(tour,index,seconds,reduced);
      if(study){
        const [a,b,c]=study.study.centre;
        const strength=study.weight*(1-exchange);
        heading=turn(heading,Math.atan2(x-a,z-c),strength);
        pitch=mix(pitch,Math.atan2(b-node.layout.eyeHeight,Math.hypot(x-a,z-c)),strength);
      }
      const turnTaking=speakers[index-1];
      if(turnTaking){
        const {listener,start,from,front,end,stillEnd}=turnTaking;
        const hear=reduced ? Number(seconds>=start && seconds<stillEnd)
          : ease(seconds,from,front)*(1-ease(seconds,end,end+4));
        const response=turn(bearing(places[index][place(listener)],[x,z]),bearing(mira,[x,z]),.32);
        heading=turn(heading,response,hear*(1-exchange));
        pitch=mix(pitch,-.094,hear*(1-exchange));
      }
      return {x,z,yaw:heading,pitch,arrival:{id,x,z,yaw:heading}};
    }
    const dream = id === 'china-zhuangzi-butterfly-dream';
    if (dream && !reduced) {
      // The two faces are constructed for eyes 94 cm either side of
      // centre. Merely panning in place would show the same face twice.
      const approach = ease(seconds,0,1.8);
      const sweep = ease(seconds,3.5,6.6)-ease(seconds,waking,waking+2.9);
      x = mix(cx, object[0]-.94 + 1.88*sweep,approach);
      z = mix(cz,object[2]+2.30,approach);
    }
    // The waiter is an invitation to notice the guide's own role. Come
    // close enough to read her badge, then make room for the departure.
    const badge = !reduced && id === 'sartre-bad-faith' ? beat(seconds,badgeStart-2.7,badgeEnd+3.25,2.68) : 0;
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
      const close = id === 'seneca' ? beat(seconds,message-1.7,seneca.duration+1.4,2.25)
        : beat(seconds,postcard-2.5,farewell+1,2.65);
      const amount = close * (1-attention) * mix(.97,.795,ease(aspect,.67,1.52));
      heading = turn(heading,bearing(kit,[x,z]),amount);
      pitch = mix(pitch,-.092,amount);
      if (id !== 'seneca') {
        const thanks = ease(seconds,farewell-1.5,farewell+2);
        heading = turn(heading,bearing(mira,[x,z]),thanks*.94);
        pitch = mix(pitch,-.09,thanks);
      }
    }
    return {x,z,yaw:heading,pitch,arrival:{id,x,z,yaw:heading}};
  }

  function rest(index: number, seconds: number, viewer: MuseumPose, recording?: MuseumDocentRecording, reduced = false, answering = false) {
    frame.incomingLens=0;
    const eye = toWorld([viewer.x,viewer.z],1.62);
    frame.poster = index===0 && tour.id==='first'
      ? (reduced ? Number(seconds>=30.6) : ease(seconds,29.52,31.62)) : 0;
    const stop = tour.stops[index-1];
    const speech = reduced ? undefined : recording;
    guideClock(speech, seconds);
    const badge = !tour.longVisit && stop?.id === 'sartre-bad-faith';
    const speaker = speech ? speakerAt(speech,seconds) : 0;
    const sceneTime = answering ? frame.seconds ?? seconds : seconds;
    party?.cue(index,sceneTime,reduced);
    const bronze = !tour.longVisit && !answering && speech && stop?.id === 'jainism';
    const exchange = bronze ? beat(seconds,22.7,26.4,.88) : 0;
    let pointing = 0;
    let mark=-1;
    // A chapter opener has a different performance from the main exhibit.
    if (speech && stop && !answering && (!tour.longVisit ||
        speech === tour.longVisit.recordings[tour.id+'-'+String(index).padStart(2,'0')])) {
      for (const [k,[start,end]] of stop.indicate.entries()) {
        const amount=beat(seconds,start,end);
        if (amount>pointing) { mark=k; pointing=amount; }
      }
    }
    const detail = details[index-1];
    const subject = indications[index];
    const aim=stop?.aims?.[mark];
    if (stop?.aims) {
      const target=Array.isArray(aim) ? aim : targets[index];
      for (let k=0;k<3;k++) subject[k]=target[k];
      if (aim==='hand') {
        // Raise a hand beside the face, within the guide's shoulder line.
        // This is a demonstration, independent of the image on the wall.
        const [x,,z]=world[index][0],angle=facing[index][0]+yaw+.9;
        subject[0]=x+.41*Math.sin(angle);
        subject[1]=1.89;
        subject[2]=z+.41*Math.cos(angle);
      }
    }
    if (!index && welcome?.point!==undefined && speech && !answering) {
      pointing=beat(seconds,welcome.point-.39,welcome.point+2.68);
      subject[0]=114.5; subject[1]=1.12; subject[2]=-66.1;
    }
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
      state.subject = index || pointing ? subject : undefined;
      state.speaking = Boolean(i === speaker && speech && seconds < speech.duration);
      const focus = state.focus;
      if (i === speaker && speech) {
        const samples = speech.mouth;
        const u = seconds*20, k = Math.floor(u);
        state.mouth = samples ? mix(samples[k] ?? 0,samples[k+1] ?? 0,u-k) : 0;
        if (tour.longVisit) articulate(state,speech,seconds);
        if (!i) {
          state.gesture = pointing;
          if (aim==='group') state.exchange=pointing;
        }
        if (badge && !answering) state.badge = beat(seconds,badgeStart-.65,badgeEnd+.6,.65);
        if (answering || !index) {
          state.exchange = Math.max(beat(seconds,.4,3.25,.8),answering ? .7*beat(seconds,6.7,9.4) : 0);
        }
        if (tour.id==='witness' && !answering && !i && index === tour.stops.length) {
          state.exchange = beat(seconds,farewell,lions.duration+1.2,.87);
        }
      }
      const glance = i === 0
        ? aim==='group' ? 0 : aim==='hand' ? .28*pointing : pointing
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
      if (tour.id==='witness' && i === 2 && speech && !answering) {
        // Kit catches our eye while telling the story about her brother.
        // Let the smile arrive with the punch line, then return at the
        // final stop. Leave enough time for her to turn to Jon's question.
        const seneca = stop?.id === 'seneca', finalStop = stop?.id === 'south-ashoka-public-dhamma';
        const look = seneca ? beat(seconds,message-.5,concern,.86) + beat(seconds,recipe+.45,speech.duration+.6,.91)
          : finalStop ? beat(seconds,postcard+.35,farewell+.1,1.14) : 0;
        state.exchange = seneca ? beat(seconds,recipe+1,speech.duration+.75,.86) : finalStop ? beat(seconds,half-.9,farewell+.6,1.28) : 0;
        if (look) for (let j=0;j<3;j++) focus[j] = mix(focus[j],eye[j],look);
      }
    }
    party?.rest(index,sceneTime,reduced,facing[index]);
    listening?.rest(index,sceneTime,viewer,reduced,answering);
  }

  // The first line at a stop often faces the guide. The spoken approach
  // can ask the group to study the artwork before that conversation starts.
  function exhibitView(index: number, aspect: number) {
    const target=view(index,aspect,0,true);
    const [x,y,z]=tour.stops[index-1].object;
    return {...target,yaw:Math.atan2(target.x-x,target.z-z),
      pitch:Math.atan2(y-node.layout.eyeHeight,Math.hypot(target.x-x,target.z-z))};
  }

  function walk(index: number, clock: number, aspect: number, speed: number, recording?: MuseumDocentRecording, speechTime = 0,
    leftAt = endings[index-1] ?? 0) {
    guideClock(recording, speechTime);
    const {paths,duration} = pathsByLeg[index-1];
    const wait = party?.depart(index,facing[index-1]) ?? 0;
    if (party) legs[index-1].duration = duration + wait;
    const t = Math.max(0,clock-wait);
    frame.incomingLens=ease(t,duration-2.95,duration);
    frame.poster = tour.id==='first' && index===1 ? ease(leftAt,29.52,31.62)*(1-ease(clock,0,1.85)) : 0;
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
    listening?.walk(index,t,duration);
    const goal = view(index,aspect);
    if (t >= duration) return goal;
    const end = ease(t,duration-3.4,duration-.1);
    const look = Math.atan2(viewer.x-lead.x,viewer.z-lead.z);
    const pose = {x:viewer.x,z:viewer.z,yaw:turn(look,goal.yaw,end),pitch:mix(-.14,goal.pitch,end)};
    if (tour.longVisit) {
      const before = view(index-1,aspect,leftAt);
      const leave = 1-ease(t,0,2.5), settle = ease(t,duration-2.5,duration);
      pose.x += (before.x-places[index-1][3][0])*leave+(goal.x-places[index][3][0])*settle;
      pose.z += (before.z-places[index-1][3][1])*leave+(goal.z-places[index][3][1])*settle;
      pose.yaw = turn(pose.yaw,before.yaw,leave);
      pose.pitch = mix(pose.pitch,before.pitch,leave);
      if (tour.id==='giants') {
        // As the group passes the partition, look at the object while it
        // is named, then settle on the opening composition. A personal
        // turn or a detour still takes precedence in the session.
        const [x,y,z]=tour.stops[index-1].object;
        const across = index===3 || index===7;
        const turnAt = duration - (across ? 14.3 : 13);
        const amount=ease(t,turnAt,turnAt+5)*(1-ease(t,duration-3.3,duration-.15));
        pose.yaw=turn(pose.yaw,Math.atan2(pose.x-x,pose.z-z),amount);
        const pitch=Math.atan2(y-node.layout.eyeHeight,Math.hypot(pose.x-x,pose.z-z));
        pose.pitch=mix(pose.pitch,pitch,amount);
      }
      if (index===1 && tour.id==='first') {
        // Once we turn into the bay, keep the map in view as the guide
        // steps aside. Following her all the way loses it on a phone.
        const [x,,z]=tour.stops[0].object;
        // Interpolate the map and the final two-shot directly. Otherwise
        // the walking gaze leaks back in as the two transitions overlap.
        const arrive=turn(bearing([x,z],[pose.x,pose.z]),goal.yaw,end);
        pose.yaw=turn(pose.yaw,arrive,ease(t,duration-12,duration-6));
      }
    }
    return pose;
  }

  rest(0,0,meetingView(tour));
  function movingDetail(id:string | undefined, seconds:number) {
    if (tour.id==='first' && id===raphaelId) return raphaelMoving(tour,seconds);
    return (id==='china-zhuangzi-butterfly-dream' && seconds<waking+3.25) ||
      (id==='sartre-bad-faith' && seconds>badgeStart-3 && seconds<badgeEnd+3.75);
  }
  return {frame,legs,rest,walk,view,exhibitView,movingDetail};
}
