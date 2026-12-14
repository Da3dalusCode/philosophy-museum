import {loungeChairs, loungeLamps, loungeTable} from '../../data/museum/museumBookshop';
import {BRASS, STONE, TIMBER, tint, type Point} from './museumAtriumSurface';
import {dark, enamel, gilt, Shop, tau, walnut} from './museumBookshopGeometry';
import {lounge} from './museumBookshopPrint';

const rugTop = .016;

// Woven lozenges between two ochre borders.
function carpet(s: Shop) {
  const {x, z} = loungeTable.center;
  const size = 5.96;
  s.shadow.add(x, .002, z, size, size, .08, .77);
  s.box(x, .008, z, size, .016, size, 0x183338, STONE);
  const rim = (edge: number, w: number, col: number) => {
    for (const sign of [-1,1]) {
      const i = edge * sign;
      const a = i + sign*w;
      s.quad([x+i,rugTop+.001,z-edge], [x+i,rugTop+.001,z+edge],
        [x+a,rugTop+.001,z+edge+w],[x+a,rugTop+.001,z-edge-w], col, col, STONE);
      s.quad([x-edge,rugTop+.001,z+i], [x+edge,rugTop+.001,z+i],
        [x+edge+w,rugTop+.001,z+a],[x-edge-w,rugTop+.001,z+a], col, col, STONE);
    }
  };
  rim(2.903,.039,0x976947);
  rim(2.594,.28,0x672d27);
  rim(2.555,.033,0x96704a);
  rim(2.46,.018,0x977751);
  for (let a = 0; a < 4; a++) for (let i = -10; i <= 10; i++) {
    const cx = (a%2 ? 2.736 : i*.258) * (a<2 ? -1 : 1);
    const cz = (a%2 ? i*.258 : 2.736) * (a<2 ? 1 : -1);
    for (const r of [.116,.069]) {
      const p = (j:number): Point => [x+cx+r*Math.cos(j), rugTop+(r>.1 ? .002 : .003), z+cz+r*Math.sin(j)];
      s.quad(p(0), p(tau/4), p(tau/2), p(tau*.75), r>.1 ? 0xb69966 : 0x21484c);
    }
  }
}

// Horizontal rolled seams and bulging sides give the leather a different
// silhouette from the veneered cabinets. Keep the chair's sitting point flat.
function chairs(s: Shop) {
  for (const {center:{x,z},rotation} of loungeChairs) {
    const dir = Math.cos(rotation);
    const leather = 0x804125;
    s.shadow.add(x, rugTop+.002, z, .86, .84, .35, .74);
    for (const a of [-1,1]) for (const b of [-1,1]) {
      const dx = x+a*.369, dz = z+b*.352;
      s.turn(dx, rugTop, dz, [[.029,0],[.034,.033],[.048,.149]], dark, TIMBER, 10);
      s.turn(dx, rugTop, dz, [[.034,0],[.035,.032]], gilt, BRASS, 10);
      s.shadow.add(dx, rugTop+.003, dz, .077, .072, .134, .83);
    }
    s.box(x,.179,z,.897,.095,.878,dark,TIMBER);
    s.box(x,.217,z,.90,.014,.881,gilt,BRASS);
    const arc = (v: number) => Math.sign(v) * Math.abs(v)**.35;
    function cushion(dx: number, dz: number, w: number, d: number, low: number, high: number, lean = 0) {
      const rows = [[0,0,.35],[0,.855,.41],[.094,.98,.57],[.18,.997,.89],
        [.48,1,1.04],[.848,.995,1.21],[.859,.985,.53],[.87,1,.95],
        [.894,1,1.72],[.918,.98,1.1],[.981,.86,1.55],[1,.69,1.38],[1,0,1]];
      s.grid(20,rows.length-1,STONE,(u,v) => {
        const [f, k, lum] = rows[Math.round(v*(rows.length-1))];
        const vx = arc(Math.cos(tau*u)), vz = arc(Math.sin(tau*u));
        const px = x+dx+k*vx*w/2;
        const py = low+(high-low)*f;
        const lamp = Math.max(0, 1.85-Math.abs(px-loungeTable.center.x))*(.34+py);
        const light = k < .8 && f > .97 ? 1.54 : lum*(.87+.25*vx+.17*vz-.12*Math.abs(vx*vz));
        const leatherTone = tint(leather, light*(1+lamp));
        leatherTone.g *= 1+.34*lamp;
        return [[px,py,z+(dz+k*vz*d/2 - lean*f)*dir], leatherTone];
      });
    }
    cushion(0,0,.93,.92,.22,.325);
    cushion(0,-.3,.94,.291,.279,1.045,.036);
    cushion(0,.157,.661,.623,.297,.455);
    for (const sign of [-1,1]) cushion(sign*.402,.096,.166,.773,.247,.682);
  }
}

function lamps(s: Shop) {
  for (const {center: {x,z}} of loungeLamps) {
    s.shadow.add(x, rugTop+.002, z, .45, .45, .42, .79);
    s.turn(x,rugTop,z,[[.275,0],[.28,.047],[.228,.076],[.085,.11],[.058,.23],
      [.049,.54],[.161,.603],[.393,.609],[.414,.658],[.414,.685],[.404,.691]],walnut,TIMBER,32);
    s.grid(32,3,TIMBER,(u,v) => {
      const r = .404*v;
      return [[x+r*Math.cos(tau*u),.707,z+r*Math.sin(tau*u)], tint(0xb67040,1.88-1.26*v)];
    });
    s.turn(x,0,z,[[.416,.67],[.416,.691]],gilt,BRASS,36);
    s.turn(x,0,z,[[.148,.707],[.149,.724],
      [.118,.739],[.067,.756],[.043,.813],[.073,.879],[.031,.944],[.024,1.178],[.071,1.201],[0,1.216]]);
    // Pleated ivory shade with a bronze binding and separate opal diffuser.
    s.grid(80,3,0,(u,v) => {
      const fold = Math.round(u*80)%2;
      const r = .257-.088*v-.013*fold;
      return [[x+r*Math.cos(u*tau),1.11+.33*v,z+r*Math.sin(u*tau)],
        tint(0xffdfa0,(fold ? .76 : 1.02)*(.94+.29*Math.sin(v*Math.PI)))];
    });
    s.turn(x,0,z,[[0,1.113],[.248,1.113]],0xffebc5,0);
    s.turn(x,0,z,[[.26,1.103],[.258,1.12]],gilt,BRASS,40);
    s.turn(x,0,z,[[.175,1.43],[.174,1.451],[.034,1.451],[.028,1.476],[.016,1.502],[0,1.51]]);
  }
  const {x,z} = loungeTable.center;
  s.shadow.add(x,rugTop+.002,z,.68,.68,.63,.63);
  s.turn(x,rugTop,z,[[.411,0],[.414,.042],[.312,.076],[.134,.105],
    [.108,.274],[.155,.31],[.598,.358],[.631,.406],[0,.407]],dark,TIMBER,42);
  s.turn(x,0,z,[[.638,.397],[.642,.424]],gilt,BRASS,48);
  s.turn(x,0,z,[[.649,.423],[.65,.483],[.636,.51],[0,.51]],0xddc7a5,STONE,48);
  s.stack(1,x+.274,.51,z-.09,3,-1);
  s.stack(3,x-.228,.51,z+.118,1);
}

// Four original decorative landscapes, from first light to moonrise.
// The gilt lines echo the moving instrument over the atrium.
function hangings(s: Shop) {
  const cycle = [
    {x:-13.75, horizon:0xfbc987, top:0x943637, offset:-.36, altitude:4.25},
    {x:-8.25, horizon:0xaac6a7, top:0x1e4c59, offset:0, altitude:5.48},
    {x:8.25, horizon:0xffb15e, top:0x562037, offset:.41, altitude:4.37},
    {x:13.75, horizon:0x385782, top:0x0e162d, offset:.17, altitude:5.21},
  ];
  cycle.forEach(({x,horizon,top,offset,altitude},i) => {
    const left = x-1.535, z=-27.682;
    const cool = i%2 === 1;
    const cloth = (u:number) => .97+.074*Math.sin(47*u)+.03*Math.sin(107*u);
    s.shadow.add(x,4.63,-27.793,3.07,4.54,.299,.42,true);
    s.box(x,6.96,z,3.42,.062,.058,gilt,BRASS);
    s.box(x,2.42,z,3.26,.049,.058,gilt,BRASS);
    s.grid(48,1,STONE,(u,v) => [[left+3.07*u,v ? 6.94 : 2.44,z],tint(v ? top : horizon,cloth(u))]);
    const disc = (theta: number, r: number, depth: number): Point =>
      [x+offset+r*Math.cos(theta),altitude+r*Math.sin(theta),z+depth];
    if (i===3) {
      s.grid(36,1,0,(u,v) => {
        const dx = -.53*Math.sin(u*Math.PI)*(v ? 1 : .18), dy = .53*Math.cos(u*Math.PI);
        return [[x+offset+.8*dx-.6*dy,altitude+.6*dx+.8*dy,z+.004],0xffe2ac];
      });
      for (let j=0; j<44; j++) {
        const a = x+1.42*Math.sin(2.49*j), b = 5.56+1.15*Math.sin(1.81*j);
        if (Math.hypot(a-x-offset,b-altitude) < .58) continue;
        const r = .012 + .013*(j%3);
        s.quad([a-r,b,z+.004],[a,b+2*r,z+.004],[a+r,b,z+.004],[a,b-2*r,z+.004],0xffd08a);
      }
    } else {
      s.grid(48,1,0,(u,v) => [disc(u*tau,.562*v,.004),0xffdf92]);
      const length = i===1 ? .53 : .19;
      for (let j=0; j<32; j++) {
        const a = tau*j/32, r = .77+length*(j%2 ? .5 : 1);
        s.quad(disc(a-.01,.741,.005),disc(a+.01,.741,.005),
          disc(a+.005,r,.005),disc(a-.005,r,.005),0xffda96);
      }
    }
    for (const r of [.65,.705,.93]) s.grid(48,1,BRASS,(u,v) =>
      [disc(u*tau,r+v*.012,.005),0xffda96]);
    const hues = cool ? [0x427876,0x325457,0x255459,0x1c4246,0x10282e] : [0xc57649,0x9b4c32,0x714035,0x532f29,0x361e21];
    hues.forEach((c, layer) => {
      const wave = (u:number) => 4.11-layer*.288 + .251*Math.sin(u*4.3+layer*2+i) +
        .121*Math.cos(u*9+layer+i*7) + .024*Math.sin(u*39-layer+i*10);
      s.grid(48,1,STONE,(u,v) => [[left+u*3.07,v ? wave(u) : 2.44,z+.009+layer*.004],tint(c,(.82+.34*v)*cloth(u))]);
    });
  });
  s.shadow.add(11,5.67,-27.793,1.985,1.29,.26,.49,true);
  s.box(11,5.72,-27.73,1.985,1.29,.14,gilt,BRASS);
  s.box(11,5.72,-27.651,1.925,1.23,.023,enamel,STONE);
  s.ink.label(lounge[0],11,5.91,-27.637,1.65,.51);
  s.ink.label(lounge[1],11,5.53,-27.637,1.65,.51);
}

export function buildBookshopLounge(s: Shop) {
  carpet(s);
  chairs(s);
  lamps(s);
  hangings(s);
}
