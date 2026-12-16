import {Color, type Mesh} from 'three';
import {humeTable} from '../../data/museum/museumInstrumentGeometry';
import {BRASS, STONE, TIMBER, tint, type Point} from './museumAtriumSurface';
import {Cabinet, Contact, mechanism} from './museumInstrumentCabinet';

const tau = Math.PI*2;
const gold = 0xd7a354, bronze = 0xa26936, light = 0xffde9c;
const ebony = 0x281810, walnut = 0x60321c, burl = 0x8c4c2c, ink = 0x103434;
const ivory = 0xfff2cf, vermilion = 0xde2016;
const bed = .745, radius = .094;
const halfWidth = humeTable.width/2, halfDepth = humeTable.depth/2;
const xRail = halfWidth-.205, zRail = halfDepth-.205;
const halfRun = xRail-radius;
const felt = 0x0d7d55;
const gateZ = .127;
const legs = [-1.57,1.57], feet = [-.65,.65];
const lampX = 1.92, lampZ = -.43, scoreY = .927;

// A woven border pulls the painted billiard room out into this gallery.
// All inlays share the same draw, with no extra texture on arrival.
function carpet() {
  const rug = new Cabinet();
  const ox = 2.51, oz = 1.49, shift = .268;
  const madder = 0x7e2721, slate = 0x1c4843, flax = 0xd09e5f;
  rug.box(0,.003,shift,ox*2,.006,oz*2,0x46221e,STONE);
  rug.grid(20,12,STONE,(u,v)=>{
    const x = 2*u-1, z = 2*v-1;
    const pool = Math.exp(-8*(Math.abs(x)-.81)**2-.8*(z+.24)**2);
    return [[x*(ox-.455),.0065,z*(oz-.455)+shift],tint(0x863b2a,.44+.73*pool)];
  });
  for (const [offset,width,c] of [[.035,.016,flax],[.062,.029,madder],[.098,.014,flax],
    [.119,.192,slate],[.318,.015,flax],[.348,.031,madder],[.39,.012,flax],[.445,.011,0x925239]]) {
    const x = ox-offset, z = oz-offset;
    for (const sign of [-1,1]) {
      const a = sign*x, b = sign*z+shift;
      rug.quad([-x,.007,b],[x,.007,b],[x-width,.007,b-sign*width],[-x+width,.007,b-sign*width],c,c,STONE);
      rug.quad([a,.007,shift-z],[a,.007,shift+z],[a-sign*width,.007,shift+z-width],
        [a-sign*width,.007,shift-z+width],c,c,STONE);
    }
  }
  function knot(x: number, z: number, scale: number) {
    for (const [h,r,c] of [[.008,.087,flax],[.009,.071,madder],[.01,.026,0xc4a272]]) {
      const pt = (a: number): Point => [x+Math.sin(a)*r*scale,h,z+Math.cos(a)*r*scale+shift];
      rug.quad(pt(0),pt(tau/4),pt(tau/2),pt(tau*.75),c,c,STONE);
      if (c===flax) rug.quad(pt(tau/8),pt(tau*3/8),pt(tau*5/8),pt(tau*7/8),c,c,STONE);
    }
  }
  for (const sign of [-1,1]) {
    for (let i=-13;i<=13;i++) knot(i*.176,(oz-.215)*sign,i%2 ? .44 : 1);
    for (let i=-7;i<=7;i++) knot((ox-.215)*sign,i*.159,i%2 ? .44 : 1);
  }
  return rug;
}

function casework(s: Cabinet) {
  // Bulb-turned legs with brass feet, fluted capitals and a lower stretcher.
  for (const x of legs) {
    for (const z of feet) {
      s.turning(x,0,z,[[0,0],[0,.134],[.014,.141],[.032,.141],[.042,.12],[.054,.117]],bronze);
      s.turning(x,0,z,[[.042,.11],[.074,.141],[.091,.144],[.105,.136],[.117,.091],[.146,.081],
        [.18,.112],[.229,.125],[.282,.106],[.313,.08],[.342,.128],[.379,.14],[.402,.125],
        [.424,.147],[.465,.15]],walnut,'y',TIMBER);
      for (const [h,r] of [[.108,.134],[.303,.092],[.334,.124],[.386,.138],[.428,.149]]) {
        s.turning(x,h,z,[[-.008,r-.011],[-.003,r],[.004,r],[.008,r-.009]],gold,'y',BRASS,16);
      }
      s.grid(36,4,TIMBER,(u,v) => {
        const a = tau*u;
        const flute = .5+.5*Math.cos(12*a);
        const r = .087+.046*Math.sin(Math.PI*v)+.005*flute;
        return [[x+r*Math.sin(a),.147+.153*v,z+r*Math.cos(a)],tint(burl,.26+.42*flute+.21*Math.cos(a))];
      });
    }
    s.turning(x,.163,0,[[-.65,.03],[-.42,.032],[-.41,.044],[-.39,.031],[-.14,.032],
      [-.05,.062],[.05,.062],[.14,.032],[.39,.031],[.41,.044],[.42,.032],[.65,.03]],walnut,'z',TIMBER,12);
  }
  s.turning(0,.164,0,[[-1.55,.036],[-.38,.029],[-.32,.049],[-.3,.031],[-.087,.044],
    [0,.075],[.087,.044],[.3,.031],[.32,.049],[.38,.029],[1.55,.036]],walnut,'x',TIMBER,16);
  s.box(0,.504,0,3.57,.303,1.59,ebony,TIMBER);
  s.box(0,.363,0,3.61,.034,1.617,walnut,TIMBER);
  s.box(0,.384,0,3.61,.007,1.633,gold,BRASS);
  s.box(0,.614,0,3.66,.042,1.685,burl,TIMBER);
  s.box(0,.643,0,3.68,.013,1.71,bronze,BRASS);
  s.box(0,bed-.052,0,3.746,.092,1.756,walnut,TIMBER);
  for (const side of [-1,1]) {
    const x = 1.79*side;
    s.box(x,.494,0,.026,.174,1.45,walnut,TIMBER);
    for (const h of [.422,.567]) s.box(x+side*.015,h,0,.009,.006,1.42,gold,BRASS);
  }
  // Bookmatched veneer leaves and a central pair of interlocking brass
  // medallions. Their two colours repeat the balls in front of Chardin.
  for (const sign of [-1,1]) {
    s.box(.859*sign,.493,.8,1.21,.168,.023,burl,TIMBER);
    s.box(.859*sign,.493,.813,1.181,.135,.008,bronze,BRASS);
    s.box(.859*sign,.493,.819,1.168,.12,.01,walnut,TIMBER);
    s.grid(56,6,TIMBER,(u,v) => {
      const leaf = Math.abs(u*6%2-1);
      const shade = .53+.29*leaf + .15*Math.sin(leaf*9+3*v);
      return [[sign*(.297+1.12*u),.447+v*.092,.825],tint(burl,shade)];
    });
    const cx = .066*sign;
    s.arc(cx,.49,.816,.087,.013,gold);
    s.arc(cx,.49,.818,.074,.004,light);
    s.arc(cx,.49,.817,.032,.063,sign>0 ? 0x881811 : 0xdec599,0,tau,1,0,24);
    s.rosette(cx,.49,.82,.057,sign>0 ? light : bronze,10);
    for (const x of [.266,.859,1.452,1.592,1.714]) s.pin(sign*x,.491,.824,.013);
    s.box(1.628*sign,.491,.802,.264,.169,.025,burl,TIMBER);
    s.arc(1.628*sign,.491,.829,.076,.013,gold);
    s.rosette(1.628*sign,.491,.83,.068,light,12);
  }
}

function clothAndCushions(s: Cabinet) {
  // Fine mottling and two broad pools of light in the baize. Shade
  // towards the nose of each cushion to ground it without a texture.
  s.grid(56,28,STONE,(u,v) => {
    const x = 2*u-1, z = 2*v-1;
    const edge = (1-.51*Math.abs(x)**31)*(1-.48*Math.abs(z)**22);
    const reflection = .68*Math.exp(-6*(Math.abs(x)-.82)**2-2.5*(z+.34)**2);
    const pools = .62+.51*Math.exp(-1.7*z*z)+reflection;
    return [[x*(xRail+.014),bed,z*(zRail+.014)],tint(felt,pools*edge)];
  });
  for (const side of [-1,1]) {
    // Use a lit bevel across the rubber instead of a single flat strip.
    const cushion = [[0,.067,.40],[.003,.092,.96],[.018,.106,1.2],[.058,.111,.86],[.078,.103,.34]];
    for (const end of [true,false]) {
      s.grid(12,cushion.length-1,STONE,(u,v) => {
        const [inset, lift, shade] = cushion[Math.round(v*(cushion.length-1))];
        const x = end ? side*(xRail+inset) : (2*u-1)*(xRail+inset);
        const z = end ? (2*u-1)*(zRail+inset) : side*(zRail+inset);
        return [[x,bed+lift,z],tint(felt,shade*(1-.45*(2*u-1)**10))];
      });
    }
    s.box(side*(xRail+.042),bed+.042,0,.079,.085,zRail*2,0x0a392f);
    s.box(0,bed+.042,side*(zRail+.042),xRail*2,.085,.079,0x0a362b);
    s.box(side*(halfWidth-.071),bed+.016,0,.14,.187,humeTable.depth-.294,walnut,TIMBER);
    s.box(0,bed+.016,side*(halfDepth-.071),humeTable.width-.294,.187,.14,walnut,TIMBER);
    for (const inset of [.008,.124]) {
      s.box(side*(halfWidth-inset),bed+.11,0,.006,.005,humeTable.depth-.29,gold,BRASS);
      s.box(0,bed+.11,side*(halfDepth-inset),humeTable.width-.29,.005,.006,gold,BRASS);
    }
    s.box(0,bed+.078,side*(halfDepth-.005),humeTable.width-.29,.008,.009,gold,BRASS);
    s.box(0,bed-.044,side*(halfDepth-.005),humeTable.width-.29,.007,.009,bronze,BRASS);
    for (const end of [-1,1]) {
      const cx = side*(halfWidth-.144), cz = end*(halfDepth-.144);
      // Swept metal corner caps with a chamfer at both rims.
      s.grid(16,4,BRASS,(u,v) => {
        const a = Math.PI*u/2;
        const [r,h] = [[.104,-.075],[.143,-.073],[.143,.1],[.135,.116],[0,.116]][Math.round(v*4)];
        return [[cx+side*r*Math.sin(a),bed+h,cz+end*r*Math.cos(a)],
          tint(gold,(.53+.41*v)+.78*Math.exp(-64*(u-.6)**2))];
      });
      s.box(cx,bed+.01,cz,.047,.172,.047,bronze,BRASS);
      s.box(side*(halfWidth-.073),bed+.018,cz-.019*end,.144,.191,.051,gold,BRASS);
      s.box(cx-.019*side,bed+.018,end*(halfDepth-.073),.051,.191,.144,gold,BRASS);
      s.turning(cx+side*.056,bed+.116,cz+end*.056,[[0,.026],[.003,.022],[.006,0]],bronze,'y',BRASS,16);
    }
    for (let i=-4;i<=4;i++) {
      const x = .39*i, y = bed+.112, z = side*(halfDepth-.065);
      for (const [r,pigment,h] of [[.043,bronze,y],[.034,ivory,y+.001]]) {
        s.quad([x-r,h,z],[x,h,z-r*.6],[x+r,h,z],[x,h,z+r*.6],pigment);
      }
    }
    for (let i=-2;i<=2;i++) {
      const x = side*(halfWidth-.066), y = bed+.112, z = .309*i;
      s.quad([x-.024,y,z],[x,y,z-.037],[x+.024,y,z],[x,y,z+.037],ivory);
    }
  }
  // A guide mortise for the hinged screen. The narrow end stops stay on
  // the visitor side of the path of the two balls.
  s.box(0,bed+.001,gateZ,1.195,.003,.051,ebony);
  for (const x of [-.597,.597]) {
    s.turning(x,bed,gateZ,[[0,.025],[.018,.026],[.021,.019],[.076,.019],[.084,.026],[.093,0]],gold,'y',BRASS,14);
  }
}

// A pair of stained-glass shades suspended from the tops of the cue racks.
// Their brass rods and hanging finials pick up the fittings in Chardin.
function billiardLamp(s: Cabinet, side: number) {
  const x = side*lampX, z = lampZ, rack = -humeTable.z-.221;
  s.box(x,2.583,rack,.052,.163,.063,bronze,BRASS);
  s.turning(x,2.645,rack,[[0,.029],[.064,.029],[.078,.019],[z-rack-.089,.019],
    [z-rack-.074,.026],[z-rack+.032,.026],[z-rack+.049,0]],gold,'z',BRASS,12);
  s.turning(x,0,z,[[2.367,.067],[2.412,.043],[2.445,.054],[2.466,.023],
    [2.497,.03],[2.517,.015],[2.676,.015],[2.698,.034],[2.736,0]],gold,'y',BRASS,16);
  // The white oval below each shade is visible from the height of the eye.
  const profile = [[0,0],[.015,.105],[.046,.169],[.062,.209],[.083,.219],
    [.096,.216],[.117,.193],[.244,.094],[.266,.087],[.284,.062]];
  s.grid(32,profile.length-1,0,(u,v)=>{
    const i = Math.round(v*(profile.length-1)), [h,r] = profile[i];
    const a = u*tau, lead = Math.round(u*32)%4===0;
    const specular = Math.max(0,Math.cos(a+.45))**12;
    const shade = .68+.36*Math.cos(a)+.6*specular;
    const color = i<=2 ? tint(0xffdf94,1.46-i*.21)
      : i===6||i===7 ? tint(lead ? 0x073128 : i===6 ? 0x25d694 : 0x0d835f,shade)
      : tint(i===4 ? bronze : gold,shade);
    return [[x+r*Math.sin(a),2.09+h,z+r*Math.cos(a)],color];
  });
  for (const [h,r] of [[2.171,.22],[2.345,.094]]) {
    s.turning(x,h,z,[[0,r],[.014,r]],light,'y',BRASS,24);
  }
}

function cueRack() {
  const s = new Cabinet();
  // Two sets of ash cues flank the painting, behind the freestanding table.
  const rack = -humeTable.z;
  for (const side of [-1,1]) {
    const x = side*1.87;
    for (const h of [.545,1.345,2.57]) {
      s.box(x,h,rack-.328,.311,.052,.204,walnut,TIMBER);
      s.box(x,h,rack-.221,.32,.018,.012,gold,BRASS);
    }
    for (let i=0;i<3;i++) {
      const shaft = x + .093*(i-1);
      const hue = i === 1 ? 0x34554b : 0x7b341e;
      const top = 2.916-.092*Math.abs(i-1);
      s.turning(shaft,.573,rack-.304,[[0,.026],[.08,.023],[.488,.022],[.65,.019]],hue,'y',TIMBER,10);
      s.turning(shaft,.573,rack-.304,[[.65,.019],[top-.6,.009]],0xf3cd8d,'y',TIMBER,10);
      for (const h of [.61,.658,1.172,1.207,top-.026]) {
        const r = h > 2 ? .011 : .024;
        s.turning(shaft,h,rack-.304,[[0,r],[.014,r]],light,'y',BRASS,10);
      }
    }
    billiardLamp(s,side);
    s.box(side*.614,scoreY,rack-.316,.028,.169,.198,bronze,BRASS);
    s.pin(side*.614,scoreY,rack-.211,.029);
  }
  s.turning(0,scoreY,rack-.245,[[-.619,.013],[.619,.013]],light,'x',BRASS,12);
  return s;
}

function ball(pigment: number) {
  const s = new Cabinet();
  const enamel = new Color(pigment), reflected = new Color(felt);
  s.grid(44,26,0,(u,v) => {
    const phi = (v-.5)*Math.PI;
    const x = Math.cos(phi)*Math.sin(tau*u), y = Math.sin(phi), z = Math.cos(phi)*Math.cos(tau*u);
    const key = Math.max(0, -.4*x + .8*y + .44*z);
    const base = tint(enamel,.18+.19*y+.71*key);
    base.lerp(reflected,.22*Math.max(0,-y));
    const spot = Math.max(0,-.29*x+.64*y+.711*z)**84;
    const fill = Math.max(0,.49*x+.55*y+.676*z)**127;
    const windows = Math.max(0,.41*y+.917*z)**8 * Math.exp(-180*(y-.42)**2) *
      (.35+.65*Math.sin(17*x)**4);
    base.addScalar(1.14*spot+.84*fill+.17*windows+.095*(1-Math.abs(z))**6);
    return [[radius*x,radius*(1+y),radius*z],base];
  });
  return s;
}

// A small inlaid pip rotates with each ball while the window reflection
// stays fixed in the room. The contrasting inlay makes rolling legible.
function pips(pigment: number) {
  const s = new Cabinet();
  for (const side of [-1,1]) {
    s.grid(12,2,0,(u,v) => {
      const x = .612+.079*v*Math.cos(tau*u), y = .079*v*Math.sin(tau*u);
      const r = radius+.00065;
      return [[x*r,y*r,side*r*Math.sqrt(1-x*x-y*y)],pigment];
    });
  }
  return s;
}

function shutter() {
  const s = new Cabinet();
  s.box(0,-.134,0,1.157,.267,.015,bronze,BRASS);
  s.box(0,-.134,.008,1.126,.238,.005,ink,STONE);
  for (const y of [-.013,-.247]) s.box(0,y,.011,1.157,.012,.009,light,BRASS);
  for (const side of [-1,1]) {
    for (const y of [-.036,-.224]) s.box(.346*side,y,.013,.4,.005,.004,gold,BRASS);
    for (let i=0;i<4;i++) {
      const x = side*(.19+.098*i);
      s.arc(x,-.13,.013,.041,.006,gold,0,tau,1.32,BRASS,18);
      s.rosette(x,-.13,.014,.035,light,4);
    }
    s.pin(.53*side,-.13,.011,.016);
  }
  // A chased eye on the opaque side, facing the visitor.
  s.arc(0,-.13,.013,.107,.009,light);
  s.arc(0,-.13,.014,.091,.004,gold);
  s.grid(32,2,BRASS,(u,v) => [[(2*u-1)*.087,-.13+.053*(2*v-1)*Math.sin(Math.PI*u),.016],ivory]);
  s.arc(0,-.13,.017,.022,.044,0x137061,0,tau,1,0,24);
  s.arc(0,-.13,.018,.015,.03,0x051c21,0,tau,1,0,20);
  s.pin(-.013,-.109,.019,.011);
  return s;
}

const contactAt = (i: number) => 1.5 + 3*i;
export const billiardDuration = 12;
const hold = 7.22;

function follow(shell: Mesh, marking: Mesh, shadow: Mesh, x: number) {
  shell.position.x = marking.position.x = shadow.position.x = x;
  marking.rotation.z = -x/radius;
}

export function makeBilliards() {
  const {group,part,dispose} = mechanism();
  const s = new Cabinet();
  casework(s);
  clothAndCushions(s);
  part('Hume · carom table',s);
  part('Ash cues',cueRack());
  part('Woven carpet',carpet()).raycast = () => {};

  const floor = new Contact();
  floor.grid(32,16,(u,v) => [[4.37*(u-.5),.011,2.3*(v-.5)],
    .61*(1-(2*u-1)**8)**2*(1-(2*v-1)**6)**2]);
  for (const x of legs) for (const z of feet) floor.oval(x,.012,z,.285,.257,.9);
  part('Floor shade',floor);
  const cue = part('Ivory',ball(ivory),-halfRun,bed,0);
  const object = part('Red',ball(vermilion),radius,bed,0);
  const cueMark = part('Ivory inlay',pips(0x8c3325),0,bed+radius,0);
  const objectMark = part('Red inlay',pips(ivory),0,bed+radius,0);
  const contact = new Contact();
  contact.oval(.009,bed+.0008,-.02,.154,.146,.51);
  contact.oval(0,bed+.001,0,.069,.068,.81);
  const cueShade = part('Ivory shade',contact);
  const objectShade = part('Red shade',contact);
  const screen = part('Brass shutter',shutter(),0,bed+.009,gateZ);
  const scores = Array.from({length:4},(_,i) => {
    const bead = new Cabinet();
    bead.turning(0,0,0,[[-.039,.014],[-.038,.046],[-.028,.061],[0,.069],
      [.028,.061],[.038,.046],[.039,.014]],i%2 ? ivory : vermilion,'x',STONE,16);
    return part('Counter '+(i+1),bead,0,scoreY,-humeTable.z-.245);
  });
  function sample(time: number, previous = time) {
    // Equal masses exchange their horizontal velocities. A brief spring
    // return at each cushion makes the contacts repeat at three-second
    // intervals. The third takes place just behind a raised brass eye.
    const t = Math.min(4,time/3);
    const fraction = t - Math.floor(t);
    const edge = Math.min(fraction,1-fraction), spring = .022;
    const progress = edge < spring ? edge*edge/(2*spring) : edge-spring/2;
    const outward = (fraction < .5 ? 1 : -1) * (1-2*progress/(1-spring));
    const journey = (halfRun-radius)*outward*(Math.floor(t)%2 ? -1 : 1);
    follow(cue,cueMark,cueShade,-radius-Math.max(0,journey));
    follow(object,objectMark,objectShade,radius+Math.max(0,-journey));
    const aperture = Math.max(0,Math.min(1,(.412-Math.abs(t-2.5))/.183));
    screen.position.y = bed+.009 + .258*aperture*aperture*(3-2*aperture);
    let strike = 0;
    for (let i=0;i<4;i++) {
      const dt = time-contactAt(i);
      const slide = Math.min(1,Math.max(0,dt/.43));
      scores[i].position.x = .23+i*.095-.75*slide*(2-slide);
      if (previous < contactAt(i) && dt >= 0 && dt < .16) strike = 1;
      if (previous < (i+1)*3 && dt >= 1.5 && dt < 1.66 && i<3) strike = i%2===0 ? 2 : -2;
    }
    return strike;
  }
  sample(0);
  return {group,dispose,sample,hold,duration:billiardDuration,steps:[1.88,4.88,hold,8.37,10.91,billiardDuration]};
}
