import {Color} from 'three';
import {BRASS, STONE, TIMBER, tint, type Point} from './museumAtriumSurface';
import {Cabinet, Contact, mechanism} from './museumInstrumentCabinet';

// A teaching model designed for this room, separate from Bürgi's instrument
// in the photograph. In side elevation a brass eye, measuring screen and
// the two travelling doors share an optical axis at y = 0.
const tau = Math.PI*2;
const gold = 0xdca85a, straw = 0xffe7a9, russet = 0x92532c;
const walnut = 0x482119, ebony = 0x211712, green = 0x1c4946;
const red = 0xdf2d18, vermilion = 0xa1170f;
const eyeX = -1.25, screenX = -.59;
const height = 1.08, near = 1.20, far = 2*near;
const hold = 5.18, duration = 9.1;
const ease = (fraction: number) => {
  const t = Math.min(1,Math.max(0,fraction));
  return t*t*(3-2*t);
};

// Twinned S-scrolls in shallow relief. The revolving sight arm borrows
// the same small curl that visitors can find underneath the photographed arm.
function scroll(s: Cabinet,x: number,y: number,z: number,r: number,sign: number) {
  s.grid(46,3,BRASS,(u,v) => {
    const a = tau*(1.34*u+.25), d = r*(1.07-u*.97)+(v-.5)*.019;
    return [[x+sign*d*Math.cos(a),y+d*Math.sin(a),z+.005*Math.sin(v*Math.PI)],
      tint(gold,.65+.74*Math.sin(v*Math.PI))];
  });
}

// Original painted flats in a miniature theatre. A low skyline and a band
// of receding hills leave the pale brass sight lines clear of the ornament.
function scenery(s: Cabinet) {
  s.grid(24,16,STONE,(u,v) => {
    const sky = new Color(0xa97445).lerp(new Color(0x163f45),ease((v-.12)/.69));
    const edge = (1-.65*(2*u-1)**8)*(1-.47*v**8);
    return [[(u-.5)*3.1,-.62+v*1.36,.047],tint(sky,edge)];
  });
  for (let j=0;j<3;j++) {
    s.grid(78,1,STONE,(u,v) => {
      const top = -.057 -.14*j+.089*Math.cos(16*u+2*j)+.08*Math.sin(32*u+1+j) +
        .029*Math.sin(134*u+7*j);
      return [[(u-.5)*3.07,v ? top : -.60,.055+.006*j],[0x405452,0x273f3e,0x142623][j]];
    });
  }
  // A distant dome and campanile, cut out in silhouette.
  const hue = 0x2a4140;
  s.grid(26,1,STONE,(u,v) => [[.41+Math.cos(Math.PI*u)*.17,
    v ? .067+.164*Math.sin(Math.PI*u) : -.286,.062],hue]);
  s.box(.41,.229,.062,.036,.102,.004,hue);
  s.box(.66,-.018,.062,.073,.511,.004,hue);
  s.box(.66,.223,.062,.094,.026,.004,hue);
  s.quad([.615,.243,.062],[.705,.243,.062],[.66,.389,.062],[.66,.389,.062],hue);
  for (let i=0;i<23;i++) {
    const x = .04+.062*i, t = .12*Math.sin(42*i)+.052*Math.sin(29*i);
    s.box(x,-.245+t*.5,.059,.061,.412+t,.004,0x324745);
  }
  for (const [x,y,w] of [[-.96,.49,.24],[-.82,.584,.19],[.225,.42,.25],[1.08,.34,.27]]) {
    s.grid(20,1,0,(u,v) => [[x+(u-.5)*w*2,y+(v-.5)*.022*(1-(u*2-1)**2),.051],0x69918b]);
  }
}

function casework() {
  const s = new Cabinet();
  s.box(0,-.19,.021,3.305,1.82,.042,ebony,TIMBER);
  scenery(s);
  for (const sign of [-1,1]) {
    // An ebonised column and the gilded ends of the proscenium.
    const x = sign*1.585;
    s.box(x,-.053,.078,.146,1.864,.119,green,TIMBER);
    s.turning(x,-.888,.129,[[0,.081],[.034,.079],[.087,.054],[.18,.071],[.214,.044],
      [.303,.032],[.346,.058],[1.21,.062],[1.305,.041],[1.353,.066],[1.4,.068],
      [1.502,.038],[1.543,.066],[1.636,.074],[1.68,0]],walnut,'y',TIMBER,16);
    for (const y of [-.797,-.563,-.531,.333,.414,.522,.677,.71]) {
      s.turning(x,y,.129,[[-.009,.054],[-.006,.071],[.006,.071],[.009,.054]],gold,'y',BRASS,14);
    }
    for (const u of [-1,0,1]) {
      s.box(x+.041*u,-.093,.19-.017*Math.abs(u),.008,.788,.006,gold,BRASS);
    }
    s.box(sign*1.467,-.05,.117,.016,1.682,.127,russet,BRASS);
    // A folded copper pediment, with small punched gold marks along the edge.
    s.grid(1,1,TIMBER,(u,v) => [[sign*u*1.65,v ? 1.169-u*.398 : .77,.083],v ? green : ebony]);
    for (const [y,w,c] of [[1.176,.072,walnut],[1.196,.014,gold],[1.15,.012,russet]]) {
      s.grid(1,1,BRASS,(u,v) => [[sign*u*1.674,y-u*.393+w*(v-.5),c===walnut ? .177 : .181],c]);
    }
    for (let i=0;i<19;i++) {
      const d=(i+.5)/19;
      s.box(sign*d*1.617,1.09-d*.378,.147,.029,.034,.046,gold,BRASS);
    }
    scroll(s,.288*sign,.935,.142,.094,sign);
    s.arc(sign*.665,.958,.103,.095,.012,gold,Math.PI,Math.PI,1,BRASS,20);
    s.rosette(sign*.51,.94,.136,.058,gold,4);
  }
  s.box(0,.755,.107,3.368,.093,.175,walnut,TIMBER);
  s.box(0,.791,.192,3.38,.016,.023,gold,BRASS);
  s.box(0,.722,.192,3.242,.01,.021,straw,BRASS);
  s.rosette(0,.961,.164,.218,gold,16);
  s.arc(0,.961,.172,.118,.023,gold);
  s.turning(0,.961,.171,[[0,.108],[.008,.092],[.013,.071],[.015,0]],green,'z',STONE,24);
  s.rosette(0,.961,.191,.082,straw,8);
  // A brass rail with a slotted opening. The second door is parked
  // behind the full-depth fascia until the visitor lifts it.
  s.box(0,-.806,.217,3.39,.587,.052,ebony,TIMBER);
  s.box(0,-.815,.245,3.294,.383,.008,walnut,TIMBER);
  s.box(0,-.815,.252,3.221,.313,.01,green,STONE);
  s.box(0,-1.081,.163,3.426,.052,.244,walnut,TIMBER);
  for (const y of [-.527,-.593,-.66,-.968,-1.05]) s.box(0,y,.262,3.356,.018,.025,gold,BRASS);
  for (const sign of [-1,1]) {
    s.arc(sign*1.451,-.814,.258,.122,.011,gold);
    s.rosette(sign*1.451,-.814,.261,.098,straw,12);
    s.pin(sign*1.451,-.814,.263,.023);
    for (let j=0;j<4;j++) {
      const x = sign*(.26+j*.306);
      s.grid(28,2,BRASS,(u,v) => [[x+.24*(u-.5),-.814+.068*(2*v-1)*Math.sin(Math.PI*u),.26],
        v===.5 ? gold : russet]);
      s.arc(x,-.814,.261,.044,.007,straw,0,tau,1,BRASS,18);
      s.pin(x,-.814,.262,.023);
    }
  }
  s.rosette(0,-.814,.261,.142,gold,6);
  s.pin(0,-.814,.262,.03);
  for (let n=0;n<=48;n++) {
    const h = n%4 ? .027 : .053;
    s.box(eyeX+n*.05,-.559,.247,n%4 ? .006 : .012,h,.005,n%4 ? gold : straw);
  }
  return s;
}

function rulerAndEye() {
  const s = new Cabinet();
  // A fixed-height rule. The red image on it changes height in the
  // inverse ratio to the distance between the eye and the moving door.
  s.box(screenX,.012,.171,.35,1.195,.032,ebony,TIMBER);
  s.box(screenX,.012,.193,.315,1.135,.018,0xede2b9,STONE);
  for (const sign of [-1,1]) {
    s.box(screenX+.169*sign,.012,.209,.013,1.184,.019,gold,BRASS);
    for (let i=-12;i<=12;i++) {
      const w = i%3 ? .018 : .038;
      s.box(screenX+sign*(.156-w*.5),.039*i,.203,w,.006,.002,0x634123);
    }
  }
  s.box(screenX,.576,.205,.389,.027,.024,gold,BRASS);
  s.box(screenX,.55,.209,.363,.012,.017,russet,BRASS);
  s.rosette(screenX,.58,.213,.085,gold,6);
  s.pin(screenX,.579,.217,.034);
  s.box(eyeX,-.29,.143,.093,.54,.082,walnut,TIMBER);
  s.turning(eyeX,-.54,.155,[[0,.126],[.048,.123],[.063,.098],[.084,.069],
    [.124,.087],[.145,.047],[.296,.052],[.315,.064],[.36,.04],[.423,.08]],gold,'y',BRASS,16);
  for (const [r,w,z,c] of [[.192,.016,.224,gold],[.178,.006,.226,straw],
    [.087,.173,.225,green],[.137,.009,.228,gold]]) s.arc(eyeX,0,z,r,w,c);
  s.grid(28,2,BRASS,(u,v) => [[eyeX+(2*u-1)*.126,.058*(2*v-1)*Math.sin(Math.PI*u),.235],straw]);
  s.arc(eyeX,0,.236,.027,.054,0x194560,0,tau,1,STONE,26);
  s.arc(eyeX,0,.239,.015,.03,0x0e1720,0,tau,1,0,20);
  s.arc(eyeX-.017,.017,.242,.005,.01,0xffeed9,0,tau,1,0,12);
  for (let i=0;i<32;i++) {
    const a = tau*i/32;
    s.grid(2,1,BRASS,(u,v) => {
      const d = v ? (i%2 ? .217 : .262) : .194;
      const k = a + (u-.5)*(v ? .003 : .137);
      return [[eyeX+d*Math.cos(k),d*Math.sin(k),.222],v ? straw : gold];
    });
  }
  return s;
}

function door() {
  const s = new Cabinet();
  const spring = .281;
  s.box(0,-.129,0,.503,.822,.034,vermilion,TIMBER);
  s.grid(38,1,TIMBER,(u,v) => [[.249*Math.cos(u*Math.PI),spring+v*.248*Math.sin(u*Math.PI),.017],
    v ? red : vermilion]);
  s.arc(0,spring,.028,.238,.036,gold,0,Math.PI,1,BRASS,38);
  s.arc(0,spring,.029,.206,.014,straw,0,Math.PI,1,BRASS,34);
  for (let i=0;i<=8;i++) {
    const a = i*Math.PI/8;
    s.grid(1,1,BRASS,(u,v) => {
      const k = a+(u-.5)*.044, r = v ? .207 : .049;
      return [[r*Math.cos(k),spring+r*Math.sin(k),.029],gold];
    });
  }
  s.rosette(0,spring,.034,.055,straw,10);
  s.box(0,.272,.026,.509,.028,.021,gold,BRASS);
  s.box(0,-.524,.026,.509,.028,.021,gold,BRASS);
  for (const sign of [-1,1]) {
    s.box(sign*.237,-.127,.025,.035,.805,.015,gold,BRASS);
    s.box(sign*.232,-.127,.035,.007,.764,.006,straw,BRASS);
    for (const [h,H] of [[.071,.313],[-.296,.337]]) {
      const x = sign*.105;
      s.box(x,h,.019,.169,H,.008,0x68110e,TIMBER);
      s.box(x,h,.024,.148,H-.018,.008,0xf77c40,TIMBER);
      s.box(x,h,.029,.136,H-.036,.009,red,TIMBER);
      s.box(x,h,.034,.104,H-.074,.007,0xf0431f,TIMBER);
    }
    s.pin(sign*.036,-.113,.039,.019);
  }
  s.box(0,-.124,.028,.009,.765,.009,0x561712);
  s.box(0,.524,.031,.039,.03,.018,gold,BRASS);
  return s;
}

function sight(heavy: boolean) {
  const s = new Cabinet();
  const r = heavy ? .014 : .006;
  s.turning(0,0,0,[[0,r],[1,r]],gold,'x',BRASS,10);
  s.box(.5,.004,r,.996,r*.54,.002,straw);
  return s;
}

function volute() {
  const s = new Cabinet();
  scroll(s,.334,-.098,0,.094,1);
  s.arc(.34,-.018,0,.176,.015,gold,Math.PI,Math.PI,1,BRASS,24);
  return s;
}

function screenImage() {
  const s = new Cabinet();
  s.box(0,-.13,0,.5,.82,.003,vermilion);
  s.grid(18,1,0,(u,v) => [[.25*Math.cos(u*Math.PI),.28+v*.26*Math.sin(u*Math.PI),.002],red]);
  s.box(0,.278,.003,.5,.035,.002,straw);
  s.box(0,-.134,.003,.022,.811,.002,straw);
  return s;
}

export function makePerspective() {
  const {group,part,dispose} = mechanism();
  const shadow = new Contact();
  shadow.grid(26,16,(u,v) => [[(u-.5)*3.586,-1.272+v*2.275,.001],
    .69*(1-(2*u-1)**18)**2*(1-(2*v-1)**12)**2]);
  part('Case shade',shadow);
  part('Berkeley · the red door',casework());
  part('Brass eye',rulerAndEye());
  const moving = part('Door',door(),0,0,.126);
  const half = part('Near door',door(),eyeX+near,0,.123);
  half.scale.setScalar(.5);
  const carriage = new Cabinet();
  carriage.turning(0,0,0,[[-.58,.052],[-.498,.053],[-.47,.032],[-.36,.028],[-.32,.037],
    [-.305,.076],[-.279,.083],[-.266,.124]],gold,'y',BRASS,12);
  const post = part('Lifting post',carriage,eyeX+near,0,.113);
  post.scale.z = .48;
  const upper = part('Upper sight',sight(true),eyeX,0,.219);
  const lower = part('Lower sight',sight(false),eyeX,0,.219);
  const curl = part('Curl',volute(),eyeX,0,.212);
  const image = part('Projected door',screenImage(),screenX,0,.231);
  const pin = new Cabinet();
  pin.turning(0,0,0,[[0,.014],[.062,.014],[.065,.028],[.083,.029],[.088,0]],gold,'z',BRASS,14);
  const stud = part('Hinge',pin,0,height/2,.157);

  function sample(t: number) {
    const d = near + (far-near)*ease((t-.71)/4.1);
    const angle = Math.atan2(height/2,d);
    moving.position.x = stud.position.x = eyeX+d;
    upper.rotation.z = curl.rotation.z = angle;
    lower.rotation.z = -angle;
    upper.scale.x = lower.scale.x = Math.hypot(d,height/2);
    image.scale.setScalar((screenX-eyeX)/d);
    // Lift a half-size door at half the distance, exactly inscribed
    // between the two sight lines. Neither the eye nor the screen moves.
    const up = ease((t-hold)/2.07);
    half.position.y = .819*(up-1);
    post.visible = up > 0;
    post.scale.y = up || .001;
    post.position.y = -.58*(1-up);
    return 0;
  }
  sample(0);
  return {group,dispose,sample,hold,duration,steps:[.7,2.9,hold,6.3,7.5,duration]};
}
