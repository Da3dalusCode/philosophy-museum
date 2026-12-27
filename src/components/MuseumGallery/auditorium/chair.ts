import type {BufferGeometry} from 'three';
import {AtriumSurface, BRASS, TIMBER, tint, type Point, type Tint} from '../museumAtriumSurface';

const velvet = 4, leather = 5;
type Section = [inset: number, depth: number, light: number];
type Finish = (p: Point, light: number) => Tint;

// Trace one half from the middle of the crown to the middle of the sill.
// Each point carries the direction to the next inset. The joinery, welt and
// cloth thus share an edge even where the whole panel bends round the sitter.
function panel(s: AtriumSurface, edge: [halfWidth: number, y: number, dx: number, dy: number][],
  place: (x: number, y: number, depth: number) => Point) {
  // Both arcs use the same number of segments, joined by a straight side.
  const n = edge.length - 1;
  function point(i: number, inset: number, depth: number) {
    const [x, y, dx, dy] = edge[Math.abs(i)];
    return place((i < 0 ? -1 : 1) * (x + dx * inset), y + dy * inset, depth);
  }

  function roll(material: number, finish: Finish, sections: Section[]) {
    s.grid(n * 2, sections.length - 1, material, (u, v) => {
      const [inset, depth, light] = sections[Math.round(v * (sections.length - 1))];
      const p = point(Math.round((2 * u - 1) * n), inset, depth);
      return [p, finish(p, light)];
    });
  }

  function face(material: number, finish: Finish, [inset, depth, light]: Section,
    rows: number[], loft = 0, sheen = 0) {
    s.grid(n - 1, rows.length - 1, material, (u, v) => {
      const i = Math.round((u - .5) * (n - 1));
      const t = rows[Math.round(v * (rows.length - 1))];
      const fullness = (1 - (2*u - 1)**4) * (1 - (2*t - 1)**4);
      const d = depth + loft * fullness;
      const top = point(i, inset, d);
      const bottom = point(i < 0 ? -n - i : n - i, inset, d);
      const p: Point = [top[0] + t*(bottom[0] - top[0]), top[1] + t*(bottom[1] - top[1]),
        top[2] + t*(bottom[2] - top[2])];
      return [p, finish(p, light + sheen * fullness)];
    });
  }
  return {roll, face};
}

const brass: Finish = ([x, y], light) =>
  tint(0xe1b476, light * (.84 + .16*Math.cos(x*29 + y*8)));
// Pale pile on a rolled edge catches the chandelier light. Keep the folds cool.
function pile(gain: number) {
  return gain > 1 ? tint(0x772132).lerp(tint(0xae4852), Math.min(1, gain - 1)) :
    tint(0x260c1a).lerp(tint(0x772132), gain);
}

function back(s: AtriumSurface) {
  const backrest = panel(s, [
    [0,1.012,0,-1], [.091,1.006,-.13,-.99], [.183,.987,-.34,-.95],
    [.225,.965,-.74,-.79], [.242,.929,-1,-.19],
    [.231,.418,-1,.1], [.221,.389,-.83,.63], [.199,.373,-.48,.89],
    [.127,.364,-.11,1], [0,.362,0,1],
  ], (x,y,d) => [x,y,.188 + .212*(y-.36) - .045*(x/.242)**2 + d]);
  const walnut: Finish = ([x,y], light) => tint(0x774127, light * (.14 + .89*y**2 + .41*x));
  const cloth: Finish = ([x,y], light) => {
    const rise = .085 + .98 * Math.min(1, Math.max(0, (y-.428)/.443));
    return pile(light * rise * (1 - .33*(x/.224)**4) * (1 + .16*Math.sin(14*x + y)));
  };
  const lip: Section = [.016,-.016,.39];
  const fillet: Section = [.018,.016,.97];
  const recess: Section = [.024,.014,.28];
  backrest.roll(TIMBER, walnut, [lip, [0,-.015,1.47], [0,.01,.86], [.005,.017,2.28], fillet]);
  backrest.roll(BRASS, brass, [fillet, recess]);

  const rear: Section = [.043,.027,1.49];
  backrest.roll(velvet, cloth, [recess, [.029,.024,.51], rear]);
  backrest.face(velvet, cloth, rear, [0,.12,.72,1], .007, -.58);

  const front: Section = [.044,-.081,1.56];
  backrest.roll(velvet, cloth, [lip, [.014,-.051,.51], [.015,-.06,1.94],
    [.021,-.063,.48], front]);
  backrest.face(velvet, cloth, front, [0,.14,.69,1], -.013, -.46);
}

function cushion(s: AtriumSurface) {
  const pad = panel(s, [
    [0,-.344,0,1], [.17,-.339,-.17,.99], [.208,-.323,-.74,.72], [.222,-.29,-1,.06],
    [.217,.105,-1,-.17], [.201,.136,-.76,-.69], [.161,.152,-.28,-.97], [0,.16,0,-1],
  ], (x,z,h) => [x,h - .043*(z + .34),z]);
  const cloth: Finish = ([x,,z], light) =>
    pile(light * (.2 + .83*Math.min(1, (.146-z)/.31)) * (1 + .4*x - .52*(x/.225)**4));
  const underside: Section = [.025,.358,.23];
  const top: Section = [.032,.465,1.48];
  pad.face(velvet, cloth, underside, [0,1]);
  pad.roll(velvet, cloth, [underside, [.003,.379,.54], [0,.427,1.12],
    [.003,.435,.34], [.002,.441,1.92], top]);
  pad.face(velvet, cloth, top, [0,.28,1], .011, -.45);
}

function arm(s: AtriumSurface, side: number) {
  const x = side * .24;
  // Cast standard widens as it meets the pivot. Its two ends are buried
  // in the floor shoe and the walnut cheek.
  s.box(side*.218,.012,.016,.079,.024,.33,0x3e251a,TIMBER);
  s.grid(4,1,TIMBER,(u,v) => {
    const a = u === 0 || u > .5 ? -1 : 1, b = u < .5 || u === 1 ? -1 : 1;
    return [[side*(.235 + a*.019),.021 + .302*v,.03 + .016*v + b*(.05 + .03*v)],
      tint(0x6e4129,.42 + .24*v - .21*b + .08*a)];
  });
  const bevel = [[.216,0,.61],[.251,0,.88],[.26,.051,1.47],[.26,.953,.78],[.251,1,1.2],[.216,1,.68]];
  const levels = [[.294,-.044,.125,.39],[.33,-.073,.158,.81],[.622,-.138,.151,.56]];
  const cheek = (i: number, j: number): Point => {
    const [w,k] = bevel[i], [y,front,rear] = levels[j];
    return [side*w,y,front + k*(rear-front)];
  };
  s.grid(6,2,TIMBER,(u,v) => {
    const i = Math.round(u*6)%6, j = v*2;
    return [cheek(i,j), tint(0x743d24, bevel[i][2] * levels[j][3])];
  });
  s.grid(2,1,TIMBER,(u,v) => [cheek(v ? 5 - u*2 : u*2, 0), v ? 0x201312 : 0x311f14]);

  // Pointed brass escutcheon on the exposed end of each folding axis.
  const pin = (dy: number, dz: number): Point => [side*.261,.379 + dy,.04 + dz];
  s.quad(pin(-.044,0),pin(0,.024),pin(.055,0),pin(0,-.024),0x84592d,0xecc380,BRASS);
  s.quad(pin(-.012,0),pin(0,-.012),[side*.27,.379,.04],pin(0,.012),0x81532c,0x926332,BRASS);
  s.quad(pin(.012,0),pin(0,-.012),[side*.27,.379,.04],pin(0,.012),0xffdf95,0xc99755,BRASS);

  const rest = panel(s, [
    [0,-.214,0,1], [.022,-.206,-.71,.71], [.031,-.18,-1,0],
    [.028,.151,-1,0], [.021,.169,-.71,-.71], [0,.175,0,-1],
  ], (w,z,h) => [x+w,h,z]);
  const base: Section = [.003,.619,.29];
  const welt: Section = [.002,.623,.72];
  const cap: Section = [.009,.656,1.65];
  const hide: Finish = ([a,,z], light) => tint(0x69382a, light * (1 + 8*(a-x) - 1.5*z));
  rest.face(leather, hide, base, [0,1]);
  rest.roll(BRASS, brass, [base, welt]);
  rest.roll(leather, hide, [welt, [0,.644,.49], cap]);
  rest.face(leather, hide, cap, [0,.32,1], .006, -.44);
}

/** Shared geometry in metres. The stage lies along -Z, with both feet at y=0. */
export function auditoriumChair(): BufferGeometry {
  const s = new AtriumSurface();
  back(s);
  cushion(s);
  for (const side of [-1,1]) arm(s, side);
  return s.geometry();
}
