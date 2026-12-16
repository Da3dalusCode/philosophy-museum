import type {DocentStop} from './museumDocentTours';
import type {MuseumDocentRecording} from './museumDocentRecording';

type Sightline = [x:number,z:number,yaw:number,pitch:number];
type Turn = [yaw:number,pitch:number];
type Study = [from:number, to:number, pose:Sightline, portrait?:Turn|Sightline, anticipation?:number];

// During the longer arguments there is time to turn slightly towards
// the guide without losing the work. Leave experiments completely clear.
const address: Record<string,[number,number][]> = {
  'first-01': [[25,43]],
  'first-03': [[19,37]],
  'first-06': [[41,67]],
  'first-08': [[43,72]],
  'first-10': [[23,39]],
  'first-17': [[45,68]],
  'first-18': [[54,70]],
  'first-21': [[59,78]],
  'first-22': [[25,43]],
  'giants-01': [[67,82]],
  'giants-02': [[44,64]],
  'giants-03': [[24,45],[155,181]],
  'giants-04': [[43,63]],
  'giants-05': [[81,104]],
  'giants-06': [[77,103]],
  'giants-07': [[74,100]],
  'giants-08': [[54,80]],
  'giants-09': [[79,103]],
  'giants-10': [[40,64]],
  'giants-11': [[73,99]],
  'giants-12': [[45,74]],
  'giants-13': [[64,90]],
  'giants-14': [[30,53]],
  'giants-15': [[77,100]],
  'giants-16': [[72,98]],
  'giants-17': [[34,53]],
  'giants-18': [[46,73],[152,173]],
};

// Measured closer looks. The first two columns are direction offsets in
// the recording. A negative end counts back from the end in seconds.
// In portrait, a turn keeps both halves of an instrument in view.
// A full sightline brings one small detail close enough to study.
const studies: Record<string,Study[]> = {
  'first-06': [[0,1,[50.446,-75.885,1.571,.11]]],
  'first-07': [[2,-1,[36.48,-62.81,.994,.006],[.975,.017],8.5]],
  'first-09': [[0,-32,[28.259,-77.51,-1.366,-.009],[-.96,.024]]],
  'first-11': [[0,1,[30,-62.937,0,.256]]],
  'first-13': [[0,1,[8.281,-61,1.571,.203]]],
  'first-14': [[0,1,[11.82,-59,-1.571,.246]]],
  'first-15': [[1,2,[8,-71.107,0,.216]]],
  'first-16': [[0,1,[-14.333,-78.5,0,.173]]],
  'first-17': [[0,1,[-20.57,-75,1.571,.236]]],
  'first-18': [[0,1,[-26.81,-64.45,-1.571,.33]]],
  'first-19': [[0,1,[-46.09,-78.51,-2.345,.096],[-2.14,.061]],
               [7,-1,[-46.09,-78.51,-2.345,.096],[-2.14,.061]]],
  'first-23': [[0,2,[-75.493,-64.45,-1.571,.162]]],
  'first-24': [[6,7,[-87.04,-78.31,-2.33,.092],[-2.168,.059]]],
  'first-25': [[0,1,[-86.243,-64.45,-1.571,.187]]],
  'first-27': [[0,1,[-102.127,-75.55,1.571,.112]]],
  'first-28': [[1,2,[-114.187,-64.45,1.571,-.131]],
               [3,-1,[-112.507,-64.45,1.085,.078],[1.085,.078]]],
  'giants-01': [[0,1,[-30,-40.953,3.142,.148]]],
  'giants-03': [[1,2,[36.12,-75.425,1.571,-.185],[36.56,-75.425,1.571,-.136]]],
  'giants-04': [[0,1,[-83.4,-50.53,0,-.05]]],
  'giants-05': [[0,1,[-74.667,-36.45,1.571,.075]]],
  'giants-06': [[0,1,[74.64,-36.34,1.571,.311]]],
  'giants-07': [[0,1,[-110.8,-19.55,-1.571,.173]]],
  'giants-14': [[1,-2,[44.70,20.57,-1.571,-.04],[44.52,20.45,-1.68,-.045]]],
  'giants-18': [[0,1,[10,59.203,0,.149]]],
};

export function stageLongVisit(
  id:string, stops:DocentStop[], recordings:Record<string,MuseumDocentRecording>,
  directions:Record<string,{at:number;end:number}[]>,
): DocentStop[] {
  return stops.map((stop,i)=>{
    const key=id+'-'+String(i+1).padStart(2,'0');
    const cues=directions[key] ?? [];
    const length=recordings[key]?.duration ?? 0;
    const looks=(studies[key] ?? []).flatMap(([start,end,wide,narrow,lead=0])=>{
      const from=Math.max(0,(cues[start]?.at ?? 0)-lead);
      const until=end<0 ? length+end : cues[end]?.at ?? length;
      if (until-from<6) return [];
      // Crossing the full distance from a portrait start needs another step.
      const transition=Math.min(narrow?.length===4 ? 4.75 : 3.25,(until-from)/2);
      return [{from,until,wide,narrow,transition}];
    });
    // Let the gesture begin with the invitation to look, then drop the
    // hand. Long argument passages shouldn't turn into continuous pointing.
    const indicate:[number,number][]=[];
    for (const cue of cues) {
      if (indicate.length>=3) break;
      const time=Math.max(.25,cue.at-1.45);
      if (time-(indicate.at(-1)?.[1] ?? -20)<11 || time+3.2>length) continue;
      indicate.push([time,time+3.2]);
    }
    const moments = (address[key] ?? []).flatMap(([from,to]):[number,number][]=>{
      const until = Math.min(to,length-1.25);
      return until-from>9 ? [[from,until]] : [];
    });
    return {...stop,looks,indicate,address:moments};
  });
}
