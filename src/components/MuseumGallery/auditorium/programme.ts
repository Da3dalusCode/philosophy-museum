import {performances,timeLabel,type Performance} from '../../../data/museum/museumRehearsal';

type Edition=NonNullable<Performance['edition']>;
export const editions:Record<Edition,{name:string;description:string}>={
  academic:{name:'Academic',description:'Follow a sustained argument through the original works.'},
  accessible:{name:'Plain English',description:'A shorter debate with everyday examples and sharper disagreements.'},
};

const questionOf=(show:Performance)=>show.topic??show.id;

// Keep the published running order. Editions share a place in the index
// even if another recording was added between them.
export const debates=Array.from(new Set(performances.map(questionOf)),question=>
  performances.filter(show=>questionOf(show)===question));

export const editionLabel=(show:Performance)=>show.edition?editions[show.edition].name:'Opening debate';
export const runningTime=(show:Performance)=>timeLabel(Math.ceil(show.score.duration));
