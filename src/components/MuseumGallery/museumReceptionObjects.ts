import {
  BoxGeometry, BufferAttribute, type BufferGeometry, CatmullRomCurve3, Color, LatheGeometry,
  PlaneGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {MUSEUM_TEXTURE_SPECS} from '../../data/museum/museumTexturePolicy';
import type {Point} from './museumAtriumSurface';
import {covers, pages} from './museumReceptionPrint';

const {width, height} = MUSEUM_TEXTURE_SPECS.receptionPrint;
const brass = 0xe8b566, walnut = 0x71442c, ink = 0x182725;
const matte = 0, metal = 1, glass = 2, diffuser = 3, page = 4, cover = 5, leaves = 6;
const tau = 2*Math.PI;

export const lamp = {x:-.39, z:-.04, reach:.17};
export const bell = {x:-1.02, z:.39};
export const rack = {x:1.06, z:.28};
export const pad = {x:.046, z:.39, width:.892, depth:.556};

// Assemble rigid details once in counter-top metres. Pass one finish number
// per vertex so that paper, lacquer, brass and glass share a single draw.
class Batch {
  parts: BufferGeometry[] = [];

  add(geometry: BufferGeometry, color: number, finish = matte) {
    const count = geometry.attributes.position.count;
    const tint = new Color(color);
    const rgb = new Float32Array(count*3);
    for (let i=0;i<count;i++) tint.toArray(rgb,i*3);
    geometry.setAttribute('color', new BufferAttribute(rgb,3));
    geometry.setAttribute('deskFinish',new BufferAttribute(new Float32Array(count).fill(finish),1));
    this.parts.push(geometry);
    return geometry;
  }

  box(x:number,y:number,z:number,w:number,h:number,d:number,color:number,r=0) {
    const count = r ? 3 : 1;
    const box = new BoxGeometry(w,h,d,count,count,count);
    if (r) {
      // Pull the outside rows onto a small radius. Shared edge normals
      // make the rolled leather and lacquer catch a narrow highlight.
      const {position,normal} = box.attributes;
      const p = new Vector3(), n = new Vector3();
      for (let i=0;i<position.count;i++) {
        p.fromBufferAttribute(position,i);
        n.set(p.x/w,p.y/h,p.z/d).multiplyScalar(2).round().normalize();
        normal.setXYZ(i,n.x,n.y,n.z);
        position.setXYZ(i,Math.sign(p.x)*(w/2-r)+r*n.x,
          Math.sign(p.y)*(h/2-r)+r*n.y,Math.sign(p.z)*(d/2-r)+r*n.z);
      }
    }
    this.add(box.translate(x,y,z),color,color===brass ? metal : matte);
  }

  turned(x:number,z:number,profile:number[][],color = brass,segments = 36) {
    const shape = new LatheGeometry(profile.map(([r,y]) => new Vector2(r,y)),segments);
    this.add(shape.translate(x,0,z),color,color===brass ? metal : matte);
  }

  wire(points: Point[], radius:number) {
    const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)));
    this.add(new TubeGeometry(curve,18,radius,8),brass,metal);
  }

  sheet(cols:number, rows:number, color:number, finish:number,
    sample:(u:number,v:number)=>Point, panel?: number[]) {
    const geo = new PlaneGeometry(1,1,cols,rows);
    const {position,uv} = geo.attributes;
    for (let i=0;i<position.count;i++) {
      const u = uv.getX(i), v = 1-uv.getY(i);
      position.setXYZ(i,...sample(u,v));
      if (panel) uv.setXY(i,(panel[0]+panel[2]*u)/width,(panel[1]+panel[3]*v)/height);
    }
    geo.computeVertexNormals();
    return this.add(geo,color,finish);
  }
}

function bankersLamp(b:Batch) {
  const {x,z,reach} = lamp;
  const pivot = z+reach;
  b.turned(x,z,[[0,0],[.115,0],[.115,.008],[0,.008]],ink);
  b.turned(x,z,[
    [.116,.008],[.116,.015],[.113,.018],[.099,.019],[.098,.023],[.1,.026],
    [.095,.03],[.084,.032],[.060,.044],[.036,.048],[.035,.053],[.039,.056],
    [.038,.062],[.028,.065],[.021,.08],[.016,.098],[.013,.108],[.013,.237],
    [.018,.239],[.018,.243],[.024,.248],[.024,.264],[.017,.272],[0,.276],
  ]);
  for (const side of [-1,1]) {
    b.wire([[x,.256,z],[x+side*.11,.267,z+.013],[x+side*.184,.302,z+.051],
      [x+side*.193,.354,pivot-.048],[x+side*.193,.417,pivot]],.009);
    const axle = new LatheGeometry([[.014,.148],[.014,.174],[.023,.176],[.023,.183],
      [.016,.186],[.016,.203],[.011,.204],[.011,.214],[0,.216]].map(p => new Vector2(...p)),24);
    b.add(axle.rotateZ(-side*Math.PI/2).translate(x,.417,pivot),brass,metal);
  }

  // Rounded end caps, rolled green lip and a cream liner tilted towards the page.
  const profile = [
    [.169,.090,.352],[.172,.093,.356],[.172,.093,.362],[.169,.089,.368],
    [.168,.087,.408],[.165,.082,.438],[.158,.067,.462],[.146,.045,.479],
    [.124,.023,.488],[.1,.008,.491],[0,0,.492],
  ];
  const section = (u:number, w:number, d:number, y:number): Point => {
    const sin = Math.sin(u*tau);
    const dz = d * Math.sign(sin) * Math.abs(sin)**.52;
    return [x+w*Math.cos(u*tau),y+.22*dz,pivot+dz];
  };
  b.sheet(52,profile.length-1,0x078040,glass,(u,v) => {
    const [w,d,y] = profile[Math.round(v*(profile.length-1))];
    return section(u,w,d,y);
  });
  b.sheet(52,1,0xffefc5,diffuser,(u,v) => section(u,.169*v,.09*v,.352));
  // Ball chain and weighted pull.
  const chain = [[0,.177],[.007,.183],[.006,.199],[.002,.203]];
  for (let i=0;i<21;i++) chain.push([.0026,.207+.007*i],[.0011,.21+.007*i]);
  chain.push([.001,.367]);
  b.turned(x+.12,pivot-.002,chain,brass,6);
}

function register(b:Batch) {
  const {x:cx,z,width:w,depth:d} = pad;
  b.box(cx,.006,z,w,.012,d,0x193a30,.005);
  for (const side of [-1,1]) for (const inset of [.016,.022]) {
    b.box(cx,.0125,z+side*(d/2-inset),w-2*inset,.001,.0018,brass);
    b.box(cx+side*(w/2-inset),.0125,z,.0018,.001,d-2*inset,brass);
  }
  b.box(0,.018,z,.58,.012,.402,0x691d1d,.004);
  b.box(0,.024,z,.567,.002,.394,brass);

  // Sewn sheets dip at the gutter, bow out by the spine and fall gently
  // towards the fore-edge. The cut paper follows the same profile.
  const top = (r:number,t:number) => .04+.034*(1-Math.exp(-r*17))-.014*r
    + .006*r**8 * t**4;
  const edgeX = (v:number) => .274-.004*v+.0013*Math.sin(17*v);
  const edgeZ = (v:number) => .19-.002*v+.0011*Math.sin(17*v);
  for (let i=0;i<2;i++) {
    const side = i*2-1;
    const radius = (u:number) => i ? u : 1-u;
    b.sheet(25,8,0xf2e7cd,page,(u,v) =>
      [side*.274*radius(u),top(radius(u),2*v-1),z+(v-.5)*.38],pages[i]);
    for (const end of [-1,1]) b.sheet(25,8,0xf0dfb8,leaves,(u,v) =>
      [side*edgeX(v)*u,top(u,end)*(1-v)+.025*v,z+end*edgeZ(v)]);
    b.sheet(8,8,0xe1cda5,leaves,(u,v) =>
      [side*edgeX(v),top(1,2*u-1)*(1-v)+.025*v,z+(2*u-1)*edgeZ(v)]);
  }
  const silk = [[.558,.045],[.575,.045],[.582,.045],[.588,.041],[.592,.032],[.597,.027],
    [.602,.026],[.606,.017],[.613,.014],[.622,.014],[.632,.014]];
  b.sheet(2,silk.length-1,0xb22c29,matte,(u,v) => {
    const [s,y] = silk[Math.round(v*(silk.length-1))];
    const dx = (u-.5)*.017;
    return [.034*v*v*v+dx,y+(top(Math.abs(dx)/.274,0)-.04)*Math.min(1,Math.max(0,2-v*5)),
      s+.004*u*v+(v===1?Math.abs(dx):0)];
  });

  // A black lacquered pen on a narrow walnut rest, with a sprung clip.
  const x = .368;
  b.box(x,.02,z,.074,.016,.234,walnut,.004);
  b.box(x,.028,z,.06,.002,.218,ink);
  for (const side of [-1,1]) b.box(x,.031,z+.044*side,.064,.006,.009,brass);
  const barrel = (profile:number[][],color:number) => {
    const shape = new LatheGeometry(profile.map(p=>new Vector2(...p)),18);
    b.add(shape.rotateX(Math.PI/2).translate(x,.043,z),color,color===brass ? metal : matte);
  };
  barrel([[0,-.095],[.009,-.091],[.01,-.03],[.008,-.026],[.008,.057],[.006,.078],[0,.087]],0x122126);
  for (const s of [-.087,-.035,-.028,.055,.078]) {
    const r = s<0 ? .0106 : s<.06 ? .0088 : .0067;
    barrel([[r,s],[r,s+.004]],brass);
  }
  b.wire([[x,.051,z-.085],[x,.056,z-.079],[x,.056,z-.043],[x,.053,z-.04]],.002);
}

function brochures(b:Batch) {
  const {x,z} = rack;
  b.box(x,.014,z,.57,.028,.245,walnut,.004);
  b.box(x,.027,z,.55,.005,.228,brass);
  b.box(x,.041,z,.54,.023,.22,walnut,.004);
  const stock = [0x144e4b,0x8c3c29,0x213c5a];
  const slope = .24;
  // Small piles of folded stock sit at slightly different heights against
  // the inclined back. Only the front leaflet of each needs printed ink.
  const place = (g:BufferGeometry) => g.rotateX(-slope).translate(x,.052,z+.07);
  place(b.add(new BoxGeometry(.532,.21,.016).translate(0,.105,-.083),walnut));
  for (let i=0;i<3;i++) {
    const offset = (i-1)*.172;
    const front = -.015*i;
    // Submit the opaque face first so its depth rejects the pages behind.
    place(b.sheet(1,1,stock[i],cover,(u,v) =>
      [offset+(u-.5)*.15,.277*(1-v),front+.001],covers[i]));
    const fold = new Color(stock[i]).lerp(new Color(0xe1d2ac),.24).getHex();
    for (let j=0;j<10-2*i;j++) {
      const back = -.075+.0075*j;
      const cx = offset+.0008*Math.sin(i*3+j*11);
      const h = .277+.002*Math.cos(i+j*4);
      place(b.add(new BoxGeometry(.149,h,.005).translate(cx,h/2,back+.0025),0xdbcfae));
      place(b.add(new BoxGeometry(.15,h+.001,.0025).translate(cx,h/2,back+.00625),fold));
    }
  }
  for (const side of [-1,1]) b.box(x+side*.265,.078,z+.079,.014,.09,.032,brass);
  b.box(x,.104,z+.087,.53,.012,.01,brass);
}

function buildReceptionObjects() {
  const batch = new Batch();
  bankersLamp(batch);
  register(batch);
  brochures(batch);
  batch.turned(bell.x,bell.z,[[0,0],[.082,0],[.085,.01],[.082,.018],[.07,.024],[.04,.024],[.04,.027],[0,.027]],ink);
  batch.turned(bell.x,bell.z,[[.08,.008],[.086,.009],[.086,.012],[.08,.013]]);
  batch.turned(bell.x,bell.z,[[0,.027],[.072,.027],[.073,.032],[.069,.036],[.067,.054],
    [.062,.065],[.052,.075],[.035,.083],[.012,.086],[.008,.087],[.006,.103],[.019,.104],[.019,.112],[0,.114]]);
  const geometry = mergeGeometries(batch.parts);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

// The CPU template never reaches a renderer. A return from Gallery 02
// reuses its buffers by copy, with independent ownership and disposal.
let template: BufferGeometry | undefined;
export function makeReceptionObjects() {
  template ??= buildReceptionObjects();
  return template.clone();
}
