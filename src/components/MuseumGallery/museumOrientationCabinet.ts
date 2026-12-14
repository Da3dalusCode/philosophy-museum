import {Float32BufferAttribute, type Color} from 'three';
import {
  MUSEUM_ORIENTATION_MODEL as model, MUSEUM_ORIENTATION_BENCHES as benches,
  MUSEUM_ORIENTATION_SIGN as sign,
} from '../../data/museum/museumOrientationCourt';
import {MUSEUM_TEXTURE_SPECS} from '../../data/museum/museumTexturePolicy';
import {AtriumSurface, BRASS, TIMBER, STONE, tint, type Point} from './museumAtriumSurface';
import {bannerBlock, banners, type Block, plateBlock, signBlock} from './museumOrientationPrint';
import {buildMiniature} from './museumOrientationModel';

const {PI, sin, cos} = Math;
const brass = 0xd7a162, walnut = 0x72432b, ebony = 0x322921, enamel = 0x112e2e;
const tau = 2 * PI;

class PrintSurface extends AtriumSurface {
  private print: number[] = [];
  panel(block: Block, dye: number, point: (u: number, v: number) => Point) {
    this.cloth(block, dye, 1, 1, (u, v) => [point(u, v), 1]);
  }
  cloth([x, y, w, h]: Block, dye: number, cols: number, rows: number, sample: (u: number, v: number) => [Point, number]) {
    const {width, height} = MUSEUM_TEXTURE_SPECS.orientationPrint;
    this.grid(cols, rows, 0, (u, v) => {
      const [position, light] = sample(u, v);
      this.print.push((x + u * w) / width, (y + v * h) / height, light);
      return [position, dye];
    });
  }
  geometry() {
    const mesh = super.geometry();
    mesh.setAttribute('ink', new Float32BufferAttribute(this.print, 3));
    return mesh;
  }
}

class ContactSurface extends AtriumSurface {
  private shade: number[] = [];
  // Share the existing vertex-alpha pass with the miniature skylight.
  glass(cols: number, rows: number, sample: (u: number, v: number) => [Point, Color, number]) {
    this.grid(cols, rows, 0, (u, v) => {
      const [point, color, opacity] = sample(u, v);
      this.shade.push(color.r, color.g, color.b, opacity);
      return [point, 0];
    });
  }
  // Nested feathered rectangles shade solid contacts at the floor and the
  // shadows cast by suspended fabric on the north wall, all in one pass.
  patch(x: number, z: number, w: number, h: number, spread: number, strength: number, wall = false) {
    const axis = (half: number) => [-(half + spread), -half - .45 * spread, -half, half, half + .45 * spread, half + spread];
    const across = axis(w / 2), down = axis(h / 2);
    const softness = [0, .25, 1, 1, .25, 0];
    this.grid(5, 5, 0, (u, v) => {
      const i = Math.round(5 * u), j = Math.round(5 * v);
      this.shade.push(.008, .005, .003, strength * softness[i] * softness[j]);
      const px = x + across[i], pz = z + down[j];
      return [wall ? [px, pz, 27.78] : [px, .006, pz], 0];
    });
  }
  geometry() {
    const mesh = super.geometry();
    mesh.setAttribute('color', new Float32BufferAttribute(this.shade, 4));
    return mesh;
  }
}

function hangings(s: AtriumSurface, p: PrintSurface, shade: ContactSurface) {
  const w = 3.27, top = 7.08, h = 5.94;
  banners.forEach(({dye}, i) => {
    // Two pieces per bay, centred between the existing sconces and columns.
    const x = 11 - 11 * Math.floor(i / 2) + (i % 2 ? -2.54 : 2.54);
    p.cloth(bannerBlock(i), dye, 36, 8, (u, v) => {
      const a = tau * u, fold = a * 4.5 + .6 * sin(2 * a + .9 * v) + i * .6;
      const lift = .141 + (.039 - .021 * v) * sin(fold) + .019 * sin(2 * a + v);
      const light = (.79 + .21 * cos(fold) + .17 * sin(2 * a + v)) * (1.32 - .51 * v);
      return [[x + (.5 - u) * w, top - h * v + .021 * cos(a) * v, 27.8 - lift], light];
    });
    shade.patch(x, top - h / 2 - .05, w, h, .18, .39, true);
    for (const [y, r] of [[top, .041], [top - h, .019]]) {
      s.grid(1, 10, 0, (u, v) => [[x + (u - .5) * (w + .19), y + r * sin(tau * v), 27.66 + r * cos(tau * v)],
      tint(brass, .51 + .38 * sin(tau * v) + 1.74 * Math.max(0, -cos(tau * v + .51)) ** 12)]);
      for (const side of [-1, 1]) {
        const cap = x + side * (w / 2 + .074);
        s.box(cap, y, 27.66, .056, r * 2.9, r * 2.9, brass, BRASS);
        if (y === top) s.box(cap, y, 27.73, .047, .054, .14, ebony, BRASS);
      }
    }
  });
}

function bench(s: AtriumSurface, shade: ContactSurface, x: number, z: number) {
  shade.patch(x, z, 2.87, .49, .54, .34);
  s.box(x, .26, z, 3.19, .12, .69, walnut, TIMBER);
  s.box(x, .22, z, 3.21, .017, .704, brass, BRASS);
  for (const side of [-1, 1]) {
    const a = x + side * 1.21;
    s.box(a, .113, z, .134, .226, .61, 0x573724, TIMBER);
    s.box(a, .025, z, .165, .05, .636, brass, BRASS);
    shade.patch(a, z, .145, .62, .15, .79);
    s.box(x + side * 1.56, .45, z, .105, .31, .7, 0x63412f, TIMBER);
    s.box(x + side * 1.56, .61, z, .13, .06, .76, 0x925b35, TIMBER);
    s.box(x + side * 1.56, .58, z, .129, .012, .736, brass, BRASS);
  }
  s.box(x, .59, z + .319, 3.19, .595, .107, walnut, TIMBER);
  s.box(x, .88, z + .295, 3.2, .04, .153, brass, BRASS);
  // Three rounded upholstered seat pads with piped front seams and backs.
  for (let j = -1; j <= 1; j++) {
    const a = x + j * 1.002;
    for (const back of [false, true]) {
      const profile = back
        ? [[.435, .266], [.448, .191], [.47, .155], [.518, .14], [.804, .185], [.845, .205], [.86, .25], [.86, .29]]
        : [[.29, -.23], [.31, -.3], [.343, -.329], [.359, -.34], [.4, -.34], [.44, -.323], [.46, -.27], [.46, .21]];
      const levels = [.35, .54, .66, .78, .93, 1.35, 1.02, .95];
      const width = [-.499, -.487, -.456, .456, .487, .499];
      s.grid(5, 7, 0, (u, v) => {
        const k = Math.round(v * 7), l = Math.round(u * 5), [y, depth] = profile[k];
        const edge = l === 0 || l === 5 ? .032 : l === 1 || l === 4 ? .007 : 0;
        return [[a + width[l], y - edge, z + depth + edge], tint(0x285450, levels[k] * (1 - 16 * edge))];
      });
      if (back) s.box(a, .64, z + .26, .99, .395, .092, 0x173b36);
      else {
        s.box(a, .364, z - .02, .99, .115, .594, 0x173b36);
        s.box(a, .375, z - .343, .954, .009, .009, 0x598077);
      }
    }
  }
}

function meetingPoint(s: AtriumSurface, p: PrintSurface, shade: ContactSurface) {
  const {center: {x, z}, height, size} = sign;
  shade.patch(x, z, size.width - .09, size.depth - .08, .28, .68);
  s.box(x, .048, z, size.width, .095, size.depth, ebony, BRASS);
  s.box(x, .11, z, 1.33, .04, .65, brass, BRASS);
  s.box(x, .151, z, 1.24, .05, .58, walnut, TIMBER);
  for (const side of [-1, 1]) {
    const a = x + .621 * side;
    s.box(a, 1.26, z, .089, 2.2, .116, walnut, TIMBER);
    s.box(a, .31, z, .124, .29, .161, 0x946636, BRASS);
    for (const y of [.19, .469, .88, 2.34]) s.box(a, y, z, .141, .044, .171, brass, BRASS);
    for (const sideZ of [-1, 1]) s.box(a, 1.345, z + .061 * sideZ, .017, 1.9, .01, brass, BRASS);
    p.panel(signBlock, enamel, (u, v) => [x + side * (u - .5) * 1.121, 2.239 - 1.274 * v, z + side * .047]);
  }
  s.box(x, 1.6, z, 1.17, 1.33, .089, 0xb88546, BRASS);
  s.box(x, .894, z, 1.38, .067, .154, walnut, TIMBER);
  s.box(x, 2.31, z, 1.37, .076, .152, walnut, TIMBER);
  s.box(x, height - .019, z, 1.38, .038, .163, brass, BRASS);
}

function cabinet(s: AtriumSurface, p: PrintSurface, shade: ContactSurface) {
  const {center: {x, z}, size: {width: w, depth: d}, height} = model;
  const course = (y: number, h: number, inset: number, c: number, finish: number) =>
    s.box(x, y, z, w - inset, h, d - inset, c, finish);
  shade.patch(x, z, w - .42, d - .42, .73, .37);
  shade.patch(x, z, w - .39, d - .39, .18, .76);
  course(.06, .12, .39, ebony, BRASS);
  course(.146, .06, .31, 0x99846b, STONE);
  course(.19, .032, .34, brass, BRASS);
  course(.47, .525, .49, 0x442b1d, TIMBER);
  for (const side of [-1, 1]) {
    // Bookmatched raised panels with thin bronze reveals.
    for (const [wTall, along] of [[5, true], [4, false]] as const) {
      const gap = ((along ? w : d) - .49) / wTall;
      for (let i = 0; i < wTall; i++) {
        const e = (i - (wTall - 1) / 2) * gap;
        const a = along ? x + e : x + side * (w / 2 - .238);
        const b = along ? z + side * (d / 2 - .238) : z + e;
        s.box(a, .47, b, along ? gap - .025 : .039, .51, along ? .039 : gap - .025, i % 2 ? walnut : 0x67412c, TIMBER);
        if (i !== 0) s.box(along ? a - gap / 2 : a, .47, along ? b : b - gap / 2, along ? .011 : .018, .51, along ? .018 : .011, brass, BRASS);
      }
    }
    s.box(x, .466, z + side * (d / 2 - .198), 1.265, .383, .056, brass, BRASS);
    p.panel(plateBlock, enamel, (u, v) => [x + side * (u - .5) * 1.22, .634 - v * .336, z + side * (d / 2 - .166)]);
  }
  course(.735, .052, .26, walnut, TIMBER);
  course(.773, .028, .15, brass, BRASS);
  course(.813, .052, 0, 0xc3b59f, STONE);
  course(.849, .024, .046, brass, BRASS);
  course(.863, .009, .12, 0x1a3838, 0);
  for (const side of [-1, 1]) {
    for (const [y, r, col] of [[.872, .021, brass], [height - .008, .016, 0xb88951]]) {
      s.box(x, y, z + side * (d / 2 - .1), w - .18, r, r, col, BRASS);
      s.box(x + side * (w / 2 - .1), y, z, r, r, d - .18, col, BRASS);
    }
    for (const other of [-1, 1]) {
      s.box(x + side * (w / 2 - .1), 1.031, z + other * (d / 2 - .1), .026, .332, .026, brass, BRASS);
    }
  }
}

function buildCourt() {
  const s = new AtriumSurface(), p = new PrintSurface(), shade = new ContactSurface();
  hangings(s, p, shade);
  meetingPoint(s, p, shade);
  for (const {center} of benches) bench(s, shade, center.x, center.z);
  cabinet(s, p, shade);
  const halls = buildMiniature(s, p, shade);
  return {joinery: s.geometry(), printed: p.geometry(), contact: shade.geometry(), halls};
}

// Reuse the baked elevations on returns without holding GPU resources
// beyond the entrance's sightlines. Each mount owns its own buffers.
let template: ReturnType<typeof buildCourt> | undefined;
export function makeOrientationCourt() {
  template ??= buildCourt();
  return {
    joinery: template.joinery.clone(),
    printed: template.printed.clone(),
    contact: template.contact.clone(),
    halls: template.halls,
  };
}
