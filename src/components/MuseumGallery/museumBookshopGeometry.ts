import {BufferGeometry, Float32BufferAttribute} from 'three';
import {AtriumSurface, BRASS, STONE, TIMBER, tint, type Point, type Tint} from './museumAtriumSurface';
import {BookshopLetters, covers} from './museumBookshopPrint';

export const walnut = 0x75472e, dark = 0x38231c, gilt = 0xdfb46d, enamel = 0x193333;
export const tau = Math.PI * 2;
export const jackets = [
  0x214c53, 0x974936, 0x263352, 0x4c6846, 0x732f46, 0x315369,
  0x663245, 0x9c6337, 0x364865, 0x852f2e, 0x225859, 0x614269,
  0x833933, 0x334e64, 0x335340, 0x96542c, 0x623850, 0x804028,
  0x612635, 0x1f4055, 0xa75a2d,
  0x102f28, 0x964331, 0x233354, 0x6a2844, 0x155163, 0x935024,
];

// Feathered occlusion on the actual supporting plane. Vertex alpha keeps
// these soft on stone, wood and textiles without a separate shadow texture.
export class BookshopShadows {
  private xyz: number[] = [];
  private rgba: number[] = [];
  private indices: number[] = [];

  add(x: number, y: number, z: number, w: number, d: number, spread: number, opacity: number, wall = false) {
    const stops = [-1, -.32, 0, 0, .32, 1];
    const fade = [0, .29, 1, 1, .29, 0];
    for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) {
      const i = this.xyz.length / 3;
      const offset = (b < 3 ? -d : d) / 2 + stops[b] * spread;
      this.xyz.push(x + (a < 3 ? -w : w) / 2 + stops[a] * spread,
        wall ? y + offset : y, wall ? z : z + offset);
      this.rgba.push(.006, .002, .001, opacity * fade[a] * fade[b]);
      if (a && b) this.indices.push(i - 7, i - 6, i, i - 7, i, i - 1);
    }
  }

  geometry() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(this.xyz, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(this.rgba, 4));
    geometry.setIndex(this.indices);
    geometry.computeBoundingSphere();
    return geometry;
  }
}

export class Shop extends AtriumSurface {
  constructor(readonly ink: BookshopLetters, readonly shadow: BookshopShadows) { super(); }

  // Turned joinery shares the atrium's existing stone, timber and brass shader.
  turn(x: number, y: number, z: number, profile: [radius: number, height: number][],
    color: Tint = gilt, finish = BRASS, segments = 24) {
    this.grid(segments, profile.length - 1, finish, (u, v) => {
      const j = Math.round(v * (profile.length - 1));
      const [r, h] = profile[j];
      const nextR = profile[Math.min(profile.length - 1, j + 1)][0];
      const normal = .79 + .24 * Math.sin(u * tau) + .24 * Math.cos(u * tau);
      return [[x + r * Math.sin(u * tau), y + h, z + r * Math.cos(u * tau)],
        tint(color, r < nextR ? .67 * normal : nextR === 0 ? 1.16 : normal)];
    });
  }

  // Front and back stacks have the same book, facing their respective readers.
  stack(index: number, x: number, y: number, z: number, count: number, side = 1) {
    const jacket = jackets[index];
    this.shadow.add(x, y + .001, z, .221, .316, .089, .59);
    for (let i = 0; i < count; i++) {
      const px = x + .006 * Math.sin(index + i * 2.7);
      const py = y + .042 * i;
      const pz = z + .005 * Math.cos(index * 3 - i * 5);
      this.box(px, py + .021, pz, .22, .036, .314, 0xe5d1aa);
      this.box(px - side * .11, py + .021, pz, .011, .039, .32, jacket);
      for (const off of [.002, .04]) this.box(px, py + off, pz, .23, .004, .32, tint(jacket, off > .03 ? 1.5 : .65));
      if (i === count - 1) {
        const p = (sx: number, sz: number): Point => [px + sx * side * .115, py + .043, pz + sz * side * .16];
        this.ink.face(covers[index], p(-1, 1), p(1, 1), p(1, -1), p(-1, -1));
      }
    }
  }

  // Display copies rest on narrow brass stands. Pitch the jacket toward the
  // viewer rather than requiring them to stand directly over the table.
  display(index: number, x: number, y: number, z: number, side = 1, scale = 1) {
    const jacket = jackets[index];
    this.shadow.add(x, y + .001, z - .044 * side, .225, .195, .071, .54);
    this.box(x, y + .007, z - .044 * side, .225, .014, .197, gilt, BRASS);
    this.box(x, y + .026, z + .05 * side, .225, .025, .01, gilt, BRASS);
    this.box(x, y + .095, z - .071 * side, .06, .162, .018, dark, TIMBER);
    const p = (s: number, t: number, d: number): Point =>
      [x + s * side * .119 * scale, y + .029 + .318 * t * scale + d * .335,
        z + side * (.042 - .117 * t * scale + d)];
    this.quad(p(-1, 0, 0), p(1, 0, 0), p(1, 1, 0), p(-1, 1, 0), tint(jacket, .74), tint(jacket, 1.5), STONE);
    this.quad(p(-1, 0, -.045), p(1, 0, -.045), p(1, 1, -.045), p(-1, 1, -.045), tint(jacket, .42), jacket);
    for (const s of [-1, 1]) {
      const edge = s < 0 ? jacket : 0xd4b589;
      this.quad(p(s, 0, 0), p(s, 0, -.045), p(s, 1, -.045), p(s, 1, 0), tint(edge, .52), edge);
    }
    this.quad(p(-1, 1, 0), p(1, 1, 0), p(1, 1, -.045), p(-1, 1, -.045), 0xffeac7, 0xc09c71);
    this.quad(p(-1, 0, 0), p(1, 0, 0), p(1, 0, -.045), p(-1, 0, -.045), 0x846346);
    this.ink.face(covers[index], p(-1, 0, .001), p(1, 0, .001), p(1, 1, .001), p(-1, 1, .001));
  }
}
