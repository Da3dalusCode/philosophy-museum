import type {StageDirection} from '../../../components/MuseumGallery/auditorium/actorTypes';
import score from './meaning.json';

// Marks follow the recording, even when a new take moves a caption break.
// Search across breaks, then interpolate only within the first caption of the phrase.
const words = (text:string) => text.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function marks(turn:number) {
  const {cues, duration} = score.lines[turn - 1];
  const captions = cues.map(cue => words(cue.text));
  const text = ' ' + captions.join(' ') + ' ';
  return (phrase:string) => {
    const match = ' ' + words(phrase) + ' ';
    let offset = text.indexOf(match);
    if (offset < 0 || offset !== text.lastIndexOf(match)) {
      // An unresolved mark never fires and fails the rehearsal's time checks.
      return Number.NaN;
    }
    for (const [i, caption] of captions.entries()) {
      if (offset < caption.length) {
        const start = cues[i].at;
        const end = cues[i + 1]?.at ?? duration;
        return start + (end - start) * offset / caption.length;
      }
      offset -= caption.length + 1;
    }
    return Number.NaN;
  };
}

// One-based speeches. A reply belongs to the listener. Both guests are
// listening during Mercer's turns, so leave their hands and faces independent.
const chair = ():StageDirection => ({listeningFocus:'house'});
const blocking:Record<number, (at:(phrase:string) => number) => StageDirection> = {
  1: chair,
  2: at => ({
    focus:'house',
    looks:[[at('part of my reply'),'down'], [at('disciple of truth'),'house'],
      [at('good deal more Christian'),'partner'], [at('My father was'),'house'],
      [at('I began to wonder'),'down'], [at('brought up to admire'),'house'],
      [at('Mr Kierkegaard'),'partner']],
    gestures:[[at('truth was sacred'),'heart'], [at('Christian morality itself'),'count',.24],
      [at('afraid of his own abilities'),'question'], [at('next generation'),'offer',.5]],
    replies:[[at('then inquire'),'consider'], [at('says the Creed'),'nod'], [at('to be humble'),'doubt']],
  }),
  3: chair,
  4: at => ({
    focus:'partner',
    looks:[[at('something rather touching'),'house'], [at('put it this way'),'down'],
      [at('unfortunately'),'house'], [at('without believing'),'partner'],
      [at('greatest danger'),'down'], [at('Every other loss'),'house'],
      [at('job of editor'),'partner'], [at('choice of occupations'),'house'],
      [at('what became of him'),'partner']],
    gestures:[[at('thank anybody'),'offer'], [at('when we began'),'question',.28],
      [at('become myself'),'heart'], [at('five rigsdalers'),'count',.2],
      [at('Forty years later'),'sweep']],
    replies:[[at('advice you gave'),'nod'], [at('when we began'),'agree'],
      [at('no God'),'doubt'], [at('so quietly'),'consider'], [at('general satisfaction'),'doubt']],
  }),

  // Caesar and the misprint
  5: at => ({
    tone:'curious', gestures:[[at('diagnosis'),'pinch']], replies:[[at('another symptom'),'consider']],
  }),
  6: at => ({
    looks:[[at('example in the book'),'house'], [at('Give him the empire'),'partner'],
      [at('look at myself'),'down'], [at('this one particular'),'house'], [at('Had he become'),'partner']],
    gestures:[[at('Give him the empire'),'both',.24], [at('particular individual'),'pinch']],
    replies:[[at('or nothing'),'nod'], [at('got rid'),'consider']],
  }),
  7: at => ({
    tone:'curious', looks:[[at('Now suppose'),'house'], [at('What would satisfy'),'partner']],
    gestures:[[at('trouble of ruling'),'weigh',.46]], replies:[[at('require an empire'),'nod']],
  }),
  8: at => ({
    looks:[[at('I know'),'down'], [at('defined you'),'partner'],
      [at('form of despair'),'house'], [at('never have put'),'partner']],
    gestures:[[at('sole author'),'count',.42]], replies:[[at('receive himself'),'doubt']],
  }),
  9: () => ({tone:'curious'}),
  10: at => ({
    looks:[[at('By and by'),'house'], [at('picture of him'),'down'],
      [at('Imagine a slip'),'house'], [at('I will not'),'partner'],
      [at('I know that man'),'down'], [at('better than I know'),'partner']],
    gestures:[[at('slip of the pen'),'pinch',.5], [at('erased'),'cut',.2]],
    replies:[[at('refuse'),'consider'], [at('belongs there'),'doubt'], [at('poor author'),'nod']],
  }),
  11: at => ({
    tone:'firm', looks:[[at('The author composed'),'house'], [at('you’ve just suggested'),'partner']],
    gestures:[[at('including the poor'),'offer'], [at('artistic success'),'question']],
    replies:[[at('physician'),'consider']],
  }),
  12: at => ({
    tone:'curious', replies:[[at('attached to his grievance'),'nod']],
  }),
  13: at => ({
    looks:[[at('give up my professorship'),'house'], [at('use my eyes'),'down'],
      [at('An invalid'),'house'], [at('whether pain'),'partner'],
      [at('as you see'),'house'], [at('a benefactor'),'partner']],
    gestures:[[at('single good night’s sleep'),'count'], [at('for my education'),'question',.26]],
    replies:[[at('on Tuesday'),'agree'], [at('makes us deeper'),'consider']],
  }),
  // Allow the question about the last morning to land without a gesture.
  14: at => ({
    tone:'quiet', looks:[[at('I don’t know why'),'down'], [at('gone a long way'),'partner']],
    replies:[[at('what use you made'),'doubt']],
  }),
  15: at => ({tone:'quiet', looks:[[at('withdraw'),'down']]}),
  16: () => ({tone:'firm'}),
  17: at => ({
    focus:'down',
    looks:[[at('want to die'),'partner'], [at('in the Genealogy'),'down'],
      [at('senselessness'),'house'], [at('I’m grateful'),'partner'],
      [at('something I can do'),'house'], [at('I dispute'),'partner'],
      [at('A living man'),'house'], [at('Why should the sickest'),'partner']],
    gestures:[[at('a guilty conscience'),'count',.25], [at('price of making'),'heart'],
      [at('A living man'),'offer'], [at('sickest man'),'question',.23]],
    replies:[[at('gave it a meaning'),'nod'], [at('punish myself'),'consider'],
      [at('value of life'),'nod']],
  }),
  18: at => ({
    looks:[[at('As for your priest'),'house'], [at('I’m relieved'),'partner']],
    gestures:[[at('most productive man'),'weigh',.42]],
    replies:[[at('of the sick one'),'consider'], [at('Job’s friends'),'agree']],
  }),
  19: at => ({
    tone:'firm', replies:[[at('possibly be'),'nod']],
  }),

  // Honesty and the pupil
  20: at => ({
    looks:[[at('I was trying'),'house'], [at('pastor’s son'),'partner']],
    gestures:[[at('a boy in your care'),'offer',.55]], replies:[[at('faith for it'),'nod']],
  }),
  21: at => ({
    looks:[[at('I wonder how far'),'down'], [at('Even we godless'),'house'],
      [at('my pupil'),'partner'], [at('my old profession'),'house'], [at('Well is he pleased'),'partner']],
    gestures:[[at('take our fire'),'sweep'], [at('a beautiful line'),'pinch',.42]],
    replies:[[at('truth is divine'),'nod'], [at('a copyist'),'consider']],
  }),
  22: () => ({focus:'partner', tone:'warm'}),
  23: at => ({
    tone:'warm',
    looks:[[at('caught a man'),'house'], [at('Let him get a taste'),'partner'],
      [at('Life as a means'),'house'], [at('what you want to order'),'partner'],
      [at('Quiet spacious'),'house'], [at('give an architect'),'partner']],
    gestures:[[at('improving the Greeks'),'offer'], [at('any oath'),'cut',.24],
      [at('laugh for joy'),'both'], [at('lofty colonnades'),'sweep',.56]],
    replies:[[at('out of the room'),'agree'], [at('beautiful theory'),'nod'],
      [at('city built'),'consider'], [at('under his breath'),'agree']],
  }),
  24: chair,

  // The empty church and the man next door
  25: at => ({
    focus:'house',
    looks:[[at('we godless people'),'partner'], [at('I wrote this'),'down'],
      [at('Saint Matthew Passion'),'house'], [at('I see no reason'),'partner'],
      [at('a thousand years'),'house'], [at('borrow it'),'partner']],
    gestures:[[at('settle the question'),'cut'], [at('boundless astonishment'),'both',.51]],
    replies:[[at('another world'),'consider'], [at('as good news'),'nod']],
  }),
  26: at => ({
    focus:'house', tone:'curious',
    looks:[[at('addressing that wish'),'partner'], [at('the end of the service'),'house'],
      [at('moved to tears'),'down'], [at('Afterward I go'),'house'], [at('At what point'),'partner']],
    gestures:[[at('worries me'),'heart'], [at('a slightly different street'),'sweep']],
    replies:[[at('that wish to somebody'),'doubt'], [at('ask me for help'),'consider']],
  }),
  27: at => ({
    looks:[[at('We have to learn'),'house'], [at('to your surprise'),'partner'],
      [at('Even the man'),'house'], [at('hardly knew the fellow'),'down'],
      [at('somebody else'),'house'], [at('I’d like to know'),'partner']],
    gestures:[[at('a man who interrupts'),'offer'], [at('distinguish the tune'),'pinch'],
      [at('waiting for the very passage'),'both',.45]],
    replies:[[at('earlier'),'nod'], [at('could scarcely endure'),'agree'], [at('in my bed'),'consider']],
  }),
  28: at => ({
    tone:'quiet', looks:[[at('very little'),'down'], [at('if the sick man'),'partner']],
  }),
  29: at => ({
    tone:'warm', looks:[[at('crossed a good deal'),'house'], [at('There are others'),'partner']],
    gestures:[[at('in the choice'),'count']], replies:[[at('people I love'),'nod']],
  }),
  30: at => ({
    looks:[[at('wanted to amend'),'house'], [at('chosen him yourself'),'partner'],
      [at('Worldly wisdom'),'house'], [at('Leave God out'),'partner'],
      [at('I can love my friend'),'house'], [at('which it suits me'),'down'],
      [at('God has the appalling'),'partner']],
    gestures:[[at('other arrangements'),'offer'], [at('between one person'),'weigh',.51],
      [at('at a distance'),'sweep'], [at('independent of me'),'heart']],
    replies:[[at('first one either'),'nod'], [at('provided you’ve chosen'),'agree'],
      [at('enchanting deception'),'doubt'], [at('independent of me'),'consider']],
  }),
  31: at => ({
    tone:'firm', gestures:[[at('precisely that service'),'question',.38]],
  }),
  32: at => ({
    looks:[[at('I should be claiming'),'house'], [at('intimate knowledge'),'partner']],
    replies:[[at('nothing to do'),'doubt']],
  }),

  // Two fathers
  33: at => ({
    looks:[[at('My father died'),'down'], [at('great privilege'),'house'],
      [at('I owe him'),'partner'], [at('your book on love'),'down'], [at('Do you think'),'partner']],
    gestures:[[at('single pair'),'pinch',.2]],
    replies:[[at('count as evidence'),'nod'], [at('an angel'),'consider']],
  }),
  34: at => ({
    tone:'quiet', focus:'partner', replies:[[at('love your father'),'nod']],
  }),
  35: chair,
  // No movement on the refusal. Keep the last words of both closings still.
  36: at => ({
    tone:'quiet', focus:'house',
    looks:[[at('Michael Pedersen'),'down'], [at('a change comes'),'house'],
      [at('keep my affection'),'partner'], [at('a chapter in Works'),'down'],
      [at('the People We See'),'house'], [at('in the hospital'),'partner'],
      [at('excellent reasons'),'down'], [at('if Christ asked'),'house'],
      [at('I asked you earlier'),'partner'], [at('It’s a terrible thing'),'house']],
    gestures:[[at('which of the two'),'weigh'], [at('I’ve been the visitor'),'heart']],
    replies:[[at('extraordinary freedom'),'consider'], [at('a liar'),'nod'],
      [at('while I was refusing'),'consider']],
  }),
  37: chair,
  38: at => ({
    focus:'partner',
    looks:[[at('a little longer'),'down'], [at('Life itself'),'house'],
      [at('a long interview'),'partner'], [at('He won’t hear'),'house'],
      [at('four years old'),'down'], [at('a lifetime'),'partner'],
      [at('that morning'),'house'], [at('Some mornings'),'down'],
      [at('there have been moments'),'house'], [at('Even the man'),'partner']],
    gestures:[[at('number of improvements'),'count',.25], [at('countless times'),'sweep',.48],
      [at('the whole thing again'),'both',.58]],
    replies:[[at('Only one loves differently'),'nod'], [at('hear answer me'),'consider'],
      [at('for asking'),'nod'], [at('your Caesar'),'consider']],
  }),
  39: chair,
};

export const directions:Record<number, StageDirection> = Object.fromEntries(
  Object.entries(blocking).map(([turn, direct]) => [turn, direct(marks(Number(turn)))]),
);
