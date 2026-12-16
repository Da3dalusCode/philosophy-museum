import {useEffect, useSyncExternalStore} from 'react';
import {Volume2, VolumeX} from 'lucide-react';
import {MUSEUM_TREE_VISIT} from '../../data/museum/museumTreeGeometry';
import {MUSEUM_BERKELEY_VISIT, MUSEUM_BRONZE_VISIT, MUSEUM_HUME_VISIT, MUSEUM_HUSSERL_VISIT, MUSEUM_NYAYA_VISIT} from '../../data/museum/museumInstrumentGeometry';
import {
  instrumentView, operateMuseumInstrument, watchMuseumInstrument,
  type InstrumentAction, type InstrumentId, type InstrumentView,
} from './museumInstrumentExperience';
import './museumInstrumentControls.css';

function instructions({phase, reduced, sound, step}: InstrumentView, id: InstrumentId, touch: boolean) {
  if (id==='greek-philosophy-reception') {
    if (phase==='playing') return ['Follow the gold threads.', 'Finish turn'];
    if (step===0) return ['Pick the person you noticed first. Now follow the lines of the hall.', 'Draw the threads'];
    if (step===1) return ['They meet between Plato and Aristotle. Look at what each man does with his right hand.', 'Find their hands'];
    if (step===2) return ['Plato points up. Aristotle holds his palm down. Their other hands carry books.', 'Find the books'];
    return ['Plato carries the Timaeus, about the cosmos. Aristotle’s Ethics asks how to live well.', 'Wind back'];
  }
  if (id===MUSEUM_TREE_VISIT.id) {
    if (phase==='playing') return [step===4 ? 'Watch the dog choose a path.' : 'Watch the branches move.', 'Skip motion'];
    if (step===0) return ['Three species share one genus, animal. Try sorting them by sleep.', 'Sort by sleep'];
    if (step===1) return ['The lion and dog are asleep. Watch the lion’s eyes.', 'Wake the lion'];
    if (step===2) return ['The lion changed branches but kept its species. Porphyry calls sleep an accident.', 'Wake the dog'];
    if (step===3) return ['The dog follows a scent to three paths. It loses the scent on two of them.', 'Test the paths'];
    if (step===4) return ['The dog takes the third path without testing it. What explains the choice?', 'Reason'];
    if (step===5) return ['Porphyry agrees. He thinks animals can reason by nature, just as we do.', 'Try again'];
    return ['Could both be true? Porphyry points out that reasoning comes naturally to us, too.', 'Try again'];
  }
  if (id === MUSEUM_NYAYA_VISIT.id) {
    if (phase==='playing') return [step===5 ? 'Watch the kiln door.' : step===4 ? 'Watch the potter.' : 'Watch the wheels turn.', 'Skip motion'];
    if (step===0) return ['Two plumes. Where would you look for fire?', 'Lower left'];
    if (step===1) return ['Waterfall spray on the left. What’s rising on the right?', 'Lower right'];
    if (step===2) return ['A potter’s kiln. Is the other plume a clue to a second fire?', 'Lower left'];
    if (step===3) return ['Spray on the left. Can we identify the plume over the kiln?', 'Ask the potter'];
    if (step===4) return ['The potter confirms fresh woodsmoke rising from this kiln. What does that tell you?', 'Open the kiln'];
    return ['You can see the fire now. The woodsmoke already gave you reason to infer it.', 'Raise the ridge'];
  }
  if (id === MUSEUM_BRONZE_VISIT.id) {
    if (phase==='playing') return [step===3 ? 'Watch both outlines.' : 'Watch the light change.', 'Show result'];
    if (step===0) return ['A modern bronze casts a horse’s shadow. What else?', 'Switch lamps'];
    if (step===1) return ['A vessel on the right. The bronze hasn’t moved.', 'Light both'];
    if (step===2) return ['Which shadow tells the whole story?', 'Tilt the bronze'];
    return ['Both outlines changed. What stayed the same?', 'Reset lamps'];
  }
  if (id === 'plato-cave-book-vii') return ['Which way will the shadows go?', 'Move the flame'];
  if (id === 'zeno-elea') return ['Can a runner finish an endless list of steps?',
    phase === 'finished' ? 'Replay' : reduced ? 'Next step' : phase === 'paused' ? 'Resume' : 'Pause'];
  if (phase === 'paused') return ['Look closely, then let it run.', 'Resume'];
  if (id === MUSEUM_BERKELEY_VISIT.id) {
    if (phase==='waiting') return ['Could a nearer door fill the same outline?', 'Lift second door'];
    if (phase==='released') return ['Compare the doors from the brass eye.', reduced ? 'Next still' : 'Pause'];
    if (phase==='finished') return ['Same view. How far would you reach?', 'Replay'];
    return ['Watch the red image on the ruler shrink.', reduced ? 'Next still' : 'Pause'];
  }
  const music = id === MUSEUM_HUSSERL_VISIT.id;
  if (phase === 'waiting') return music
    ? [sound ? 'Can you feel the last note coming?' : 'Five rings still glow. What comes next?', 'Ring last bell']
    : ['Which ball will emerge?', 'Release shot'];
  if (phase === 'finished') return music
    ? [touch ? 'Tap a bell to play it.' : 'Try the bells with keys 1–6.', 'Replay']
    : ['Did seeing the impact prove it had to happen?', 'Replay'];
  if (phase === 'released') return music
    ? ['What made that feel like an ending?', reduced ? 'Finish' : 'Pause']
    : ['Now watch the contact in the open.', reduced ? 'Next still' : 'Pause'];
  if (reduced) return music
    ? [step < 6 ? 'Light one moon with each note.' : 'Play the same phrase again.', 'Next beat']
    : ['Follow the ivory ball.', 'Next still'];
  if (music) return [sound ? 'Listen for the phrase to repeat.' : 'Each note lights a moon. Watch it wane.', 'Pause'];
  return ['When will the red ball move?', 'Pause'];
}

function Experiment({id, touch, quiet}: {id: InstrumentId; touch: boolean; quiet: boolean}) {
  const view = useSyncExternalStore(watchMuseumInstrument, () => instrumentView(id), () => undefined);
  const music = id === MUSEUM_HUSSERL_VISIT.id;
  const canHear = music && !quiet && !view?.quiet;
  const chooseSide = view?.phase==='waiting' && ((id===MUSEUM_NYAYA_VISIT.id && view.step===0) ||
    (id===MUSEUM_TREE_VISIT.id && view.step===4));
  useEffect(() => {
    if (!view) return;
    function keydown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
        (event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable],[role="dialog"]'))) return;
      let action: InstrumentAction;
      if (event.code === 'KeyX') action = 'play';
      else if (event.code === 'KeyB' && chooseSide) action = 'right';
      else if (event.code === 'KeyB' && canHear) action = 'sound';
      else if (music && view?.phase === 'finished' && /^[1-6]$/.test(event.key)) action = Number(event.key)-1;
      else return;
      event.preventDefault();
      operateMuseumInstrument(id,action);
    }
    window.addEventListener('keydown',keydown);
    return () => window.removeEventListener('keydown',keydown);
  }, [id, canHear, chooseSide, music, view]);
  if (!view) return null;
  const [prompt, action] = instructions(view,id,touch);
  return <div className="museum-experiment" data-phase={view.phase} data-touch={touch}>
    <span className="museum-experiment-prompt" aria-live="polite">{prompt}</span>
    <div className="museum-experiment-actions">
      <button type="button" aria-keyshortcuts="X" onClick={() => operateMuseumInstrument(id,'play')}>
        {!touch && <kbd>X</kbd>}{action}
      </button>
      {chooseSide && <button type="button" aria-keyshortcuts="B" onClick={() => operateMuseumInstrument(id,'right')}>
        {!touch && <kbd>B</kbd>}{id===MUSEUM_TREE_VISIT.id ? 'Instinct' : 'Lower right'}
      </button>}
      {canHear && <button type="button" aria-keyshortcuts="B" onClick={() => operateMuseumInstrument(id,'sound')}>
        {view.sound ? <Volume2 aria-hidden size={16}/> : <VolumeX aria-hidden size={16}/>}
        {view.sound ? 'Mute bells' : 'Hear tune'}{!touch && <kbd>B</kbd>}
      </button>}
    </div>
  </div>;
}

export function MuseumInstrumentControls({id, touch = false, quiet = false}: {
  id?: string; touch?: boolean; quiet?: boolean;
}) {
  if (id !== MUSEUM_HUME_VISIT.id && id !== MUSEUM_HUSSERL_VISIT.id && id !== MUSEUM_BERKELEY_VISIT.id &&
    id !== 'greek-philosophy-reception' && id !== 'plato-cave-book-vii' && id !== 'zeno-elea' && id !== MUSEUM_BRONZE_VISIT.id &&
    id !== MUSEUM_NYAYA_VISIT.id && id !== MUSEUM_TREE_VISIT.id) return null;
  return <Experiment id={id} touch={touch} quiet={quiet}/>;
}
