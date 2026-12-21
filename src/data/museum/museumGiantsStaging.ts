import type {DocentStop, VisitShot} from './museumDocentTours';
import type {MuseumDocentRecording} from './museumDocentRecording';
import {spokenCue} from './museumSpokenCue';

type Cue = string | 0;
type Aim = NonNullable<DocentStop['aims']>[number];
type Frame = VisitShot['subject'] | [x:number,y:number,z:number,width:number,height:number];
type Scene = {
  frames:[cue:Cue, shot:Frame, offset?:number][];
  hands:[phrase:string, release:number, aim?:Aim][];
};

// Choose one destination for each change of attention. The spoken line
// names the arrival, not the beginning, of the camera movement. Positions
// are measured on the installed print planes after title-rail clearance.
const square=[33.831,.955,-75.425,1.88,1.39] satisfies Frame;
const justice:[number,number,number]=[33.831,2.53,-75.425];
const writer:Frame=[-77.009,2.5,-36.21,1.64,1.65];
const pen:Frame=[72.991,2.22,-36.27,1.17,1.55];
const isaac:Frame=[97.5423,1.45,20.31,1.38,1.47];
const worker:Frame=[10,2.13,56.871,2.22,2.56];
const room:[number,number,number]=[-19,.79,-48];

const scenes: Record<string,Scene> = {
  'plato-republic':{
    frames:[[0,'group'],
      ['There’s Justice',[33.831,1.88,-75.425,2.74,3.85],7.1],
      ['They can walk into any house',square],['Who gets the last word','group']],
    hands:[['What if giving it back',1.85,'group'],['There’s Justice',2.35,justice],
      ['And what would you do on Fridays',1.8,'group']],
  },
  'china-confucian-ritual-music':{
    frames:[[0,'group'],['Now put yourself','guide'],['Confucius taught in China','group']],
    hands:[['Now put yourself',1.86,'group']],
  },
  'china-guodian-laozi':{
    frames:[[0,'group'],['space between us',[...room,0,0]],
      ['Dao is often translated',[-15.671,1.862,-53,3.4,2.41]],['Think of teaching','group']],
    hands:[['Look at the space',1.97,room],['How would you know',1.87,'group']],
  },
  'marcus-aurelius':{
    frames:[[0,'group'],['Take the purple robes',[32.429,1.58,-77.25,2.76,2.27]],
      ['Think how many people','group']],
    hands:[['Take the purple robes',2.36,[32.429,1.52,-77.25]],['Here’s another exercise',1.87,'group']],
  },
  'machiavelli':{
    frames:[[0,'group'],['The man here is',[-60.667,1.78,-2.521,2.17,2.1]],
      ['In The Prince','group']],
    hands:[['The man here is',2.26],['So let me put you',1.95,'group']],
  },
  'buddha':{
    frames:[[0,[-83.4,1.82,-53.479,2.22,3.02]],['Suppose you love to dance','group'],
      ['In an early Buddhist teaching',[-83.4,1.65,-53.479,2.3,2.82]],['The Buddha taught','group']],
    hands:[['How long do you think',2.32,[-83.4,1.24,-53.479]],['Try following the thought',1.85,'group']],
  },
  'nagarjuna-root-verses-middle-way':{
    frames:[[0,'group'],['This carving shows',[-77.009,2.14,-36.45,3.86,2.83],1.6],
      ['If suffering is empty','group'],['Look at the man',writer],['Nāgārjuna goes much further','group']],
    hands:[['Look at the man',2.23,[-77.009,2.5,-36.21]]],
  },
  'avicenna-floating-person':{
    frames:[[0,pen],['Imagine you’ve just','group'],['You’ve had one the whole time',pen],
      ['There’s the step','group']],
    hands:[['Do you know where your hands',2.12,[72.991,2.03,-36.16]],['There’s the step',2,'group']],
  },
  'descartes-treatise-man-embodiment':{
    frames:[[0,'group'],['The computer’s our contribution',[-108.121,2.14,-19.55,2.44,3.1]],
      ['Well, somebody’s','group']],
    hands:[['The computer’s our contribution',2.08],['how a mind that takes up',1.92,'hand']],
  },
  'spinoza-ethics-geometrical-order':{
    frames:[[0,'group'],['In his book the Ethics',[-106.549,2.14,-8.45,3.88,3.02]],
      ['There’s my decision','group']],
    hands:[['raise my hand',1.86,'hand'],['The really unsettling',2,'group']],
  },
  'hume-causation-billiard-table':{
    frames:[[0,'exhibit'],['We’ve borrowed a billiard',[-106.879,2.14,19.55,3.72,2.58]],
      ['The brass screen','group',.65]],
    hands:[['The brass screen',1.93]],
  },
  'enlightenment-kant-sublime':{
    frames:[[0,[-75,2.14,27.129,3.77,2.5]],['Down there on the shore',[-74.55,1.45,27.129,1.12,.96]],
      ['Kant credited David Hume','group',1.5],
      ['Look from the monk',[-75,2.14,27.129,3.63,2.44]],['Nothing in the painting','group']],
    hands:[['Down there on the shore',2.23,[-74.55,1.4,27.129]],
      ['Look from the monk',2.55,[-74.8,2.3,27.129]],['Suppose I ask you',2,'group']],
  },
  'enlightenment-rousseau-botany':{
    frames:[[0,[-86,2.14,10.671,2.45,2.56]],['Suppose we all get','group']],
    hands:[['Here’s Jean-Jacques Rousseau',2.17],['Now say we agree',2,'group']],
  },
  'hegel-lecture-room':{
    frames:[[0,[-32.209,2.14,19.55,3.67,2.31]],['How much can he learn','group']],
    hands:[['That’s the German philosopher',2.05],['And who does he depend',1.93,'group']],
  },
  'capital-alienated-labor':{
    frames:[[0,[46.209,2.08,19.29,1.44,1.44]],['Adolph Menzel','group',1.85],
      ['Somebody has to run','pair'],['Down here some of the men',[46.209,1.71,20.45,1.12,1.2]],
      ['Say I’ve paid you','group',2]],
    hands:[['See the men closest',2.08,[46.209,2.08,19.29]],['Down here some of the men',2.28,[46.209,1.65,20.61]]],
  },
  'schopenhauer':{
    frames:[[0,'group'],['Arthur Schopenhauer thought',[70.3333,2.06,25.479,2.67,2.35]],
      ['His starting point','group']],
    hands:[['Arthur Schopenhauer thought',2.3]],
  },
  'kierkegaard-fear-trembling':{
    frames:[[0,isaac],['His father Abraham','group',2.2],
      ['On the way up',isaac],['Kierkegaard published','group',1.5]],
    hands:[['Look at Isaac’s face',1.58,[97.5423,1.45,20.31]],['Imagine a leader',1.96,'group']],
  },
  'nietzsche-birth-tragedy':{
    frames:[[0,'group'],['That’s the audience','guide'],['Later in the same book','group']],
    hands:[['Is there a day',1.92,'group']],
  },
  'wittgenstein-language-games':{
    frames:[[0,[38.309,1.49,36.09,1.12,1.11]],['Ludwig Wittgenstein','group',2.3]],
    hands:[['One of those builders',2.44,[38.309,1.73,36.09]],['Now it’s tomorrow',1.88,'group']],
  },
  'heidegger-being-time':{
    frames:[[0,'group'],['Martin Heidegger gives',[-38.891,1.84,47.34,1.9,2.03]],
      ['If I gave you','group']],
    hands:[['Martin Heidegger gives',2.45,[-38.891,1.72,47.1]]],
  },
  'camus':{
    frames:[[0,[-20.7995,1.88,53.479,2.22,2.56]],['Camus is particularly','group']],
    hands:[['Albert Camus grew up',2.28,[-20.7995,1.88,53.479]],['Now take a different working day',1.85,'group']],
  },
  'beauvoir-labor-and-immanence':{
    frames:[[0,'group'],['This is a laundry worker',worker],['In The Second Sex','group']],
    hands:[['What would you tell him',1.91,'group'],['This is a laundry worker',2.35],
      ['You can stay with Beauvoir',2.25]],
  },
};

export function stageGiant(stop:DocentStop, track:MuseumDocentRecording,
  cues:{at:number;end:number}[]): DocentStop {
  const scene=scenes[stop.id];
  if (!scene || !track) return {...stop,looks:[],address:[]};
  // The first caption is stored at zero even when a prolonged silence
  // comes first. Remove that silence before estimating intermediate words.
  const speech=cues[0]?.at===0 && track.cues[0]?.at===0
    ? {...track,cues:[{...track.cues[0],at:cues[0].end},...track.cues.slice(1)]} : track;
  const at=(word:Cue)=>word===0 ? 0 : spokenCue(speech,word,cues);
  const indicate:DocentStop['indicate']=[], aims:DocentStop['aims']=[];
  for (const [phrase,release,aim] of scene.hands) {
    const onset=at(phrase);
    if (onset===undefined) continue;
    // The lift in Spinoza IS the action. Begin it on the verb, rather than
    // reaching up in advance as when introducing a picture.
    const lead=aim==='hand' && stop.id==='spinoza-ethics-geometrical-order' ? 0 : .42;
    indicate.push([Math.max(0,onset-lead),onset+release]);
    aims.push(aim);
  }

  const shots:VisitShot[]=[], address:NonNullable<DocentStop['address']>=[];
  function add(word:number,frame:Frame) {
    const prev=shots.at(-1);
    const transition=prev ? Math.min(4.05,(word-prev.word)*.76) : 0;
    if (prev) prev.hold=word-prev.word-transition;
    const [x,z]=stop.places[0];
    const subject=typeof frame==='string' ? frame : 'exhibit';
    const [a,b,c,width,height]=typeof frame!=='string' ? frame
      : frame==='guide' ? [x,1.39,z,1.28,1.65] : [...stop.object,0,0];
    shots.push({word,transition,hold:track.duration-word,subject,centre:[a,b,c],width,height});
  }
  for (const [cue,frame,offset=0] of scene.frames) {
    const onset=at(cue);
    if (onset!==undefined) add(Math.min(track.duration,onset+offset),frame);
  }
  // Finish movement before a walk or a fade, and release magnification
  // while there is still an audio clock. Beauvoir stays on screen.
  if (shots.at(-1)?.height) add(track.duration-.08,'group');
  for (const shot of shots) if (shot.subject==='guide') {
    address.push([shot.word-shot.transition*.5,shot.word+shot.hold]);
  }

  // Only Plato spans two pictures at different heights. Walk closer to
  // the square while the group imagines having the city to themselves.
  const looks:NonNullable<DocentStop['looks']>=[];
  if (stop.id==='plato-republic') {
    // The opening story and Aristotle's questions belong to Anna. Only
    // some listeners revisit the pictures when she refers back to them.
    const city:[number,number,number]=[square[0],square[1],square[2]];
    const listenerLooks:NonNullable<DocentStop['listenerLooks']>=[];
    function look(phrase:string, seconds:number, target:typeof city, listeners?:number[]) {
      const from=at(phrase);
      if (from!==undefined) listenerLooks.push({from,until:from+seconds,target,listeners});
    }
    look('Is that what justice is',2.55,justice,[2,6,7]);
    look('We’ve borrowed two pictures',5.3,justice);
    look('below her a whole city',5.5,city);
    look('They can walk into any house',5.8,city,[1,3,5,8]);
    look('Justice might be easier',8.2,city,[2,4,6,7,8]);
    look('Suppose you live down there',3.4,city,[1,3,4,6]);
    look('owning half this square',4.2,city,[2,5,7]);
    stop={...stop,listenerLooks};
    const approach=at('They can walk into any house');
    const leave=at('Who gets the last word');
    if (approach!==undefined && leave!==undefined) looks.push({
      from:approach-4.75,until:leave,transition:4.75,
      wide:[36.12,-75.425,Math.PI/2,-.185],narrow:[40.22,-75.425,Math.PI/2,-.136],
    });
  }
  return {...stop,looks,indicate,aims,address,shots};
}
