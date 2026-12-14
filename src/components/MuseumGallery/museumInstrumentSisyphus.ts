import {Color, ShapeUtils, Vector2} from 'three';
import {BRASS, STONE, tint, type Point} from './museumAtriumSurface';
import {Cabinet, mechanism} from './museumInstrumentMechanisms';

// Two parallel tracks let the stone pass behind the figure as he stands
// aside. All the articulation is in the plane of the relief, like a clock.
const tau = Math.PI*2;
const angle = .43, c = Math.cos(angle), s = Math.sin(angle);
const start = .92, travel = 1.63, radius = .304;
const gold = 0xeab96b, rim = 0xffdf9c, brass = 0xa76435, bronze = 0x804c30;
const patina = 0x224341, shadow = 0x171d20, cloak = 0xb64424;
type Cut = [number,number][];

class Relief extends Cabinet {
  // Hand-cut silhouettes and chased highlights. Triangulate once, never
  // repaint a texture or update the vertex buffers to move the figure.
  cut(color: number, z: number, path: Cut, finish = BRASS) {
    const triangles = ShapeUtils.triangulateShape(path.map(([x,y]) => new Vector2(x,y)),[]);
    const points: Point[] = path.map(([x,y]) => [x,y,z]);
    for (const [a,b,d] of triangles) this.quad(points[a],points[b],points[d],points[d],color,color,finish);
  }

  disc(x: number,y: number,z: number,r: number,color: number) {
    this.grid(72,1,BRASS,(u,v) =>
      [[x+r*v*Math.cos(tau*u),y+r*v*Math.sin(tau*u),z], v ? color : tint(color,1.28)]);
  }
}

function landscape() {
  const p = new Relief();
  p.box(0,0,.036,2.84,2.108,.07,shadow,BRASS);
  p.box(0,0,.064,2.79,2.07,.028,bronze,BRASS);
  p.grid(24,12,STONE,(u,v) => {
    const edge = .87 - .38*(2*u-1)**6;
    const sky = new Color(0xf7af55).lerp(new Color(0xb23c25),v**1.7);
    sky.lerp(new Color(0x231e2d),v**3);
    return [[2.7*(u-.5),1.98*(v-.5),.079],sky.multiplyScalar(edge)];
  });
  // A burnished disc and two concentric rings in a copper sky.
  for (const [r,colour] of [[.431,brass],[.415,0x904425],[.354,0xeea14c],[.341,0xbc5829],[.302,rim]]) {
    p.disc(-.518,.408,.088-r*.018,r,colour);
  }
  // Stepped ridgelines on separate leaves of enamel.
  const ridge = (colour: number, z: number, path: Cut) => {
    p.grid(path.length-1,1,STONE,(u,v) => {
      const [x,y] = path[Math.round(u*(path.length-1))];
      return [[x,v ? y : -.96,z],tint(colour,v ? 1 : .36)];
    });
  };
  ridge(0x965448,.09,[[-1.35,.18],[-1.22,.211],[-1.12,.18],[-.9,.29],[-.81,.22],[-.64,.164],[-.56,.07],
    [-.4,.105],[-.25,.035],[.14,.304],[.277,.256],[.45,.374],[.56,.296],[.75,.38],[1.035,.64],[1.35,.43]]);
  ridge(0x53616a,.095,[[-1.35,.331],[-1.1,.14],[-.824,.071],[-.68,-.04],[-.52,-.065],[-.31,-.15],
    [-.2,-.095],[-.07,.007],[.025,.069],[.096,.045],[.33,.191],[.73,.108],[.893,.231],[1.27,.46],[1.35,.445]]);
  ridge(0x2b5459,.099,[[-1.35,.095],[-1.09,.013],[-.98,-.103],[-.66,-.12],[-.5,-.221],[-.16,-.105],
    [-.033,-.09],[.21,.04],[.41,.068],[.77,.206],[1.35,.265]]);
  ridge(0x142f36,.105,[[-1.35,-.145],[-1.2,-.174],[-.94,-.283],[-.543,-.4],[-.19,-.296],[.025,-.159],
    [.4,-.096],[.7,.05],[1.35,.26]]);
  // Cypresses at the two ends of the valley.
  for (const [x,y,h] of [[-1.255,-.414,.904],[-1.15,-.45,.74],[-1.067,-.454,.494],[1.289,.069,.656]]) {
    p.cut(shadow,.109,[[x-.016,y],[x-.012,y+h*.31],[x+.011,y+h*.31],[x+.016,y]]);
    p.grid(8,24,STONE,(u,v) => {
      const width = h*.072*Math.sin(Math.PI*v**.6)**.84*(1+.12*Math.sin(55*v));
      return [[x+width*(2*u-1),y+h*(.22+.78*v),.11+width*.1],tint(patina,.25+u*u)];
    });
  }
  ridge(0x131f24,.112,[[-1.35,-.281],[-1.175,-.343],[-1.01,-.394],[-.68,-.509],[-.49,-.67],
    [.98,-.43],[1.127,-.062],[1.35,.114]]);
  // The upper edge of this casting is the rolling surface.
  const ground = (x: number) => -.889+(x+1.30)*s/c;
  ridge(0x131a1d,.113,[[-1.35,ground(-1.35)],[1.115,ground(1.115)],[1.22,.03],[1.35,-.027]]);
  for (let j=0;j<17;j++) {
    const x = -.984+j*.122;
    const y = ground(x)-.061;
    const reach = .024*(1+Math.cos(j*2.45));
    p.cut(j%3 ? patina : 0x2e5550,.114,[[x,y],[x+.085,y+.042],[x+.02,y-.074-reach],
      [x-.154,-.953],[x-.207,-.953],[x-.141,y-.217]],STONE);
  }
  for (const [off,colour] of [[-.042,bronze],[-.014,gold]]) {
    p.cut(colour,.119,[[-1.322,ground(-1.322)+off],[1.117,ground(1.117)+off],
      [1.117,ground(1.117)+off+.014],[-1.322,ground(-1.322)+off+.014]]);
  }
  // Recessed dark bronze moulding, fine hard edges and four corner bosses.
  for (const side of [-1,1]) {
    for (const [d,w,z,colour] of [[.0,.092,.092,patina],[.042,.013,.127,gold],
      [-.043,.014,.129,gold],[-.021,.008,.128,brass]]) {
      p.box(0,(.998+d)*side,z,2.8+d*2,w,.052,colour,BRASS);
      p.box((1.36+d)*side,0,z+.0006,w,2.002+d*2,.052,colour,BRASS);
    }
    for (const edge of [-1,1]) {
      p.pin(1.36*side,.998*edge,.124,.035);
      p.pin(1.36*side,.998*edge,.147,.016);
    }
  }
  return p;
}

function stone() {
  const boulder = new Relief();
  // An uneven, veined surface pressed out of a single dark bronze plate.
  // The seam of pyrite makes the rotation legible right up to the crest.
  boulder.grid(44,18,STONE,(u,v) => {
    const a = u*tau, r = Math.sin(v*Math.PI/2);
    const x = r*Math.cos(a), y = r*Math.sin(a);
    const carve = Math.cos(12*x+Math.cos(6*y)) + Math.sin(23*y+9*x) + .77*Math.sin(51*y+17*x);
    const edge = .92+.059*Math.sin(4*a)+.031*Math.cos(7*a);
    const color = tint(0x485459,.61+.125*carve+.24*y-.17*x);
    if (r>edge) color.lerp(new Color(0x9c7d56),.53);
    if (r>.989) color.copy(new Color(shadow));
    return [[x*radius,y*radius,.03*Math.cos(v*Math.PI/2)+.003*carve],color];
  });
  for (const [offset,thickness] of [[0,.043],[-.08,.011],[.38,.019]]) {
    boulder.grid(68,1,BRASS,(u,v) => {
      const a = (u-.5)*2.22;
      const bend = .21*Math.sin(4*a)+.052*Math.sin(14*a)+.028*Math.sin(36*a);
      const d = offset+bend+.067+(v-.5)*thickness*(1.4+Math.sin(11*a));
      const k = Math.sqrt(Math.max(0,1-d*d));
      const x = k*Math.sin(a);
      return [[radius*(.939*x-.344*d),radius*(.344*x+.939*d),.011+.03*k*Math.cos(a)],v ? gold : brass];
    });
  }
  return boulder;
}

function torso() {
  const p = new Relief();
  // Hammered profile: back and neck, beard, hair, shoulder, red mantle.
  p.cut(brass,0,[[-.063,.021],[-.033,.083],[-.013,.155],[.023,.193],[.092,.209],[.144,.21],
    [.175,.165],[.146,.144],[.12,.102],[.059,.075],[.041,.005]]);
  p.cut(gold,.001,[[-.037,.078],[-.01,.16],[.034,.193],[.081,.201],[.051,.15],[.013,.125]]);
  p.cut(gold,.001,[[.127,.213],[.137,.248],[.169,.269],[.21,.263],[.233,.248],[.241,.224],
    [.24,.209],[.254,.19],[.242,.188],[.236,.17],[.222,.149],[.193,.155],[.155,.181]]);
  p.cut(shadow,.003,[[.172,.207],[.199,.183],[.218,.178],[.241,.186],[.239,.152],[.22,.123],
    [.205,.141],[.18,.151],[.167,.182]]);
  p.cut(shadow,.004,[[.115,.187],[.113,.249],[.131,.27],[.155,.273],[.172,.29],[.211,.283],
    [.232,.269],[.246,.258],[.226,.241],[.208,.25],[.196,.222],[.182,.212],[.17,.219],[.153,.19]]);
  p.cut(shadow,.004,[[.211,.219],[.235,.222],[.232,.21],[.224,.208]]);
  p.cut(brass,.005,[[.125,.236],[.152,.267],[.195,.277],[.217,.27],[.168,.26]]);
  p.cut(cloak,.006,[[-.09,.013],[-.056,.077],[.053,.123],[.109,.161],[.134,.123],[.041,.078],
    [.079,.013],[.046,-.045],[.011,-.072],[-.062,-.039],[-.104,-.039]]);
  p.cut(rim,.007,[[-.084,.024],[.037,.076],[.063,.059],[.007,.048],[-.05,.022]]);
  p.cut(bronze,.007,[[-.101,-.03],[.023,.055],[-.038,-.024],[-.015,-.056]]);
  p.cut(0xf69048,.008,[[-.04,-.022],[.032,.038],[.002,-.037],[.056,.027],[.012,-.058]]);
  return p;
}

function arms() {
  const p = new Relief();
  p.cut(brass,0,[[.026,.009],[.088,-.006],[.183,.02],[.195,.046],[.218,.048],
    [.208,.006],[.103,-.041],[.065,-.046],[.02,-.033]]);
  p.cut(gold,.002,[[-.034,.007],[-.02,.029],[.012,.037],[.033,.024],[.062,-.021],
    [.086,-.07],[.15,-.079],[.179,-.067],[.186,-.038],[.197,-.047],[.196,-.091],
    [.18,-.106],[.151,-.105],[.076,-.115],[.053,-.11],[.031,-.086],[.011,-.057],[-.021,-.036]]);
  p.cut(bronze,.003,[[.007,-.04],[.033,-.079],[.076,-.099],[.123,-.095],[.078,-.112],[.05,-.101]]);
  p.cut(rim,.004,[[-.025,.016],[-.011,.028],[.017,.024],[.044,-.01],[.013,.006],[-.012,.006]]);
  p.pin(0,0,.005,.012);
  return p;
}

function limb(thigh: boolean, near: boolean) {
  const p = new Relief();
  const path: Cut = thigh ?
    [[-.043,.01],[.029,.027],[.051,-.027],[.036,-.1],[.022,-.152],[.007,-.167],[-.022,-.16],[-.036,-.077]] :
    [[-.021,.008],[.021,.009],[.026,-.018],[.011,-.124],[.047,-.146],[.055,-.156],
      [.006,-.153],[-.026,-.142],[-.015,-.113],[-.033,-.051]];
  p.cut(near ? brass : bronze,0,path);
  p.cut(near ? gold : brass,.002,thigh ?
    [[.017,0],[.04,-.034],[.02,-.099],[.01,-.127],[-.008,-.078]] :
    [[.002,-.008],[.017,-.022],[.004,-.114],[-.012,-.033]]);
  if (!thigh) p.pin(0,0,.004,.015);
  return p;
}

const ease = (n: number) => {
  const x = Math.min(1,Math.max(0,n));
  return x*x*(3-2*x);
};

export function makeSisyphus() {
  const {group,part,dispose} = mechanism();
  part('Camus · the return',landscape());
  const rock = part('Stone',stone());
  const body = part('Sisyphus',torso());
  const reach = part('Shoulder',arms());
  const legs = [false,true].map(near => ({
    thigh: part('Thigh',limb(true,near)), shin: part('Shin',limb(false,near)),
  }));
  const cycle = 11.4;
  function sample(time: number) {
    // A laborious eight steps up, a moment of stillness at the crest,
    // the faster roll under gravity, and a deliberate walk back down.
    const t = time % cycle;
    const steps = Math.min(8,t/.72);
    const uphill = (steps - .52*Math.sin(tau*steps)/tau)/8;
    const slip = Math.min(1,Math.max(0,(t-6.15)/1.06));
    const roll = travel*(uphill-slip*slip);
    const x = start+roll;
    rock.position.set(-1.3+c*x-s*radius,-.889+s*x+c*radius,.137);
    rock.rotation.z = -roll/radius;
    const back = Math.max(0,Math.min(1,(t-7.45)/3.32));
    const release = ease((t-6.04)/.77)-ease((t-10.78)/.58);
    const face = 1-2*(ease((t-6.81)/.56)-ease((t-10.77)/.56));
    const stride = steps-8*back;
    const u = start+travel*stride/8-.579;
    const h = .25-.016*Math.sin(Math.PI*stride)**2+.012*release;
    const hx = -1.3+c*u-s*h, hy = -.889+s*u+c*h;
    body.position.set(hx,hy,.212);
    body.scale.x = face;
    const lean = (.03*Math.sin(tau*stride)-.148)*(1-release)+release*(.54*face-angle);
    body.rotation.z = angle+lean;
    reach.position.set(hx+.093*face*Math.cos(angle+lean)-.166*Math.sin(angle+lean),
      hy+.093*face*Math.sin(angle+lean)+.166*Math.cos(angle+lean),.224);
    reach.rotation.z = angle+lean-release*face*(2.07+.27*Math.sin(Math.PI*stride));
    reach.scale.x = face;
    for (let i=0;i<2;i++) {
      const {thigh,shin} = legs[i];
      const turn = ((stride+i)%2)-1;
      // One planted foot, one travelling. Two fixed-length links solve
      // the knee position from the hip and ankle at every step.
      const dx = (turn<0 ? turn+.5 : .5-turn)*travel/8;
      const dy = .021-h+.041*Math.sin(Math.PI*Math.max(-turn,0));
      const len = Math.hypot(dx,dy);
      const joint = Math.atan2(dx,-dy)+face*Math.acos(Math.min(1,(len*len+.15**2-.138**2)/(.30*len)));
      const kx = .15*Math.sin(joint), ky = -.15*Math.cos(joint);
      const depth = i ? .201 : .179;
      thigh.position.set(hx,hy,depth);
      thigh.rotation.z = angle+joint;
      shin.position.set(hx+c*kx-s*ky,hy+s*kx+c*ky,depth+.004);
      shin.rotation.z = angle+Math.atan2(dx-kx,ky-dy);
      shin.scale.x = face;
    }
  }
  sample(0);
  return {group,dispose,sample,duration:cycle+2.16};
}
