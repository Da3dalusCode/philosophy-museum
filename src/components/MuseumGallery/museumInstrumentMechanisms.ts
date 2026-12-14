import {Color, DoubleSide, Group, Mesh, MeshBasicMaterial} from 'three';
import {AtriumSurface, atriumFinish, BRASS, STONE, TIMBER, tint} from './museumAtriumSurface';

const tau = Math.PI*2;
const gold = 0xd5a359, brass = 0xb98143, highlight = 0xffda95;
const ebony = 0x261b16, walnut = 0x673924, ink = 0x112224;

// Turned brass and timber share the building's vertex-lit finish. One draw
// per rigid assembly. Profiles run along Y by default and are given in metres.
export class Cabinet extends AtriumSurface {
  turning(x: number, y: number, z: number, profile: [number, number][], color: number,
    axis: 'x'|'y'|'z' = 'y', finish = BRASS, steps = 24) {
    this.grid(steps,profile.length-1,finish,(u,v) => {
      const k = Math.round(v*(profile.length-1));
      const [h,r] = profile[k];
      const dx = r*Math.sin(u*tau), dz = r*Math.cos(u*tau);
      const light = .44 + .34*Math.cos(tau*u+.48) + .19*Math.cos(tau*u*3);
      const flash = finish === BRASS ? .82*Math.max(0,Math.cos(4*tau*u+1.4))**6 : 0;
      const shade = tint(color, .19 + light + flash);
      return [axis === 'x' ? [x+h,y+dx,z+dz] : axis === 'y' ? [x+dx,y+h,z+dz] : [x+dx,y+dz,z+h], shade];
    });
  }

  pin(x: number, y: number, z: number, r: number) {
    this.turning(x,y,z,[[0,r],[r*.3,r],[r*.58,r*.72],[r*.66,0]],gold,'z',BRASS,12);
  }
}

export function mechanism() {
  const group = new Group();
  const material = new MeshBasicMaterial({vertexColors:true, toneMapped:false, side:DoubleSide});
  Object.assign(material,atriumFinish);
  function part(name: string, s: Cabinet, x = 0, y = 0, z = 0) {
    const mesh = new Mesh(s.geometry(),material);
    mesh.name = name;
    mesh.position.set(x,y,z);
    group.add(mesh);
    return mesh;
  }
  function dispose() {
    for (const child of group.children) (child as Mesh).geometry.dispose();
    material.dispose();
  }
  return {group,part,dispose};
}

const bed = .688, radius = .094, halfRun = 1.41;
const felt = 0x257767;
function ball(pigment: number) {
  const s = new Cabinet();
  const enamel = new Color(pigment);
  s.grid(40,28,0,(u,v) => {
    const phi = (v-.5)*Math.PI;
    const x = Math.cos(phi)*Math.sin(tau*u), y = Math.sin(phi), z = Math.cos(phi)*Math.cos(tau*u);
    const key = Math.max(0, -.4*x + .8*y + .44*z);
    const base = tint(enamel,.34+.18*y+.58*key);
    base.lerp(new Color(felt),.16*Math.max(0,-y));
    const spot = Math.max(0,-.29*x+.64*y+.711*z)**88;
    const fill = Math.max(0,.49*x+.55*y+.676*z)**125;
    base.addScalar(.93*spot+.52*fill+.14*(1-Math.abs(z))**4);
    return [[radius*x,radius*(1+y),radius*z],base];
  });
  // A soft, travelling contact patch over the baize. No shadow-map pass.
  s.grid(32,8,0,(u,v) => [[.148*Math.sin(tau*u)*v,.00065,.154*Math.cos(tau*u)*v],
    tint(felt,.07 + .93*Math.sin(v*Math.PI/2)**2)]);
  return s;
}

export const billiardDuration = 9.6;
export function makeBilliards() {
  const {group,part,dispose} = mechanism();
  const s = new Cabinet();
  // A miniature carom table on four turned feet. All feet sit on the
  // existing stone socle, leaving the front rail cantilevered over it.
  for (const side of [-1,1]) {
    for (const z of [-.282,-.028]) {
      const x = 1.29*side;
      s.turning(x,.16,z,[[0,0],[0,.073],[.018,.082],[.055,.075],[.078,.044],[.108,.042],
        [.14,.065],[.208,.082],[.247,.066],[.263,.079],[.285,.082],[.317,.076],[.32,0]],
        walnut,'y',TIMBER);
      for (const y of [.18,.253,.409]) s.turning(x,y,z,[[0,.078],[.009,.082],[.017,.078]],gold);
    }
  }
  s.box(0,.55,-.008,3.12,.18,.684,ebony,TIMBER);
  s.box(0,.55,.336,3.07,.14,.016,walnut,TIMBER);
  for (const y of [.498,.601]) s.box(0,y,.346,3.05,.008,.009,gold,BRASS);
  for (let i=-7;i<=7;i++) {
    if (i) s.pin(i*.193,.55,.347,.013);
  }
  s.box(0,.65,.011,3.27,.074,.758,walnut,TIMBER);
  s.box(0,.629,.015,3.294,.012,.765,brass,BRASS);
  s.grid(24,12,STONE,(u,v) => [[3.08*(u-.5),bed,.61*(v-.5)],
    tint(felt,.99-.37*((2*u-1)**16+(2*v-1)**8))]);
  for (const side of [-1,1]) {
    s.box(side*1.551,.71,0,.094,.125,.62,0x174f43,STONE);
    s.box(side*1.604,.71,0,.065,.14,.65,walnut,TIMBER);
    s.box(side*1.604,.778,0,.073,.012,.647,gold,BRASS);
    s.box(0,.708,side*.311,3.06,.092,.055,0x174f43,STONE);
    s.box(0,.71,side*.361,3.26,.128,.084,walnut,TIMBER);
    s.box(0,.77,side*.401,3.27,.012,.011,highlight,BRASS);
    for (const end of [-1,1]) {
      s.box(end*1.576,.709,side*.362,.137,.151,.101,brass,BRASS);
      s.pin(end*1.576,.71,side*.414,.016);
    }
    for (let i=-7;i<=7;i++) {
      const x = i*.191, z = side*.36;
      s.quad([x-.027,.775,z],[x,.775,z-.015],[x+.027,.775,z],[x,.775,z+.015],0xf3dfb4);
    }
  }
  // A mortise in the baize and a shallow case under the apron house
  // the screen when retracted, even from a low viewing angle.
  s.box(0,.421,.173,1.047,.094,.108,ebony,TIMBER);
  s.box(0,.381,.173,1.057,.009,.116,brass,BRASS);
  s.box(0,bed+.0005,.173,1.01,.002,.034,ink);
  for (const x of [-.505,.505]) s.box(x,.766,.173,.019,.184,.049,brass,BRASS);
  part('Hume · carom table',s);
  const cue = part('Ivory',ball(0xf6e6bc),-halfRun,bed,0);
  const object = part('Red',ball(0xdf3224),radius,bed,0);
  const screen = new Cabinet();
  screen.box(0,-.156,0,.984,.312,.017,brass,BRASS);
  screen.box(0,-.156,.009,.942,.273,.006,ink);
  for (let i=-23;i<=23;i++) screen.box(i*.02,-.156,.012,.012,.255,.005,gold,BRASS);
  for (const y of [-.034,-.277]) screen.box(0,y,.017,.96,.011,.006,highlight,BRASS);
  screen.box(0,-.008,0,.976,.016,.036,highlight,BRASS);
  const shutter = part('Brass shutter',screen,0,bed+.016,.173);

  function sample(time: number) {
    // The two equal masses exchange velocities at contact. The end
    // cushions send the moving ball back for the next demonstration.
    const t = Math.min(4,time*4/billiardDuration);
    // Nearly uniform motion on cloth with a short compression/release
    // at the sprung end stops. The cue ball stops at the very first touch.
    const fraction = t - Math.floor(t);
    const edge = Math.min(fraction,1-fraction), spring = .038;
    const progress = edge < spring ? edge*edge/(2*spring) : edge-spring/2;
    const outward = (fraction < .5 ? 1 : -1) * (1-2*progress/(1-spring));
    const journey = (halfRun-radius)*outward*(Math.floor(t)%2 ? -1 : 1);
    cue.position.x = -radius - Math.max(0,journey);
    object.position.x = radius + Math.max(0,-journey);
    // Two clean contacts, one withheld, then the same motion in the open.
    const aperture = Math.max(0,Math.min(1,(.36-Math.abs(t-2.5))/.18));
    shutter.position.y = bed+.016 + .30*aperture*aperture*(3-2*aperture);
  }
  return {group,dispose,sample,duration:billiardDuration};
}

// A six-note figure written for this demonstration. The second turn of
// the same barrel pauses with the final hammer cocked before its release.
const notes = [293.66,329.63,369.99,440,493.88,587.33];
const interval = .47, revolution = 3.65, hold = 1.42;
const onset = (key: number) => .52+(notes.length-1-key)*interval;
const catchAt = revolution + onset(0) - .16;
const musicDuration = 2*revolution + hold;
const rowX = (i: number) => (i-2.5)*.095;

function pinWheel(radius: number, teeth: number) {
  const s = new Cabinet();
  s.turning(0,0,0,[[-.013,radius-.025],[-.013,radius],[.013,radius],[.013,radius-.025],[-.013,radius-.025]],brass,'z',BRASS,48);
  s.turning(0,0,0,[[-.02,.019],[.023,.023],[.03,0]],highlight,'z');
  for (let i=0; i<teeth; i++) {
    const a = i*tau/teeth;
    const r = radius+.008;
    s.grid(1,1,BRASS,(u,v) => {
      const k = a + (u-.5)*((.017-.006*v)/r);
      const d = radius-.002+v*.017;
      return [[d*Math.sin(k),d*Math.cos(k),.012], v ? highlight : brass];
    });
    if (i % 4 === 0) {
      s.grid(1,1,BRASS,(u,v) => {
        const d = v ? radius-.02 : .015;
        return [[d*Math.sin(a)+.015*(u-.5)*Math.cos(a),d*Math.cos(a)-.015*(u-.5)*Math.sin(a),0],
          u ? gold : 0x98562a];
      });
    }
  }
  return s;
}

export function makeMusicBox() {
  const {group,part,dispose} = mechanism();
  const s = new Cabinet();
  // A wall-mounted walnut case, attached to the right-hand reveal of the
  // manuscript. Keep even the projecting mouldings inside the existing case.
  s.box(0,1.707,-.349,.736,1.412,.146,ebony,TIMBER);
  s.box(0,1.718,-.274,.659,1.343,.012,brass,BRASS);
  s.box(0,1.718,-.265,.634,1.318,.012,ink,STONE);
  for (const y of [1.043,2.37]) {
    s.box(0,y,-.152,.761,.091,.501,walnut,TIMBER);
    s.box(0,y-.042,-.152,.78,.017,.511,brass,BRASS);
    s.box(0,y+.036,-.152,.79,.018,.522,gold,BRASS);
    s.box(0,y,.10,.692,.018,.008,ink,STONE);
    for (let i=-5;i<=5;i++) s.pin(i*.063,y,.104,.007);
  }
  for (const side of [-1,1]) {
    const x = side*.343;
    s.box(x,1.705,-.199,.054,1.29,.233,ebony,TIMBER);
    s.turning(x,1.08,.006,[[0,.044],[.05,.047],[.09,.033],[.13,.04],[.157,.029],[1.075,.029],
      [1.10,.041],[1.14,.035],[1.2,.045],[1.25,.04]],walnut,'y',TIMBER);
    for (const y of [1.14,1.205,1.41,2.045,2.19,2.272]) {
      s.turning(x,y,.006,[[-.018,.034],[-.011,.046],[.011,.046],[.017,.034]],gold);
    }
  }
  // Bearings carry the two interlocking crown wheels back into the case.
  for (const x of [-.052,.143]) {
    s.turning(x,2.198,-.26,[[0,.039],[.024,.039],[.03,.015],[.125,.015]],brass,'z');
  }
  s.box(0,2.04,-.127,.669,.057,.142,walnut,TIMBER);
  s.box(0,2.02,-.049,.662,.014,.017,highlight,BRASS);
  s.box(0,1.404,.011,.666,.066,.061,ebony,TIMBER);
  s.box(0,1.404,.043,.666,.044,.016,brass,BRASS);
  for (let i=0; i<notes.length; i++) {
    const x = rowX(i);
    const top = 2.015, foot = 1.482+i*.015;
    // Six tuned brass tubes, silver ferrules and individual striking arms.
    s.turning(x,foot,-.136,[[0,.025],[.009,.034],[.029,.034],[.032,.030],
      [top-foot-.036,.030],[top-foot-.028,.034],[top-foot,.034]],gold);
    s.turning(x,foot+.021,-.136,[[0,.035],[.016,.035]],0xe2dbc1);
    s.turning(x,1.975,-.136,[[0,.035],[.012,.035]],0xe2dbc1);
    s.pin(x,1.404,.053,.016);
    s.box(x,1.395,-.049,.017,.018,.078,gold,BRASS);
  }
  part('Husserl · musical case',s);
  const barrel = new Cabinet();
  barrel.turning(0,0,0,[[-.329,.027],[-.28,.027],[-.278,.116],[-.266,.122],[.266,.122],
    [.278,.116],[.28,.027],[.329,.027]],0xab743f,'x',BRASS,48);
  for (let i=0; i<=notes.length; i++) {
    const x = (i-3)*.09;
    barrel.turning(x,0,0,[[-.004,.122],[0,.126],[.004,.122]],i%6 ? 0x684124 : highlight,'x');
  }
  for (let i=0; i<notes.length; i++) {
    const phase = tau*onset(i)/revolution;
    const x = rowX(i);
    barrel.grid(10,2,BRASS,(u,v) => {
      const r = .122+.022*v, b = v===1 ? 0 : .014;
      return [[x+b*Math.cos(tau*u),r*Math.cos(phase)-b*Math.sin(phase)*Math.sin(tau*u),
        r*Math.sin(phase)+b*Math.cos(phase)*Math.sin(tau*u)],v ? highlight : brass];
    });
  }
  const rotor = part('Pinned barrel',barrel,0,1.244,-.055);
  const large = part('Wheel',pinWheel(.108,24),-.052,2.198,-.141);
  const small = part('Pinion',pinWheel(.072,16),.143,2.198,-.141);
  const arms = notes.map((_,i) => {
    const arm = new Cabinet();
    arm.turning(0,0,0,[[0,.017],[.035,.017],[.041,.009],[.173,.009],[.18,.015]],0xf4d79a,'y',BRASS,12);
    arm.turning(0,.197,0,[[-.027,0],[-.027,.023],[-.017,.028],[.016,.028],[.027,.023],[.027,0]],0xe2dbc1,'z',BRASS,16);
    arm.pin(0,.197,.027,.016);
    arm.turning(0,.197,.037,[[0,.009],[.005,0]],0x216968,'z',BRASS,12);
    return part('Hammer '+(i+1),arm,rowX(i),1.417,.001);
  });
  function sample(time: number, previous = time) {
    const phase = Math.min(musicDuration,time) - Math.min(hold,Math.max(0,time-catchAt));
    rotor.rotation.x = -tau*phase/revolution;
    large.rotation.z = -rotor.rotation.x;
    small.rotation.z = Math.PI/16 - large.rotation.z*1.5;
    let note = 0;
    for (let i=0; i<arms.length; i++) {
      const beat = onset(i) + (phase >= revolution ? revolution : 0);
      const delta = phase - beat;
      const lift = Math.max(0, Math.min(1, (delta+.41)/.24));
      const drop = Math.max(0, Math.min(1, (delta+.13)/.13));
      const rebound = Math.max(0, Math.min(1,delta/.22));
      arms[i].rotation.x = -.11 + 1.23*lift - 1.51*drop*drop + .28*Math.sin(rebound*Math.PI/2);
      const strike = beat + (beat > catchAt ? hold : 0);
      if (previous < strike && time >= strike && time-strike < .16) note = notes[i];
    }
    return note;
  }
  sample(0);
  return {group,dispose,sample,duration:musicDuration};
}
