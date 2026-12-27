import {section,type Work,type Point,abs,PI,tau,cos,sin,mix,bell,shade,blend,BRASS,TIMBER,STONE,SKY,gold,gilt,bronze,ivory,umber,lamp} from './craft';
import {spandrels} from './spandrels';
import {sides} from '../../../data/museum/museumAuditorium';

const centre=1.40, stretch=1.416;
const polar=(a:number,r:number,y:number):Point=>[r*cos(a),y,centre+r*stretch*sin(a)];

// The pendentives have a rectangular springing line and an elliptical
// crown. The cove behind the cornice washes the carved plaster above it.
function pendentives(s:Work) {
  const corner=(a:number)=>Math.min(13.78/abs(cos(a)),18.75/stretch/abs(sin(a)));
  for(const side of sides){
    for(const [y,w,h,c,m] of [[13.51,.42,.63,umber,TIMBER],[13.82,.59,.27,bronze,BRASS],
      [13.99,.66,.122,gilt,BRASS],[14.12,.79,.19,0x783919,TIMBER],[14.23,.89,.063,gilt,BRASS]]){
      s.box((13.76-w/2)*side,y,centre,w,h,37.5,c,m);
      s.box(0,y,centre+(18.75-w/2)*side,27.48,h,w,c,m);
    }
    for(let i=-12;i<=12;i++){
      const z=centre+i*1.435;
      s.box(13.346*side,13.427,z,.38,.64,.26,bronze,BRASS);
      s.box(13.167*side,13.79,z,.18,.186,.41,gilt,BRASS);
      s.ball(13.018*side,13.545,z,.075,lamp,0,8);
    }
  }
  // Hide the mitres behind a continuous structural closure.
  s.box(0,16.11,-20.85,27.54,.34,10.02,umber,TIMBER);
  s.box(0,15.43,22.65,27.56,.38,6.52,umber,TIMBER);
  s.grid(320,18,STONE,(u,v)=>{
    const a=tau*u,r=mix(11.76,corner(a)+.14,v);
    const light=(.18+.52*sin(PI*v)**2+.19*bell((v-.14)/.07))*(.81+.19*cos(28*a));
    return [polar(a,r,14.36+.75*sin(PI*v)),shade(0x321814,light)];
  });
}

function cornice(s:Work) {
  // Embedded circular mirrors, rope mouldings and an inner row of lamps.
  const profile=[
    [14.68,11.89,.3],[14.32,11.78,.74],[14.23,11.62,.93],[14.17,11.43,.58],
    [14.055,11.49,.81],[13.89,11.32,1.18],[13.86,11.15,.53],[13.906,11.09,.71],
    [13.927,10.93,.63],[13.817,10.88,1.14],[13.76,10.71,.91],[13.79,10.63,.42],
    [13.83,10.53,.96],[13.87,10.44,.88],[14.003,10.42,1.22],[14.102,10.53,.49],
    [14.205,10.51,.99],[14.29,10.38,.71],[14.32,10.44,.35],[14.93,10.16,.31],
    [14.971,10.11,1.19],[15.05,10.13,.82],[15.092,10.29,.41],[15.184,10.31,.85],
    [15.177,9.93,.78],[15.252,9.89,1.26],[15.304,9.78,1.04],[15.45,9.8,.42],
    [15.494,9.63,1.53],[15.62,9.67,.79],[15.694,9.83,.34],[15.88,9.86,.69],
    [15.99,9.61,.83],[16.012,9.44,1.33],[16.157,9.41,.68],[16.221,9.46,.43],
  ];
  s.grid(240,profile.length-1,BRASS,(u,v)=>{
    const [y,r,k]=profile[Math.round((profile.length-1)*v)];
    const glow=bell((y-15.217)/.312);
    return [polar(tau*u,r,y),shade(blend(gold,ivory,.72*glow),k*(.89+.136*sin(12*tau*u)+1.87*glow))];
  });
}

// The architectonic profile is continuous. Repeat just one bevelled
// mirror, glass bead and lamp so each only travels to the GPU once.
function reflectors() {
  const around=(n:number,r:number,h:number,delta=0)=>Array.from({length:n},(_,k)=>{
    const a=(k+delta)*tau/n,[x,y,z]=polar(a,r,h);
    return {x,y,z,yaw:Math.atan2(-stretch*cos(a),-sin(a))};
  });
  return [
    section('Cornice mirrors',s=>{
      s.inFrame((u,v,w)=>[u,v*.88-w*.474,v*.474+w*.88],()=>{
        s.ring(0,0,.028,.288,.09,gilt,18);
        s.ring(0,0,.04,.207,.034,bronze,18);
        s.grid(16,3,STONE,(u,v)=>[[.204*v*cos(tau*u),.204*v*sin(tau*u),.049+.048*(1-v*v)],shade(0xffebbd,1.39-v*.68)]);
      });
    },around(60,10.23,14.625)),
    section('Cornice pendants',s=>{
      s.ball(0,0,0,.118,gilt,BRASS,6,1.63);
      for(const side of sides) {
        s.leaf(.04*side,0,.033,PI/2+side*.824,.275,.067,gilt,side*.56);
        s.leaf(.04*side,0,.033,-PI/2+side*.824,.235,.058,gold,-side*.81);
      }
    },around(60,10.24,14.619,.5)),
    section('Bead moulding',s=>s.ball(0,0,0,.081,gilt,BRASS,6),around(120,10.73,13.796)),
    section('Ring lamps',s=>s.ball(0,0,0,.094,0xfff2cf,0,8,1.29),around(240,9.916,15.164)),
  ];
}

const dome=(a:number,t:number,lift=0):Point=>polar(a,9.49*cos(t*PI/2),16.15+5.37*sin(t*PI/2)-lift);

function fresco(s:Work) {
  // A painted firmament, with the bands of an armillary sphere in gold leaf.
  s.grid(240,60,SKY,(u,v)=>{
    const a=tau*u;
    const light=.75+.68*bell(v/.11)+.32*bell((v-.75)/.19)+.15*cos(a*12)*bell((v-.23)/.33);
    return [dome(a,v),shade(0xffe6d6,light)];
  });
  for(const [t,r,c] of [[.029,.064,gilt],[.062,.026,bronze],[.276,.033,gold],[.691,.042,gilt],[.71,.089,bronze]])
    s.sweep(u=>dome(tau*u,t,.05),r,c,144);
  for(let k=0;k<12;k++){
    const a=tau*k/12;
    s.sweep(u=>dome(a,.69*u,.069),.065,gold,30);
    for(const side of sides) {
      s.sweep(u=>dome(a+side*.027*(1-u),.075+.54*u,.066),.02,gilt,20);
      s.sweep(u=>dome(a+side*.263*u,.281-.145*sin(u*PI/2),.053),.046,gilt,22);
      for(let i=0;i<7;i++){
        const u=i/7;
        s.sweep(t=>dome(a+side*(u*.261+t*.031),.27-.148*sin(u*PI/2)-.053*t,.083),.021,gold,3,BRASS,4);
      }
    }
    // Asterisms with eight alternating long and short rays.
    for(const t of [.228,.369]){
      const b=a+PI/12,r=t>.3?.28:.12;
      for(let i=0;i<8;i++){
        const c=tau*i/8,w=r*(i%2?.48:1);
        s.rod(dome(b,t,.07),dome(b+cos(c)*w*.117,t+sin(c)*w*.091,.07),.025,gilt);
      }
      s.ball(...dome(b,t,.101),r*.25,lamp,0,6);
    }
    for(let j=0;j<10;j++){
      const a1=a+.035+.431*abs(cos(k*68.2+j*2.195));
      const t=.421+.216*sin(j*58.4+k*39.1);
      s.ball(...dome(a1,t,.052),.014+.024*abs(sin(j+k*12.66)),gilt,BRASS,5);
    }
  }
}

export function cupola() {
  return [
    section('Pendentives',pendentives),
    section('Gilt cornice',cornice),
    ...reflectors(),
    ...spandrels(),
    section('Cupola',fresco),
  ];
}
