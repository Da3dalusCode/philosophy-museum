import {MUSEUM_GRAND_ENTRANCE_FRONT_DESK as desk} from '../../data/museum/museumGrandEntranceFurnishings';
import {AtriumSurface, BRASS, STONE, TIMBER, tint, type Point} from './museumAtriumSurface';

const gold = 0xc99a58, reveal = 0x33241d, enamel = 0x1a2b2b;
function panel(s: AtriumSurface, x: number, y: number, z: number, w: number, h: number) {
  s.box(x,y,z,w,h,.032,gold,BRASS);
  s.box(x,y,z+.019,w-.056,h-.056,.017,enamel,STONE);
}

export function makeWelcomeWall() {
  const s = new AtriumSurface();
  // Matched veneer leaves with narrow ribs along the two edges.
  s.box(0,3.81,.026,9.24,7.6,.052,reveal);
  for (let i=-6;i<=6;i++) {
    const color = tint(0x724730,.78 + .18*Math.cos(i*3.1));
    s.grid(2,16,TIMBER,(u,v) => [[(i+u-.5)*.7, .13+v*7.47, .059],
      tint(color, .6 + .55*Math.sin(v*2.86) + v**9)]);
  }
  for (const side of [-1,1]) {
    for (let i=0;i<9;i++) s.box(side*(3.58+i*.116),3.82,.081,.058,7.5,.053,0x8e5c3c,TIMBER);
    s.box(side*3.495,3.82,.075,.039,7.5,.026,gold,BRASS);
  }
  s.box(0,.118,.088,9.19,.236,.062,reveal,BRASS);
  s.box(0,7.52,.17,9.21,.045,.25,0xffe3a3);
  // Gilded orientation oculus. Its meridians echo the suspended armillary.
  const y = 5.59;
  const at = (angle:number, r:number, depth:number, scale=1): Point =>
    [r*Math.sin(angle)*scale,y+r*Math.cos(angle),depth];
  const ring = (r:number, width:number, scale=1) =>
    s.grid(96,1,BRASS,(u,v) => [at(u*2*Math.PI,r-v*width,.117,scale),tint(0xf1be75,.96+.31*Math.sin(u*10))]);
  s.grid(96,1,0,(u,v) => [at(u*Math.PI*2,1.22*v,.088),v ? 0x192828 : 0x3e514c]);
  ring(1.25,.06);
  ring(1.11,.023);
  ring(1.11,.045,.48);
  for (let i=0;i<32;i++) {
    const a = Math.PI*i/16;
    s.quad(at(a,1.11,.122),at(a+.014,1.11,.122),at(a+.014,i%4 ? 1.04 : .94,.122),at(a,i%4 ? 1.04 : .94,.122),gold);
  }
  s.box(0,y,.131,.036,2.25,.012,gold,BRASS);
  s.box(0,y,.131,2.25,.036,.012,gold,BRASS);
  s.grid(48,1,BRASS,(u,v) => [at(u*2*Math.PI,.245*v,.147),v ? 0xe3ae66 : 0xffe8ab]);
  return s.geometry();
}

export function makeReceptionDesk() {
  const s = new AtriumSurface();
  const {width:w,depth:d} = desk.size;
  const top = desk.height;
  s.box(0,.081,0,w-.24,.162,d-.16,reveal,BRASS);
  s.box(0,.55,0,w-.09,.86,d-.13,0x563626,TIMBER);
  for (let i=-36;i<=36;i++) {
    const x = i*(w-.22)/72;
    s.box(x,.55,d/2-.048,.052,.82,.05,tint(0x915c3b, .94+.1*Math.sin(i*2.1)),TIMBER);
  }
  s.box(0,.136,0,w-.08,.045,d-.04,gold,BRASS);
  s.box(0,top-.166,0,w-.08,.073,d-.04,0x5b442e,BRASS);
  s.box(0,top-.121,0,w-.06,.032,d-.035,0xffdfaa);
  s.box(0,top-.053,0,w,.106,d,0xe3d4b9,STONE);
  panel(s,0,.556,d/2-.028,2.42,.49);
  return s.geometry();
}

export function makeAuditoriumDoors() {
  const s = new AtriumSurface();
  s.box(0,1.94,.02,4.32,3.88,.04,reveal);
  for (const side of [-1,1]) {
    // Narrow reeded sidelights and a pair of solid walnut leaves.
    s.box(side*2.071,1.935,.072,.17,3.87,.1,0x775033,BRASS);
    s.box(side*1.975,1.58,.087,.035,3.16,.047,gold,BRASS);
    s.box(side*1.41,1.58,.075,.095,3.16,.07,gold,BRASS);
    for (let i=0;i<7;i++) s.box(side*(1.5+i*.069),1.58,.067,.042,3.16,.034,0x8e6d42,BRASS);
    s.box(side*.678,1.56,.05,1.327,3.11,.045,0x613c2a,TIMBER);
    s.box(side*.678,1.57,.077,1.156,2.875,.016,0x906344,BRASS);
    s.box(side*.678,1.57,.09,1.103,2.824,.014,0x70432c,TIMBER);
    s.box(side*.678,.11,.088,1.33,.17,.032,0x987145,BRASS);
    for (const y of [.87,1.37]) s.box(side*.179,y,.116,.065,.051,.065,0x986138,BRASS);
    s.box(side*.179,1.12,.148,.045,.62,.02,0xe7bb76,BRASS);
  }
  panel(s,0,3.51,.091,4.31,.717);
  panel(s,0,1.88,.119,2.36,.392);
  // Two facing profiles on the doors of the listening station. The warm
  // and cool enamels also distinguish the voices in the performance.
  for (const side of [-1,1]) {
    const cx = side*.667, cy = 2.542;
    const circle = (r: number,z: number,color: number) => {
      s.grid(40,1,BRASS,(u,v)=>{
        const a=u*Math.PI*2;
        return [[cx+r*v*Math.cos(a),cy+r*v*Math.sin(a),z],tint(color,1.16-.33*v+.17*Math.sin(a))];
      });
    };
    circle(.385,.112,gold);
    circle(.365,.115,side<0 ? 0x582326 : 0x153b45);
    // Each interval is a horizontal section of the same struck cameo.
    const bust = [[-.272,-.201,.157],[-.221,-.142,.137],[-.132,-.081,.061],
      [-.101,-.072,.062],[-.09,-.096,.132],[-.062,-.119,.143],[-.048,-.141,.15],
      [-.029,-.144,.129],[-.012,-.15,.135],[.012,-.159,.136],[.019,-.163,.182],
      [.091,-.181,.113],[.159,-.123,.117],[.217,-.07,.085],[.249,.003,.025]];
    s.grid(1,bust.length-1,BRASS,(u,v)=>{
      const [y,a,b]=bust[Math.round(v*(bust.length-1))];
      return [[cx-side*(u?b:a),cy+y,.122],tint(0xffd392,.7+.39*v+.12*u)];
    });
  }
  // Brass fanlight and illuminated jambs give the recessed doors a silhouette
  // above eye level, even across the entire rotunda.
  const ray = (a:number, radius:number, z:number): Point =>
    [Math.cos(a)*radius, 3.95+Math.sin(a)*radius, z];
  s.grid(48,1,STONE,(u,v) => [ray(u*Math.PI,2.27*v,.07), tint(enamel,1.65-v*.9)]);
  for (const r of [.38,.51,1.95,2.16,2.28]) {
    s.grid(48,1,BRASS,(u,v) => [ray(u*Math.PI,r-v*(r===2.28 ? .09 : .032),.1),v?0xe3bc79:0x976936]);
  }
  for(let i=1;i<24;i++) {
    const a=i*Math.PI/24;
    s.quad(ray(a-.022,.5,.115),ray(a-.004,2.15,.115),ray(a+.004,2.15,.115),ray(a+.022,.5,.115),gold,0xf4d8a2,BRASS);
  }
  for (const side of [-1,1]) {
    s.box(side*2.42,1.96,.075,.49,3.92,.14,0x5e422e,TIMBER);
    s.box(side*2.42,2.06,.151,.23,2.64,.03,gold,BRASS);
    s.box(side*2.42,2.06,.17,.143,2.55,.02,0xffe6b5);
    for(const y of [.23,3.79]) s.box(side*2.42,y,.087,.59,.34,.17,0xa87a47,BRASS);
  }
  s.box(0,3.935,.087,5.59,.13,.17,gold,BRASS);
  return s.geometry();
}

// A broad stone approach to the closed auditorium. Its curved end stops
// short of the rotunda, leaving the brass path to Gallery 01 unambiguous.
export function makeAuditoriumRunner() {
  const s = new AtriumSurface();
  const bands = [0,1.60,1.63,1.72,1.78,1.82,1.84,1.94,1.96];
  const colors = [0x77736c,0x9d865f,0x635e55,0xb09c79,0x6e685d,0xb4a483,0x595852,0x47453f];
  for (const sign of [-1,1]) {
    colors.forEach((color,i) => {
      s.grid(1,40,STONE,(u,t) => {
        // Local +z leaves the door and -x turns towards the dome.
        const z = .16 + 14*t;
        const x = -11.6*t*t*(1.96-.96*t);
        const slope = -11.6/14*t*(3.92-2.88*t);
        const w = sign*(bands[i]+(bands[i+1]-bands[i])*u)/Math.hypot(1,slope);
        const light = .61 + .35*Math.sin(Math.PI*t*.79) + .07*Math.cos(i*3.6);
        return [[x+w,.012,z-slope*w], tint(color,light)];
      });
    });
  }
  return s.geometry();
}

export function makeThreshold(publicEntry: boolean) {
  const s = new AtriumSurface();
  for (const side of [-1,1]) {
    s.box(side*2.083,1.617,.063,.165,3.234,.122,0x805f39,BRASS);
    s.box(side*2.023,1.617,.139,.044,3.234,.032,gold,BRASS);
    s.box(side*2.143,1.617,.131,.025,3.234,.012,0xffdda0);
  }
  if (publicEntry) {
    // The starting boundary is solid in the player layout. Translucent
    // daylight glazing screens the back of that wall from inside the museum.
    s.grid(16,12,0,(u,v) => [[4*(u-.5),3.26*v,.025],
      tint(v<.6 ? 0xf7efdd : 0xe1eff7, .63 + .39*Math.sin(v*2.3) - .08*Math.cos(u*4*Math.PI))]);
    for (const x of [-1.35,-1.31,0,1.31,1.35]) s.box(x,1.6,.066,.068,3.2,.069,0x805c38,BRASS);
    for (const y of [.119,.77,2.64,3.2]) s.box(0,y,.068,4,y<.4 ? .24 : .064,.072,0x715233,BRASS);
    for (const side of [-1,1]) s.box(.146*side,1.3,.103,.046,.74,.063,gold,BRASS);
    s.box(0,3.33,.12,4.39,.21,.24,0x6d5134,BRASS);
  } else {
    panel(s,0,3.732,.111,4.33,1.018);
    s.box(0,4.3,.105,4.39,.11,.21,0xb39568,BRASS);
    s.box(0,3.24,.117,4.29,.044,.213,0xffe8b4);
  }
  return s.geometry();
}
