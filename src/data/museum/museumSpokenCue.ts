import type {MuseumDocentRecording} from './museumDocentRecording';

// Follow the spoken phrase even when a retake has different caption breaks.
// This is a framing cue, never a trigger for a timed sound or an exhibit.
export function spokenCue(track:MuseumDocentRecording, phrase:string, pauses?:{at:number;end:number}[]) {
  const words=track.cues.map(c=>c.text).join(' ');
  let offset=words.indexOf(phrase);
  if (offset<0) return undefined;
  for (const [i,{text,at}] of track.cues.entries()) {
    if (offset<text.length) {
      // Allow for a cue halfway through a caption but don't interpolate
      // across a long silence reserved for looking at the work.
      const next=track.cues[i+1]?.at ?? track.duration;
      const silence=pauses?.find(p=>p.at>at && p.at<next);
      const span=Math.min((silence?.at ?? next)-at,text.length/12);
      return at+span*offset/text.length;
    }
    offset-=text.length+1;
  }
}
