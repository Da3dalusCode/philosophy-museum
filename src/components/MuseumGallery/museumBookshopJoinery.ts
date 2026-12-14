import {
  MUSEUM_BOOKSHOP_TABLE as features, shopCases, shopCounter,
} from '../../data/museum/museumBookshop';
import {BRASS, STONE, TIMBER, tint, type Point} from './museumAtriumSurface';
import {dark, enamel, gilt, jackets, Shop, tau, walnut} from './museumBookshopGeometry';
import {emblem, masthead, selection, spines, spotlightStart} from './museumBookshopPrint';

function shelves(s: Shop) {
  const stock = [...jackets.slice(0,6), 0xcdad73, 0x645448, 0xe7d0a4, 0x357061, 0xaa743a, 0x79483b, 0x353638];
  // Reproducible rows of cloth bindings, with small variations in height,
  // grouping, board thickness and setback from the shelf lip.
  let seed = 5783;
  const random = () => ((seed = Math.imul(1664525, seed) + 1013904223 | 0) >>> 0) / 4294967296;
  function row(cx: number, y: number, z: number, face: number) {
    let x = cx - .576;
    const end = cx + .576;
    const facing = face < 0 ? Infinity : x + .32 + random() * .25;
    let col = 0, run = 0, h = 0, w = 0;
    while (x + .031 < end) {
      if (x >= facing && face >= 0) {
        s.display(face, x + .146, y, z - .048);
        x += .292;
        face = -1;
        run = 0;
        continue;
      }
      if (run-- < 1) {
        run = Math.floor(random() * 4);
        col = Math.floor(random() * stock.length);
        h = .222 + .104 * random();
        w = .031 + .036 * random();
      }
      const r = Math.min(x + w, end);
      const f = z - .05 * random(), t = y + h + .011 * random();
      const book = tint(stock[col], .86 + .24 * random());
      const lit = tint(book, 1.42);
      s.quad([x,y,f], [r,y,f], [r,t,f], [x,t,f], tint(book,.42), lit);
      s.quad([x,t,f], [r,t,f], [r,t,f-.19], [x,t,f-.19], 0xd0b58a, 0x52402d);
      for (const a of [x,r]) s.quad([a,y,f-.19], [a,y,f], [a,t,f], [a,t,f-.19], 0x241914, tint(book,.68));
      if (col < 6) {
        s.ink.label(spines[col], (x+r)/2, (t+y)/2, f+.001, r-x, t-y);
      } else if (col % 2 === 0) {
        // Blind tooling on the older leather-bound sets.
        const stripe = col === 8 ? 0x6b3c2c : 0xbb945c;
        for (const h of [t-.032, y+.023]) s.quad([x,h,f+.001],[r,h,f+.001],
          [r,h+.005,f+.001],[x,h+.005,f+.001], stripe);
      }
      x = r + .002;
    }
  }

  shopCases.forEach(({center: {x, z}, size: {width: w, depth: d}}, index) => {
    const f = z + d / 2;
    s.shadow.add(x, .002, z, w-.07, d-.08, .65, .82);
    s.shadow.add(x, 1.885, -27.793, w-.12, 3.59, .42, .51, true);
    s.box(x, 1.87, z-.21, w-.08, 3.52, .31, 0x2d1912, TIMBER);
    s.box(x, .285, z, w-.12, .57, d-.12, dark, TIMBER);
    s.box(x, .077, z, w-.06, .048, d-.044, 0x967247, BRASS);
    for (const side of [-1,1]) {
      s.box(x+side*1.942, 1.81, z, .122, 3.48, d-.056, walnut, TIMBER);
      s.box(x+side*1.942, 1.86, f-.019, .023, 3.19, .021, gilt, BRASS);
      s.box(x+side*.619, 2, z, .077, 2.87, d-.21, 0x623824, TIMBER);
    }
    for (let bay = -1; bay <= 1; bay++) {
      const cx = x + bay * 1.238;
      for (const side of [-1,1]) {
        const mid = cx + side*.308;
        s.box(mid, .347, f-.057, .604, .397, .037, walnut, TIMBER);
        s.box(mid, .347, f-.036, .538, .327, .009, dark);
        s.box(mid, .347, f-.03, .509, .297, .009, 0x6b3f28, TIMBER);
        s.box(cx+side*.068, .369, f-.015, .019, .134, .03, gilt, BRASS);
      }
      for (let j = 0; j < 7; j++) {
        const y = .633 + j*.406;
        const cover = (j + bay + index) % 3 === 0 ? (j + 2 * bay + 3 + index) % 6 : -1;
        row(cx, y, f-.138, cover);
      }
    }
    for (let j = 0; j < 8; j++) {
      const y = .633 + j*.406;
      s.box(x, y-.023, z, 3.78, .046, d-.117, 0x976340, TIMBER);
      s.box(x, y-.035, f-.057, 3.78, .007, .006, 0xefbd7b, BRASS);
      if (j > 0) s.box(x, y-.05, f-.119, 3.7, .009, .024, 0xffdfac);
    }
    s.box(x, 3.493, z, w-.15, .068, d-.118, 0xffe2b1);
    s.box(x, 3.593, z, w-.08, .16, d-.06, 0x6f402a, TIMBER);
    s.box(x, 3.667, z, w, .031, d, gilt, BRASS);
    s.box(x, 3.699, z, w, .042, d, dark, TIMBER);
  });
  // Leave the sconce between the cases exposed. The upper sign spans
  // both cornices and leaves a reveal on either side of the stone piers.
  s.shadow.add(0, 5.67, -27.793, 8.94, 1.30, .26, .49, true);
  s.box(0, 5.73, -27.707, 8.94, 1.30, .18, dark, TIMBER);
  s.box(0, 5.73, -27.595, 8.84, 1.2, .054, gilt, BRASS);
  s.box(0, 5.73, -27.561, 8.77, 1.14, .024, enamel, STONE);
  s.ink.label(masthead, 0, 5.73, -27.544, 7.79, 1.024);
}

function displayTable(s: Shop) {
  const {center: {x, z}, size: {width: w, depth: d}, height: h} = features;
  s.shadow.add(x, .002, z, w-.45, d-.37, .72, .76);
  s.box(x, .105, z, w-.53, .21, d-.47, dark);
  s.box(x, .155, z, w-.48, .035, d-.42, gilt, BRASS);
  s.box(x, .489, z, w-.42, .607, d-.37, walnut, TIMBER);
  for (const side of [-1,1]) {
    const f = z + side * .603;
    for (let i = -26; i <= 26; i++) {
      s.box(x+i*.07, .482, f, .043, .58, .027, 0x98603b, TIMBER);
    }
    s.box(x, .533, f+side*.033, 2.24, .347, .044, gilt, BRASS);
    s.box(x, .533, f+side*.056, 2.206, .316, .016, enamel, STONE);
    const label = (dx: number, dy: number): Point => [x+dx*side, .533+dy, f+side*.067];
    s.ink.face(selection, label(-1,-.122), label(1,-.122), label(1,.122), label(-1,.122));
  }
  s.box(x, .764, z, w-.14, .089, d-.14, dark, TIMBER);
  s.box(x, .814, z, w-.09, .032, d-.09, gilt, BRASS);
  s.box(x, h-.035, z, w, .07, d, 0xb6895d, TIMBER);
  s.box(x, h+.062, z, w-.23, .124, .616, 0x67422d, TIMBER);
  s.box(x, h+.119, z, w-.206, .021, .645, gilt, BRASS);
  s.box(x, h+.143, z, w-.182, .027, .68, walnut, TIMBER);
  s.shadow.add(x, h+.001, z, w-.24, .616, .125, .57);
  for (let i=0; i<6; i++) {
    const dx = (i-2.5)*.618;
    for (const side of [-1,1]) {
      s.display(i, x+side*dx, h+.1565, z+side*.166, side);
      s.stack(i, x+side*dx, h, z+side*.552, 2+(3*i+side+1)%4, side);
    }
  }
}

function counter(s: Shop) {
  const {center: {x,z}, size: {width: w, depth: d}, height: h} = shopCounter;
  s.shadow.add(x, .002, z, w-.24, d-.17, .64, .79);
  s.box(x, .093, z, w-.24, .186, d-.19, dark);
  s.box(x, .607, z, w-.12, .922, d-.12, walnut, TIMBER);
  s.box(x, .162, z, w-.083, .04, d-.084, gilt, BRASS);
  for (let j=-1; j<=1; j++) {
    s.box(x+j*.964, .605, z+.499, .917, .701, .021, gilt, BRASS);
    s.box(x+j*.964, .605, z+.515, .89, .675, .016, 0x583620, TIMBER);
    s.box(x+j*.964, .605, z+.528, .815, .595, .014, 0x84533a, TIMBER);
  }
  s.box(x, 1.029, z, w-.057, .06, d-.041, dark, TIMBER);
  s.box(x, 1.068, z, w-.018, .024, d-.018, gilt, BRASS);
  s.box(x, h-.04, z, w, .08, d, 0xdbc8ac, STONE);
  // A leather desk pad, clear across the clerk's reach to the counter edge.
  s.box(x, h+.002, z-.074, .962, .004, .649, 0x65472e);
  s.box(x, h+.005, z-.074, .938, .002, .623, 0x234b45, STONE);
  s.ink.label(emblem, x, .605, z+.538, .422, .422);
  s.stack(spotlightStart+2, x-.825, h, z+.19, 3);
  s.stack(spotlightStart, x-1.172, h, z+.133, 5);
  // Two folded kraft bags with twisted cord handles, set well clear of staff.
  for (const i of [0,1]) {
    const px = x + 1.21 - i*.383, pz = z - .124 + i*.254;
    const top = h + .411 - i*.089, paper = i ? 0xa87541 : 0x204644;
    s.shadow.add(px, h+.001, pz, .33, .164, .112, .62);
    for (const side of [-1,1]) {
      const f = pz + side*.082;
      s.quad([px-.165,h,f],[px+.165,h,f],[px+.165,top,f],[px-.165,top,f],tint(paper,.68),tint(paper,1.32),STONE);
      const edge = px + side*.165;
      for (const back of [-1,1]) s.quad([edge,h,pz+back*.082],[edge,h,pz],
        [px+side*.133,top,pz],[edge,top,pz+back*.082],tint(paper,.62),tint(paper,.88));
      s.grid(14, 1, 0, (u,v) => [[px+(.081+v*.008)*Math.cos(u*tau/2),
        top-.022+(.136+v*.008)*Math.sin(u*tau/2), f+.001*side], 0xe4bb79]);
    }
    s.ink.label(emblem, px, (h+top)/2, pz+.083, .157, .157);
  }
}

export function buildBookshopJoinery(s: Shop) {
  shelves(s);
  displayTable(s);
  counter(s);
}
