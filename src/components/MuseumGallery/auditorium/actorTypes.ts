export const stageCast = [
  ['Male_Adult_03','male','#354961'],
  ['Male_Adult_05','male','#854036'],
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
