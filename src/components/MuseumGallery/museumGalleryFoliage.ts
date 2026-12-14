import {Color, Float32BufferAttribute, Vector3} from 'three';
import type {GallerySpecies as Species} from '../../data/museum/museumGalleryPlants';
import {AtriumSurface, tint, type Point, type Tint} from './museumAtriumSurface';

type Curve = (t: number) => Point;
type Ring = [height: number, radius: number, color: number, relief?: number];
const {PI, sin, cos, abs, max} = Math;
const tau = PI * 2, goldenAngle = 2.39996;

function offset([x, y, z]: Point, a: number, reach: number, rise: number, side = 0): Point {
  return [x + reach * cos(a) - side * sin(a), y + rise, z + reach * sin(a) + side * cos(a)];
}

// A whole specimen shares one indexed mesh with its pot. As on the entrance
// plants, uv.x selects the finish, uv.y stores local skylight, and the blade
// attribute supplies two pigment coordinates, flexibility and motion phase.
class Specimen extends AtriumSurface {
  private blades: number[] = [];
  private exposure: number[] = [];

  patch(cols: number, rows: number, finish: number, phase: number,
    sample: (u: number, t: number) => [Point, Tint, sky?: number, flex?: number, across?: number]) {
    this.grid(cols, rows, finish, (u, t) => {
      const [point, color, sky = 1, flex = 0, across = u * 2 - 1] = sample(u, t);
      this.blades.push(across, t, flex, phase);
      this.exposure.push(sky);
      return [point, color];
    });
  }

  // Orient each section across the tangent, including on horizontal branches.
  // Keep the same reference direction for the entire length to avoid twists.
  stalk(path: Curve, start: number, end: number, color: number, rows: number,
    phase = 0, flex = 0, sides = 5, rings = 0) {
    const tangent = new Vector3(), side = new Vector3(), up = new Vector3();
    const span = new Vector3(...path(1)).sub(new Vector3(...path(0))).normalize();
    const reference = abs(span.x) > .75 ? new Vector3(0, 0, 1) : new Vector3(1, 0, 0);
    let center: Point;
    this.patch(sides, rows, 2, phase, (u, t) => {
      if (!u) {
        center = path(t);
        tangent.set(...path(Math.min(t + .01, 1))).sub(up.set(...path(max(0, t - .01)))).normalize();
        side.crossVectors(tangent, reference).normalize();
        up.crossVectors(side, tangent);
      }
      const scar = rings * cos(t * rows * PI);
      const r = (start + t * (end - start)) * (1 + .16 * scar);
      const w = r * cos(u * tau), h = r * sin(u * tau);
      return [[center[0] + w * side.x + h * up.x, center[1] + w * side.y + h * up.y,
        center[2] + w * side.z + h * up.z], tint(color, .83 + .18 * sin(3 * u * tau) + scar),
        .47 + .53 * t, flex * t * t, u];
    });
  }

  geometry() {
    const mesh = super.geometry();
    mesh.setAttribute('blade', new Float32BufferAttribute(this.blades, 4));
    this.exposure.forEach((sky, i) => mesh.attributes.uv.setY(i, sky));
    mesh.computeVertexNormals();
    mesh.boundingBox!.expandByScalar(.01);
    mesh.boundingSphere!.radius += .01;
    return mesh;
  }
}

// Each vessel fits the same 72 cm footprint and 65 cm lip.
const profiles: Record<Species, Ring[]> = {
  palm: [
    [0, .25, 0x30231d], [.032, .27, 0xa57a44], [.045, .27, 0xffcd78],
    [.052, .252, 0x5a4122], [.08, .254, 0x9d8d78], [.11, .29, 0xcebca2, .7],
    [.19, .311, 0xddd2bc, 1], [.57, .342, 0xf8edda, 1], [.601, .346, 0xe3d6bc],
    [.608, .349, 0x9e6b34], [.618, .35, 0xffdc96], [.627, .358, 0xcdbea3],
    [.646, .358, 0xe3d5b9], [.65, .328, 0xfff5db], [.55, .309, 0x655843],
  ],
  fig: [
    [0, .244, 0x321e18], [.035, .251, 0x753930], [.058, .244, 0xbc684f],
    [.087, .269, 0x844033], [.21, .308, 0xb85b41], [.48, .341, 0xc87150],
    [.52, .341, 0x8c382b], [.53, .348, 0xea9462], [.54, .348, 0x844033],
    [.562, .34, 0x69251d], [.576, .358, 0xaf4a39], [.62, .36, 0xc66a4e],
    [.643, .354, 0xe69164], [.65, .33, 0xe8a382], [.64, .316, 0xa55039],
    [.54, .308, 0x41261d],
  ],
  sansevieria: [
    [0, .267, 0x211b19], [.036, .275, 0x664524], [.05, .306, 0xc5944f],
    [.105, .307, 0xf1ba6e], [.114, .307, 0x674421], [.12, .333, 0x222121],
    [.143, .342, 0x4c5050], [.569, .356, 0x535755], [.576, .356, 0x251f16],
    [.583, .357, 0xffc973], [.588, .357, 0x6b513b], [.595, .357, 0x393636],
    [.644, .358, 0x545756], [.65, .328, 0xa69c82], [.55, .32, 0x241e1b],
  ],
  calathea: [
    [0, .24, 0x18191a], [.026, .249, 0x825e34], [.044, .251, 0xeec486],
    [.051, .235, 0x204038], [.084, .257, 0x193a35], [.184, .307, 0x26514d],
    [.364, .349, 0x3c756c], [.493, .36, 0x5c8e79], [.564, .349, 0x678974],
    [.604, .327, 0x314d45], [.62, .331, 0x1d3733], [.634, .335, 0xdcb87a],
    [.648, .334, 0xf0cd89], [.65, .312, 0xe6d3a6], [.54, .298, 0x1c2820],
  ],
  dracaena: [
    [0, .248, 0x16171c], [.037, .253, 0x654225], [.052, .256, 0xf4bf7b],
    [.062, .245, 0x252331], [.104, .285, 0x132740], [.145, .317, 0x183156],
    [.331, .347, 0x244e79], [.496, .358, 0x35648f], [.51, .358, 0xffcf86],
    [.518, .358, 0x1c4168], [.549, .354, 0x224978], [.558, .353, 0xe2a562],
    [.567, .352, 0x19365f], [.604, .339, 0x183a59], [.634, .337, 0x102c4f],
    [.646, .335, 0xfdd292], [.65, .32, 0xe7b372], [.54, .308, 0x121d2e],
  ],
};

function vessel(s: Specimen, kind: Species) {
  const profile = profiles[kind];
  s.patch(48, profile.length - 1, 0, 0, (u, t) => {
    const [height, radius, color, relief = 0] = profile[Math.round(t * (profile.length - 1))];
    const a = u * tau, rib = relief * cos(a * 12);
    const r = radius + .009 * rib;
    return [[r * cos(a), height, r * sin(a)], tint(color, 1 + .24 * rib - .1 * relief)];
  });
  s.patch(32, 3, 1, 0, (u, t) => {
    const r = .0001 + .324 * t;
    return [[r * cos(tau * u), .607 - .022 * t, r * sin(tau * u)], tint(0x664634, .36 + .9 * sin(t * PI))];
  });
}

function palm(s: Specimen) {
  // Arched, feathered fronds. The paired leaflets sweep forward from the
  // backbone and droop under their own weight, especially near the tip.
  for (let cane = 0; cane < 3; cane++) {
    const a = cane * goldenAngle;
    const trunk = (t: number) => offset([0, .57, 0], a, .065 + .071 * t * t, (.59 - .18 * cane) * t);
    s.stalk(trunk, .045, .026, 0x989052, 6, 0, 0, 8);
    for (let j = 0; j < 4; j++) {
      const angle = a + j * goldenAngle, phase = cos(angle * 7) * 2.8;
      const age = (j + .2 * sin(angle)) / 3;
      const root = trunk(1 - .14 * age);
      const spine = (t: number) => offset(root, angle, (.31 + .38 * age) * t * (.57 + .43 * t),
        (1.41 - .12 * cane) * t - (.14 + .86 * age) * t ** 3);
      s.stalk(spine, .018, .002, 0x859740, 12, phase, .51, 4);
      const color = new Color(0x195234).lerp(new Color(0x91aa3d), .08 + .43 * (1 - age) ** 3);
      for (const sign of [-1, 1]) for (let i = 0; i < 12; i++) {
        const distance = .29 + .06 * i + sign * .01;
        const start = spine(distance), length = (.16 + .186 * sin(PI * distance)) * (1 + .1 * cos(i * 5 + phase));
        const sweep = .27 + .69 * distance, flex = .51 * distance ** 2;
        s.patch(2, 5, 3, phase, (u, t) => {
          const w = (u * 2 - 1) * (.002 + .026 * sin(PI * t) ** .68);
          const r = length * t * (.92 - .29 * t * t), tilt = (.43 + 1.1 * distance) * (1 - .88 * age);
          const rise = length * t * (tilt - (.98 + .23 * age) * t) - .29 * abs(w);
          return [offset(start, angle, r * sin(sweep) + w * cos(sweep), rise,
            sign * (r * cos(sweep) - w * sin(sweep))), tint(color, .59 + .59 * t + .14 * sign * sin(i)),
            .42 + .33 * distance + .23 * t, flex + .52 * t];
        });
      }
    }
  }
}

function fig(s: Specimen) {
  const trunk = (t: number) => offset([0, .555, 0], 0, .062 * sin(6 * t), 1.77 * t, .041 * sin(9 * t));
  s.stalk(trunk, .062, .006, 0xa27d5d, 16, 0, 0, 9);
  // A loose crown of branching stems with pendant, pointed leaves. Space the
  // branch tips irregularly so the gaps read against a lit gallery wall.
  for (let i = 0; i < 10; i++) {
    const a = i * goldenAngle, height = .24 + .075 * i;
    const reach = .38 + .07 * cos(5 * i) - .23 * height ** 3;
    const bough = (t: number) => offset(trunk(height), a, reach * t,
      (.44 - .18 * height) * t - .128 * t ** 3, .025 * sin(PI * t));
    s.stalk(bough, .026 - .014 * height, .004, 0x9c7754, 6);
    for (let j = 0; j < 4; j++) {
      const angle = a + (j % 2 ? 1 : -1) * (1.12 - .27 * j);
      const phase = sin(4 * i + j) * 2.7;
      const joint = bough(.34 + j * .22);
      const twig = (t: number) => offset(joint, angle, .236 * t, (.31 + .09 * sin(phase)) * t - .24 * t ** 3);
      s.stalk(twig, .007, .002, 0x92804c, 5, phase, .33, 4);
      for (let k = 0; k < 7; k++) {
        const d = .19 + .135 * k;
        const root = twig(d), azimuth = angle + (k % 2 ? -1 : 1) * (1.24 - .83 * d + .26 * sin(phase + k));
        const size = .152 + .036 * sin(i + 13 * j + k * 4), roll = cos(k * 3 + phase);
        const color = new Color(0x13472b).lerp(new Color(0x8cac44), .11 + .41 * d ** 3 + .09 * roll);
        s.patch(2, 5, 3, phase, (u, t) => {
          const w = size * (.015 + .24 * sin(PI * t) ** .76) * (u * 2 - 1);
          const rise = size * t * (.64 - .53 * d + .36 * roll - .89 * t) + .64 * w * roll + .25 * abs(w);
          return [offset(root, azimuth, size * t * (.94 - .32 * t * t), rise, w),
            tint(color, .64 + .48 * t), .22 + .48 * height + .3 * d, .33 * d * d + .45 * t];
        });
      }
    }
  }
}

function sansevieria(s: Specimen) {
  // Several distinct growing points. Stiff, thick blades have much less
  // travel than fronds, with irregular silver bars and gold margins.
  for (let i = 0; i < 24; i++) {
    const clump = i % 4, a = i * goldenAngle, age = Math.floor(i / 4) / 5;
    const root = offset([0, .57, 0], clump * 2.1, clump ? .157 : 0, 0);
    const length = (clump ? 1.01 : 1.31) - .41 * age + .09 * sin(i * 4);
    const phase = 2.91 * cos(i * 2);
    s.patch(6, 24, 3, phase, (u, t) => {
      const f = [-1, -.84, -.59, 0, .59, .84, 1][Math.round(u * 6)];
      const twist = sin(a) + 1.24 * t * cos(phase);
      const spread = (.067 + .016 * sin(a)) * (.68 + .34 * sin(PI * t)) * (1 - .98 * t ** 12);
      const bend = (.08 + .34 * age) * t ** 1.45 + .02 * sin(7 * t);
      const fold = spread * (.25 * f * f + .1 * sin(t * 7 + phase));
      const lateral = spread * f * cos(twist) + fold * sin(twist);
      const p = offset(root, a, bend + spread * f * sin(twist) - fold * cos(twist), length * t, lateral);
      const bar = .49 + .34 * sin(62 * t + phase + f * .97) + .17 * sin(155 * t + f * 4);
      const pigment = abs(f) > .8 ? new Color(0xf3d55f) : new Color(0x124938).lerp(new Color(0x80ae83), bar);
      return [p, tint(pigment, .62 + .32 * t), .19 + .6 * t + .2 * age, .26 * t ** 2, f];
    });
  }
}

function dracaena(s: Specimen) {
  // Old leaf scars ring the bare canes below four fans of burgundy-edged
  // blades. The youngest leaves emerge nearly vertical through each crown.
  for (const side of [-1, 1]) {
    const height = side < 0 ? .97 : .48;
    const base = (t: number): Point => [.104 * side + .033 * sin(4 * t), .56 + height * t, .028 * side * t];
    s.stalk(base, .044, .028, 0xb29a77, side < 0 ? 26 : 14, 0, 0, 7, .26);
    for (const fork of [-1, 1]) {
      const angle = side * PI / 2 + fork * 1.05;
      const cane = (t: number) => offset(base(1), angle, .237 * t * (1.62 - .62 * t), (.39 + .088 * fork) * t);
      s.stalk(cane, .024, .014, 0xb09d6a, 12, 0, 0, 6, .24);
      for (let j = 0; j < 21; j++) {
        const age = j / 20, phase = sin(j * 7 + angle) * 2.8;
        const a = angle + j * goldenAngle, root = cane(1 - .14 * age);
        const length = .492 + .08 * sin(phase) + .036 * side;
        const lean = .064 + 1.08 * age + .13 * cos(phase);
        const bend = .19 + 2.14 * age, roll = .64 * sin(phase);
        const green = new Color(0x124532).lerp(new Color(0xA7C75B), .13 + .54 * (1 - age) ** 2);
        s.patch(4, 10, 3, phase, (u, t) => {
          const f = [-1, -.72, 0, .72, 1][Math.round(u * 4)], tilt = lean + bend * t;
          const width = (.023 + .005 * cos(phase)) * (.84 + .19 * sin(PI * t)) * (1 - .99 * t ** 3);
          const lift = width * (.39 * abs(f) + f * roll * t);
          const r = length * (cos(lean) - cos(tilt)) / bend - lift * cos(tilt);
          const y = length * (sin(tilt) - sin(lean)) / bend + lift * sin(tilt);
          return [offset(root, a, r, y, f * width), tint(abs(f) === 1 ? 0xb13045 : green, .63 + .76 * t),
            .29 + .59 * t + .12 * (1 - age), .84 * t ** 2, f];
        });
      }
    }
  }
}

function calathea(s: Specimen) {
  for (let i = 0; i < 17; i++) {
    const a = i * goldenAngle, phase = 2.7 * sin(i * 7), age = i / 16;
    const length = .379 + .051 * cos(phase), roll = .59 * sin(a * 2);
    const stem = (t: number) => offset([0, .57, 0], a, .074 + (.044 + .097 * age) * t ** 1.8,
      (.54 - .284 * age + .071 * sin(phase)) * t);
    s.stalk(stem, .012, .005, 0x863b46, 4, phase, .14);
    const root = stem(1);
    // The swept chevrons follow the fold of each leaf. A wine-coloured lower
    // skin curls up into view at the rim of the canopy.
    for (const face of [1, -1]) s.patch(6, 16, 3, phase, (u, t) => {
      const f = u * 2 - 1, edge = abs(f);
      const along = t + .12 * edge * sin(t * PI);
      const lean = .23 + 1.07 * age, angle = lean + 1.24 * along;
      const width = length * .347 * (.01 + sin(PI * t) ** .69);
      const lift = width * (.32 * edge + .09 * sin(16 * t + phase) * edge ** 2 + roll * f)
        + .0018 * face * (1 - edge) * sin(t * PI);
      const r = length * (cos(lean) - cos(angle)) / 1.24 - lift * cos(angle);
      const rise = length * (sin(angle) - sin(lean)) / 1.24 + lift * sin(angle);
      const bands = (.47 - .45 * cos(t * 14 * PI)) * (1 - edge ** 4);
      const color = face > 0 ? new Color(0x16412e).lerp(new Color(0xa4c97a), bands)
        : new Color(0x7e2446).lerp(new Color(0xb74f69), bands);
      return [offset(root, a, r, rise, width * f), tint(color, .68 + .46 * t),
        .33 + .41 * t + .24 * (1 - age), .14 + .61 * t];
    });
  }
}

export function makeGalleryPlant(kind: Species) {
  const plant = new Specimen();
  vessel(plant, kind);
  const grow = {palm, fig, sansevieria, calathea, dracaena};
  grow[kind](plant);
  return plant.geometry();
}
