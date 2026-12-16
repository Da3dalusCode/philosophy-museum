import {Box3, DynamicDrawUsage, MathUtils, Sphere, Vector3, type Float32BufferAttribute} from 'three';
import {BRASS} from './museumAtriumSurface';
import type {mechanism} from './museumInstrumentCabinet';
import {gilt, ground, ink, ivory, red, Relief, run} from './museumZenoRelief';

type Part = ReturnType<typeof mechanism>['part'];
const dark = 0x44251d, line = 0xd78745, garnet = 0x87291e;
const tau = Math.PI*2, thigh = .235, shin = .233, upper = .174;

// Original cut silhouettes. Fine incisions in the black slip reveal the
// clay beneath, including the curls, eye, sandals and folds of the chiton.
function torso(p: Relief) {
  p.cut(.178,ink,[[-.066,.009],[-.057,.084],[-.079,.181],[-.078,.232],[-.053,.269],
    [-.008,.288],[.003,.317],[-.012,.361],[-.005,.405],[.064,.416],[.08,.394],[.095,.389],
    [.102,.362],[.119,.34],[.104,.337],[.103,.324],[.098,.32],[.1,.309],[.086,.298],
    [.053,.301],[.057,.283],[.097,.256],[.112,.224],[.103,.191],[.073,.126],[.061,.066],[.084,.002]]);
  p.cut(.179,line,[[.056,.302],[.077,.29],[.087,.275],[.065,.286]]);
  p.stroke(.18,line,.004,[[.084,.35],[.067,.339],[.06,.32],[.039,.311]]);
  p.stroke(.18,line,.003,[[.1,.324],[.086,.323]]);
  p.cut(.181,ivory,[[.059,.358],[.073,.365],[.092,.361],[.076,.352]]);
  p.disc(.08,.358,.182,.0046,.005,ink,0,10);
  p.stroke(.181,line,.004,[[.054,.367],[.077,.377],[.094,.373]]);
  p.disc(.018,.348,.181,.013,.02,line);
  p.disc(.021,.348,.182,.01,.015,ink);
  p.arc(.021,.348,.183,.006,.003,line,0,tau*.7,1.4,0,12);
  p.disc(.029,.4,.183,.08,.06,ink);
  for (let i=0;i<11;i++) {
    const a = .2+i*.38, x = .027+.071*Math.cos(a), y = .396+.059*Math.sin(a);
    p.disc(x,y,.184,.022,.022,ink,0,12);
    p.arc(x,y,.185,.011,.003,line,a,tau*.71,1,0,10);
  }
  p.stroke(.186,gilt,.012,[[-.044,.372],[.012,.388],[.081,.395],[.103,.394]],BRASS);
  p.stroke(.187,red,.005,[[-.045,.373],[.011,.39],[.081,.397],[.103,.396]]);
  // Diagonal cloak, narrow waist sash and flared skirt.
  p.cut(.19,garnet,[[-.068,.249],[-.046,.273],[-.009,.272],[.068,.14],[.053,.055],
    [-.059,.055],[-.057,.109],[-.089,.181]]);
  p.cut(.191,red,[[-.047,.264],[.061,.139],[.049,.104],[.005,.172],[-.007,.17],[-.054,.219]]);
  p.cut(.192,ink,[[-.071,.214],[.05,.09],[-.02,.136],[.015,.093],[-.063,.141]]);
  p.stroke(.193,gilt,.006,[[-.016,.271],[.076,.14]]);
  p.stroke(.194,line,.005,[[.044,.257],[.069,.243],[.081,.218],[.104,.203]]);
  p.stroke(.194,line,.004,[[.052,.236],[.068,.215],[.069,.177]]);
  p.cut(.203,ink,[[-.068,.067],[.064,.066],[.084,.01],[.123,-.051],[.025,-.085],
    [-.073,-.083],[-.159,-.05],[-.112,-.01]]);
  p.cut(.204,garnet,[[-.063,.051],[.062,.051],[.107,-.044],[.022,-.072],[-.074,-.068],
    [-.137,-.045],[-.096,-.01]]);
  for (let j=-2;j<=2;j++) {
    const x = .024*j, hem = -.014+.049*j;
    p.cut(.205,red,[[x,.043],[hem,-.058+.004*j*j],[hem+.017,-.058+.004*j*j]]);
  }
  p.stroke(.206,gilt,.006,[[-.147,-.046],[-.073,-.074],[.022,-.077],[.112,-.047]],BRASS);
  p.stroke(.207,gilt,.019,[[-.065,.059],[.068,.062]],BRASS);
  p.stroke(.208,ink,.005,[[-.065,.059],[.068,.062]]);
  p.disc(.036,.061,.209,.016,.016,ivory,BRASS);
}

function ribbon(p: Relief) {
  p.cut(.172,garnet,[[0,.01],[-.08,-.016],[-.14,-.007],[-.222,.043],[-.166,-.02],[-.09,-.04],[0,-.014]]);
  p.cut(.173,red,[[0,0],[-.109,-.029],[-.154,-.08],[-.225,-.082],[-.166,-.102],[-.126,-.095],[-.095,-.058]]);
  p.stroke(.174,ivory,.004,[[-.012,-.005],[-.076,-.024],[-.136,-.016],[-.18,.014]]);
}

function arm(p: Relief, near: boolean, forearm: boolean) {
  const z = (near ? .22 : .151) + (forearm ? .008 : 0);
  const color = near ? ink : dark;
  if (!forearm) {
    p.cut(z,color,[[-.044,.008],[-.038,.032],[-.01,.046],[.016,.042],[.041,.022],[.044,-.002],
      [.033,-.046],[.037,-.088],[.02,-.15],[.019,-.185],[-.019,-.193],
      [-.027,-.161],[-.039,-.09],[-.031,-.062],[-.044,-.034]]);
    p.stroke(z+.001,line,.005,[[.021,.008],[.009,-.027],[.019,-.078],[.011,-.121]]);
    p.stroke(z+.002,gilt,.011,[[-.039,-.054],[.033,-.059]],BRASS);
    p.disc(0,0,z+.003,.012,.012,gilt,BRASS);
    p.disc(0,0,z+.004,.006,.006,color);
  } else {
    p.cut(z,color,[[-.021,.008],[0,.022],[.018,.012],[.031,-.038],[.015,-.128],
      [.028,-.151],[.03,-.181],[.013,-.202],[-.015,-.195],[-.025,-.161],[-.014,-.133],
      [-.028,-.058],[-.03,-.018]]);
    p.stroke(z+.001,line,.004,[[-.013,-.023],[-.016,-.055],[-.006,-.122]]);
    p.stroke(z+.002,gilt,.009,[[-.016,-.13],[.015,-.127]],BRASS);
    p.stroke(z+.002,line,.003,[[.019,-.153],[.007,-.167],[-.009,-.166]]);
    p.stroke(z+.002,line,.003,[[-.008,-.179],[.02,-.183]]);
    p.disc(0,0,z+.003,.008,.008,gilt,BRASS,12);
  }
}

function leg(p: Relief, near: boolean, lower: boolean) {
  const z = (near ? .183 : .137) + (lower ? .007 : 0);
  const color = near ? ink : dark;
  if (!lower) {
    p.cut(z,color,[[-.061,.01],[-.052,.043],[.036,.043],[.063,.01],[.074,-.046],[.069,-.115],[.037,-.193],
      [.032,-.231],[.02,-.251],[-.013,-.26],[-.034,-.229],[-.038,-.175],[-.058,-.12],[-.073,-.039]]);
    p.stroke(z+.001,line,.005,[[.046,-.047],[.055,-.086],[.049,-.12],[.021,-.185],[.02,-.205]]);
    p.stroke(z+.002,line,.004,[[-.047,-.059],[-.034,-.101],[-.009,-.141],[-.014,-.19]]);
  } else {
    p.cut(z,color,[[-.028,.016],[.004,.033],[.028,.015],[.032,-.016],[.017,-.055],[.012,-.159],
      [.018,-.234],[-.016,-.242],[-.022,-.181],[-.047,-.11],[-.051,-.072],[-.025,-.027]]);
    p.stroke(z+.001,line,.005,[[-.019,-.05],[-.032,-.092],[-.019,-.133]]);
    p.stroke(z+.002,line,.003,[[.011,-.029],[.002,-.088],[.001,-.16]]);
    p.stroke(z+.002,gilt,.005,[[-.021,-.171],[.013,-.19],[-.018,-.207],[.016,-.217]],BRASS);
    p.disc(0,0,z+.003,.014,.014,gilt,BRASS);
    p.disc(0,0,z+.004,.008,.008,color);
  }
}

function sandal(p: Relief, near: boolean) {
  const z = near ? .198 : .151;
  p.cut(z,near ? ink : dark,[[-.018,.018],[.012,.02],[.064,-.008],[.102,-.015],[.111,-.022],
    [.108,-.031],[-.032,-.031],[-.037,-.015]]);
  p.stroke(z+.001,gilt,.005,[[-.017,.005],[.016,.001],[.056,-.024],[.073,-.011]],BRASS);
  p.stroke(z+.002,gilt,.006,[[-.032,-.032],[.108,-.032]],BRASS);
}

// One stance and one swing per revolution. The front of the sandal is
// fixed during push-off. The heel passes behind the knee during recovery.
const cycles = 2.5, stride = run/cycles;
function stanceX(t: number, tilt: number) {
  const pivot = tilt > 0 ? -.032 : .108;
  return (.205-t)*stride + pivot*(1-Math.cos(tilt)) - .035*Math.sin(tilt);
}
function stanceY(tilt: number) {
  return .035*Math.cos(tilt) - (tilt>0 ? -.032 : .108)*Math.sin(tilt);
}
const swing = [
  [.41,stanceX(.41,-.68),stanceY(-.68),-.68],
  [.55,-.286,.239,-1.1],
  [.66,-.188,.258,-.96],
  [.795,.018,.182,-.54],
  [.898,.192,.103,-.025],
  [1,stanceX(0,.13),stanceY(.13),.13],
];
function tangent(j: number, channel: number) {
  if (!j || j===swing.length-1) return channel===1 ? -stride : 0;
  return (swing[j+1][channel]-swing[j-1][channel])/(swing[j+1][0]-swing[j-1][0]);
}
function flight(t: number, channel: number) {
  let i = 0;
  while (i<swing.length-2 && swing[i+1][0]<t) i++;
  const a = swing[i], b = swing[i+1], h = b[0]-a[0], u = (t-a[0])/h;
  return a[channel]+(b[channel]-a[channel])*u*u*(3-2*u)
    + h*u*(1-u)*((1-u)*tangent(i,channel)-u*tangent(i+1,channel));
}

export function makeRunner(part: Part) {
  const p = new Relief();
  // A rigid transform per leaf. Write only the moving positions. The
  // triangulation, colours and shader are unchanged throughout the run.
  function leaf(draw: (p: Relief) => void) {
    const begin = p.count*3;
    draw(p);
    const end = p.count*3;
    return (x: number,y: number,angle: number) => {
      const c = Math.cos(angle), s = Math.sin(angle);
      for (let i=begin;i<end;i+=3) {
        position.array[i] = x + shape[i]*c - shape[i+1]*s;
        position.array[i+1] = y + shape[i]*s + shape[i+1]*c;
      }
    };
  }
  const trunk = leaf(torso), tie = leaf(ribbon);
  const sides = [false,true].map(near => ({
    thigh: leaf(p => leg(p,near,false)), shin: leaf(p => leg(p,near,true)), shoe: leaf(p => sandal(p,near)),
    upper: leaf(p => arm(p,near,false)), forearm: leaf(p => arm(p,near,true)),
  }));
  const athlete = part('Zeno · runner',p);
  const {geometry} = athlete;
  // The bounds must include the whole sweep of the arms, feet and ribbon.
  geometry.boundingBox = new Box3(new Vector3(-.41,-.505,.13),new Vector3(.46,.5,.24));
  geometry.boundingSphere = geometry.boundingBox.getBoundingSphere(new Sphere());
  const position = geometry.getAttribute('position') as Float32BufferAttribute;
  position.setUsage(DynamicDrawUsage);
  const shape = position.array.slice();
  return (progress: number) => {
    const cycle = .855+progress*cycles;
    const height = .443-.028*Math.cos(2*tau*(cycle-.205));
    const lean = -.181+.028*Math.cos(tau*cycle);
    const c = Math.cos(lean), s = Math.sin(lean);
    athlete.position.set(run*(progress-.5),ground+height,0);
    trunk(0,0,lean);
    tie(-.043*c-.374*s,-.043*s+.374*c,lean+.155*Math.sin(2*tau*cycle));
    for (let i=0;i<2;i++) {
      const plates = sides[i], t = (cycle+i*.5)%1;
      const angle = t<.41 ? .13*(1-MathUtils.smoothstep(t,0,.08))-.68*MathUtils.smoothstep(t,.24,.41) : flight(t,3);
      const x = t<.41 ? stanceX(t,angle) : flight(t,1), y = (t<.41 ? stanceY(angle) : flight(t,2))-height;
      const d = Math.hypot(x,y);
      const knee = Math.atan2(x,-y)+Math.acos(Math.min(1,(d*d+thigh*thigh-shin*shin)/(2*thigh*d)));
      const kx = thigh*Math.sin(knee), ky = -thigh*Math.cos(knee);
      plates.thigh(0,0,knee);
      plates.shin(kx,ky,Math.atan2(x-kx,ky-y));
      plates.shoe(x,y,angle);
      const reach = -Math.cos(tau*(t+.075));
      const armAngle = -.18+.94*reach;
      const sx = .005*c-.25*s, sy = .005*s+.25*c;
      plates.upper(sx,sy,armAngle);
      plates.forearm(sx+upper*Math.sin(armAngle),sy-upper*Math.cos(armAngle),armAngle+1.46+.12*reach);
    }
    position.needsUpdate = true;
  };
}
