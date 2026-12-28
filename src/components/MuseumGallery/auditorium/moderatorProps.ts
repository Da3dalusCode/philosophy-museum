import {DoubleSide,Float32BufferAttribute,Mesh,MeshBasicMaterial,PlaneGeometry,Vector3,type Object3D} from 'three';
import {sides,stageY} from '../../../data/museum/museumAuditorium';
import {BRASS,LEATHER,TIMBER,Work,bronze,gilt,gold,ivory,night,oak,umber,PI,tau,sin,cos,shade} from './craft';
import {houseFinish} from './finish';
import type {HouseLighting} from './houseLighting';

export const deskMark={u:.36,v:-19.05};

// A lower bureau distinguishes the chair from the two lecterns. Its top
// and seat are measured from the same origin as the seated take.
function bureau(s:Work,chair:Work) {
  for(const side of sides){
    for(const z of [-.145,.201]){
      chair.turn(side*.227,0,z,[[0,.021],[.07,.028],[.35,.032],[.415,.041]],umber,TIMBER);
    }
    chair.box(side*.24,.715,-.21,.041,.652,.052,umber,TIMBER);
    chair.ball(side*.24,1.05,-.21,.031,gold);
    const x=side*.755;
    for(const z of [.305,.805]){
      s.turn(x,0,z,[[0,.055],[.04,.058],[.052,.043],[.087,.034],[.57,.057],[.594,.064],[.71,.066]],oak,TIMBER);
      for(const y of [.052,.57])s.turn(x,y,z,[[0,.051],[.012,.064],[.022,.054]],gold);
    }
    s.box(x,.61,.553,.12,.20,.55,umber,TIMBER);
    s.box(side*.413,.426,.827,.659,.443,.041,oak,TIMBER);
    s.framePanel(side*.413,.426,.852,.598,.412,.017,bronze);
  }
  chair.box(0,.411,.012,.526,.067,.468,night,LEATHER);
  chair.box(0,.806,-.212,.461,.428,.045,night,LEATHER);
  s.box(0,.409,.766,1.49,.487,.056,umber,TIMBER);
  s.box(0,.415,.855,.97,.423,.052,night,LEATHER);
  s.framePanel(0,.415,.883,.928,.377,.009,gold);
  // A balance, flanked by the sun and moon on the gallery lecterns.
  s.ball(0,.548,.899,.016,gilt);
  s.rod([-.19,.512,.897],[.19,.512,.897],.006,gilt);
  s.rod([0,.307,.897],[0,.54,.897],.008,gilt);
  s.rod([-.073,.31,.897],[.073,.31,.897],.008,gilt);
  for(const side of sides){
    const x=.174*side;
    for(const d of sides)s.rod([x,.512,.897],[x+.073*d,.392,.897],.003,gold);
    s.grid(20,3,BRASS,(u,v)=>[[x+.073*cos(u*PI),.392-.052*sin(u*PI)*v,.898],shade(gilt,.75+.5*v)]);
    s.leaf(.275*side,.402,.889,side===1?.62:PI-.62,.151,.023,bronze);
  }
  s.box(0,.668,.557,1.643,.103,.586,umber,TIMBER);
  s.box(0,.716,.557,1.768,.068,.622,oak,TIMBER);
  s.box(0,.748,.557,1.775,.017,.627,gold,BRASS);
  s.box(0,.766,.557,1.738,.021,.608,night,LEATHER);
  // Notes stay between the resting hands, short of the microphone base.
  s.box(0,.779,.441,.295,.005,.294,0x681d28,LEATHER);
  s.box(0,.785,.441,.274,.007,.281,ivory,TIMBER);
  for(let i=0;i<7;i++)s.box(0,.789,.529-i*.023,i===6?.128:.214,.001,.003,umber,TIMBER);
  s.rod([-.095,.794,.29],[.046,.794,.308],.005,gold);
  s.turn(.356,.777,.696,[[0,.075],[.012,.074],[.021,.042],[.038,.02]],bronze);
  s.sweep(t=>[.356-.159*t*t,.808+.301*sin(PI*t*.5),.696-.314*t*t],.012,0x262129,14);
  s.rod([.21,1.108,.415],[.181,1.11,.374],.023,gilt);
  s.rod([.204,1.108,.405],[.153,1.11,.334],.019,0x191825);
  s.ball(.153,1.11,.334,.038,0x181723,BRASS,12);
}

export function moderatorDesk(lights?:HouseLighting) {
  const s=new Work();
  const chair=new Work();
  s.at(deskMark.u,stageY,deskMark.v,0,()=>chair.at(deskMark.u,stageY,deskMark.v,0,()=>bureau(s,chair)));
  const desk=new Mesh(s.geometry(),houseFinish({value:1},lights));
  desk.name='Moderatorâ€™s writing desk';
  // Bake the chair shadow and the four table feet into one soft patch.
  const plane=new PlaneGeometry(2.72,2,48,36);
  const p=plane.getAttribute('position'),colors=[];
  for(let i=0;i<p.count;i++){
    const x=Math.abs(p.getX(i)),z=.4-p.getY(i);
    const shade=.38*Math.exp(-3*x*x-5*(z-.42)**2);
    const foot=Math.hypot(x-.755,Math.abs(z-.555)-.25);
    colors.push(.005,.003,.002,shade+.61*Math.exp(-100*foot*foot));
  }
  plane.setAttribute('color',new Float32BufferAttribute(colors,4));
  const shadow=new Mesh(plane,new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));
  shadow.rotation.x=-PI/2;
  shadow.position.set(deskMark.u,stageY+.002,deskMark.v+.4);
  const seat=new Mesh(chair.geometry(),desk.material);
  seat.name='Moderatorâ€™s chair';
  desk.add(shadow,seat);
  desk.userData.seat=seat;
  return desk;
}

// The shaft sits across the curled fingers. Its head rises along the
// thumb side (+Z in the local frame of the right hand).
export function microphone(hand:Object3D) {
  const s=new Work();
  s.turn(0,0,0,[[-.109,.004],[-.106,.017],[.052,.017],[.076,.021],[.085,.023],[.109,.021]],0x18161b);
  s.turn(0,0,0,[[-.099,.018],[-.093,.018]],gold);
  s.turn(0,0,0,[[.067,.021],[.074,.022],[.085,.023]],gilt);
  s.ball(0,.124,0,.037,0x5a5353,BRASS,16,1.12);
  for(let i=-4;i<=4;i++){
    const r=.0375*Math.sqrt(1-(.18*i)**2);
    s.sweep(t=>[r*cos(t*tau),.124+.0075*i,r*sin(t*tau)],i?.001:.0024,i?0x383741:gilt,20);
  }
  const mic=new Mesh(s.geometry(),new MeshBasicMaterial({vertexColors:true,side:DoubleSide,toneMapped:false}));
  mic.name='Wireless microphone';
  mic.position.set(.0564,.0452,-.008);
  mic.quaternion.setFromUnitVectors(new Vector3(0,1,0),new Vector3(.2,.1,1).normalize());
  hand.add(mic);
  return mic;
}
