import {BRASS, STONE, tint} from './museumAtriumSurface';
import {Goldwork} from './museumTreePortraits';
import {gold, gilt, tau} from './museumRidgeCraft';

const copper=0x8b452b, bronze=0xa06438, plum=0x35142c, violet=0x4d255a;
export const jointY=-.805;

// Tapered, slightly twisted gold tendril. The ridgeline catches one
// continuous highlight between the bronze flanks.
function tendril(p:Goldwork,z:number,w:number,steps:number,
  point:(t:number)=>[number,number], color=gold) {
  p.grid(steps,4,BRASS,(u,v)=>{
    const [x,y]=point(u);
    const [a,b]=point(u+.0001);
    const scale=(2*v-1)*w*(1-.843*u)/Math.hypot(a-x,b-y);
    return [[x+(b-y)*scale,y-(a-x)*scale,z+.014*Math.sin(Math.PI*v)],
      tint(color,[.23,.69,1.62,.88,.34][Math.round(v*4)])];
  });
}

function halo(p:Goldwork) {
  // Deep blue enamel and rings of chased bronze under the moving tree.
  p.turning(0,.102,.001,[[0,1.432],[.018,1.47],[.031,1.47],[.04,1.443],[.04,1.354]],bronze,'z',BRASS,84);
  p.grid(76,6,STONE,(u,v)=>{
    const a=tau*u,x=1.408*Math.cos(a)*v,y=1.408*Math.sin(a)*v;
    return [[x,y+.102,.028],tint(0x213260,.35+1.18*(1-v*v)+.22*y)];
  });
  for(const [r,w,col] of [[1.449,.013,gilt],[1.408,.064,plum],[1.368,.012,gold],[1.331,.004,gilt]]) {
    p.arc(0,.102,.043,r,w,col,0,tau,1,BRASS,96);
  }
  for(let i=0;i<72;i++) {
    const a=tau*i/72;
    const x=Math.cos(a), y=Math.sin(a);
    p.quad([1.39*x,.102+1.39*y,.044],[1.408*x-.037*y,.102+1.408*y+.037*x,.044],
      [1.43*x,.102+1.43*y,.044],[1.408*x+.037*y,.102+1.408*y-.037*x,.044],i%3?bronze:gilt);
  }
  // The ring of laurel is open to the wall between the leaves.
  for(const side of [-1,1]) {
    for(let i=0;i<20;i++) {
      const a=-1.15+i*.132, x=side*Math.cos(a),y=Math.sin(a);
      const dx=-side*Math.sin(a),dy=Math.cos(a);
      p.leaf(x*1.434,.102+y*1.434,.021,.192*x+.188*dx,.192*y+.188*dy,.197,gold,BRASS);
      p.leaf(x*1.458,.102+y*1.458,.027,.14*x+.147*dx,.14*y+.147*dy,.106,i%3?0xc17536:0x2a8880,BRASS);
      p.leaf(x*1.451,.102+y*1.451,.036,.059*x+.19*dx,.059*y+.19*dy,.14,0xffdc81,BRASS);
      p.oval(1.474*x,.102+y*1.474,.046,.024,.024,i%4 ? 0xffcf77:0xc83846,9);
    }
  }
  // A small rising sun and a scattering of inlaid stars.
  p.rosette(0,1.571,.062,.171,gold,13);
  p.oval(0,1.571,.068,.062,.062,plum);
  p.pin(0,1.571,.072,.046);
  for(let i=1;i<84;i++) {
    const a=i*2.39996,r=1.282*Math.sqrt(i/84);
    const x=r*Math.cos(a),y=.102+r*Math.sin(a);
    if (i%5===0) p.star(x,y,.033,.023+i%7*.003,0xf2d3a0);
    else p.oval(x,y,.033,.008,.008,i%3?0xb7cee3:0xb58c72,6);
  }
  for(const side of [-1,1]) {
    const x=side*.87;
    p.arc(x,.84,.034,.192,.008,0xc8935a);
    p.arc(x,.84,.035,.167,.003,gilt);
    if (side<0) {
      p.oval(x,.84,.036,.135,.135,0xffe5b0,27);
      p.oval(x+.053,.876,.037,.12,.12,0x202d56,27);
      p.star(x+.049,.871,.038,.054,gilt);
    } else {
      p.rosette(x,.84,.036,.152,gold,12);
      p.oval(x,.84,.045,.074,.074,0xffe39a);
    }
  }
}

function roots(p:Goldwork) {
  // Plinth, pierced roots and the shared axle of the three living branches.
  p.box(0,-1.347,.047,1.613,.307,.086,plum,STONE);
  for(const [y,width,h,col] of [[-1.52,1.638,.056,bronze],[-1.476,1.739,.04,gilt],[-1.184,1.692,.067,copper],[-1.15,1.819,.022,gilt]]) {
    p.box(0,y,.073,width,h,.117,col,BRASS);
  }
  for(const side of [-1,1]) {
    const x=side*.696;
    p.rosette(x,-1.337,.144,.109,gold,10);
    p.pin(x,-1.337,.151,.033);
    for(let i=0;i<8;i++) {
      p.leaf(side*(.035+i*.099),-1.525,.057,side*.106,-.127+.008*i,.212,i%2?gold:bronze,BRASS);
    }
    // A double volute reaches around the lower half of the night sky.
    tendril(p,.048,.067,26,t=>{
      const a=t*4.87-2.46,r=.649*(1-t)+.074*t;
      return [side*(.897+Math.cos(a)*r),-.869+.646*Math.sin(a)*r];
    });
    for(let i=0;i<6;i++) {
      const a=-1.66+i*.253;
      p.leaf(side*(.924+.404*Math.cos(a)),-.891+.286*Math.sin(a),.042,
        side*(.138+.097*Math.cos(a)),.201*Math.sin(a),.203,i%2 ? gold : 0x399390,BRASS);
    }
    tendril(p,.06,.054,16,t=>[side*(.052+.16*Math.sin(t*Math.PI)+.29*t),-.776-.385*t]);
    for(let i=0;i<4;i++) {
      p.leaf(0,-.858,.067+i*.004,side*(.678-.112*i),-.207-.023*i,.12,i%2?gold:bronze,BRASS);
    }
    p.oval(side*.945,-.809,.075,.063,.063,copper);
    p.pin(side*.945,-.809,.08,.043);
  }
  p.rosette(0,-1.542,.083,.163,gold,12);
  p.oval(0,-1.553,.102,.071,.071,plum,16);
  p.pin(0,-1.552,.108,.053);
  p.scroll('ANIMAL',0,-1.336,.123,1.126,.302,plum,.144);
  p.turning(0,-1.153,.099,[[0,.085],[.055,.097],[.124,.062],[.231,.072],[.277,.101]],gold,'y',BRASS,14);
  p.oval(0,jointY,.133,.204,.204,copper,28);
  p.arc(0,jointY,.139,.197,.015,gold);
  p.oval(0,jointY,.141,.172,.172,plum,28);
  p.arc(0,jointY,.142,.164,.005,gilt);
}

export function treeFrame() {
  const p=new Goldwork();
  halo(p);
  roots(p);
  return p;
}

export function axle() {
  const p=new Goldwork();
  for(let i=0;i<14;i++) {
    const a=tau*i/14;
    p.leaf(0,0,0,.153*Math.cos(a),.153*Math.sin(a),.104,i%2 ? gold:gilt,BRASS);
  }
  p.oval(0,0,.006,.071,.071,0x672341);
  p.arc(0,0,.009,.068,.011,gilt);
  p.star(0,0,.01,.046,gilt);
  p.oval(0,.109,.009,.022,.022,0xc32336);
  p.oval(-.004,.117,.01,.008,.007,gilt);
  return p;
}

export function branch(bend:number) {
  const p=new Goldwork();
  const curve=(t:number)=>bend*Math.sin(t*tau);
  tendril(p,0,.061,24,t=>[curve(t),t]);
  for(let i=0;i<5;i++) {
    const t=.2+i*.129;
    for(const side of [-1,1]) {
      const x=curve(t), width=.176-.011*i, height=.132-.01*i;
      p.leaf(x,t,.002,side*width,height,.22,i%2?gold:0xf9d88f,BRASS);
      p.leaf(x,t,.006,side*width*.82,height*.82,.119,i%2?0x387578:0xa45425,BRASS);
      p.oval(x+side*.083,t+.011,.014,.019,.012,i%2?0xd56e45:gilt,8);
    }
  }
  return p;
}

export function branchLabels(nature:boolean) {
  const p=new Goldwork();
  for(const side of [-1,1]){
    const x=.819*side;
    const col=side<0 ? violet:0x833021;
    // Both answers attach directly to the dog, leaving a gap between
    // the fork of the argument and the two portraits below it.
    if (nature) tendril(p,0,.031,18,t=>[side*t*.688,.142*(1-t)-.12*Math.sin(t*Math.PI)]);
    else tendril(p,0,.038,18,t=>[side*t*.852,.14*Math.sin(t*Math.PI)]);
    p.scroll(nature ? (side<0 ? 'REASON':'INSTINCT') : (side<0 ? 'ASLEEP':'AWAKE'),x,0,.017,1.016,.207,col,.097);
  }
  if (nature) {
    p.arc(0,.061,.022,.077,.017,gold);
    p.oval(0,.061,.024,.067,.067,plum);
    p.title('?',0,.06,.032,.084);
  }
  return p;
}

// Three entirely new paths grow from the same hinge that carried the
// portraits. Paw tracks are punched into a silver inlay along each road.
export function ways() {
  const p=new Goldwork();
  for(const side of [-1,0,1]) {
    const path=(t:number):[number,number]=> [
      side*(.87*t-.067*Math.sin(t*tau)),t*(side ? .945 : 1.208),
    ];
    tendril(p,0,.071,22,path,0x98b2c1);
    for(let i=0;i<7;i++) {
      const [x,y]=path(.264+i*.101);
      const xx=x+(i%2?.016:-.016);
      p.oval(xx,y,.017,.016,.013,gilt,8);
      for(let j=-1;j<2;j++) p.oval(xx+j*.014,y+.021-.004*Math.abs(j),.017,.006,.008,gilt,6);
    }
    const [x,y]=path(1);
    p.oval(x,y,.02,.181,.181,0x152941,24);
    p.arc(x,y,.023,.178,.015,gold);
    p.arc(x,y,.024,.153,.005,gilt);
    p.star(x,y,.025,.088,0xffdd92);
  }
  return p;
}

export function barred() {
  const p=new Goldwork();
  p.oval(0,0,0,.147,.147,0xa6311e,22);
  for(const side of [-1,1]) p.line(-.073,side*.073,.073,-side*.073,.004,.028,gilt);
  return p;
}
