import type {MuseumPublicHallId} from '../museumCatalog';
import type {MuseumExhibitId} from '../museumCatalog';
import type {MuseumSupplementalExhibitId} from './museumWorldTypes';
import type {MuseumDocentRecording} from './museumDocentRecording';
import {museumDocentScript} from './museumDocentScript';
import {spokenCue} from './museumSpokenCue';

export type TourPoint = [x: number, z: number];
// Local metres on a gallery visit, world metres on a continuous walk.
// Each entry follows the same person from stop to stop.
// The viewer takes the last path, several steps behind the docent.
export type Formation = [mira: TourPoint, guestA: TourPoint, guestB: TourPoint, viewer: TourPoint];
/** A change of focus within a single continuous recording. Positions are
 * world metres. Zero height leaves the lens at the normal viewing angle. */
export type VisitShot = {
  word:number; transition:number; hold:number;
  centre:[number,number,number]; width:number; height:number;
  subject:'guide'|'group'|'pair'|'exhibit';
};
export type DocentStop = {
  id: MuseumExhibitId | MuseumSupplementalExhibitId;
  hallId?: MuseumPublicHallId;
  title: string;
  /** A change of location, never a path across the intervening halls. */
  transfer?: boolean;
  /** The installed textures that must have arrived before the first words. */
  studyAssets?: string[];
  /** Eye positions in world space, angles in radians. */
  portrait?: [x:number, z:number, yaw:number, pitch:number];
  /** Metres back along the clear portrait aisle for the shared wide view. */
  setback?: number;
  /** Allow room for listeners on the opposite side of the work from Anna. */
  framedListeners?: boolean;
  /** Listen to Anna except when the narration draws attention to a detail. */
  listenerLooks?: {from:number; until:number; target:[number,number,number]; listeners?:number[]}[];
  /** Short intervals to include the speaker alongside a work on a wide display. */
  address?: [from:number,until:number][];
  /** A detail named during a longer look at a work. Dimensions in metres. */
  closeup?: {word:number; centre:[number,number,number]; width:number; height:number; hold:number};
  shots?: VisitShot[];
  /** Optional aim for each indication, in the same order as indicate. */
  aims?: ('hand'|'group'|[number,number,number]|undefined)[];
  looks?: {
    from:number; until:number;
    wide: [x:number, z:number, yaw:number, pitch:number];
    narrow?: [yaw:number,pitch:number] | [x:number,z:number,yaw:number,pitch:number];
    transition:number;
  }[];
  object: [x: number, height: number, z: number];
  /** A second look, timed to the words introducing a detail. */
  detail?: {
    object: [x: number, height: number, z: number];
    from: number;
    until: number;
    at: TourPoint;
  };
  /** Open-palm indications in seconds, including the rise and fall. */
  indicate: [number,number][];
  places: Formation;
  via?: Formation[];
  /** Extra space to turn or let another visitor go by, in seconds. */
  delay?: [number, number, number, number];
};
export type DocentTour = {
  id: string;
  /** Loaded only when the programme is opened. Keep old bookmarks and audio keys intact. */
  longVisit?: {
    chapters: {first: number; name: string}[];
    recordings: Record<string, MuseumDocentRecording>;
    directions: Record<string, {at:number; end:number}[]>;
    questions: Record<string, {question:string; answer:string}>;
  };
  /** Start at reception and follow the continuous public route in world space. */
  continuous?: boolean;
  hallId: MuseumPublicHallId;
  title: string;
  invitation: string;
  gathering: Formation;
  stops: DocentStop[];
};

type Study = NonNullable<DocentStop['detail']>;
type GalleryScript = Omit<DocentTour,'stops'> & {
  stops:(Omit<DocentStop,'indicate'|'detail'> & {
    indicate:(string | [number,number])[];
    detail?:Omit<Study,'until'> & {until:number|string};
  })[];
};

// Absolute intervals belong to the opening pose and physical mechanisms.
// An invitation to look follows the words, including after a voice retake.
export function stageGalleryTour(tour:GalleryScript):DocentTour {
  const stops=tour.stops.map(({indicate,detail,...stop})=>{
    const track=museumDocentScript[tour.continuous ? tour.id+'-'+stop.id : stop.id];
    const gestures=indicate.flatMap((cue):[number,number][]=>{
      if (typeof cue!=='string') return [cue];
      const at=spokenCue(track,cue);
      if (at===undefined) return [];
      // Keep the hand with the guide through a change of speaker.
      const turns=track.speakers ?? [];
      const first=turns.filter(t=>t.at<=at).at(-1);
      const last=turns.find(t=>t.at>at)?.at ?? track.duration;
      const start=Math.max(first?.at ?? 0,Math.min(at,last-2.6));
      return [[start,Math.min(last-.05,start+2.8)]];
    });
    const until=detail && (typeof detail.until==='number' ? detail.until
      : (spokenCue(track,detail.until) ?? track.duration)+.45);
    return {...stop,indicate:gestures,detail:detail && until!==undefined ? {...detail,until} : undefined};
  });
  return {...tour,stops};
}

const galleryScripts: GalleryScript[] = [
  {
    id: 'sight',
    hallId: 'empiricism-science-political-order',
    title: 'Before the second ball moves',
    invitation: 'Watch a collision with Berkeley and Hume. How much of what you see did you bring into the room?',
    gathering: [[-1,1.35],[-1.35,3.7],[1.24,2.03],[1,4.48]],
    stops: [
      {
        id: 'berkeley-vision-learned-distance', title: 'Berkeley · Learning to see',
        object: [-5.55,2,-8.12],
        detail: {object:[-9.53,2.03,-9.02],from:4.65,until:'Think how many doors',at:[-7.34,-5.45]},
        indicate: [[.4,3.25],[7.1,10.4]],
        via: [
          [[-2.2,-2.4], [-4.2,-0.2], [-1.3,-1.1], [-1.95,0.65]],
        ],
        delay: [1.55,2.2,4.15,2.25],
        places: [[-3.37,-6.16],[-8.7,-4.02],[-3.92,-4.18],[-5.18,-2.94]],
      },
      {
        id: 'hume-causation-billiard-table', title: 'Hume · The hidden collision',
        object: [-5.55,.97,12.2],
        indicate: [[.1,2.8],[13.7,17.9]],
        via: [
          [[1.7,3.8], [-2.35,4.85], [1.25,4.3], [-0.7,4.1]],
          [[1.2,10.7], [-1.1,10.3], [1.05,10.3], [-1.15,10.3]],
          [[1.75,14.95], [-1.35,14.3], [1.05,14.5], [-1.5,13.05]],
        ],
        delay: [1.5,1.9,3,2.25],
        places: [[-3.1,13.54],[-7.84,14.88],[-2.03,15.3],[-4.88,16.1]],
      },
      {
        id: 'hume-self-theatre-without-spectator', title: 'Hume · Who is watching?',
        object: [-5.55,2,26.72],
        detail: {object:[-5.55,1.79,26.72],from:1.3,until:'See what I’ve done',at:[-5.38,23.35]},
        indicate: [[.75,4.1],'Hume compares the mind'],
        via: [
          [[-2.6,18.95], [-7.5,18.85], [-2.9,19.1], [-5.15,18.8]],
        ],
        delay: [1,2.2,3.35,3.15],
        places: [[-3.14,24.38],[-7.17,22.84],[-3.9,22.9],[-5.27,21.57]],
      },
    ],
  },
  {
    id: 'time',
    hallId: 'phenomenology-existence-embodiment',
    title: 'The space between notes',
    invitation: 'Climb with Sisyphus, watch a waiter at work and listen for a note that hasn’t sounded yet.',
    gathering: [[-2.8,11.8],[-.89,10.35],[-.73,13.27],[.9,11.95]],
    stops: [
      {
        id: 'camus-absurd-revolt', title: 'Camus · The descent',
        object: [-9.3,1.85,16.62],
        indicate: [[3.25,6.02],[9.85,13.44]],
        via: [
          [[-4.2,14.55], [-5.05,10.45], [-4.05,12.1], [-4,13.05]],
        ],
        delay: [1.55,2.2,1.4,2.4],
        places: [[-7.28,15.13],[-9.25,10.53],[-7.3,11.7],[-8.98,12.92]],
      },
      {
        id: 'sartre-bad-faith', title: 'Sartre · Playing a part',
        object: [5.55,1.96,4.9],
        indicate: [[.41,3.8],'There’s a tray'],
        via: [
          [[-0.15,9.25], [-1.4,9.25], [0.7,9.05], [1.2,9.7]],
          [[-0.05,4.9], [-1.3,4.7], [1.1,4.45], [0.05,4.75]],
          [[0.45,1], [-1.1,-0.3], [1.25,0.45], [-0.65,1.9]],
        ],
        delay: [1,2.2,1.4,4.95],
        places: [[3.51,3.28],[4.18,-.35],[7.03,1.39],[5.86,.46]],
      },
      {
        id: 'husserl-time-consciousness', title: 'Husserl · The missing note',
        object: [9.1,1.62,-27.48],
        indicate: [[.15,2.58],'Each note carries'],
        via: [
          [[0.3,-2.15], [-2.2,-0.35], [2.5,2.2], [-0.25,-0.95]],
          [[-0.15,-8], [-1,-8.05], [1,-7.95], [0.1,-7.95]],
          [[-0.1,-17.4], [-1.3,-17.6], [1.5,-17.45], [-0.35,-17.45]],
          [[-0.6,-24.35], [-3.6,-20.25], [1,-21.9], [-0.1,-22.3]],
        ],
        delay: [1.4,3.85,1.4,5.1],
        places: [[7.14,-25.45],[7.26,-22.78],[9.29,-21.79],[9.32,-23.68]],
      },
    ],
  },
  {
    id: 'dream',
    hallId: 'classical-chinese-traditions',
    title: 'A horse, a cook, a butterfly',
    invitation: 'Trace three puzzles about words, skill and waking life. The last one changes as you move.',
    gathering: [[-5.89,-5.98],[-3.69,-4.6],[-4.89,-3.65],[-2.84,-3.35]],
    stops: [
      {
        id: 'china-gongsun-long-white-horse', title: 'Gongsun Long · A white horse',
        object: [-11,1.8,-5.25],
        indicate: [[.45,3.4],'If I ask for a white horse'],
        via: [
          [[-7.2,-4.45], [-5.8,-7], [-7.55,-7.5], [-5.85,-6.85]],
        ],
        delay: [1.2,1.8,1.65,2.9],
        places: [[-8.76,-6.44],[-7.95,-9.35],[-11.56,-10.59],[-10.21,-9.24]],
      },
      {
        id: 'china-zhuangzi-cook-ding', title: 'Zhuangzi · A cook at work',
        object: [-11,1.8,2.93],
        indicate: [[.24,2.56],'Years of practice'],
        via: [
          [[-6.45,-5.35], [-4.65,-5.4], [-7.25,-5.5], [-6.35,-5.3]],
          [[-6.3,-1.05], [-4.6,-1.05], [-7.6,-1.3], [-6.2,-0.65]],
        ],
        delay: [1.15,3.05,3.55,2.25],
        places: [[-8.86,1.48],[-8.41,-1.39],[-12.25,-1.45],[-10.57,-.94]],
      },
      {
        id: 'china-zhuangzi-butterfly-dream', title: 'Zhuangzi · Who woke up?',
        object: [-8.55,1.7,4.24],
        indicate: [[.44,3.18],'Then he wakes'],
        via: [
          [[-6.2,1.1], [-5.3,1.25], [-6.15,1.85], [-5.15,1.1]],
          [[-6.25,5.2], [-5.2,5.4], [-7.65,4.65], [-4.6,7.35]],
        ],
        delay: [1.4,1.5,3.15,3.3],
        places: [[-7.12,5.44],[-6.47,8.51],[-10.19,8.95],[-9.62,7.13]],
      },
    ],
  },
  {
    id: 'athens',
    hallId: 'mediterranean-beginnings-classical',
    title: 'Out of the cave',
    invitation: 'Walk the four rooms of Gallery 01, from Raphael’s imagined Athens to the prisoner who turns around.',
    gathering: [[1.68,22.27],[.31,21.01],[.41,23.99],[-1.63,23.04]],
    stops: [
      {
        id: 'greek-philosophy-reception', title: 'Raphael · An imagined meeting',
        object: [5.88,2,15.22],
        detail: {object:[5.88,1.73,15.22],from:1.7,until:'Raphael brought centuries',at:[5.71,18.04]},
        indicate: [[.25,3.05],'Beside him, Aristotle'],
        via: [
          [[2.65,19.65], [2.05,19.85], [3.9,21.3], [2.45,22.25]],
        ],
        delay: [1.4,3.75,2.55,2.25],
        places: [[3.56,17.07],[4.04,19.7],[7.4,18.6],[5.59,20.2]],
      },
      {
        id: 'zeno-elea', title: 'Zeno · Crossing the room',
        object: [-4.9,1.72,1.34],
        detail: {object:[-8.36,1.72,.32],from:5.65,until:'So how did we manage',at:[-6.92,3.75]},
        indicate: [[.36,3.1],[9.66,12.72],[15.8,18.0]],
        via: [
          [[-0.1,17.1], [-1.05,17.25], [1.4,16.9], [-0.05,17.1]],
          [[-0.1,11.35], [-1.1,11.4], [1.45,11.1], [-0.2,11.65]],
        ],
        delay: [1.55,2.05,2.65,2.4],
        places: [[-3.11,2.89],[-8.45,4.24],[-3.27,5.14],[-4.92,5.53]],
      },
      {
        id: 'socrates-trial-death', title: 'Socrates · The cost of asking',
        object: [5.88,2,-12.76],
        detail: {object:[5.88,1.64,-12.76],from:.15,until:'In Plato’s account',at:[5.78,-9.86]},
        indicate: [[.34,3.13],'The painter gives us'],
        via: [
          [[-0.1,2.25], [-0.95,2.35], [1.1,2.25], [-0.35,1.95]],
          [[-0.1,-2.85], [-1.35,-3.05], [1.35,-2.85], [1.45,-1.95]],
        ],
        delay: [1.5,4.7,2.3,2.25],
        places: [[3.53,-10.76],[4.43,-7.01],[7.53,-8.96],[5.68,-7.94]],
      },
      {
        id: 'plato-cave-book-vii', title: 'Plato · The turn',
        object: [-5.42,1.99,-26.75],
        detail: {object:[-9.44,1.81,-27.6],from:1.05,until:'If you’d spent your life',at:[-7.83,-24.18]},
        indicate: [[.24,2.4],[4.74,7.33],'Then comes the difficult part'],
        via: [
          [[-0.1,-11.1], [-1.1,-11.25], [1.25,-11.15], [-0.05,-11.25]],
          [[-0.15,-16.65], [-1.1,-16.65], [1.6,-16.75], [-0.2,-16.55]],
        ],
        delay: [1.55,2.05,3.4,2.25],
        places: [[-3.06,-24.57],[-9.16,-23.14],[-3.76,-22.59],[-5.15,-21.31]],
      },
    ],
  },
  {
    id: 'meaning',
    hallId: 'faith-pessimism-life-value',
    title: 'Would you live it again?',
    invitation: 'Consider Ivan’s bargain in The Brothers Karamazov, then try Nietzsche’s experiment on this very day.',
    gathering: [[1.86,-1.35],[.04,-.37],[.87,-3.46],[-1.14,-3.06]],
    stops: [
      {
        id: 'dostoevsky-brothers-karamazov', title: 'Dostoevsky · The price of harmony',
        object: [5.55,2,8.1],
        indicate: [[.2,3.8]],
        via: [
          [[2.5,2.4], [1.5,2.15], [4.05,0.4], [2.25,-0.35]],
        ],
        delay: [1.55,4.7,2.25,2.25],
        places: [[3.16,6.19],[3.87,3.66],[7.25,4.22],[5.22,3.07]],
      },
      {
        id: 'nietzsche-writing-machine', title: 'Nietzsche · The writing ball',
        object: [5.55,2,10.53],
        detail: {object:[5.55,1.72,10.53],from:.78,until:'After six weeks',at:[5.65,13.5]},
        indicate: ['Those little stems','He kept having to correct'],
        via: [
          [[-0.2,6.2], [-1.45,5.95], [1.25,7.15], [0.1,6.6]],
          [[-0.05,11.6], [-1.35,11.85], [1.65,12.1], [0.15,11.6]],
          [[0.15,15.15], [-1.7,15.45], [0.95,16.4], [1.5,15.15]],
        ],
        delay: [1.55,2.25,2.4,2.3],
        places: [[7.87,12.61],[3.74,14.56],[7.19,14.43],[5.86,15.76]],
      },
      {
        id: 'nietzsche-eternal-recurrence', title: 'Nietzsche · The same life',
        object: [10.78,2,18.67],
        indicate: ['In The Gay Science'],
        via: [
          [[8.8,14.45], [4.95,17.5], [6.9,15.65], [5.7,17.05]],
        ],
        delay: [1.45,1.4,2.95,3.1],
        places: [[8.7,16.31],[6.87,20.31],[6.74,16.88],[5.54,18.38]],
      },
    ],
  },
];

export const museumDocentTours: readonly DocentTour[] = galleryScripts.map(stageGalleryTour);
