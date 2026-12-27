import {MUSEUM_TREE_VISIT} from './museumTreeGeometry';
import type {MuseumEntranceStop, MuseumPose, MuseumSupplementalExhibitId} from './museumWorldTypes';
import type {MuseumExhibitId, MuseumPublicHallId} from '../museumCatalog';
import {greekCases} from './museumGreekCases';
import {cultureShelves} from './museumCultureShelves';
import {modernShelves} from './museumBookRecommendations';
import {
  MUSEUM_BRONZE_VISIT, MUSEUM_BERKELEY_VISIT, MUSEUM_CAMUS_VISIT, MUSEUM_HUME_VISIT, MUSEUM_HUSSERL_VISIT, MUSEUM_NYAYA_VISIT, MUSEUM_RAWLS_VISIT,
} from './museumInstrumentGeometry';
import {MUSEUM_BOOKSHOP_BOOKS, shopSpotlight, shopIslands, shopSections, shopRounds, shopCases, shopCounter} from './museumBookshop';

export const MUSEUM_WELCOME_STOPS = {
  auditorium: {title:'Grand Auditorium', action:'Enter Auditorium', prompt:'Open the doors on the right. For Audio Plays, use the smaller panel on the far side of the doors.'},
  listening: {title:'Audio plays', action:'Choose a play', prompt:'Listen to two voices in disagreement. You choose the question that changes the ending.'},
  kiosk: {title: 'Museum visitor map', action: 'Open map', prompt: 'Plan your route through the connected halls and travel to a safe arrival in any gallery.'},
  model: {title: 'The museum in miniature', action: 'Open map', prompt: 'Follow the brass route across the model, then choose a gallery on the visitor map.'},
  bookshop: {title: 'The reading table', action: 'Browse books', prompt: 'Choose a reading, save it for later or meet the author in the galleries.'},
  reception: {title: 'Visitor information', action: 'Plan a visit', prompt: 'Explore existentialism and meaning with Dostoevsky, Nietzsche and Camus, or plan a visit of your own.'},
  tour: {title: 'Guided tours', action: 'Meet the tour guide', prompt: 'Meet the group at reception or start at a gallery, chapter or work of your choice.'},
} as const satisfies Record<MuseumEntranceStop | 'kiosk', {title: string; action: string; prompt: string}>;

const classicShelves = [
  {name: 'Reading table', books: MUSEUM_BOOKSHOP_BOOKS},
  {name: 'Existentialism & meaning', books: shopSpotlight},
  ...shopSections,
] as const;
type Classic = typeof classicShelves[number]['books'][number];
type Pick = typeof modernShelves[number]['books'][number] | typeof cultureShelves[number]['books'][number];
export type MuseumBook = Classic | Pick;
type Shelf = {name: string; books: readonly MuseumBook[]};
export const readingShelves: Shelf[] = [
  ...classicShelves.map(({name, books}) => {
    const picks = modernShelves.find(s => s.name === name)?.books ?? [];
    // Put a contemporary companion next to the first classic on each shelf.
    return {name, books: [books[0], ...picks.slice(0,1), ...books.slice(1), ...picks.slice(1)]};
  }),
  ...cultureShelves,
];
export const readingList = readingShelves.flatMap(shelf => shelf.books);
export const savedShelf = readingShelves.length;

export function shelfForFurniture(id?: string) {
  if (!id) return 0;
  const island = shopIslands.findIndex(f => f.id === id);
  if (island >= 0) return island + 2;
  const round = shopRounds.findIndex(f => f.id === id);
  if (round >= 0) return classicShelves.length + round;
  if (id === shopCounter.id) return 1;
  if (shopCases.some(f => f.id === id) || id === 'bookshop-features') return 0;
  return savedShelf;
}

const shelfPrompts = readingShelves.map(({name,books}, i) => i === 0 ? MUSEUM_WELCOME_STOPS.bookshop : {
  title: name, action: 'Browse books', prompt: books.slice(0,2).map(b => b.title.split(':')[0]).join('  ·  '),
});
const lounge = {title: 'Reading lounge', action: 'Open reading list', prompt: 'Settle in with a saved book or explore the shelves.'};
export const bookshopPrompt = (id?: string) => shelfPrompts[shelfForFurniture(id)] ?? lounge;
export const MUSEUM_READING_QUESTIONS = {
  plato: 'In Book VII, a prisoner has escaped the cave. Why should anyone who has seen the sun go back?',
  confucius: 'Read the opening of Book I. What changes when learning becomes something you practise with friends?',
  zhuangzi: 'At the end of chapter 2, who has the better claim to being awake, the dreamer or the butterfly?',
  'marcus-aurelius': 'Book I begins with what others taught him. Whose habits have become part of your character?',
  wollstonecraft: 'Begin with chapter 2. How could you tell whether a supposed difference in character came from education?',
  mill: 'In chapter 2, what might you lose if nobody were allowed to disagree with a belief you know is true?',
  dostoevsky: 'In Book V, listen for the moment Ivan turns from the suffering of children to the price of freedom. Would you accept the bargain he describes?',
  kierkegaard: 'Read the different tellings of Abraham’s journey. Which details make him easier to understand, and what gets lost in that understanding?',
  camus: 'At the end of the essay, stay with the walk back down the mountain. Why might that be the part of the story in which Sisyphus is most free?',
  aristotle: 'Book II asks how we acquire a character. Think of a generous act. How much would your judgment change if the giver hated doing it?',
  epictetus: 'Take the distinction in the opening paragraph to your next conversation. Which part of a sincere apology is entirely up to you?',
  descartes: 'Follow the wax as it melts in the Second Meditation. How do you recognise the same thing when nearly every quality you sensed has changed?',
  'william-james': 'In the chapter on the stream of thought, pause between two sentences. Can you catch the feeling of moving from one thought to the next?',
  hume: 'Read the billiard ball example in section IV. If you had never seen a collision, how much could you predict just by looking?',
  russell: 'In the opening chapter, imagine walking around the table. If the colour varies with every step, whose view shows its real colour?',
  machiavelli: 'In chapter XVII, consider the difference between being feared and being hated. Could a ruler reliably tell when one had become the other?',
  rousseau: 'In Book I, chapter 6, ask what a person gives up in joining other people. What would have to be true for obedience to count as freedom?',
  lucretius: 'Watch the dust in a beam of light in Book II. How far can a visible pattern take us towards an explanation of invisible motion?',
  bacon: 'When the visitors hear about the work of Salomon’s House, notice who chooses which discoveries to share. Who should have that power?',
  nietzsche: 'Start with the contrast between dreaming and intoxication. What happens when the clarity of a stage image meets the force of music?',
  dewey: 'After the first chapter, walk into the next gallery. When does an ordinary act of looking become an experience worth remembering?',
} satisfies Record<Classic['id'], string>;

export type MuseumTrailStop = {hallId: MuseumPublicHallId; id: MuseumSupplementalExhibitId | MuseumExhibitId; title: string; invitation: string; pose?: MuseumPose};

export const MUSEUM_MEANING_VISITS: readonly MuseumTrailStop[] = [
  {hallId: 'faith-pessimism-life-value', id: 'dostoevsky-brothers-karamazov', title: 'Dostoevsky · The price of harmony',
    invitation: 'Ivan refuses a perfect world bought with the suffering of a child. Could anything make that price acceptable?'},
  {hallId: 'faith-pessimism-life-value', id: 'nietzsche-eternal-recurrence', title: 'Nietzsche · Living it all again',
    invitation: 'Imagine this life returning exactly as it is, down to this moment. Which part would you find hardest to welcome?'},
  {...MUSEUM_CAMUS_VISIT, title: 'Camus · The return of Sisyphus',
    invitation: 'The stone is back at the foot of the hill. What can still belong to the person who has to climb again?'},
];

export const MUSEUM_INSTRUMENT_VISITS = [
  {hallId: 'classical-chinese-traditions', id: 'china-zhuangzi-butterfly-dream', title: 'The dreamer and the butterfly',
    pose: {x: -9.49, z: 6.55, yaw: -.388, pitch: 0},
    invitation: 'Walk from one side of the bronze fins to the other. Which image belongs to the object?'},
  {...MUSEUM_HUME_VISIT, title: 'The hidden collision',
    invitation: 'Watch two collisions at Hume’s billiard table. When the shutter rises, where do your eyes go?'},
  {...MUSEUM_HUSSERL_VISIT, title: 'The missing note',
    invitation: 'Follow six notes in light and sound beside Beethoven’s score. On the second turn, you release the last bell.'},
  {...MUSEUM_RAWLS_VISIT, title: 'Rawls · A town behind the veil',
    invitation: 'Decide how to pay for a safe route to school before the shutters open. You have no idea which house will be yours.'},
  {...MUSEUM_BERKELEY_VISIT, title: 'Berkeley · The red door',
    invitation: 'In this model a red door moves away from a brass eye. Could a smaller door give you the same view?'},
] as const satisfies readonly MuseumTrailStop[];

export const MUSEUM_WORKING_VISITS: readonly MuseumTrailStop[] = [
  ...greekCases,
  MUSEUM_BRONZE_VISIT,
  ...MUSEUM_INSTRUMENT_VISITS,
  {...MUSEUM_CAMUS_VISIT, title:'Camus · On the way down',
    invitation:'Wait for the stone to escape. What becomes visible once the figure lets go?'},
  MUSEUM_NYAYA_VISIT,
  MUSEUM_TREE_VISIT,
  {hallId:'mediterranean-beginnings-classical',id:'greek-philosophy-reception',
    title:'Raphael · The vanishing point',
    invitation:'Stretch four threads across the painting. Where has Raphael led your eye?'},
];
