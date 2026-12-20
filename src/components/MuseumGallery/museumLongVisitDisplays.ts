import {longVisitDirections} from '../../data/museum/museumLongVisitDirections';
import type {InstrumentTiming} from './museumInstrumentExperience';
import type {RidgeMotion} from './museumRidgeMotion';

// These are direction numbers within the *recorded stop*, not times in a
// draft, walking cues or caption boundaries. The narration clock is also
// available in silence. Nothing here starts a timer or an input handler.
function starts(key:string,...directions:number[]) {
  return directions.map(i=>longVisitDirections[key]?.[i]?.at ?? Infinity);
}
// The playback clock is tied to Hume's installed table. Guard its place
// in the route in validateMuseumLongVisits whenever a tour is reordered.
export const giantsBilliardsKey = 'giants-11';
const cues = {
  'first-02': starts('first-02',2,3,4,5), // threads, hands, books, rewind
  'first-04': starts('first-04',1),       // release the runner
  'first-07': starts('first-07',1),       // move the lamp alone
  'first-19': starts('first-19',2,3,4,5,6), // sleep, lion, dog, paths, instinct
  'first-24': starts('first-24',1,2,3,5), // spray, kiln, report, door
  'first-26': starts('first-26',1,2,4),   // change lamps, both, tilt
  [giantsBilliardsKey]: [],                       // starts with the track
};

// A gallery can be resident before its lazy or incrementally built case is
// complete. Check the active mount without pulling model code into the player.
const mounted = new Map<string,()=>boolean>();
export function mountLongDisplay(key:keyof typeof cues,ready=()=>true) {
  mounted.set(key,ready);
  return ()=>{if (mounted.get(key)===ready) mounted.delete(key);};
}
export function longDisplayReady(key:string) {
  return !Object.hasOwn(cues,key) || !!mounted.get(key)?.();
}

const fraction = (t:number,reduced:boolean) => reduced ? Number(t>=.5) : Math.min(1,Math.max(0,t));
function ease(t:number,reduced:boolean) {
  const x=fraction(t,reduced);
  return x*x*(3-2*x);
}

export const raphaelTurn = 1.42;
export function guidedReels(seconds:number,reduced:boolean):[number,number,number] {
  const turns=cues['first-02'];
  for (let i=turns.length-1;i>=0;i--) {
    if (seconds>=turns[i]) return [i,(i+1)%4,fraction((seconds-turns[i])/raphaelTurn,reduced)];
  }
  return [0,0,1];
}

export const runnerStills = [3.5,5.8,7.55,9.2,10.45,12];
export function guidedRunner(seconds:number,reduced:boolean) {
  const t=Math.max(0,seconds-cues['first-04'][0]);
  if (!reduced) return Math.min(12,t);
  // End just before speech resumes, as the continuous run does.
  if (t>=11.6) return 12;
  for (let i=runnerStills.length-1;i>=0;i--) if (t>=runnerStills[i]) return runnerStills[i];
  return 0;
}

export function guidedLamp(seconds:number,reduced:boolean) {
  return .236-.472*ease((seconds-cues['first-07'][0])/3,reduced);
}

// Replay the few completed actions to reach any point in the scene. This
// preserves the solo mechanisms' travel and easing even across a seek, a
// question or a chapter restart. The operator chooses left first at the
// ridge and the right-hand verdict (instinct) after the dog runs.
export function guidedSequence(key:'first-19'|'first-24',motion:Pick<RidgeMotion,'reset'|'advance'|'tick'>,
  seconds:number,reduced:boolean) {
  const events=cues[key];
  motion.reset();
  for (let i=0;i<events.length && seconds>=events[i];i++) {
    const tree=key==='first-19',elapsed=seconds-events[i];
    motion.advance(tree && i===4);
    // In stills, show the dog checking each fork before the central path.
    // Jumping straight to the final pose would lose both the order of the
    // checks and the moment he leans towards the word INSTINCT.
    if (reduced && tree && i===3 && elapsed<2.6) motion.tick(elapsed<1.3 ? .69 : 1.66,false);
    else if (reduced && tree && i===4 && elapsed<1.6) motion.tick(1.24,false);
    else motion.tick(elapsed,reduced || (i+1<events.length && seconds>=events[i+1]));
  }
}

export function guidedBronze(seconds:number,reduced:boolean) {
  const [change,both,tilt]=cues['first-26'];
  const other=ease((seconds-change)/3,reduced);
  return [1-other+ease((seconds-both)/3,reduced),other,ease((seconds-tilt)/1.85,reduced)] as const;
}

export function guidedBilliards(seconds:number,reduced:boolean,{hold,duration,steps}:InstrumentTiming,wait:number) {
  const t=Math.min(duration,seconds<=hold ? seconds : Math.max(hold,seconds-wait));
  if (!reduced) return t;
  // The shutter must already be up for the question. Keep the third result
  // hidden until after the hold, then show the outgoing red and the return.
  return t>=duration ? duration : t>=10.5 ? steps[4] : t>=7.9 ? steps[3] :
    t>=6.26 ? hold : t>=4.5 ? steps[1] : t>=1.5 ? steps[0] : 0;
}
