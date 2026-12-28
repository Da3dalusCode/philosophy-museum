import type {Performance} from '../../../data/museum/museumRehearsal';

export type Staging = 'chair' | 'walk' | 'desk' | 'floor' | 'voice';
export const castKey = (show: Performance) => JSON.stringify(show.cast);

export const stageCast = [
  ['kierkegaard','male','#354961'],
  ['nietzsche','male','#333749'],
] as const;

export type Focus = 'partner' | 'house' | 'down';
export type Gesture = 'offer' | 'question' | 'weigh' | 'heart' | 'cut' | 'pinch' | 'count' | 'sweep' | 'both';
export type Reply = 'nod' | 'doubt' | 'consider' | 'agree';

// Seconds relative to the start of a spoken line. Looks and replies start
// at their mark, while a gesture reaches its accent on the marked syllable.
export type StageDirection = {
  focus?: Focus;
  listeningFocus?: Focus;
  looks?: readonly (readonly [seconds:number, focus:Focus])[];
  gestures?: readonly (readonly [peakSeconds:number, kind:Gesture, holdSeconds?:number])[];
  replies?: readonly (readonly [seconds:number, kind:Reply])[];
  tone?: 'warm' | 'firm' | 'quiet' | 'curious';
};
