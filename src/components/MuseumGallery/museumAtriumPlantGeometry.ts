import {BufferAttribute, Color, type BufferGeometry} from 'three';
import {AtriumSurface, tint} from './museumAtriumSurface';

const {sin, cos, PI} = Math;
const tau = 2 * PI;

// One indexed surface per specimen, including its vessel. The numbers in
// uv.x distinguish the finishes. The foliage has one extra vertex attribute
// for blade coordinates, flexibility and phase.
function stoneware(s: AtriumSurface) {
  // Height, radius, base colour, depth of fluting. The foot and shoulder
  // pick up the narrow brass fillets of the entrance pilasters.
  const profile = [
    [0, .335, 0x33261d], [.024, .337, 0x4e3a27], [.032, .351, 0xba8645],
    [.074, .351, 0xe6be80], [.079, .342, 0x6b4726], [.093, .345, 0x8b7658],
    [.111, .36, 0xb7ab92], [.127, .368, 0xb4a68b, .4], [.167, .38, 0xc9bca3, 1],
    [.684, .447, 0xe7ddc9, 1], [.72, .45, 0xdbceb6, .5], [.742, .45, 0xb8a78c],
    [.748, .454, 0xb8823e], [.764, .455, 0xffda8c], [.77, .454, 0x90704a],
    [.78, .465, 0xe3d5bd], [.808, .465, 0xd7cbb2], [.82, .454, 0xf8ead6],
    [.82, .416, 0xe4d9bf], [.81, .401, 0xbca991], [.715, .393, 0x494034],
  ];
  s.grid(64, profile.length - 1, 0, (u, v) => {
    const [y, radius, color, flutes = 0] = profile[Math.round(v * (profile.length - 1))];
    const a = u * tau, groove = a * 16;
    const r = radius + .009 * flutes * cos(groove);
    const wash = 1 + flutes * (.13 * cos(groove) - .09 * sin(groove) - .12);
    return [[r * cos(a), y, r * sin(a)], tint(color, wash)];
  });
  // A slightly crowned bed of bark with a scattering of river pebbles.
  s.grid(36, 3, 1, (u, v) => [[.398 * v * cos(u * tau), .76 - .028 * v, .398 * v * sin(u * tau)],
    tint(0x594032, .45 + 1.1 * sin(PI * v))]);
  for (let i = 0; i < 31; i++) {
    const a = i * 2.4, r = .16 + .215 * (i / 31);
    const size = .019 + .009 * sin(i * 24.7);
    s.grid(5, 2, 1, (u, v) => {
      const angle = tau * u, width = size * cos(v * PI / 2);
      return [[r * cos(a) + width * cos(angle), .758 - .07 * r + .78 * size * sin(v * PI / 2),
        r * sin(a) + width * sin(angle) * .78], tint(i % 3 ? 0x856a4d : 0xa5947d, .33 + v)];
    });
  }
}

// A clump of Strelitzia. Outer petioles lean away from the crown and carry
// older, arching blades. The youngest ones stand nearly vertical in the fan.
// Each row gives stem rise, reach, blade length, starting lean and arc in radians.
const mature = [
  [.49, .30, .64, 1.16, 1.42], [.57, .31, .71, 1.19, 1.28],
  [1.23, .31, .88, .82, 1.25], [1.25, .27, .88, .75, 1.23],
  [1.38, .22, .99, .53, 1.06], [1.51, .18, 1, .34, .93],
  [1.65, .10, .94, .1, .66],
];
const young = [
  [.39, .19, .51, 1.22, 1.12], [.55, .20, .60, 1.05, 1.38],
  [.91, .17, .64, .68, .88], [1.04, .12, .75, .36, .9],
  [1.14, .07, .73, .12, .54],
];

// Approximate ambient occlusion once, at construction. Each blade blocks a
// little of the sky above the leaves and the petioles below it. Sample its
// actual curved midrib, ignoring its own contribution.
function shadeCanopy(geometry: BufferGeometry, foliageStart: number, midribs: number[]) {
  const {position, uv, blade} = geometry.attributes;
  for (let i = foliageStart; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    const phase = blade.getW(i);
    let shade = 0;
    for (const j of midribs) {
      if (blade.getW(j) === phase) continue;
      const dy = position.getY(j) - y;
      if (dy < -.13 || dy > 1.15) continue;
      const dx = position.getX(j) - x, dz = position.getZ(j) - z;
      const separation = dx * dx + dz * dz + .47 * dy * dy;
      if (separation < .48) shade += (.48 - separation) * .049 / (.045 + separation);
    }
    uv.setY(i, 1 / (1 + shade));
  }
}

export function makeAtriumPlant(seed: number) {
  const s = new AtriumSurface();
  stoneware(s);
  const bladeData: number[] = [];
  const midribs: number[] = [];
  // Fixed variation per specimen. No random sampling on return visits.
  const vary = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296 - .5;
  };
  function fan(x: number, z: number, direction: number, sizes: number[][]) {
    sizes.forEach(([rise, reach, length, lean, arc], i) => {
      const age = 1 - i / (sizes.length - 1);
      const angle = direction + (i % 2) * PI + vary() * .98;
      const dx = cos(angle), dz = sin(angle);
      const phase = vary() * tau;
      const roll = vary() * 1.46, twist = vary() * 1.24;
      const halfWidth = length * (.22 + vary() * .048);
      const blade = new Color(0x1b5335).lerp(new Color(0x87ac39),
        Math.max(.015, .36 * (1 - age) ** 2 + vary() * .24));
      rise *= 1 + vary() * .10;
      lean += vary() * .24;
      const base = .727;
      // Each stem bends toward the blade. The same displacement reaches both
      // sides of the joint so there can be no gap as it moves.
      s.grid(6, 4, 2, (u, v) => {
        const r = reach * v * (.31 + .69 * v);
        const w = .009 + .011 * (1 - v) + .016 * (1 - v) ** 4;
        bladeData.push(u, v, .16 * v * v, phase);
        return [[x + dx * r + w * cos(tau * u), base + rise * v, z + dz * r + w * sin(tau * u)],
          tint(0x75904a, (.17 + .84 * v) * (1 - .23 * cos(tau * u * 3)))];
      });
      // Real edge splits on a few older blades, following their lateral veins.
      const rows = [0, .009, .03, .07, .13, .2, .27, .35, .43, .5, .58, .65, .73, .8, .87, .93, .97, .99, 1];
      const split = .34 + .2 * Math.floor(3 * (vary() + .5));
      const side = vary() < 0 ? -1 : 1;
      if (age > .45 && vary() > -.18) {
        rows.push(split - .007, split, split + .007);
        rows.sort((a, b) => a - b);
      }
      s.grid(6, rows.length - 1, 3, (u, v) => {
        const t = rows[Math.round(v * (rows.length - 1))];
        const f = [-1, -.69, -.18, 0, .18, .69, 1][Math.round(u * 6)];
        if (f === 0 && (t === .27 || t === .58 || t === .8)) midribs.push(bladeData.length / 4);
        const w = split === t && f * side > 0 ? f * .54 : f;
        const edge = Math.abs(w), spread = sin(PI * t);
        // Sweep the section slightly forward and fold it about the midrib.
        const a = lean + arc * (t + .082 * spread * edge);
        const width = halfWidth * Math.pow(Math.max(.001, spread), .58) * (1.12 - .23 * t + .025 * sin(t * 29 + phase));
        const curl = width * (.75 * edge - .88 * edge ** 2 + .12 * edge ** 2 * sin(t * 20 + phase + w));
        const turn = roll + twist * t + .12 * sin(phase + 9 * t);
        const lateral = width * w * cos(turn) - curl * sin(turn);
        const lift = width * w * sin(turn) + curl * cos(turn);
        const r = reach + length * (cos(lean) - cos(a)) / arc - cos(a) * lift;
        const y = base + rise + length * (sin(a) - sin(lean)) / arc + sin(a) * lift;
        bladeData.push(w, t, .16 + t * (.73 + .19 * edge), phase);
        const wash = (.5 + .42 * t + .34 * edge + .19 * (1 - age)) * (1 + w * .19 * sin(phase + t * 4));
        return [[x + dx * r - dz * lateral, y, z + dz * r + dx * lateral], tint(blade, wash)];
      });
    });
  }
  fan(-.06, 0, PI / 2, mature);
  fan(.11, -.103, .37, young);
  fan(.084, .123, 2.64, young);

  const geometry = s.geometry();
  const data = new Float32Array(geometry.attributes.position.count * 4);
  data.set(bladeData, data.length - bladeData.length);
  geometry.setAttribute('blade', new BufferAttribute(data, 4));
  const start = (data.length - bladeData.length) / 4;
  shadeCanopy(geometry, start, midribs.map(i => i + start));
  geometry.computeVertexNormals();
  // Leave headroom for the motion of the tips in both culling passes.
  geometry.boundingBox!.expandByScalar(.01);
  geometry.boundingSphere!.radius += .01;
  return geometry;
}
