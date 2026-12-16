import {Color, ShapeUtils, Vector2} from 'three';
import {BRASS, STONE, tint, type Point, type Tint} from './museumAtriumSurface';
import {Cabinet} from './museumInstrumentCabinet';

export const run = 2.048, ground = -.394;
export const ink = 0x18191c, red = 0xb74021, gilt = 0xe4ab60, ivory = 0xffe2a5;
const clay = 0xd26635, ochre = 0xa4522c, bronze = 0x744026, black = 0x14181b;
const tau = 2*Math.PI;
type Path = [number, number][];

// The same cutting tools make both the stationary frieze and the jointed
// leaves of the runner. Keep the vertex ranges of the individual leaves
// so all the moving parts can be drawn together.
export class Relief extends Cabinet {
  count = 0;
  override grid(cols: number, rows: number, finish: number, sample: (u:number,v:number) => [Point,Tint]) {
    this.count += (cols+1)*(rows+1);
    super.grid(cols,rows,finish,sample);
  }

  cut(z: number, color: Tint, path: Path, finish = 0) {
    const triangles = ShapeUtils.triangulateShape(path.map(([x,y]) => new Vector2(x,y)),[]);
    const points: Point[] = path.map(([x,y]) => [x,y,z]);
    for (const [a,b,c] of triangles) this.quad(points[a],points[b],points[c],points[c],color,color,finish);
  }

  disc(x: number, y: number, z: number, rx: number, ry: number, color: Tint, finish = 0, steps = 18) {
    this.grid(steps,1,finish,(u,v) => [
      [x+rx*v*Math.cos(u*tau),y+ry*v*Math.sin(u*tau),z], v ? color : tint(color,1.1),
    ]);
  }

  stroke(z: number, color: Tint, width: number, path: Path, finish = 0) {
    for (let i=1;i<path.length;i++) {
      const [x,y] = path[i-1], [a,b] = path[i];
      const half = width*.5/Math.hypot(a-x,b-y);
      const u = (a-x)*half, v = (b-y)*half;
      this.quad([x-u-v,y-v+u,z],[x-u+v,y-v-u,z],[a+u+v,b+v-u,z],[a+u-v,b+v+u,z],color,color,finish);
    }
  }
}

function rim(p: Relief) {
  p.box(0,0,.032,3.15,1.86,.062,black,BRASS);
  p.box(0,0,.064,3.125,1.838,.036,bronze,BRASS);
  p.box(0,0,.081,3.07,1.78,.018,ink,STONE);
  for (const side of [-1,1]) {
    // Three stepped lips, with a dark bronze reveal between them.
    for (const [inset,w,z,c] of [[.022,.019,.079,gilt],[.062,.056,.084,0x263233],
      [.089,.014,.111,gilt],[.104,.008,.114,bronze],[.121,.009,.116,gilt]]) {
      p.box(0,side*(.93-inset),z,3.15-2*inset+w,w,.048,c,BRASS);
      p.box(side*(1.575-inset),0,z-.001,w,1.86-2*inset-w,.048,c,BRASS);
    }
    for (const end of [-1,1]) {
      p.pin(1.515*side,.87*end,.114,.031);
      p.rosette(1.515*side,.87*end,.137,.023,ivory);
    }
  }
  // A continuous key above the sky, inlaid in black slip.
  for (let i=0;i<24;i++) {
    const x = (i-12)*.12;
    p.stroke(.114,clay,.013,[[x,.71],[x+.097,.71],[x+.097,.775],[x+.043,.775],
      [x+.043,.742],[x+.066,.742]]);
    p.stroke(.114,clay,.013,[[x+.013,.71],[x+.013,.798]]);
  }
  p.box(0,.682,.112,2.91,.012,.018,gilt,BRASS);
}

function landscape(p: Relief) {
  // Kiln reds around the edges, the colour of exposed clay in the centre.
  p.grid(34,12,STONE,(u,v) => {
    const color = new Color(0xf6b45e).lerp(new Color(0xb6341e),v**1.5);
    return [[2.91*(u-.5),ground+(.682-ground)*v,.094],color.multiplyScalar(1-.39*(u*2-1)**4)];
  });
  const sun = .257;
  for (let i=0;i<48;i++) {
    const a = i*tau/48, r = i%2 ? .374 : .408;
    p.cut(.095,0xd07a39,[[.336*Math.cos(a-.018),sun+.336*Math.sin(a-.018)],
      [r*Math.cos(a),sun+r*Math.sin(a)],[.336*Math.cos(a+.018),sun+.336*Math.sin(a+.018)]]);
  }
  p.arc(0,sun,.096,.336,.004,0xe79449,0,tau,1,0,96);
  p.arc(0,sun,.096,.312,.013,0xe79140,0,tau,1,0,96);
  p.disc(0,sun,.097,.294,.294,0xffc762,0,96);
  p.arc(0,sun,.098,.279,.004,ivory,0,tau,1,0,96);

  // Low terraces and a distant colonnade sit behind the travelling plates.
  const ridge = (z: number, color: number, path: Path) => {
    p.grid(path.length-1,1,STONE,(u,v) => {
      const [x,y] = path[Math.round(u*(path.length-1))];
      return [[x,v ? y : ground,z],tint(color,v ? 1 : .61)];
    });
  };
  ridge(.099,0xda7439,[[-1.45,.12],[-1.21,.053],[-.985,.15],[-.813,.111],[-.623,.237],
    [-.428,.13],[-.387,.151],[-.205,.061],[-.15,.077],[.144,-.011],[.432,.069],[.536,.037],
    [.762,.105],[.886,.043],[1.219,.17],[1.45,.131]]);
  ridge(.101,0xb9542e,[[-1.45,.02],[-1.286,.055],[-1.067,-.01],[-.88,.032],[-.584,-.055],
    [-.347,.052],[-.203,.005],[.026,-.094],[.224,-.072],[.518,.016],[.731,-.012],[1.094,.013],[1.45,-.023]]);
  const temple = 0x9c4226;
  for (let i=0;i<7;i++) {
    const x = .615+.067*i;
    p.box(x,.043,.106,.031,.174,.005,temple);
    p.box(x,.125,.107,.047,.022,.005,temple);
    p.box(x-.009,.036,.109,.004,.151,.001,0xec9e50);
  }
  p.cut(.11,temple,[[.534,.141],[.818,.234],[1.097,.141],[1.057,.135],[1.055,.105],[.575,.105],[.575,.135]]);
  p.stroke(.111,0xf4b45e,.006,[[.561,.14],[.818,.22],[1.064,.14],[.561,.14]]);
  p.box(.815,-.053,.105,.596,.038,.008,temple);
  ridge(.114,0x993323,[[-1.45,-.039],[-1.24,-.126],[-.93,-.026],[-.742,-.122],[-.577,-.065],
    [-.207,-.19],[.174,-.126],[.335,-.17],[.523,-.064],[.557,-.044],[1.128,-.043],[1.45,-.116]]);
  ridge(.116,0xc46132,[[-1.45,-.198],[-1.302,-.23],[-.783,-.176],[-.419,-.236],[-.027,-.196],
    [.298,-.221],[.477,-.189],[.776,-.248],[1.127,-.202],[1.45,-.261]]);
  // Two swallows cross the empty patch of sky.
  for (const [x,y,w] of [[-.815,.43,.89],[-.611,.495,.6]]) {
    const path: Path = [[-.092,.039],[-.031,.028],[.012,.004],[.065,.03],[.106,.032],
      [.057,.011],[.029,-.013],[0,-.027],[-.051,.017]];
    p.cut(.121,0x733426,path.map(([a,b]) => [x+w*a,y+w*b]));
  }
}

// Olive branches occupy the two outer margins like handles on a vessel.
function olives(p: Relief) {
  for (const side of [-1,1]) {
    const spine: Path = [];
    for (let i=0;i<14;i++) {
      const y = ground+.066+i*.063;
      const x = side*(1.363-.043*Math.sin(i*.46));
      spine.push([x,y]);
      for (const dir of [-1,1]) {
        const reach = dir < 0 ? .127+.042*Math.sin(i) : .041;
        const tip = x+side*dir*reach;
        const mid = (x+tip)*.5;
        const h = .126-.033*dir;
        p.cut(.121,0x542b1d,[[x,y],[mid-.016,y+.037],[tip,y+h],[mid+.016,y+.071]]);
        p.stroke(.122,0xf49c4b,.004,[[x,y],[x+.68*(tip-x),y+h*.58]]);
      }
      if (!(i%3)) p.disc(x-side*.034,y+.031,.124,.023,.015,0x321d1a,0,12);
    }
    p.stroke(.125,0x542919,.013,spine);
    p.stroke(.126,0xf49c4b,.004,spine);
  }
}

// Engraved fractions denote lengths of successive intervals. The dividers
// on the rail give the positions, which are cumulative.
function fraction(p: Relief, x: number, denominator: number) {
  const mark = (points: Path) => p.stroke(.136,ivory,.009,points.map(([a,b]) => [x+a*.001,-.652+b*.001]),BRASS);
  mark([[-15,60],[0,75],[0,15]]);
  mark([[-14,15],[14,15]]);
  mark([[-35,0],[35,0]]);
  if (denominator === 2) {
    mark([[-19,-31],[-15,-20],[-5,-15],[8,-15],[17,-21],[18,-32],[10,-42],[-19,-73],[21,-73],[21,-65]]);
  } else if (denominator === 4) {
    mark([[11,-75],[11,-15],[-24,-57],[20,-57]]);
  } else {
    for (const dy of [-.03,-.061]) p.arc(x,-.652+dy,.136,.017,.009,ivory,0,tau,.88,BRASS,20);
  }
}

export const rail = -.486;
function measure(p: Relief) {
  p.box(0,ground-.011,.129,2.914,.025,.03,gilt,BRASS);
  p.box(0,rail,.122,run+.06,.101,.018,bronze,BRASS);
  p.box(0,rail,.132,run,.079,.006,0x2e3031,STONE);
  for (let i=0;i<8;i++) {
    const x = run*(.5-2**-i);
    const w = i>5 ? .004 : .01;
    p.box(x,rail-.009,.159,w,.142,.012,black);
    p.box(x,rail-.009,.167,w*.55,.14,.004,gilt,BRASS);
    if (i<3) {
      const center = x+run*2**(-i-2);
      fraction(p,center,2**(i+1));
      const gap = run*2**(-i-2)-.02;
      for (const side of [-1,1]) p.stroke(.126,bronze,.007,
        [[center+side*.053,-.65],[center+side*gap,-.65],[center+side*gap,-.593]],BRASS);
    }
  }
  for (let i=-1;i<2;i++) p.disc(.896+i*.044,-.654,.14,.011,.011,ivory,BRASS,12);
  for (const side of [-1,1]) {
    const x = side*1.247;
    p.arc(x,-.609,.132,.14,.011,bronze);
    p.arc(x,-.609,.134,.128,.004,gilt);
    p.arc(x,-.609,.135,.114,.012,bronze);
    p.rosette(x,-.609,.137,.105,gilt,12);
    p.pin(x,-.609,.143,.026);
    p.pin(side*run/2,ground-.011,.16,.025);
  }
}

export function zenoRelief() {
  const panel = new Relief();
  rim(panel);
  landscape(panel);
  olives(panel);
  measure(panel);
  return panel;
}
