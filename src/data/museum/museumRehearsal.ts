import type {StageDirection} from '../../components/MuseumGallery/auditorium/actorTypes';
import {stageCast} from '../../components/MuseumGallery/auditorium/actorTypes';
import meaning from './debates/meaning.json';
import recording from '../../assets/museum/voices/debates/meaning.mp3';
import {directions} from './debates/meaningDirections';
import {programme} from './debates/meaningNotes';
import {purpose} from './debates/purpose';
import {anger} from './debates/anger';
import {conscience} from './debates/conscience';
import {truth} from './debates/truth';
import {society} from './debates/society';
import {reason} from './debates/reason';

type Speaker = {name:string; surname:string};
type Part = Speaker & {model:readonly [string,'male'|'female',string]};
export const moderatorSide=2;
export type Performance = {
  id:string;
  topic?:string;
  edition?:'academic'|'accessible';
  series:string;
  title:string;
  disclosure:string;
  headline:readonly [string,string];
  cast:readonly [Part,Part];
  moderator:Speaker;
  recording:string;
  score:{
    duration:number;
    entrance:{
      guests:readonly number[];
      breaks:readonly {at:number;duration:number}[];
      returnAt:number;
      handoff:number;
    };
    chapters:readonly {title:string; at:number; turn:number}[];
    lines:readonly {side:number; at:number; duration:number; mouth:string; cues:readonly {at:number;text:string}[]}[];
  };
  directions:Readonly<Record<number, StageDirection>>;
  programme:readonly {title:string;note:string;url:string}[];
};

export const performances:readonly Performance[] = [{
  id:'meaning',
  series:'The Long Argument',
  title:'Can we find meaning without God?',
  disclosure:'Imagined debate · AI-generated voices',
  headline:['Can we find meaning','without God?'],
  cast:[
    {name:'Søren Kierkegaard',surname:'Kierkegaard',model:stageCast[0]},
    {name:'Friedrich Nietzsche',surname:'Nietzsche',model:stageCast[1]},
  ],
  moderator:{name:'Daniel Mercer',surname:'Mercer'},
  recording, score:meaning, directions, programme,
}, ...purpose, ...anger, ...conscience, ...truth, ...society, ...reason];

export const speakerAt = (show:Performance,side:number):Speaker =>
  side===moderatorSide ? show.moderator : show.cast[side];

export const initialPerformance = (id:string|null) => performances.find(p=>p.id===id) ?? performances[0];

export function timeLabel(time:number) {
  const seconds=Math.max(0,Math.floor(time));
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
