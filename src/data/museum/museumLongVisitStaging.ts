import type {DocentStop} from './museumDocentTours';
import type {MuseumDocentRecording} from './museumDocentRecording';
import {stageGiant} from './museumGiantsStaging';
import {spokenCue} from './museumSpokenCue';

type Sightline = [x:number,z:number,yaw:number,pitch:number];
type Turn = [yaw:number,pitch:number];
type Study = [from:number|string, to:number|string, pose:Sightline, portrait?:Turn|Sightline, anticipation?:number];

// During the longer arguments there is time to turn slightly towards
// the guide without losing the work. Leave experiments completely clear.
const address: Record<string,[string,string][]> = {
  'first-01': [['Take your hands away','Why should it fall']],
  'first-03': [['She argues that nothing','For Parmenides']],
  'first-06': [['You take such trouble','And the cavalry']],
  'first-08': [['Try telling them apart','For Aristotle, happiness']],
  'first-10': [['Two things to do today','You’ve just put a thief']],
  'first-15': [['In another storm','We’ve lost the fifth book']],
  'first-17': [['Take a ninth-century','Imagine that the little horse']],
  'first-18': [['In the…','Augustine tries it']],
  'first-19': [['That’s a later diagram','Suppose you say']],
  'first-21': [['In the Chāndogya Upanishad','Śvetaketu can’t see'],['Then he tells his son','Suppose you’re seeking']],
  'first-22': [['Rāmānuja takes that idea','For Rāmānuja the difference']],
  'first-23': [['Seeing, remembering','Learning to still the mind']],
  'first-26': [['In the Cave, a horse','If I tell you the horse']],
};

// Point when the guide names a visible detail. The second value is how
// long after those words begin the hand should be back at rest, including
// the 0.6 s descent. A question or a pause to watch is not a pointing cue.
const gestures: Record<string,[phrase:string, release:number, target?:DocentStop['object']][]> = {
  'first-01': [['Ocean, all the way round',2.35],['Along this coast',1.9],['Why should it fall',2]],
  'first-02': [['Raphael’s School of Athens',2.2],['One finger up',2.55],['There’s Diogenes',2.65]],
  'first-03': [['Another detail from Raphael',2.4]],
  'first-04': [['Follow the runner',2.55]],
  'first-05': [['that the pointing hand',2.25]],
  'first-06': [['The death of Socrates',2.2],['the people who have to watch him',2.15]],
  'first-07': [['There beside the jar',2.2],['On the right, the prisoners',2.55,[33.8,1.65,-64.94]],['The sun is the last thing',2.1]],
  'first-08': [['Aristotle. Here’s our man',2.45],['Here’s a later copy',2.55]],
  'first-09': [['A porch like the one',2.45,[32,2,-80.16]],['that very composed mouth',2.1]],
  'first-10': [['Epictetus, as an illustrator',2.3]],
  'first-11': [['In this Dutch print',2.65]],
  'first-12': [['Diogenes the Cynic',2.1]],
  'first-13': [['Epicurus. See the other head',3]],
  'first-14': [['That enormous red A',2.4]],
  'first-15': [['Pyrrho, a contemporary',2.1]],
  'first-16': [['Same man, twice',2.7]],
  'first-17': [['This later Arabic book',2.35]],
  'first-18': [['That’s the opening of Augustine’s',2.6]],
  'first-19': [['That’s a later diagram',2.1,[-43.74,2,-75.55]],['Wake the lion',1.55],['Watch which ones he checks',1.8]],
  'first-20': [['Possibly Plotinus',2.15],['Give me a beautiful ear',2.55]],
  'first-21': [['Look at the tree',2.6],['The teacher in this painting',2.35]],
  'first-22': [['Rāmānuja lived',2.3],['Look at those hands again',2.1]],
  'first-23': [['Hold your attention',2.75]],
  'first-24': [['Let’s start on the left',1.65],['Fresh woodsmoke',2.25],['Take that great band',2.6,[-84.78,2,-75.55]]],
  'first-25': [['Two atoms joining up',2.3]],
  'first-26': [['Now the jar',2.2],['A horse under the amber light',2.8]],
  'first-27': [['At the center is a Jina',2.6],['Look who’s listening',2.7]],
  'first-28': [['Two Jesuit missionaries',2.15],['Find the white horse',2.55]],
};

// Measured closer looks. The first two columns are direction offsets in
// the recording. A negative end counts back from the end in seconds,
// or a spoken phrase can bring the view back to the main subject.
// In portrait, a turn keeps both halves of an instrument in view.
// A full sightline brings one small detail close enough to study.
const studies: Record<string,Study[]> = {
  'first-06': [[0,'In this democracy',[50.446,-75.885,1.571,.11]]],
  'first-07': [[2,-1,[36.18,-62.18,.782,.02],[36.18,-62.18,.782,.02],10.05]],
  'first-09': [[0,'here’s a Stoic',[28.259,-77.51,-1.366,-.009],[-.96,.024]]],
  'first-11': [[0,1,[30,-62.937,0,.256]]],
  'first-13': [[0,1,[8.281,-61,1.571,.203]]],
  'first-14': [[0,1,[11.82,-59,-1.571,.246]]],
  // This ship belongs to the first anecdote. Come back to the speaker
  // before Gellius boards a different vessel in the second one.
  'first-15': [['In the story behind',1,[8,-71.107,0,.216],undefined,.65]],
  'first-16': [[0,1,[-14.333,-78.5,0,.173]]],
  'first-17': [[0,1,[-20.57,-75,1.571,.236]]],
  'first-18': [[0,1,[-26.81,-64.45,-1.571,.33]]],
  'first-19': [[0,'Lion, dog, donkey',[-46.09,-78.51,-2.345,.096],[-47.72,-79.27,-2.33,.07]],
               [7,-1,[-46.09,-78.51,-2.345,.096],[-47.72,-79.27,-2.33,.07]]],
  'first-23': [[0,2,[-75.493,-64.45,-1.571,.162]]],
  'first-24': [[6,7,[-87.04,-78.31,-2.33,.092],[-87.16,-78.47,-2.32,.084]]],
  'first-25': [[0,1,[-86.243,-64.45,-1.571,.187]]],
  'first-27': [[0,'Learning to live',[-102.127,-75.55,1.571,.112]]],
  'first-28': [['Find the white horse',2,[-114.187,-64.45,1.571,-.131],undefined,.72],
               [3,'here’s a Buddhist question',[-112.507,-64.45,1.085,.078],[1.085,.078]]],
};

// Match a detail to the spoken object, even when the guide has already
// pointed or lowered her arm. Resolve these once, off the render path.
const closeups: Record<string, [phrase:string,centre:[number,number,number],width:number,height:number,hold:number]> = {
  'first-08':['Here’s a later copy',[40.88,1.49,-81.5],2.18,1.45,7.4],
  'first-09':['that very composed mouth',[32.36,2.68,-77.25],1.53,1.8,7.7],
  'first-15':['a pig on board',[8,1.87,-73],1.7,1.02,4.7],
  'first-22':['Look at those hands again',[-71.47,2.44,-64.45],2.02,2.48,6.5],
};

export function stageLongVisit(
  id:string, stops:DocentStop[], recordings:Record<string,MuseumDocentRecording>,
  directions:Record<string,{at:number;end:number}[]>,
): DocentStop[] {
  return stops.map((stop,i)=>{
    const key=id+'-'+String(i+1).padStart(2,'0');
    const cues=directions[key] ?? [];
    if (id==='giants') return stageGiant(stop,recordings[key],cues);
    const length=recordings[key]?.duration ?? 0;
    const looks=(studies[key] ?? []).flatMap(([start,end,wide,narrow,lead=0])=>{
      const approach=typeof start==='string' ? spokenCue(recordings[key],start) : cues[start]?.at;
      const from=Math.max(0,(approach ?? 0)-lead);
      const until=typeof end==='string' ? spokenCue(recordings[key],end) ?? length
        : end<0 ? length+end : cues[end]?.at ?? length;
      if (until-from<6) return [];
      // Crossing the full distance from a portrait start needs another step.
      const transition=Math.min(narrow?.length===4 ? 4.75 : 3.25,(until-from)/2);
      return [{from,until,wide,narrow,transition}];
    });
    const aims:DocentStop['aims']=[];
    const indicate=(gestures[key] ?? []).flatMap(([phrase,release,target]):[number,number][]=>{
      const at=spokenCue(recordings[key],phrase);
      if (at===undefined) return [];
      // The first caption starts at zero even when the recording opens
      // with a silent study. Finish the rise just into the first word.
      const word=at===0 && cues[0]?.at===0 ? cues[0].end : at;
      aims.push(target);
      return [[Math.max(0,word-.42),Math.min(length,word+release)]];
    });
    const moments = (address[key] ?? []).flatMap(([start,end]):[number,number][]=>{
      const from=spokenCue(recordings[key],start),to=spokenCue(recordings[key],end);
      if (from===undefined || to===undefined) return [];
      const until = Math.min(to,length-1.25);
      return until-from>9 ? [[from,until]] : [];
    });
    const close=closeups[key];
    const word=close && spokenCue(recordings[key],close[0]);
    const closeup=close && word!==undefined ?
      {word,centre:close[1],width:close[2],height:close[3],hold:close[4]} : undefined;
    return {...stop,looks,indicate,aims,address:moments,closeup};
  });
}
