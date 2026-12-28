import type {Performance} from '../museumRehearsal';
import type {Focus,Gesture,Reply,StageDirection} from '../../../components/MuseumGallery/auditorium/actorTypes';

// Marks follow the recording, even when a new take moves a caption break.
// Search across breaks, then interpolate only within the first caption of the phrase.
const words = (text:string) => text.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export function marks(score:Performance['score'],turn:number) {
  const {cues, duration} = score.lines[turn - 1];
  const captions = cues.map(cue => words(cue.text));
  const text = ' ' + captions.join(' ') + ' ';
  return (phrase:string) => {
    const match = ' ' + words(phrase) + ' ';
    let offset = text.indexOf(match);
    if (offset < 0 || offset !== text.lastIndexOf(match)) {
      // An unresolved mark never fires and fails the rehearsal's time checks.
      return Number.NaN;
    }
    for (const [i, caption] of captions.entries()) {
      if (offset < caption.length) {
        const start = cues[i].at;
        const end = cues[i + 1]?.at ?? duration;
        return start + (end - start) * offset / caption.length;
      }
      offset -= caption.length + 1;
    }
    return Number.NaN;
  };
}

type Prompt = Pick<StageDirection,'tone'|'focus'|'listeningFocus'> & {
  looks?: readonly (readonly [phrase:string, target:Focus])[];
  gestures?: readonly (readonly [phrase:string, motion:Gesture, hold?:number])[];
  replies?: readonly (readonly [phrase:string, reaction:Reply])[];
};

// Keep each edition's acting choices in words. Pickups can move an
// entire passage without moving an actor's response to the wrong line.
export function direct(score:Performance['score'], sheet:Record<number,Prompt>):Performance['directions'] {
  return Object.fromEntries(score.lines.map(({duration},index)=>{
    const turn=index+1;
    const {looks,gestures,replies,...pose}=sheet[turn];
    const at=marks(score,turn);
    const direction:StageDirection={...pose};
    if(looks)direction.looks=looks.map(([text,to])=>[at(text),to]);
    if(replies)direction.replies=replies.map(([text,reply])=>[at(text),reply]);
    if(gestures)direction.gestures=gestures.map(([text,kind,hold=.34])=>[
      Math.min(duration-hold-.55,Math.max(.7,at(text))),kind,hold,
    ]);
    return [turn,direction];
  }));
}
