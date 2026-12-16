import {Color, DynamicDrawUsage} from 'three';
import {BRASS, STONE, TIMBER, tint} from './museumAtriumSurface';
import {Cabinet, Contact, mechanism} from './museumInstrumentCabinet';
import {castingHeight, makeBronzeCasting, offset, pivot, screen, slope} from './museumBronzeCasting';

const tau = 2*Math.PI, aperture = .626, slot = 1.711;
const gold = 0xe5aa55, leaf = 0xffdd92, copper = 0x9d512f, patina = 0x20514f;
const ink = 0x111c24, wood = 0x422120;

function* housing() {
  const p = new Cabinet();
  p.box(0,0,.011,3.637,2.13,.022,wood,TIMBER);
  p.grid(38,22,STONE,(u,v)=>{
    const x = 3.55*(u-.5), y = 2.02*(v-.5);
    const rim = Math.hypot(Math.abs(x)-offset,y+.04);
    const relief = Math.hypot(x,.72*(y+.075));
    const shade = .5+.5*Math.min(1,Math.max(0,(rim-.652)*11));
    const light = .27+.73*Math.sin(v*Math.PI)**.3;
    return [[x,y,.023],tint(0x174247,light*shade*Math.min(1,.23+relief*1.62))];
  });
  // A stepped walnut surround. Keep the centres of both wainscot
  // rails open for the crank below and its matching boss above.
  for (const sign of [-1,1]) {
    yield;
    for (const [r,w,d,color] of [[.956,.085,.075,wood],[.916,.009,.084,leaf],
      [.952,.013,.092,copper],[.991,.021,.116,gold],[1.037,.063,.15,wood],[1.078,.014,.119,copper]]) {
      p.box(0,sign*r,d/2,3.65+(r-.96)*.47,w,d,color,color===wood ? TIMBER : BRASS);
    }
    p.box(1.776*sign,0,.057,.11,1.98,.114,wood,TIMBER);
    for (const dx of [-.046,.029]) p.box((1.776+dx)*sign,0,.068,.013,1.96,.134,gold,BRASS);
    for (const side of [-1,1]) {
      p.arc(sign*1.55,side*.798,.045,.082,.008,gold);
      p.rosette(sign*1.55,side*.798,.05,.077,leaf,8);
      p.pin(sign*1.55,side*.798,.058,.018);
      for (const x of [.58,1.447]) p.box(sign*x,side*.813,.031,.023,.154,.016,copper,BRASS);
      for (const y of [.796,.829]) p.box(sign*1.015,side*y,.041,.864,.007,.012,gold,BRASS);
      for (let k=0;k<6;k++) {
        const x = .647+.146*k;
        p.rosette(sign*x,side*.813,.049,.024,leaf,4);
      }
    }
  }

  // Each lamp is opposite the image it projects. A vertical collimator
  // spans the bundle of parallel rays intercepted by the casting.
  const source = screen + (slot+offset)/slope;
  for (const sign of [-1,1]) {
    const x = sign*slot;
    p.box(x+sign*.037,0,.127,.087,1.18,.225,ink,BRASS);
    p.box(x,0,source,.069,.972,.085,copper,BRASS);
    p.box(x,0,.233,.073,.895,.014,ink,BRASS);
    for (const d of [-1,1]) {
      p.box(x+d*.032,0,.239,.006,.929,.009,gold,BRASS);
      p.box(x,d*.48,.164,.135,.055,.166,gold,BRASS);
      p.box(x,d*.528,.15,.119,.041,.185,copper,BRASS);
      p.pin(x,d*.571,.223,.027);
    }
  }

  // Two ground-glass discs. The faces are slightly behind the planes
  // where the shadows land, with the shutter leaves just in front.
  for (const sign of [-1,1]) {
    yield;
    const x = sign*offset;
    const light = new Color(sign<0 ? 0xffedbf : 0xd7fff1), edge = new Color(sign<0 ? 0xc56629 : 0x247881);
    p.grid(64,6,STONE,(u,v)=>{
      const a = tau*u;
      return [[x+aperture*v*Math.cos(a),aperture*v*Math.sin(a),screen-.002],
        light.clone().lerp(edge,v**2.7).multiplyScalar(1.1+.08*Math.sin(a)*v)];
    });
    for (const [r,w,z,c] of [[.664,.086,.026,ink],[.696,.02,.028,copper],[.687,.007,.03,leaf],
      [.64,.013,.037,gold],[.628,.007,.038,leaf]]) {
      p.arc(x,0,z,r,w,c,0,tau,1,BRASS,80);
    }
    for (let i=0;i<72;i++) {
      const length = i%6===0 ? .035 : i%3===0 ? .021 : .011;
      p.arc(x,0,.034,.672-length*.35,length,i%6===0 ? leaf : gold,tau*i/72,.012,1,BRASS,1);
    }
  }

  // The bronze rests on a pin and table. No line or tassel over the
  // casting could survive as an invisible detail in both projections.
  yield;
  p.box(0,-.411,pivot,.646,.042,.127,wood,TIMBER);
  p.box(0,-.393,pivot,.654,.006,.139,leaf,BRASS);
  p.box(0,-.442,pivot,.59,.018,.145,copper,BRASS);
  p.box(0,-.461,pivot,.537,.012,.15,gold,BRASS);
  p.box(0,-.832,pivot,.632,.044,.147,copper,BRASS);
  for (const sign of [-1,1]) {
    p.turning(.217*sign,-.809,pivot,[[0,.058],[.022,.067],[.056,.047],[.277,.032],
      [.302,.045],[.328,.043],[.343,.073]],gold,'y',BRASS,12);
    for (const [r,w,c] of [[.19,.048,ink],[.171,.009,gold],[.209,.005,leaf]]) {
      p.arc(0,.673*sign,.073,r,w,c);
    }
    p.rosette(sign*.347,.744,.037,.101,gold,8);
    p.arc(sign*.347,.744,.035,.099,.006,copper);
    for (let i=0;i<24;i++) p.arc(0,.673*sign,.079,.19,i%3 ? .009 : .017,gold,tau*i/24,.036,1,BRASS,1);
  }
  p.rosette(0,.673,.085,.165,gold,12);
  p.rosette(0,.673,.091,.097,leaf,6);
  p.pin(0,.673,.104,.034);
  return p;
}

// A blade covers the part of the disc beyond its straight edge and
// short of the next blade's edge. The equations below clip that overlap
// to the round window. No new geometry or texture is allocated in motion.
function shutter(assembly: ReturnType<typeof mechanism>, sign: number) {
  const leaves = new Cabinet();
  const count = 12, spread = tau/count, steps = [0,.011,.027,.064,.376,.688,1], rows = 7;
  for (let i=0;i<count;i++) {
    leaves.grid(steps.length-1,rows,BRASS,(u,v)=>{
      const base = i%2 ? patina : 0x275b5e;
      const k = Math.round(u*(steps.length-1));
      const c = k===0 ? ink : k===1 ? copper : k===2 ? gold : base;
      return [[0,0,0],tint(c,(.51+.37*v+.28*Math.cos(v*6.3+i*.48))*(k===3?.27:k===4?1.36:1))];
    });
  }
  const iris = assembly.part(sign<0 ? 'West iris' : 'East iris',leaves,sign*offset,0,screen+.002);
  const positions = iris.geometry.getAttribute('position');
  if ('setUsage' in positions) positions.setUsage(DynamicDrawUsage);
  const lens = new Cabinet();
  const color = sign<0 ? 0xffc55e : 0x89e2d5;
  lens.box(0,0,screen+(slot+offset)/slope,.007,castingHeight+.118,.078,color);
  lens.box(-sign*.035,0,.241,.031,.84,.004,color);
  lens.box(-sign*.035,0,.244,.009,.84,.004,0xffefca);
  const lamp = assembly.part(sign<0 ? 'Amber lamp' : 'Green lamp',lens,-sign*(slot-.035));
  let previous = -1;
  return (open: number)=>{
    if (open === previous) return;
    previous = open;
    iris.visible = open<1;
    lamp.visible = open>0;
    lamp.scale.y = open;
    if (!iris.visible) return;
    const distance = open*aperture;
    const angle = Math.acos(distance/.682);
    let index = 0;
    for (let i=0;i<count;i++) for (let row=0;row<=rows;row++) {
      const r = distance+(aperture-distance)*(row/rows)**2;
      const half = r===0 ? Math.PI/2 : Math.acos(distance/r);
      const start = i*spread+angle-half, width = Math.min(spread,2*half);
      for (const step of steps) {
        const a = start+step*width;
        positions.setXYZ(index++,sign*r*Math.cos(a),r*Math.sin(a),0);
      }
    }
    positions.needsUpdate = true;
    if (!iris.geometry.boundingSphere?.radius) {
      iris.geometry.computeBoundingBox();
      iris.geometry.computeBoundingSphere();
    }
  };
}

function wallShadow() {
  const p = new Contact();
  const row = [[-1.31,0],[-1.205,.26],[-1.07,.8],[1.01,.81],[1.099,.19],[1.15,0]];
  const column = [[-2.045,0],[-1.941,.27],[-1.76,.68],[1.756,.71],[1.872,.24],[1.936,0]];
  p.grid(5,5,(u,v)=>{
    const [x,a] = column[Math.round(u*5)], [y,b] = row[Math.round(v*5)];
    return [[x,y,.001],a*b];
  });
  return p;
}

function* assemble(assembly: ReturnType<typeof mechanism>) {
  const {part} = assembly;
  part('Cabinet • walnut and enamel',yield* housing());
  yield;
  part('Cabinet • shade',wallShadow());
  const left = shutter(assembly,-1), right = shutter(assembly,1);
  yield;
  const tilt = yield* makeBronzeCasting(assembly);
  const dial = new Cabinet();
  dial.arc(0,0,0,.094,.096,patina);
  dial.rosette(0,0,.007,.124,copper,6);
  dial.box(0,.044,.017,.02,.199,.024,leaf,BRASS);
  dial.pin(0,0,.035,.044);
  dial.pin(0,.124,.043,.025);
  const crank = part('Turn indicator',dial,0,-.673,.143);
  function sample(horse:number, vessel:number, turn:number) {
    left(horse);
    right(vessel);
    tilt(turn,horse,vessel);
    crank.rotation.z = -.91+1.82*turn;
  }
  return sample;
}

// The gallery becomes resident about 40 m before this wall can be seen
// on foot. Spread the CPU work over that approach. A jump straight to the
// cabinet finishes the same job before the first visible frame.
export function makeBronze(defer = false) {
  const assembly = mechanism();
  const job = assemble(assembly);
  type Controls = (horse:number,vessel:number,turn:number)=>void;
  let state: IteratorResult<void,Controls> = {done:false,value:undefined};
  function prepare() {
    if (!state.done) state = job.next();
    return state.done;
  }
  function sample(horse:number,vessel:number,turn:number) {
    while (!state.done) state = job.next();
    state.value(horse,vessel,turn);
  }
  if (!defer) sample(1,0,0);
  return {group:assembly.group,dispose:assembly.dispose,prepare,sample};
}

const stops = [[1,0,0],[0,1,0],[1,1,0],[1,1,1]] as const;
function ease(t: number, reduced: boolean) {
  if (reduced) return t>=.5 ? 1 : 0;
  const x = Math.max(0,Math.min(1,t));
  return x*x*(3-2*x);
}

// On the tour the guide's audio clock also drives the shutters. Visitors
// can take over, interrupt a move or play the same sequence as four stills.
export function createBronzePlayback() {
  let left = 1, right = 0, turn = 0;
  let fromLeft = 1, fromRight = 0, fromTurn = 0;
  let progress = 1, step = 0, manual = false;
  return {
    get step() {return step;},
    get left() {return left;},
    get right() {return right;},
    get turn() {return turn;},
    get manual() {return manual;},
    restart() {
      left = progress = 1;
      right = turn = step = 0;
      manual = false;
    },
    advance() {
      if (progress<1) {
        [left,right,turn] = stops[step];
        progress = 1;
        return;
      }
      fromLeft = left;
      fromRight = right;
      fromTurn = turn;
      step = (step+1)%stops.length;
      manual = true;
      progress = 0;
    },
    tick(dt:number, reduced:boolean, tourSeconds?:number) {
      if (!manual && tourSeconds !== undefined) {
        const switchLamp = ease((tourSeconds-8)/3,reduced);
        const reveal = ease((tourSeconds-19)/3,reduced);
        left = 1-switchLamp+reveal;
        right = switchLamp;
        turn = 0;
        step = reveal>0 ? 2 : switchLamp>0 ? 1 : 0;
        return (switchLamp>0 && switchLamp<1) || (reveal>0 && reveal<1);
      }
      if (progress>=1) return false;
      progress = reduced ? 1 : Math.min(1,progress+dt/(step===3 ? 1.85 : 1.26));
      const t = ease(progress,false);
      const [h,v,r] = stops[step];
      left = fromLeft*(1-t)+h*t;
      right = fromRight*(1-t)+v*t;
      turn = fromTurn*(1-t)+r*t;
      return progress<1;
    },
  };
}
