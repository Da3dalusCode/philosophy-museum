import {Color, ShapeUtils, Vector2} from 'three';
import {BRASS, STONE, TIMBER, tint, type Point, type Tint} from './museumAtriumSurface';
import {Cabinet, Contact, mechanism} from './museumInstrumentCabinet';
import {amphora, horse, vesselHandle, type Cut} from './museumCaveProfiles';

const tau = Math.PI*2;
const bronze = 0x9e542c, gold = 0xe8ae5e, leaf = 0xffdf9b, ink = 0x151722;
const slate = 0x203c47, copper = 0xc06539, wood = 0x48211d;
const screenZ = .064, figureZ = .162, flameZ = .272;
const smooth = (x: number) => Math.max(0,Math.min(1,x))**2*(3-2*Math.max(0,Math.min(1,x)));

class ChasedMetal extends Cabinet {
  cut(path: Cut, z: number, color: Tint, finish = BRASS, thickness = 0) {
    const faces = ShapeUtils.triangulateShape(path.map(([x,y])=>new Vector2(x,y)),[]);
    const p: Point[] = path.map(([x,y])=>[x,y,z]);
    for (const [a,b,c] of faces) this.quad(p[a],p[b],p[c],p[c],color,color,finish);
    if (thickness) for (let i=0;i<path.length;i++) {
      const j = (i+1)%path.length;
      this.quad([...path[i],z-thickness],[...path[j],z-thickness],p[j],p[i],
        tint(color,.21),tint(color,path[i][0]<path[j][0] ? .48 : 1.3),finish);
    }
  }

  line(path: Cut, width: number, z: number, color: Tint, finish = BRASS) {
    for (let i=1;i<path.length;i++) {
      const [[a,b],[x,y]] = [path[i-1],path[i]];
      const d = .5*width/Math.hypot(x-a,y-b), u = (b-y)*d, v = (x-a)*d;
      this.quad([a-u,b-v,z],[x-u,y-v,z],[x+u,y+v,z],[a+u,b+v,z],color,color,finish);
    }
  }

  disc(x: number, y: number, z: number, r: number, color: Tint, aspect=1) {
    this.grid(24,1,BRASS,(u,v) => [[x+v*r*Math.cos(u*tau),y+aspect*v*r*Math.sin(u*tau),z],
      tint(color,v ? .78 : 1.25)]);
  }
}

// A freestanding flame in front of two flat brass figures. Intersect the ray
// from the flame through each figure with the plaster behind it. The same
// outline drives both surfaces, including when a visitor moves the lamp.
export function projectCaveShadow(x: number, y: number, lightX: number, lightY: number) {
  const scale = (flameZ-screenZ)/(flameZ-figureZ);
  return {x:lightX+(x-lightX)*scale, y:lightY+(y-lightY)*scale, scale};
}

function proscenium() {
  const p = new ChasedMetal();
  p.box(0,0,.026,3.025,2.635,.05,wood,TIMBER);
  p.box(0,0,.051,2.974,2.585,.018,ink,STONE);

  // Warm plaster in a dark recess. No scene lights, per-frame texture
  // uploads or shadow maps. The glint on the brass follows the visitor.
  const light = new Color(0xffdf94), edge = new Color(0x7d301c);
  p.grid(44,29,STONE,(u,v)=>{
    const x = 2.64*(u-.5), y = -1.21+2.46*v;
    const cloud = Math.sin(11*u+3*v)*Math.sin(13*v)+.31*Math.cos(32*(u+v));
    const radius = Math.hypot(x*.63, (y-.16)*.74);
    const c = light.clone().lerp(edge,Math.min(1,(radius*1.11)**1.55));
    return [[x,y,screenZ-.002],c.multiplyScalar(.97+cloud*.063)];
  });

  // A staggered vault with a fan of carved bronze voussoirs.
  const base = .236;
  for (const sign of [-1,1]) {
    p.grid(28,1,STONE,(u,v)=>{
      const a = u*Math.PI/2;
      return [[sign*1.335*Math.cos(a),v ? 1.27 : base+.876*Math.sin(a),.075],
        tint(slate,.39+.15*Math.sin(a*12))];
    });
    p.box(sign*1.318,-.447,.101,.103,1.474,.082,ink,STONE);
    p.turning(sign*1.38,-1.134,.135,[[0,.116],[.04,.115],[.062,.095],[.086,.104],[.126,.081],
      [.158,.074],[1.278,.062],[1.303,.068],[1.322,.083],[1.349,.082],[1.36,.105],[1.381,.115],[1.42,.115]],
      bronze,'y',BRASS,24);
    for (const off of [-.046,-.025,0,.025,.046]) {
      p.box(sign*1.38+off,-.42,.199-off*off*8,.007,1.088,.006,gold,BRASS);
    }
    for (const y of [-1.088,-1.015,.187,.239]) p.box(sign*1.38,y,.165,.204,.019,.123,gold,BRASS);
    for (const y of [1.009,1.087,1.16]) p.box(sign*1.253,y,.103,.347,.004,.009,bronze,BRASS);
    p.disc(sign*1.207,.978,.113,.167,0x10202d);
    p.arc(sign*1.207,.978,.117,.168,.014,gold);
    p.arc(sign*1.207,.978,.123,.126,.005,leaf);
    p.rosette(sign*1.207,.978,.124,.126,leaf,12);
    p.pin(sign*1.207,.978,.128,.021);
    p.box(sign*1.486,0,.099,.028,2.54,.178,bronze,BRASS);
  }
  const arch = (r: number,w: number,z: number, color: Tint) =>
    p.arc(0,base,z,r,w,color,0,Math.PI,.656,BRASS,84);
  arch(1.357,.174,.095,0x45241e);
  for (let i=0;i<33;i++) {
    p.arc(0,base,.101,1.365,.154,tint(i%2 ? 0x6a3927 : 0x512a21,.89+.22*Math.sin(i*2)),
      i*Math.PI/33+.002,Math.PI/33-.004,.656,STONE,4);
    const a = (i+.5)*Math.PI/33;
    p.rosette(1.36*Math.cos(a),base+.894*Math.sin(a),.118,i===16 ? .056 : .026,gold,4);
  }
  arch(1.427,.022,.105,gold);
  arch(1.272,.028,.114,gold);
  arch(1.246,.009,.116,leaf);
  for (const sign of [-1,1]) {
    for (const [y,w,d,h,c] of [[1.16,3.056,.128,.115,wood],[1.219,3.088,.185,.016,bronze],
      [1.244,3.114,.218,.033,gold],[1.271,3.16,.234,.016,leaf],[1.299,3.19,.256,.035,wood]]) {
      p.box(0,y*sign,d*.5,w,h,d,c,c===wood ? TIMBER : BRASS);
    }
    p.box(0,1.168*sign,.097,2.97,.015,.012,bronze,BRASS);
  }

  // The low wall conceals the carriers. A sliding stage rail and Greek
  // key band pass behind the seated spectators.
  p.box(0,-.824,.157,2.59,.737,.092,0x251c24,STONE);
  p.box(0,-.46,.179,2.63,.035,.095,gold,BRASS);
  p.box(0,-.49,.177,2.652,.02,.092,copper,BRASS);
  p.box(0,-.59,.209,2.626,.015,.032,bronze,BRASS);
  for (let i=0;i<22;i++) {
    const x=-1.298+.118*i, y=-.543;
    p.line([[x,y-.034],[x+.08,y-.034],[x+.08,y+.031],[x+.031,y+.031],
      [x+.031,y],[x+.054,y],[x+.054,y+.007]],.009,.208,gold);
    p.line([[x+.104,y-.037],[x+.104,y+.035],[x+.116,y+.035]],.008,.209,bronze);
  }
  p.box(0,-1.111,.235,2.685,.047,.08,0x7d3e25,BRASS);
  p.box(0,-1.079,.23,2.64,.013,.073,gold,BRASS);
  for (const side of [-1,1]) {
    spectator(p,side,1.032,-1.08,.98,.226,0x275768);
    spectator(p,side,.688,-1.079,.81,.254,0x754138);
  }
  return p;
}

function spectator(p: ChasedMetal, side: number, cx: number, cy: number, size: number, z: number, robe: number) {
  const x = (u: number)=>side*(cx-u*size);
  const y = (v: number)=>cy+size*v;
  const form = (outline: Cut): Cut => outline.map(([a,b])=>[x(a),y(b)]);
  // Each profile is tilted toward the projected figure.
  p.cut(form([[-.19,.006],[-.15,.32],[-.11,.39],[-.047,.43],[-.055,.538],[-.021,.59],
    [.04,.61],[.085,.585],[.099,.562],[.14,.55],[.123,.531],[.135,.484],[.092,.456],
    [.081,.4],[.17,.231],[.25,.25],[.286,.219],[.276,.096],[.322,.009]]),z,bronze,BRASS,.013);
  p.cut(form([[-.058,.428],[-.091,.465],[-.111,.556],[-.076,.611],[-.037,.636],[.036,.637],
    [.078,.607],[.084,.572],[.047,.56],[.04,.525],[.014,.513],[.012,.46]]),z+.005,ink);
  p.line(form([[-.08,.587],[-.034,.626],[.032,.626],[.077,.604],[.086,.58]]),.011,z+.007,leaf);
  p.line(form([[.069,.552],[.087,.557]]),.009,z+.004,ink);
  p.cut(form([[-.179,.003],[-.175,.104],[-.144,.17],[-.173,.304],[-.125,.383],
    [-.049,.428],[.068,.399],[.134,.28],[.22,.196],[.22,.159],[.152,.154],[.192,.018]]),z+.009,robe);
  p.cut(form([[-.13,.36],[-.111,.237],[.121,.119],[.104,.213]]),z+.012,tint(ink,.9));
  p.line(form([[-.014,.409],[.07,.378],[.144,.24],[.218,.186]]),.014,z+.014,gold);
  p.line(form([[-.10,.387],[-.009,.32],[.041,.241],[.139,.19]]),.01,z+.015,bronze);
  p.arc(x(.057),y(.36),z+.018,.025,.01,gold);
  p.pin(x(.057),y(.36),z+.019,.012);
  p.line(form([[.076,.41],[.03,.393],[-.075,.423]]),.015,z+.019,leaf);
  for (let k=0;k<7;k++) p.arc(x(-.068-k*.028),y(.415-.067*Math.sin(k*.58)-k*.012),
    z+.02,.017,.006,bronze,0,tau,k%2 ? .52 : 1,BRASS,10);
}

function puppet(vessel: boolean, shadow: boolean) {
  const p = new ChasedMetal();
  const c = shadow ? 0x3d1c20 : vessel ? copper : 0xa65321;
  const outline = vessel ? amphora : horse;
  p.cut(outline,0,c,shadow ? STONE : BRASS,shadow ? 0 : .014);
  if (vessel) for (const sign of [-1,1]) {
    const {x,y,radius,width,start,sweep,aspect,steps} = vesselHandle(sign);
    p.arc(x,y,.001,radius,width,c,start,sweep,aspect,shadow ? STONE : BRASS,steps);
  }
  // The rods disappear below the parapet, including their projections.
  const top = vessel ? -.18 : -.05;
  p.box(0,(top-.54)/2,-.0003,.009,.54+top,.001,c,shadow ? STONE : BRASS);
  if (shadow) return p;
  if (vessel) {
    p.cut([[-.102,.048],[.102,.048],[.087,-.047],[-.087,-.047]],.003,slate);
    p.rosette(0,0,.006,.045,leaf);
    p.line([[-.089,.058],[.089,.058]],.009,.004,leaf);
    p.line([[-.077,-.065],[.077,-.065]],.009,.004,leaf);
  } else {
    p.line([[-.199,.066],[-.164,.087],[-.116,.094],[-.053,.073],[.048,.085],[.096,.154],
      [.139,.191],[.17,.19]],.011,.002,leaf);
    p.cut([[-.081,.077],[-.059,-.024],[.012,-.026],[.035,.081]],.003,slate);
    p.rosette(-.023,.03,.004,.036,leaf);
    p.arc(.081,.074,.004,.072,.009,copper,-1.81,2.45,1.27);
    p.line([[.111,.15],[.181,.103],[.223,.151]],.008,.006,bronze);
    p.disc(.197,.158,.007,.011,ink);
    p.pin(-.14,.028,.009,.019);
    p.pin(.085,.024,.009,.019);
    p.pin(.196,.158,.008,.004);
  }
  return p;
}

function fire() {
  const p = new ChasedMetal();
  p.cut([[-.112,-.047],[-.121,.018],[-.092,.115],[-.077,.057],[-.028,.156],
    [-.001,.221],[.027,.161],[.048,.046],[.105,.157],[.085,.078],[.116,.046],
    [.093,-.028],[.035,-.066],[-.038,-.064]],0,0xf47124,0);
  p.cut([[-.086,-.036],[-.085,.067],[-.05,.029],[-.005,.158],[.019,.07],[.039,.005],
    [.074,.067],[.058,-.042],[.002,-.063]],.002,0xffca4b,0);
  p.cut([[-.044,-.055],[-.046,.021],[-.016,-.006],[.009,.091],[.018,.015],
    [.043,.04],[.036,-.055]],.004,0xfff8d2,0);
  return p;
}

export const caveDuration = 16;
export function makeCave() {
  const {part,group,dispose} = mechanism();
  part('Theatre • arch and audience',proscenium());
  const figures = [false,true].map(vessel => {
    const name = vessel ? 'Vessel' : 'Horse';
    const figure = part(name,puppet(vessel,false));
    const shadow = part(name+' • projection',puppet(vessel,true));
    return {figure,shadow};
  });
  const dish = new ChasedMetal();
  dish.cut([[-.189,-.098],[-.17,-.023],[.17,-.023],[.127,-.111],[.032,-.137],[.04,-.167],
    [.137,-.185],[.14,-.204],[-.14,-.204],[-.137,-.185],[-.04,-.167],[-.032,-.137]],.012,bronze);
  dish.line([[-.18,-.035],[.18,-.035]],.017,.016,leaf);
  dish.line([[-.14,-.188],[.14,-.188]],.013,.016,gold);
  dish.rosette(0,-.081,.017,.042,gold);
  const lamp = part('Lamp carriage',dish);
  const pool = new Contact();
  pool.grid(30,10,(u,v)=>[[.47*v*Math.cos(u*tau),.33*v*Math.sin(u*tau),0],.58*(1-v)**2]);
  const glow = part('Brazier • reflected light',pool);
  const colors = glow.geometry.getAttribute('color');
  for(let i=0;i<colors.count;i++) colors.setXYZ(i,1,.235,.014);
  const flame = part('Fire',fire());

  function sample(t: number, light?: number) {
    const x = light ?? .236*(smooth((t-3)/2.8)-2*smooth((t-6.5)/3)+smooth((t-12)/3));
    const y = -.89 + .0028*Math.sin(11*t);
    lamp.position.set(x,-.89,flameZ);
    glow.position.set(x,y+.028,.228);
    glow.scale.setScalar(1+.04*Math.sin(t*7.9));
    flame.position.set(x,y,flameZ);
    flame.rotation.z = Math.sin(6*t)*.067 + Math.sin(13*t)*.053;
    flame.scale.y = 1+.107*Math.sin(7.79*t)+.054*Math.sin(12.43*t);
    const travel = smooth(t/3.4)-smooth((t-10)/5);
    figures.forEach(({figure,shadow},i)=>{
      const px = (i ? .245 : -.243) + .106*travel;
      const py = -.232+.012*Math.sin(3.4*t+2*i);
      const angle = i ? .055*Math.sin(1.72*t) : .064*Math.sin(2.15*t);
      figure.position.set(px,py,figureZ);
      figure.rotation.z = shadow.rotation.z = angle;
      const cast = projectCaveShadow(px,py,x,y);
      shadow.position.set(cast.x,cast.y,screenZ);
      shadow.scale.set(cast.scale,cast.scale,1);
    });
  }
  sample(0);
  return {group,dispose,sample,duration:caveDuration};
}
