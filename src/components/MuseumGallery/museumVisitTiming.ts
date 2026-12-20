import type {DocentTour} from '../../data/museum/museumDocentTours';
import type {MuseumDocentRecording} from '../../data/museum/museumDocentRecording';
import {spokenCue} from '../../data/museum/museumSpokenCue';

// The room, the walked approach and the recording used to add a full pause
// each. Only enter a little way into verified leading silence. Keep the
// original performance clock for captions, hands, lips and exhibit machinery.
export function visitTiming(tour:DocentTour,index:number,key:string) {
  const stop=tour.stops[index-1], visit=tour.longVisit;
  if (!visit) return {offset:0, linger:1.85};
  if (!index) return {offset:0,linger:tour.id==='first' ? .08 : .35};
  const first=visit.directions[key]?.[0];
  const pan=stop.looks?.find(look=>look.from===0);
  // Let a planned opening camera move play in full. Avoid jumping to the
  // middle of a dolly, which is especially disorienting on narrow screens.
  const skip=tour.id!=='giants' && first?.at===0 && !pan ? Math.max(0,first.end-1.45) : 0;
  const silent=skip>0 && visit.recordings[key].mouth?.slice(0,Math.ceil((skip+.25)*20)).every(v=>v===0);
  const tail=visit.directions[key]?.at(-1);
  // On Giants a deliberate final reflection already includes the silence.
  // Don't put a second long pause between it and the transition.
  const held=tour.id==='giants' && tail && tail.end-tail.at>=2 && visit.recordings[key].duration-tail.end<.6;
  const linger=held ? .18 : index===tour.stops.length ? 1.85 : tour.stops[index].transfer ? 1.3 : .92;
  return {offset:silent ? skip : 0,linger};
}

// Some transitions depend on a specific example in the previous take.
// Until it has been heard, an approved chapter introduction is a better
// lead-in. Keep the full recording on the ordinary walk and on late skips.
const context:Record<string,string>={
  'first-07':'Teach the boys never',
  'first-16':'In calmer waters Gellius',
  'first-22':'Suppose you’re seeking freedom',
  'first-23':'For Rāmānuja the difference',
};
export function walkingBridge(id:string,previous:MuseumDocentRecording,at:number,
  library:Record<string,MuseumDocentRecording>) {
  const walk=library['walk-'+id];
  if (!walk || at>=previous.duration-.6) return walk;
  // This take is a single sentence about two objections. When neither
  // has been heard, allow a quiet walk instead of an unexplained “both”.
  if (id==='first-15' && at<(spokenCue(previous,'Yes. Epicurus has shown') ?? 0)) return;
  const needed=context[id];
  const until=needed && spokenCue(previous,needed);
  if (typeof until==='number' && at<until) return library['pickup-'+id] ?? walk;
  return walk;
}

// On an early Next, take a complete independent sentence from the same
// recording. Use a verified silent cut before it, never truncate a word.
export function bridgePickup(id:string,clip:MuseumDocentRecording) {
  const cue = id==='first-02' ? 'Take a question' : id==='first-05' ? 'Halfway,'
    : id==='first-27' ? 'Whose word' : id==='first-28' ? 'Northern India' : '';
  if (!cue || !clip.mouth) return 0;
  const line=clip.cues.find(c=>c.text.startsWith(cue));
  if (!line) return 0;
  const end=Math.round(line.at*20);
  for (let i=end-2;i>=end-5;i--) {
    if (clip.mouth[i]!==0) break;
    if (clip.mouth.slice(i-2,i+2).every(v=>v===0)) return i/20;
  }
  return 0;
}
