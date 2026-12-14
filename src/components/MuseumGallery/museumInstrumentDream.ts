import {Float32BufferAttribute} from 'three';
import {AtriumSurface, BRASS, TIMBER, tint, type Point} from './museumAtriumSurface';

// A pleated bronze relief. Each enamel colour is cut into strips on one
// face of the folds. No camera callback, crossfade or pair of image maps.
const folds = 36, field = .91;
const eye = .94, distance = 2.30;
type Profile = [number, number][];
type Inlay = (colour: number, path: Profile, layer?: number) => void;
const ink = 0x142224, lacquer = 0x89362c, gold = 0xe6b76b, gilt = 0xffdf9c;

function ellipse(x: number, y: number, a: number, b: number, count = 24): Profile {
  return Array.from({length: count}, (_, i) => {
    const angle = 2 * Math.PI * i / count;
    return [x + a * Math.cos(angle), y + b * Math.sin(angle)];
  });
}

// Original cut-metal designs in a 100 x 100 square. The same circular
// motif frames both figures so the change is easiest to notice.
function dreamer(inlay: Inlay) {
  inlay(0xcf9e61, ellipse(49,46,35,35,56));
  inlay(0xf2d499, ellipse(49,46,34,34,56), 2);
  // A robed sleeper leaning over his sleeve, one hand under his cheek.
  inlay(ink, [[6,77],[14,73],[20,69],[34,68],[45,61],[52,46],[61,42],[69,43],
    [76,49],[79,62],[89,70],[94,78],[87,81],[70,78],[56,82],[37,81],[20,77]], 3);
  inlay(0x346b64, [[34,70],[48,62],[56,46],[64,44],[71,46],[76,52],[78,64],[88,72],
    [89,76],[79,73],[73,75],[57,79],[43,78],[25,74]], 4);
  inlay(ink, [[23,72],[34,67],[43,63],[55,60],[68,54],[64,64],[57,71],[45,75]], 5);
  inlay(0x70a094, [[32,71],[43,64],[55,62],[66,56],[58,65],[45,72]], 6);
  inlay(gold, [[47,74],[58,68],[66,59],[63,66],[54,72]], 6);
  inlay(lacquer, [[54,47],[59,44],[69,47],[62,50],[54,58]], 5);
  inlay(ink, [[30,61],[28,48],[30,41],[36,35],[43,32],[51,34],[56,40],[56,48],[51,55],
    [43,61],[34,62]], 7);
  inlay(0x392927, ellipse(46,30,7,6), 6);
  inlay(ink, [[35,37],[36,35],[57,29],[64,28],[58,31]], 7);
  inlay(0xdb925e, [[29,55],[33,48],[41,43],[46,43],[46,49],[50,51],[48,56],[42,61],
    [35,61],[31,60]], 8);
  inlay(ink, [[33,52],[35,49],[40,48],[36,50]], 9);
  inlay(ink, [[36,53],[39,53],[42,50],[41,53],[39,54]], 9);
  inlay(ink, [[42,57],[51,52],[54,49],[51,58],[41,63],[34,61],[39,60]], 9);
  inlay(0xc6844f, [[20,70],[24,65],[32,60],[41,59],[44,60],[39,62],[31,63],[29,65],
    [38,64],[41,65],[33,67],[29,70]], 10);
  inlay(0x41726a, [[9,79],[35,83],[54,84],[72,80],[91,83],[71,83],[55,87],[32,85]], 4);
}

function butterfly(inlay: Inlay) {
  inlay(0x907349, ellipse(50,49,36,36,56));
  inlay(0x204347, ellipse(50,49,35,35,56), 2);
  for (const side of [-1,1]) {
    const wing: Inlay = (color, path, layer) =>
      inlay(color, path.map(([x,y]) => [50 + side * (x - 50), y]), layer);
    wing(gilt, [[49,50],[55,40],[64,31],[76,24],[91,19],[94,20],[93,30],[89,41],
      [84,47],[79,50],[81,56],[79,63],[73,70],[74,83],[71,87],[69,76],[62,74],[56,68],[51,56]], 3);
    wing(ink, [[51,50],[60,38],[65,33],[78,25],[92,21],[91,30],[87,41],[82,47],[75,50],
      [79,56],[77,63],[71,69],[71,77],[68,71],[63,72],[58,67]], 4);
    wing(0x67b9ad, [[53,49],[60,39],[70,32],[81,28],[67,40]], 5);
    wing(0x39968d, [[55,49],[72,39],[85,27],[80,40],[70,45]], 5);
    wing(0x4b8579, [[55,51],[71,46],[81,42],[74,48],[66,50]], 5);
    wing(0xe9af5c, [[54,53],[70,52],[74,56],[69,62],[63,63],[59,60]], 5);
    wing(0x429989, [[55,56],[61,64],[68,66],[65,70],[60,66]], 5);
    wing(ink, ellipse(68,57,4,4,16), 6);
    wing(lacquer, ellipse(68,57,2.8,2.8,12), 7);
    for (const [x,y] of [[87,29],[85,35],[82,40],[78,45],[76,59],[73,64],[70,67]]) {
      wing(gilt, ellipse(x,y,1.25,1.25,8), 6);
    }
    wing(gilt, [[50,45],[53,35],[58,28],[62,26],[58,30],[54,36],[51,45]], 4);
  }
  inlay(gold, ellipse(50,55,2,13), 6);
  inlay(gilt, ellipse(50,43,2.2,2.5), 7);
}

function face(surface: AtriumSurface, side: number): Inlay {
  const pitch = 100 / folds;
  return (colour, path, layer = 1) => {
    // Split the contour at every bend and at every valley. In each slice,
    // the intersections come in top/bottom pairs, even on concave wings.
    const xs = path.map(([x]) => x);
    const start = Math.min(...xs), end = Math.max(...xs);
    for (let i = 1; i < folds; i++) if (i*pitch > start && i*pitch < end) xs.push(i*pitch);
    xs.sort((a,b) => a-b);
    for (let i = 1; i < xs.length; i++) {
      const a = xs[i-1], b = xs[i];
      if (b-a < 1e-6) continue;
      const mid = (a+b) / 2;
      const valley = pitch * (Math.floor(mid/pitch) + (side === 1 ? 1 : 0));
      // Intersect the sightline from the chosen side with the face.
      // At the ideal viewing position the other face is exactly edge-on.
      const project = (x: number, y: number): Point => {
        const span = Math.abs(x-valley) * field/100, t = span / (2*eye + span);
        return [(x-50)*field/100*(1-t) + side*eye*t, (50-y)*field/100*(1-t),
          distance*t + layer*.000043];
      };
      const cuts: [number, number][] = [];
      for (let j = 0; j < path.length; j++) {
        const [x,y] = path[j], [x1,y1] = path[(j+1)%path.length];
        if ((mid < x) === (mid < x1)) continue;
        const slope = (y1-y)/(x1-x);
        cuts.push([y+(a-x)*slope, y+(b-x)*slope]);
      }
      cuts.sort((l,r) => l[0]+l[1]-r[0]-r[1]);
      const light = (x: number) => tint(colour, .66 + .54*Math.abs(x-valley)/pitch);
      for (let j = 0; j < cuts.length; j += 2) {
        const [top,bottom] = [cuts[j], cuts[j+1]];
        surface.quad(project(a,top[0]),project(a,bottom[0]),project(b,bottom[1]),project(b,top[1]),
          light(a),light(b),layer === 0 ? BRASS : 0);
      }
    }
  };
}

export function makeDream() {
  const s = new AtriumSurface();
  s.box(0,0,-.031,1.045,1.09,.063,0x40221b,TIMBER);
  s.box(0,0,-.004,1,.99,.006,0x111a1a);
  for (const side of [-1,1]) {
    s.box(side*.493,0,.009,.012,.988,.044,gold,BRASS);
    s.box(0,side*.506,.009,1.02,.018,.044,gold,BRASS);
    s.box(0,side*.482,.014,.973,.008,.036,0xd39c5e,BRASS);
    s.box(side*.476,0,.014,.008,.96,.036,0xd39c5e,BRASS);
    const draw = face(s,side);
    draw(side < 0 ? 0x61362c : 0x1a3438,[[0,0],[100,0],[100,100],[0,100]],0);
    if (side < 0) dreamer(draw);
    else butterfly(draw);
  }
  return s.geometry();
}

// Track light falls from above. Feather the shadow into the plaster and
// stop just short of the baffle's right edge.
export function dreamShadow() {
  const s = new AtriumSurface(), rgba: number[] = [];
  const columns = [[-.607,0],[-.555,.28],[-.51,.7],[.49,.7],[.525,.3],[.547,0]];
  const rows = [[-.68,0],[-.604,.28],[-.545,.72],[.505,.72],[.545,.24],[.57,0]];
  s.grid(5,5,0,(u,v) => {
    const [x,a] = columns[Math.round(u*5)], [y,b] = rows[Math.round(v*5)];
    rgba.push(.012,.006,.002,a*b);
    return [[x,y,-.061],0];
  });
  const geometry = s.geometry();
  geometry.setAttribute('color',new Float32BufferAttribute(rgba,4));
  return geometry;
}
