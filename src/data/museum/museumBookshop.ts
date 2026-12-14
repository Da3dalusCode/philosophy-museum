import type {MuseumFurnishingDefinition} from './museumWorldTypes';

// The guide uses the same left-to-right order as the six front-facing books.
// IDs link the readings to their associated Atlas profiles.
export const MUSEUM_BOOKSHOP_BOOKS = [
  {id: 'plato', author: 'Plato', title: 'Republic'},
  {id: 'confucius', author: 'Confucius', title: 'The Analects'},
  {id: 'zhuangzi', author: 'Zhuangzi', title: 'Zhuangzi'},
  {id: 'marcus-aurelius', author: 'Marcus Aurelius', title: 'Meditations'},
  {id: 'wollstonecraft', author: 'Mary Wollstonecraft', title: 'A Vindication of the Rights of Woman'},
  {id: 'mill', author: 'John Stuart Mill', title: 'On Liberty'},
] as const;

export const shopSpotlight = [
  {id: 'dostoevsky', author: 'Fyodor Dostoevsky', title: 'The Brothers Karamazov'},
  {id: 'kierkegaard', author: 'Søren Kierkegaard', title: 'Fear and Trembling'},
  {id: 'camus', author: 'Albert Camus', title: 'The Myth of Sisyphus'},
] as const;

// Each section corresponds to one signed wall case, left to right as seen
// from the dome. The physical editions and reading guide share titles.
export const shopSections = [
  {name: 'Ethics', books: [
    {id: 'aristotle', author: 'Aristotle', title: 'Nicomachean Ethics'},
    {id: 'epictetus', author: 'Epictetus', title: 'Enchiridion'},
  ]},
  {name: 'Mind', books: [
    {id: 'descartes', author: 'Descartes', title: 'Meditations on First Philosophy'},
    {id: 'william-james', author: 'William James', title: 'The Principles of Psychology'},
  ]},
  {name: 'Knowledge', books: [
    {id: 'hume', author: 'Hume', title: 'An Enquiry Concerning Human Understanding'},
    {id: 'russell', author: 'Russell', title: 'The Problems of Philosophy'},
  ]},
  {name: 'Politics', books: [
    {id: 'machiavelli', author: 'Machiavelli', title: 'The Prince'},
    {id: 'rousseau', author: 'Rousseau', title: 'The Social Contract'},
  ]},
  {name: 'Nature', books: [
    {id: 'lucretius', author: 'Lucretius', title: 'On the Nature of Things'},
    {id: 'bacon', author: 'Francis Bacon', title: 'New Atlantis'},
  ]},
  {name: 'Art', books: [
    {id: 'nietzsche', author: 'Nietzsche', title: 'The Birth of Tragedy'},
    {id: 'dewey', author: 'Dewey', title: 'Art as Experience'},
  ]},
] as const;

// Metres in the Grand Entrance, looking toward the bookshop on the -z wall.
function furnishing(
  name: string, kind: MuseumFurnishingDefinition['kind'], x: number, z: number,
  width: number, depth: number, height: number, rotation = 0,
): MuseumFurnishingDefinition {
  return {id: 'bookshop-' + name, kind, center: {x, z}, size: {width, depth}, height, rotation};
}

export const MUSEUM_BOOKSHOP_TABLE = furnishing('features', 'book-display', 0, -18.5, 4.2, 1.55, .90);
export const shopCounter = furnishing('counter', 'shop-counter', -6.6, -20.5, 3.2, 1.1, 1.16);
export const shopCases = [-2.65, 2.65].map((x, i) =>
  furnishing('shelves-' + i, 'bookcase', x, -27.25, 4.08, .84, 3.72));
export const shopIslands = [-14.15, -11, -7.85, 7.85, 11, 14.15].map((x, i) =>
  furnishing('section-' + i, 'bookcase', x, -27.25, 3.15, .8, 2.18));
export const shopRounds = [-2.9, 2.9].map((x, i) =>
  furnishing('editions-' + i, 'book-display', x, -14.8, 2.05, 2.05, 1.48));

// Reading chairs face each other across a low table, with 62 cm seat depth
// and a 45.5 cm cushion height. Keep the approach from the dome clear.
export const loungeChairs = [-23, -19.5].flatMap((z, side) =>
  [7.2, 10.4].map((x, i) => furnishing('chair-' + (side * 2 + i), 'lounge-chair',
    x, z, .97, .98, 1.045, side * Math.PI)));
export const loungeLamps = [-23, -19.5].map((z, i) =>
  furnishing('lamp-' + i, 'lounge-table', 8.8, z, .84, .84, 1.51));
export const loungeTable = furnishing('coffee', 'lounge-table', 8.8, -21.25, 1.3, 1.3, .51);
export const readingTable = furnishing('reading', 'lounge-table', 14.7, -21.5, 1.5, 5.2, .782);
export const readingChairs = [13.52,15.88].flatMap((x, side) =>
  [-23.15,-21.5,-19.85].map((z, i) => furnishing('study-' + (side * 3 + i), 'lounge-chair',
    x, z, .664, .651, .983, (side ? -1 : 1) * Math.PI / 2)));

export const MUSEUM_BOOKSHOP_FURNISHINGS = [
  MUSEUM_BOOKSHOP_TABLE, shopCounter, ...shopCases, ...loungeChairs, ...loungeLamps, loungeTable,
  ...shopIslands, ...shopRounds, readingTable, ...readingChairs,
];
