import {MUSEUM_ATRIUM as roof} from '../../data/museum/museumEntranceAtrium';
import {AtriumSurface, BRASS, STONE, TIMBER, tint, type Point, type Tint} from './museumAtriumSurface';

const tau = 2 * Math.PI;
const {radius, soffit, peak, spring, ribs} = roof;
const rise = peak - spring;
const curvature = (radius ** 2 + rise ** 2) / (2 * rise);
const dome = (r: number) => peak - curvature + Math.sqrt(curvature ** 2 - r ** 2);
const polar = (r: number, y: number, a: number): Point =>
  [r * Math.cos(a), y, r * Math.sin(a)];

function coffer(s: AtriumSurface, x: number, z: number) {
  // A square light stone beam, a deep bevel and dark oak-lined recess.
  const profile = [
    [2, 0, 0xc8bca6], [1.82, 0, 0xe0d4c1], [1.78, .05, 0xb2a18c],
    [1.78, .29, 0x74614c], [1.69, .29, 0xb38957], [1.69, .35, 0x443227],
    [1.57, .43, 0x704935], [1.57, .55, 0x412f25], [1.47, .55, 0x785540],
  ];
  for (const d of [-1, 1]) for (let i = 1; i < profile.length; i++) {
    const [a, h, c] = profile[i - 1], [b, k, e] = profile[i];
    const finish = i < 4 ? STONE : i === 4 ? BRASS : TIMBER;
    s.quad([x-a,soffit+h,z+d*a],[x+a,soffit+h,z+d*a],[x+b,soffit+k,z+d*b],[x-b,soffit+k,z+d*b],c,e,finish);
    s.quad([x+d*a,soffit+h,z-a],[x+d*a,soffit+h,z+a],[x+d*b,soffit+k,z+b],[x+d*b,soffit+k,z-b],c,e,finish);
  }
  s.grid(4, 4, TIMBER, (u,v) => [[x+2.94*(u-.5),soffit+.55,z+2.94*(v-.5)],
    tint(0x775540, 1.30 - 1.45 * ((u-.5)**2 + (v-.5)**2))]);
}

export function makeAtriumGlazing() {
  const s = new AtriumSurface();
  s.grid(ribs * 5, 23, 0, (u,v) => {
    const r = .85 + v * (radius - .85);
    return [polar(r, dome(r), u*tau), 0xffffff];
  });
  return s.geometry();
}

export function makeAtriumRoof() {
  const s = new AtriumSurface();
  for (let x = -18; x < 20; x += 4) for (let z = -26; z < 28; z += 4) {
    if (Math.abs(x) > 12 || Math.abs(z - roof.centerZ) > 12) coffer(s, x, z - roof.centerZ);
  }

  // Transition from the square coffer field to a circular compression ring.
  const segments = ribs * 5;
  s.grid(segments, 5, STONE, (u,v) => {
    const a = u * tau;
    const edge = 12 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
    return [polar(11.62 + (edge - 11.62) * v, soffit, a), tint(0xdbccb5, .6 + .52 * Math.sqrt(v))];
  });
  function band(r0: number, y0: number, r1: number, y1: number, c0: Tint, c1: Tint, finish = 0) {
    s.grid(segments, 1, finish, (u,v) => [polar(v ? r1 : r0,v ? y1 : y0,u*tau), v ? c1 : c0]);
  }
  const profile = [
    [11.62, soffit, 0x857058], [11.62, 8.42, 0xbba284], [11.53, 8.36, 0xeac896],
    [11.49, 8.36, 0x6e4b2f], [11.45, 8.50, 0x402e23], [11.36, 8.50, 0xffdf9d],
    [11.26, 8.34, 0xfff4ce], [11.13, 8.26, 0xe7c494], [10.94, 8.26, 0xb88240],
    [10.92, 8.34, 0x453122], [10.84, 8.34, 0x513e30], [10.74, 8.36, 0x967247],
    [10.70, 8.45, 0xedcb96], [10.70, 8.55, 0xffefd2], [10.84, 8.72, 0xfff6dc],
    [10.86, 9.15, 0xe4d8c6], [10.86, 9.48, 0x9e8872], [10.77, 9.55, 0x52412d],
    [10.67, 9.55, 0xb99965], [radius, 9.65, 0x56483e], [radius, spring, 0x41342a],
  ];
  for (let i = 1; i < profile.length; i++) {
    const [a,h,c] = profile[i-1], [b,k,d] = profile[i];
    band(a,h,b,k,c,d,i > 12 ? STONE : BRASS);
  }

  // Glazed shallow spherical cap. Curved structural ribs sit below the
  // glass and carry a finer set of circular glazing bars.
  for (const r of roof.glazingBars) {
    const w = r === 7.59 ? .055 : .026;
    band(r-w,dome(r-w)-.066,r+w,dome(r+w)-.066,0x745c44,0x47392b);
    band(r-w,dome(r-w)-.066,r-w,dome(r-w)+.01,0x846749,0x453b30);
  }
  for (let i = 0; i < ribs; i++) {
    const a = i * tau / ribs;
    const main = i % 2 === 0;
    const width = main ? .18 : .075;
    const bottom = main ? .205 : .11;
    // A narrow rolled edge picks up a line of light along each major rib.
    const section = main
      ? [[-.5,-.02,0x42372b],[-.5,bottom-.02,0x9a744c],[-.38,bottom,0xf3d29c],
         [.38,bottom,0x947046],[.5,bottom-.02,0x60422a],[.5,-.02,0x413327]]
      : [[-.5,-.02,0x433930],[-.5,bottom,0xc4a575],[.5,bottom,0x66503b],[.5,-.02,0x433930]];
    s.grid(24, section.length-1, BRASS, (u,v) => {
      const r = (main ? .82 : roof.glazingBars[0]-.01) * (1-u) + radius * u;
      const [side, depth, color] = section[Math.round(v * (section.length-1))];
      return [polar(r,dome(r)-depth,a + side * width / r), color];
    });
    if (main) {
      // The shoe turns inwards to meet the spring of the arch.
      const shoe = [[10.73,8.49,.33,0x6f4528],[10.62,8.55,.33,0xedc584],[10.65,8.62,.20,0x765135],
        [10.65,9.32,.20,0xbb955a],[10.57,9.43,.28,0x795338],[10.50,9.47,.33,0xf2c686],
        [10.50,9.55,.33,0x694829],[10.61,9.68,.30,0xab8456]];
      s.grid(3,shoe.length-1,BRASS,(u,v) => {
        const [r,y,w,c] = shoe[Math.round(v*(shoe.length-1))];
        return [polar(u === 0 || u === 1 ? 10.84 : r,y,a+Math.sign(u-.5)*.5*w/r), tint(c,.64+.55*Math.sin(Math.PI*u))];
      });
    }
  }
  // Stepped compression plate and fluted bronze boss around the hanger.
  // Every flute aligns with a load-bearing rib. All share the ceiling draw.
  const plate = [[.92,.024,0x493424],[.92,.27,0x997042],[.97,.31,0xffdf95],[.92,.37,0xb08245],
    [.83,.37,0xd0a15a],[.81,.32,0x4f3721],[.75,.32,0x172d2e],[.74,.37,0xffdb97]];
  for (let i=1;i<plate.length;i++) {
    const [r,y,c] = plate[i-1], [s,h,d] = plate[i];
    band(r,peak-y,s,peak-h,c,d,BRASS);
  }
  s.grid(ribs*4,4,BRASS,(u,v) => {
    const groove = .5 + .5*Math.cos(tau*ribs*.5*u);
    const round = Math.sin(v*Math.PI);
    return [polar(.74-.52*v,peak-.37-.05*v-.083*groove*round,u*tau),
      tint(0xe2ac63, .24+.90*groove*round+.32*Math.sin(tau*ribs*.5*u)*round)];
  });
  band(.22,peak-.42,.20,peak-.49,0x56331f,0xf6c879,BRASS);
  band(.20,peak-.49,0,peak-.49,0xb2814a,0x644020);
  return s.geometry().translate(roof.centerX,0,roof.centerZ);
}
