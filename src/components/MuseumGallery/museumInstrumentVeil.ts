import {Color} from 'three';
import {BRASS, STONE, TIMBER, tint} from './museumAtriumSurface';
import {Cabinet, mechanism} from './museumInstrumentMechanisms';

const gold = 0xe7b770, light = 0xffdc96, dark = 0x142631;
const bronze = 0x845531, stone = 0xe4bc87, red = 0xaf4227;
const lanes = [-.68,0,.68];

function gable(p: Cabinet, x: number,y: number,z: number,w: number,h: number) {
  p.quad([x-w,y,z],[x+w,y,z],[x,y+h,z],[x,y+h,z],red,0xed8450,STONE);
  for (const side of [-1,1]) {
    p.quad([x,y+h,z+.001],[x+side*w,y,z+.001],[x+side*w,y+.021,z+.001],
      [x,y+h+.021,z+.001],bronze,light,BRASS);
  }
}

function school(p: Cabinet) {
  p.box(0,.545,.077,.737,.309,.043,stone,STONE);
  p.box(0,.497,.103,.105,.19,.014,bronze,TIMBER);
  for (const side of [-1,1]) {
    for (const x of [.177,.291]) {
      p.box(side*x,.548,.103,.072,.107,.012,dark);
      p.box(side*x,.544,.11,.006,.098,.005,stone);
      p.box(side*x,.555,.11,.068,.006,.005,stone);
    }
    p.box(side*.099,.521,.122,.033,.256,.045,0xffe2a5,STONE);
  }
  for (let i=0;i<3;i++) p.box(0,.352+i*.021,.132,.402-i*.034,.021,.043,stone,STONE);
  gable(p,0,.669,.133,.415,.087);
  p.box(0,.774,.099,.133,.157,.044,stone,STONE);
  gable(p,0,.808,.148,.108,.052);
  p.turning(0,.773,.138,[[0,.036],[.011,.036],[.011,0]],dark,'z');
  p.box(0,.783,.152,.004,.024,.003,light);
  p.box(.008,.775,.152,.018,.004,.003,light);
}

export function makeVeil() {
  const {group,part,dispose} = mechanism();
  const p = new Cabinet();
  p.box(0,0,.026,2.226,1.928,.05,dark,TIMBER);
  p.grid(12,8,STONE,(u,v) => [[2.06*(u-.5),.303+.598*v,.052],
    new Color(0xffcb80).lerp(new Color(0x3a7282),v)]);
  p.box(0,-.59,.059,2.06,.615,.015,0x315647,STONE);
  p.box(0,.376,.063,2.06,.149,.016,0x566f53,STONE);
  school(p);
  for (const side of [-1,1]) {
    for (let i=0;i<5;i++) {
      const x = side*(.46+i*.124), h = .145+.091*Math.sin(i*2)**2;
      p.box(x,.495,.089,.016,.165,.022,bronze);
      p.turning(x,.492,.092,[[0,.045],[.04,.061],[.104,.048],[h,.002]],0x427961,'y',STONE,12);
    }
    // The river branches separate three islands on the near bank.
    p.box(side*.34,-.594,.072,.083,.598,.006,0x256078,STONE);
    for (let i=0;i<12;i++) {
      p.box(side*.34+.015*Math.cos(7*i),-.327-i*.046,.076,.027,.005,.001,0x70acab);
    }
  }
  p.box(0,.348,.087,1.505,.058,.019,stone,STONE);
  p.grid(24,8,STONE,(u,v) => [[2.06*(u-.5),.614*(v-.5),.069],
    new Color(0x256078).lerp(new Color(0x5fa8ab),v)]);
  for (let i=0;i<103;i++) {
    const x = .933*Math.sin(i*5.416), y = .27*Math.sin(i*1.826);
    p.box(x,y,.071,.033+.053*Math.cos(i*.43)**2,.006,.002,i%3 ? 0x91c1b4 : 0x235063);
  }
  for (const x of lanes) {
    // The same houses and the same destination. Only access varies.
    p.box(x,-.348,.087,.289,.058,.019,stone,STONE);
    p.box(x,-.518,.087,.072,.28,.01,stone,STONE);
    p.box(x,-.668,.089,.342,.196,.049,stone,STONE);
    p.box(x,-.712,.12,.07,.124,.024,bronze,TIMBER);
    p.box(x+.102,-.52,.089,.043,.133,.041,red,STONE);
    gable(p,x,-.576,.126,.204,.122);
    for (const side of [-1,1]) {
      p.box(x+side*.104,-.668,.119,.071,.067,.024,dark);
      p.box(x+side*.104,-.668,.132,.008,.065,.006,gold);
      p.box(x+side*.104,-.665,.132,.078,.006,.006,gold);
      p.box(x+side*.121,-.543,.086,.054,.14,.026,0x415f39,STONE);
    }
    p.pin(x,-.524,.129,.024);
    if (x>0) {
      for (let i=0;i<6;i++) {
        p.turning(x+.05*Math.sin(i*3.9),-.272+i*.108,.074,
          [[0,.041],[.023,.039],[.029,0]],stone,'z',STONE,8);
      }
      continue;
    }
    for (let i=0;i<15;i++) {
      if (x<0 && i>4 && i<11) continue;
      p.box(x,(i-7)*.043,.106,.22,.04,.042,tint(0xb87b46,i%2 ? 1 : .89),TIMBER);
    }
    for (const side of [-1,1]) {
      const rail = x+side*.107;
      for (const end of [-1,1]) {
        const length = x<0 ? .195 : .336;
        p.box(rail,end*(.336-length/2),.134,.017,length,.019,light,BRASS);
        p.pin(rail,end*.32,.145,.023);
      }
    }
  }
  // Timber shell and gilt roller housings, all clear of the landscape.
  for (const side of [-1,1]) {
    p.box(side*1.069,0,.115,.093,1.912,.179,bronze,TIMBER);
    p.box(side*1.033,0,.207,.015,1.89,.011,gold,BRASS);
    p.box(0,side*.925,.115,2.204,.074,.18,bronze,TIMBER);
    p.box(0,side*.896,.208,2.156,.015,.011,gold,BRASS);
    for (const edge of [-1,1]) p.pin(side*1.069,edge*.925,.207,.023);
    p.box(side*.34,0,.151,.017,.652,.079,bronze,BRASS);
  }
  p.box(0,.317,.182,2.059,.039,.053,bronze,BRASS);
  p.box(0,.307,.211,2.061,.01,.012,light,BRASS);
  part('Rawls · three crossings',p);
  const blinds = lanes.map(x => {
    const blind = new Cabinet();
    blind.box(0,-.322,0,.664,.644,.014,0x25413f,BRASS);
    for (let i=0;i<23;i++) {
      blind.box(0,-.012-i*.027,.009,.661,.022,.006,tint(0xa57241,.78+i*.015),BRASS);
    }
    for (const side of [-1,1]) blind.box(side*.286,-.312,.013,.009,.626,.01,gold,BRASS);
    blind.box(0,-.631,.012,.661,.022,.019,light,BRASS);
    // Identical suspended scales on the three closed shutters.
    blind.box(0,-.325,.013,.014,.257,.007,light);
    blind.box(0,-.245,.013,.377,.014,.007,light);
    blind.box(0,-.453,.013,.179,.019,.007,light);
    for (const side of [-1,1]) {
      const a = side*.148;
      for (const sign of [-1,1]) {
        const b = a+sign*.072;
        blind.quad([a,-.24,.017],[a+.008,-.24,.017],[b+.008,-.367,.017],[b,-.367,.017],light);
      }
      blind.grid(20,1,0,(u,v) => [[a+.074*Math.cos(Math.PI*u),-.364-.052*v*Math.sin(Math.PI*u),.018],light]);
    }
    blind.pin(0,-.245,.018,.026);
    const shutter = part('Veil',blind,x,.314,.168);
    const points = shutter.geometry.getAttribute('position');
    const rest = Float32Array.from({length:points.count},(_,i) => points.getY(i));
    return {shutter,points,rest};
  });
  function sample(time: number) {
    for (let i=0;i<3;i++) {
      const t = Math.min(1,Math.max(0,(time-2.9-i*.81)/1.61));
      const {shutter,points,rest} = blinds[i];
      const rise = .644*t*t*(3-2*t);
      if (shutter.position.y === .314+rise) continue;
      shutter.position.y = .314+rise;
      // Retract the slats into the head rail without stretching the
      // engraved scales or creating a separate draw for each slat.
      for (let j=0;j<rest.length;j++) points.setY(j,Math.min(rest[j],-rise));
      points.needsUpdate = true;
    }
  }
  return {group,dispose,sample,duration:6.2};
}
