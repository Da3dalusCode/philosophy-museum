import type {MuseumDocentRecording} from '../../data/museum/museumDocentRecording';

// Keep the departure invitation at the door, then let visitors see the room
// before the guide points out the map. Cut only in the unvoiced lead-in to
// the last line. A replacement without a clean break plays continuously.
function mapBreak({cues,mouth}:MuseumDocentRecording) {
  const line=cues.find(c=>c.text.startsWith('On your left, the little blue map'));
  if (!line || !mouth) return;
  // A caption can land slightly ahead of, or behind, the first phoneme.
  // Search back through the same pause, never across another spoken word.
  const latest=Math.round((line.at-.12)*20);
  for (let frame=latest; frame>3 && frame>=latest-3; frame--) {
    if (mouth[frame] !== 0) break;
    if (mouth.slice(frame-2,frame+3).every(v=>v===0)) return {at:frame/20,caption:line.at};
  }
}

export function walkingSpeechPlan(key:string,clip:MuseumDocentRecording,duration:number) {
  const free=Math.max(0,duration-clip.duration);
  // In the absence of a specific visual cue, share the unscripted silence
  // between the two sides of the passage. Never stretch the recording.
  let start=Math.max(2.6,free/2);
  let split:{at:number; caption:number; resume:number}|undefined;
  switch (key) {
    case 'first-01': {
      const cut=mapBreak(clip);
      start=1.4;
      if (cut && free>start+1.5) split={...cut,resume:free+cut.at-1.15};
      break;
    }
    case 'first-05': // Try halving the distance while there's still room.
    case 'first-09': // The walk recording includes the change of ceiling.
    case 'first-16':
      start=2.6;
      break;
    case 'first-21': // Watch the stars give way to flowers.
    case 'first-26': // Entering the Jain rooms.
      start=8;
      break;
    // The visitors have to be through the doorway to see the detail
    // Anna names. Give them a few seconds to find it after she finishes.
    case 'giants-21':
      start=Math.max(2.6,free-1.6);
      break;
    case 'giants-03':
    case 'giants-07':
    case 'giants-10':
      // All three pictures face across the direction of travel. Let the
      // viewer pass the edge of the partition before naming the picture.
      start=free-.35;
      break;
    case 'first-20': // “Here’s the man” as the head comes into view.
      start=free-1;
      break;
    case 'witness-greek-philosophy-reception':
      start=free-5;
      break;
  }
  return {start:Math.max(0,Math.min(free,start)),split};
}
