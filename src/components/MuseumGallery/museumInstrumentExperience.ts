import {MUSEUM_BERKELEY_VISIT, MUSEUM_BRONZE_VISIT, MUSEUM_CAMUS_VISIT, MUSEUM_HUME_VISIT, MUSEUM_HUSSERL_VISIT, MUSEUM_NYAYA_VISIT} from '../../data/museum/museumInstrumentGeometry';

import {MUSEUM_TREE_VISIT} from '../../data/museum/museumTreeGeometry';

export type InstrumentId = typeof MUSEUM_CAMUS_VISIT.id | typeof MUSEUM_TREE_VISIT.id | keyof typeof guidedInstrumentTiming
  | 'greek-philosophy-reception' | 'plato-cave-book-vii' | 'zeno-elea' | typeof MUSEUM_BRONZE_VISIT.id | typeof MUSEUM_NYAYA_VISIT.id;
export type InstrumentPhase = 'playing' | 'paused' | 'waiting' | 'released' | 'finished';
export type InstrumentAction = 'play' | 'right' | 'sound' | 'tour' | number;
export type InstrumentView = {
  phase: InstrumentPhase;
  reduced: boolean;
  sound: boolean;
  quiet: boolean;
  step: number;
};
export type InstrumentTiming = {
  hold: number;
  duration: number;
  // Deliberate stills, including the instant just before the result.
  steps: readonly number[];
};

// Match the carillon entrance (1.80 s), hidden collision (11.43 s)
// and final bell (12.75 s) to gaps in the recorded narration.
export const guidedInstrumentTiming = {
  [MUSEUM_BERKELEY_VISIT.id]: {delay: 7.3, wait: 2.65},
  [MUSEUM_HUME_VISIT.id]: {delay: 0, wait: 3.93},
  [MUSEUM_HUSSERL_VISIT.id]: {delay: 1.2, wait: 3.68},
};

// Pause before revealing the result. A solo visitor can take as long as
// they like. On tour a timed release also follows the guide's narration.
// Maps and menus stop both clocks.
export function createInstrumentPlayback({hold, duration, steps}: InstrumentTiming) {
  let elapsed = 0, previous = 0, step = 0, released = false, paused = false;
  let wait = Infinity;
  let last: number | undefined;
  function restart(delay = 0, waitingSeconds = Infinity) {
    elapsed = -delay;
    wait = waitingSeconds;
    previous = step = 0;
    released = paused = false;
    last = undefined;
  }
  function phase(): InstrumentPhase {
    if (elapsed >= duration) return 'finished';
    if (!released && elapsed >= hold) return 'waiting';
    if (paused) return 'paused';
    return released ? 'released' : 'playing';
  }
  return {
    restart, phase,
    suspend() {last = undefined;},
    get step() {return step;},
    get timedWait() {return !released && Number.isFinite(wait);},
    get preparing() {return elapsed<0;},
    get time() {return Math.max(0,elapsed);},
    consumePrevious() {
      const from = previous;
      previous = Math.max(0,elapsed);
      return from;
    },
    // Keep the guide's demonstrations on the recording clock. A slow
    // frame must not move the final bell into the next spoken line.
    follow(seconds:number, cue:{delay:number; wait:number}) {
      const t=seconds-cue.delay;
      const held=Math.max(0,Math.min(cue.wait,t-hold));
      previous=Math.max(0,elapsed);
      elapsed=Math.min(duration,t-held);
      wait=cue.wait-held;
      released=t>=hold+cue.wait;
      last=undefined;
    },
    tick(now: number, reduced: boolean) {
      const delta = last === undefined ? 0 : Math.max(0,Math.min(.15,now-last));
      last = now;
      if (reduced || paused) return;
      previous = Math.max(0,elapsed);
      elapsed = Math.min(duration, elapsed + delta);
      if (!released && elapsed >= hold) {
        const spent = Math.min(wait,elapsed-hold);
        elapsed -= spent;
        wait -= spent;
        released = wait <= 0;
      }
    },
    act(reduced: boolean) {
      last = undefined;
      if (elapsed >= duration) return restart();
      if (elapsed >= hold) released = true;
      if (reduced) {
        previous = Math.max(0,elapsed);
        elapsed = steps[step++] ?? duration;
      } else if (elapsed !== hold) {
        paused = !paused;
      }
    },
  };
}

// The canvas and visitor controls live in different React roots. Publish
// only discrete changes, never a frame timer or a reference to a mesh.
const observers = new Set<() => void>();
const controls = new Map<InstrumentId, (command: InstrumentAction) => void>();
const views = new Map<InstrumentId, InstrumentView>();
let pending: {id: InstrumentId; at: number} | undefined;

export function watchMuseumInstrument(onChange: () => void) {
  observers.add(onChange);
  return () => observers.delete(onChange);
}
export const instrumentView = (id: InstrumentId) => views.get(id);

export function updateMuseumInstrument(id: InstrumentId, view?: InstrumentView) {
  const old = views.get(id);
  if (old === view || (old && view && old.phase === view.phase && old.reduced === view.reduced &&
    old.step === view.step && old.sound === view.sound && old.quiet === view.quiet)) return;
  if (view) views.set(id,view);
  else views.delete(id);
  observers.forEach(callback => callback());
}

export function registerMuseumInstrument(id: InstrumentId, command: (action: InstrumentAction) => void) {
  controls.set(id,command);
  if (pending?.id === id) {
    if (performance.now() - pending.at < 2000) command('tour');
    pending = undefined;
  }
  return () => {
    if (controls.get(id) !== command) return;
    controls.delete(id);
    updateMuseumInstrument(id);
  };
}

export function operateMuseumInstrument(id: InstrumentId, command: InstrumentAction) {
  controls.get(id)?.(command);
}

/** Call once at the start of a docent stop, including a narration replay. */
export function playMuseumInstrument(id: string) {
  if (id !== MUSEUM_HUME_VISIT.id && id !== MUSEUM_HUSSERL_VISIT.id &&
    id !== MUSEUM_CAMUS_VISIT.id && id !== MUSEUM_BERKELEY_VISIT.id && id !== MUSEUM_BRONZE_VISIT.id) return;
  const command = controls.get(id);
  if (command) command('tour');
  else pending = {id, at: performance.now()};
}
