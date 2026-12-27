import type {RoomVisit} from './museumWitnessRooms';
import {visitFocus} from './museumVisitFocus';
import type {DocentTour} from '../../data/museum/museumDocentTours';
import {museumDocentQuestions, museumDocentScript, type MuseumDocentRecording} from '../../data/museum/museumDocentScript';
import type {MuseumPose, MuseumRuntimeNodeDefinition} from '../../data/museum/museumWorldTypes';
import {playMuseumInstrument} from './museumInstrumentExperience';
import {longDisplayReady} from './museumLongVisitDisplays';
import {createDocentMotion, speakerAt} from './museumDocentMotion';
import {findTourArrival, localTourView, saveTourBookmark, tourIncludes, tourRecordingKey, type TourArrival} from './museumDocentRoute';
import {DocentVoice} from './museumDocentVoice';
import {walkingSpeechPlan} from './museumWalkingSpeech';
import {bridgePickup, visitTiming, walkingBridge} from './museumVisitTiming';
import {arc, ease} from './museumDocentPath';
import {museumPointFromWorld, museumPoseToWorld} from './museumWorldTransform';
import {normalizeYaw} from './museumMovement';

// Time to study a work in silence before advancing on an optional room visit.
export const roomGap = 2.4;

export function tourQuestion(tour:DocentTour,index:number) {
  const key=tourRecordingKey(tour,index);
  if (!tour.longVisit) return museumDocentQuestions[key];
  const question = tour.longVisit.questions['answer-'+key]?.question;
  const answer = tour.longVisit.recordings['answer-'+key];
  return question && answer ? {question,answer} : undefined;
}

type Phase = 'meeting' | 'introducing' | 'walking' | 'speaking' | 'answering' | 'finished' | 'aside';
type Visit = {
  phase: Phase;
  relocating: boolean;
  index: number;
  caption: string;
  speaker: number;
  muted: boolean;
  unavailable: boolean;
  paused: boolean;
  following: boolean;
  waiting: boolean;
  questionOpen: boolean;
  aside?: RoomVisit;
};

// One session, shared between the canvas and the visitor controls. React
// receives only transitions and caption changes, never the frame stream.
export function createDocentSession(
  tour: DocentTour, node: MuseumRuntimeNodeDefinition, narration: boolean,
  wake: () => void,
  start = 0,
  relocate?: (destination: TourArrival) => void,
) {
  const motion = createDocentMotion(tour,node);
  const voice = new DocentVoice();
  if (narration) voice.enable();
  const listeners = new Set<() => void>();
  let state: Visit = {
    phase: 'meeting', relocating: start > 0, index: start, caption: '', speaker: 0, muted: voice.muted,
    unavailable: false, paused: false, following: true, waiting: false, questionOpen: false,
  };
  const keys = Array.from({length:tour.stops.length+1},(_,i)=>tourRecordingKey(tour,i));
  const library = tour.longVisit?.recordings ?? museumDocentScript;
  const tracks = keys.map(id=>library[id]);
  const timings=keys.map((key,i)=>visitTiming(tour,i,key));
  let bridge: MuseumDocentRecording|undefined;
  let bridgePlan: ReturnType<typeof walkingSpeechPlan>|undefined;
  // Chapter openers play in place. An abbreviated bridge plays once,
  // during the walk, if Next skipped its context.
  let pickup = start && tour.longVisit ? library['pickup-'+keys[start]] : undefined;
  let walkingSpeech = 0;
  let bridgeStart = 0;
  let leftAt = 0;
  let currentNode = node;
  // React may commit the new hall after the next canvas frame. The
  // arrival is already expressed in that hall's local coordinate system.
  let destinationId: string | undefined;
  const awaitingRoom = (location: MuseumRuntimeNodeDefinition) =>
    destinationId !== undefined && location.id !== destinationId;
  let interruption: {time: number; phase: 'speaking' | 'finished'; triggered: boolean} | undefined;
  const seen = new Set<string>();
  let wasPaused = false;
  let elapsed = 0, glide = 1, freeLook = 0;
  let welcomeReadyAt: number | undefined;
  let cut = true, triggered = false, disposed = false;
  voice.prepare(pickup ?? tracks[start]);
  if (start) motion.rest(start,0,motion.view(start,1));
  function publish(changes: Partial<Visit>) {
    state = {...state,...changes};
    listeners.forEach(fn=>fn());
  }
  function captions(track: MuseumDocentRecording, seconds: number) {
    let caption = '';
    if (seconds > 0 && seconds < track.duration) {
      for (const cue of track.cues) {
        if (cue.at > seconds) break;
        if (state.phase==='walking' && cue.at<bridgeStart) continue;
        caption = cue.text;
      }
      if (tour.longVisit && (state.phase === 'speaking' || state.phase === 'walking')) {
        const prefix=state.phase!=='walking' ? '' :
          track===library['pickup-'+keys[state.index]] ? 'pickup-' : 'walk-';
        const key = prefix+keys[state.index];
        const holds = tour.longVisit.directions[key] ?? [];
        if (holds.some(({at,end})=>seconds>=(at ? at+.45 : 0) && seconds<end)) caption='';
      }
    }
    const speaker = speakerAt(track,seconds);
    if (state.caption!==caption || state.speaker!==speaker || state.unavailable!==voice.unavailable)
      publish({caption,speaker,unavailable:voice.unavailable});
  }

  function arrive(index: number, instant = false, ready = false) {
    elapsed = ready && !pickup ? timings[index].offset : 0;
    triggered = false;
    cut = instant;
    if (index !== start) pickup = undefined;
    voice.prepare(pickup ?? tracks[index]);
    if (index) saveTourBookmark(tour,index);
    const settling = tour.longVisit && index && !ready;
    publish({phase:settling ? 'meeting' : pickup ? 'introducing' : 'speaking',relocating:Boolean(settling && instant),
      index,caption:'',speaker:0,waiting:false,paused:false,unavailable:false,questionOpen:false});
    wake();
  }
  function toggleQuestion() {
    if (!state.index || (state.phase !== 'speaking' && state.phase !== 'finished')) return;
    if (!state.questionOpen) {
      wasPaused = state.paused;
      voice.stop();
    }
    publish({questionOpen:!state.questionOpen,paused:state.questionOpen ? wasPaused : true});
    wake();
  }
  function ask() {
    const {phase,index} = state;
    if (!index || (phase !== 'speaking' && phase !== 'finished')) return;
    const question = tourQuestion(tour,index);
    if (!question) return;
    interruption = {time:elapsed,phase,triggered};
    voice.answer(question.answer);
    elapsed = 0;
    triggered = false;
    freeLook = 0;
    publish({phase:'answering',caption:'',paused:false,questionOpen:false,unavailable:false});
    wake();
  }
  function stepAside(destination: RoomVisit) {
    const {phase,index} = state;
    const {room,position} = destination;
    if (disposed || room.anchor !== tour.stops[index-1]?.id || !room.works[position]) return false;
    const {id,recording,question} = room.works[position];
    if (phase === 'speaking' || phase === 'finished') {
      wasPaused = state.paused;
      interruption = {time:elapsed,phase,triggered};
      if (recording) voice.answer(recording);
      else voice.stop();
    } else if (phase === 'aside') {
      if (recording) voice.prepare(recording,true);
      else voice.stop();
    } else return false;
    seen.add(id);
    elapsed = 0;
    cut = false;
    freeLook = 0;
    publish({phase:'aside',aside:destination,following:false,waiting:false,paused:false,
      caption:recording ? '' : question,speaker:0,questionOpen:false,unavailable:false});
    wake();
    return true;
  }

  function backToTour() {
    if (!interruption) return;
    const {phase,time} = interruption;
    elapsed = time;
    triggered = interruption.triggered;
    interruption = undefined;
    voice.prepare(tracks[state.index]);
    publish({phase,caption:'',aside:undefined,paused:state.aside ? wasPaused : false,unavailable:false});
    wake();
  }
  function next() {
    if (disposed) return;
    const {index,phase} = state;
    if (phase === 'aside') return rejoin();
    if (phase === 'answering') return backToTour();
    if (state.questionOpen) return toggleQuestion();
    if (phase === 'finished') return;
    voice.stop();
    if (phase === 'introducing') {
      pickup = undefined;
      arrive(index,false,true);
    } else if (phase === 'walking') {
      freeLook = 0;
      publish({following:true});
      arrive(index,true);
    } else if (index === tour.stops.length) {
      saveTourBookmark(tour,0);
      publish({phase:'finished',caption:'',paused:false,waiting:false});
    } else if (tour.stops[index].transfer) {
      // A change of gallery in Giants is a new arrival. Never send the
      // guide, listener or camera along a chord through the building.
      freeLook = 0;
      publish({following:true});
      arrive(index+1,true);
    } else {
      const key=keys[index+1];
      bridge=tour.longVisit && phase==='speaking' ? walkingBridge(key,tracks[index],elapsed,library) : library['walk-'+key];
      bridgePlan=bridge && walkingSpeechPlan(key,bridge,motion.legs[index].duration);
      // The alternate introduction welcomes us to the next gallery in
      // its first sentence. Wait until we have crossed the threshold.
      if (key==='first-16' && bridge && bridgePlan && bridge===library['pickup-'+key]) {
        bridgePlan.start=Math.max(0,motion.legs[index].duration-bridge.duration-1.5);
      }
      leftAt=elapsed;
      bridgeStart=bridge && phase==='speaking' && elapsed<tracks[index].duration-.6
        ? bridgePickup(keys[index+1],bridge) : 0;
      elapsed = 0;
      glide = 1;
      walkingSpeech = 0;
      voice.prepare(bridge ?? tracks[index+1]);
      publish({phase:'walking',index:index+1,caption:'',paused:false,waiting:false,unavailable:false});
    }
    wake();
  }
  function togglePause() {
    if (state.questionOpen) return toggleQuestion();
    if (state.phase === 'finished') return;
    if (!state.paused) voice.stop();
    publish({paused:!state.paused});
    wake();
  }
  function rejoin() {
    if (state.aside) backToTour();
    freeLook = 0;
    cut = cut || !state.following;
    publish({following:true,waiting:false});
    wake();
  }
  function replay() {
    // A walk can be skipped, but never take a shortcut through a wall
    // automatically. A replay stays at the current listening position.
    if (state.phase === 'walking') return;
    if (state.aside) return stepAside(state.aside);
    rejoin();
    if (state.phase === 'answering') {
      voice.stop();
      elapsed = 0;
      triggered = false;
      publish({caption:'',paused:false});
      return;
    }
    arrive(state.index,cut);
  }
  function manual(kind: 'move' | 'look') {
    if (kind === 'move' && state.aside) backToTour();
    if (kind === 'move' && state.following) publish({following:false});
    if (kind === 'look') freeLook = 3;
  }
  function mute(enabled: boolean) {
    if (enabled) voice.mute();
    else voice.enable();
    publish({muted:enabled,unavailable:false});
    wake();
  }

  function camera(pose: MuseumPose, target: MuseumPose, dt: number, reduced: boolean) {
    if (tour.continuous && cut) {
      const destination = findTourArrival(tour,state.index,target,state.phase==='walking');
      if (destination && destination.targetNode.id !== currentNode.id && relocate) {
        destinationId = destination.targetNode.id;
        relocate(destination);
        cut = false;
        return;
      }
    }
    const goal = tour.continuous ? localTourView(currentNode,target) : target;
    pose.x = goal.x;
    pose.z = goal.z;
    if (freeLook <= 0) {
      const alpha = cut || reduced ? 1 : 1-Math.exp(-6.3*dt);
      const limit = cut || reduced ? Math.PI : 1.26*dt;
      const step = (x: number) => Math.max(-limit,Math.min(limit,x*alpha));
      pose.yaw = normalizeYaw(pose.yaw+step(arc(pose.yaw,goal.yaw)));
      pose.pitch += step(goal.pitch-pose.pitch);
    }
    pose.arrival = goal.arrival;
    cut = false;
  }

  // Return the next frame deadline. Only a moving camera needs full cadence.
  function tick(pose: MuseumPose, seconds: number, aspect: number, reduced: boolean, location = node,
    picturesReady: (assets:string[])=>boolean = () => true) {
    if (awaitingRoom(location)) return Infinity;
    destinationId = undefined;
    currentNode = location;
    const viewer = () => tour.continuous ? museumPoseToWorld(location,pose) : pose;
    if (disposed || document.hidden) return Infinity;
    const dt = Math.max(0,Math.min(.1,seconds));
    const {index,phase,following,waiting,paused} = state;
    motion.frame.holding = paused || waiting || phase === 'aside' || phase === 'finished';
    if (paused && !cut) {
      if (phase === 'walking') glide = 0;
      return Infinity;
    }
    const stop = tour.stops[index-1];
    motion.frame.exhibit = phase === 'speaking' || phase === 'answering' ||
      (tour.longVisit && (phase === 'meeting' || phase === 'introducing' || phase === 'aside' || phase === 'finished')) ? stop?.id : undefined;
    if (phase === 'aside' && state.aside) {
      // The group waits where the visitor left it. No second AudioContext,
      // no change to the chapter bookmark or the interrupted conversation.
      const {room,position,playAll} = state.aside;
      const {recording} = room.works[position];
      motion.rest(index,interruption?.time ?? 0,viewer(),undefined,reduced);
      if (!recording) return Infinity;
      if (elapsed < recording.duration) {
        elapsed = voice.advance(elapsed,dt);
        captions(recording,Math.min(elapsed,recording.duration-.01));
        return 40;
      }
      if (!playAll) return Infinity;
      elapsed += dt;
      if (elapsed < recording.duration+roomGap) return 80;
      const nextWork = room.works[position+1];
      if (nextWork) {
        if (stepAside({room,position:position+1,playAll})) Object.assign(pose,nextWork.pose);
      } else rejoin();
      return 0;
    }
    const guide = motion.frame.actors[0];
    const local = museumPointFromWorld(location,guide);
    const range = Math.hypot(pose.x-local.x,pose.z-local.z);
    // Gallery 01 can be within earshot across the auditorium wall. Resume
    // by proximity only once the visitor is back on the tour route.
    const stay = phase !== 'finished' && !following &&
      (range > (waiting ? 4.6 : 6.1) || !tourIncludes(tour,location));
    if (stay !== waiting) {
      if (stay) voice.stop();
      publish({waiting:stay});
    }
    const running = !stay && !paused;
    motion.frame.holding = !running || phase === 'finished';
    const time = running ? dt : 0;
    freeLook = Math.max(0,freeLook-time);
    motion.frame.time += reduced ? 0 : time;
    if (phase === 'meeting') {
      motion.frame.seconds = 0;
      elapsed += time;
      if (following) camera(pose,motion.view(index,aspect,0,reduced),dt,reduced);
      motion.rest(index,0,viewer(),undefined,reduced);
      if (destinationId) {
        elapsed = 0;
        return 0;
      }
      // Let the reception fade finish before the first spoken syllable.
      if (!index && motion.frame.preparing && elapsed<8) return 30;
      if (!index && motion.frame.ready && !reduced) {
        welcomeReadyAt ??= elapsed;
        if (elapsed - welcomeReadyAt < .38) return 30;
      }
      if (!running || elapsed < (stop?.transfer ? 1.65 : .48)) return 40;
      // Cold reception downloads can outlast an ordinary gallery change.
      // Settled failures count as ready. Keep a way out for a stalled load.
      if (!motion.frame.ready && elapsed < (index ? 6 : 20)) return 40;
      if (tour.longVisit && index && elapsed < 12 &&
        (!longDisplayReady(keys[index]) || !picturesReady(stop.studyAssets ?? []))) return 60;
      arrive(index,false,true);
      return 40;
    }
    if (phase === 'introducing' && pickup) {
      // The artwork and any apparatus hold their opening positions until
      // the same first frame that a continuous visitor would see.
      if (running) {
        elapsed = voice.advance(elapsed,dt);
        captions(pickup,elapsed);
      }
      if (following) camera(pose,motion.view(index,aspect,0,reduced),dt,reduced);
      motion.rest(index,elapsed,viewer(),running ? pickup : undefined,reduced);
      if (elapsed >= pickup.duration+.55) next();
      return running ? 36 : Infinity;
    }
    if (phase === 'walking') {
      const aside = bridge;
      const approach = bridgePlan;
      if (tour.longVisit && aside && running && walkingSpeech<aside.duration)
        voice.anticipate(tracks[index]);
      // In reduced motion, listen to the bridge from a stationary position.
      // A visitor can still use Next to skip this part of the conversation.
      if (reduced && (!tour.longVisit || !aside || walkingSpeech >= aside.duration)) {
        rejoin();
        arrive(index,true);
        camera(pose,motion.view(index,aspect,0,true),dt,true);
        motion.rest(index,0,viewer(),undefined,true);
        return 90;
      }
      // Reduced motion holds a single view throughout the passage. Restore
      // that same view on Rejoin, even partway through the recording.
      const atDestination = Boolean(approach?.split) || tour.id==='giants';
      if (reduced && following && (cut || (atDestination && !elapsed))) {
        cut = true;
        const stopIndex = atDestination ? index : index-1;
        const at = atDestination ? 0 : leftAt;
        const target=tour.id==='giants' ? motion.exhibitView(index,aspect) : motion.view(stopIndex,aspect,at,true);
        camera(pose,target,dt,true);
        motion.rest(stopIndex,at,viewer(),undefined,true);
        if (destinationId) return 0;
      }
      glide = Math.min(1,Math.max(0,glide+(running ? 1 : -1)*dt*2.25));
      elapsed += dt*glide;
      if (aside && approach && running && time > 0 && walkingSpeech < aside.duration &&
          (walkingSpeech>0 || elapsed >= (reduced ? .45 : approach.start))) {
        const split=approach.split;
        const waitingAtTurn=split && !reduced && walkingSpeech===split.at && elapsed<split.resume;
        if (!waitingAtTurn) {
          const until=split && walkingSpeech<split.at ? split.at : undefined;
          walkingSpeech=voice.advance(walkingSpeech || bridgeStart,dt,until);
          if (until!==undefined && walkingSpeech>=until) {
            walkingSpeech=until;
            voice.stop();
            publish({caption:''});
          } else if (!split || walkingSpeech<split.at || walkingSpeech>=split.caption) {
            captions(aside,walkingSpeech);
          }
          if (walkingSpeech >= aside.duration) voice.prepare(tracks[index]);
        }
      }
      if (reduced) return 65;
      const talking=running && walkingSpeech>0 && walkingSpeech!==approach?.split?.at;
      const goal = motion.walk(index,elapsed,aspect,glide,talking ? aside : undefined,walkingSpeech,leftAt);
      if (following) camera(pose,goal,dt,false);
      if (elapsed >= motion.legs[index-1].duration && (!aside || walkingSpeech >= aside.duration)) arrive(index);
      return glide ? 0 : Infinity;
    }

    const answering = phase === 'answering';
    const track = answering ? tourQuestion(tour,index)!.answer : tracks[index];
    const finished = phase === 'finished';
    if (!finished && running) {
      elapsed = voice.advance(elapsed,dt);
      if (tour.longVisit && !answering && index+1<tracks.length && elapsed>track.duration-18)
        voice.anticipate(library['walk-'+keys[index+1]] ?? tracks[index+1]);
      if (!triggered && elapsed > 0) {
        triggered = true;
        if (index && !answering && !tour.longVisit) playMuseumInstrument(tour.stops[index-1].id);
      }
      captions(track,elapsed);
    }
    const attention = answering ? ease(elapsed,0,1.4)*(1-ease(elapsed,track.duration-1.45,track.duration+.3)) : 0;
    motion.frame.seconds = interruption?.time ?? elapsed;
    const view = motion.view(index,aspect,interruption?.time ?? elapsed,reduced,attention);
    if (following) camera(pose,view,dt,reduced);
    motion.rest(index,elapsed,viewer(),finished || stay || paused ? undefined : track,reduced,answering);
    if (!finished && elapsed > track.duration+(answering ? .65 : timings[index].linger)) next();
    if (stay || finished || paused) return Infinity;
    if (reduced) return 90;
    const {id,detail,looks} = stop ?? {};
    const moving = !answering && (motion.movingDetail(id,elapsed) || visitFocus(tour,index,elapsed,reduced)?.moving ||
      looks?.some(({from,until,transition})=>elapsed>=from && elapsed<until &&
        (elapsed<from+transition+.25 || elapsed>until-transition-.25)) ||
      (detail && elapsed >= detail.from && elapsed < detail.until &&
        (elapsed < detail.from+3.8 || elapsed > detail.until-3.8)));
    return moving || Math.abs(arc(pose.yaw,view.yaw)) > .04 && following && !freeLook ? 0 : 31;
  }

  return {
    tour, seen, stepAside, awaitingRoom, frame:motion.frame, view:motion.view, tick, manual, next, rejoin, replay, togglePause, mute, toggleQuestion, ask,
    suspend: () => voice.stop(),
    get: () => state,
    get freeLook() { return freeLook > 0; },
    subscribe(callback: () => void) {
      listeners.add(callback);
      return () => { listeners.delete(callback); };
    },
    dispose() {
      disposed = true;
      listeners.clear();
      voice.dispose();
    },
  };
}

export type DocentSession = ReturnType<typeof createDocentSession>;
