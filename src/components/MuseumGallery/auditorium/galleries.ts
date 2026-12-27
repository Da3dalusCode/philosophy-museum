import {baySpan,bayV,boxBays,boxFloor,houseSeats,sides} from '../../../data/museum/museumAuditorium';
import {type Work,type Point,type Placement,section,quadrants,abs,cos,sin,PI,tau,mix,bell,gold,gilt,bronze,umber,oak,shade,CARPET,BRASS,STONE,TIMBER,DAMASK,VELVET} from './craft';
import {logeLining} from './logeLining';
import {pilaster} from './ornament';
import {aisleWalls,wallFoot} from './aisleWalls';
import {panel} from './upperPanels';
import {logeAisle} from './upperAisles';

const back=13.59,shaft=2.705;
const slope=(boxFloor(baySpan/2,0)-boxFloor(-baySpan/2,0))/baySpan;

// The deep front is the edge beam. A single raked soffit runs underneath
// the boxes, with no second set of scalloped arches or suspended hoods.
function loggia(s:Work,side:number) {
  s.grid(24,10,TIMBER,(u,v)=>{
    const x=baySpan*(u-.5),z=mix(-.09,3.147,v);
    const pool=bell((abs(x)-1.636)/.59)*bell((z-1.89)/.882);
    return [[x,-.567+side*slope*x,z],shade(0x7a4229,.29+.26*sin(PI*v)+.73*pool)];
  });
  const cut=back-11.595;
  s.grid(24,7,VELVET,(u,v)=>{
    const x=baySpan*(u-.5),z=mix(cut,3.219,v);
    const contact=bell((z-2.36)/.311)*(.84-.16*cos(tau*x/.66));
    return [[x,.37+side*slope*x,z],shade(0x581620,.69-.6*contact)];
  });
  s.grid(24,1,TIMBER,(u,v)=>{
    const x=baySpan*(u-.5);
    return [[x,mix(-.57,.37,v)+side*slope*x,cut+.008],umber];
  });
  // The brass thread picks out the mitres of the walnut soffit. Its
  // shadow and the light roses follow the rake, even on the returns.
  s.inFrame((x,y,z)=>[x,-.567+side*slope*x-y,z],()=>{
    const profile=[[0,.001,.17],[.027,.018,.58],[.054,.023,1.38],
      [.072,.014,.46],[.081,.032,1.12],[.133,.039,.36],[.151,.008,.14]];
    s.grid(4,profile.length-1,TIMBER,(u,v)=>{
      const [d,y,q]=profile[Math.round(v*(profile.length-1))];
      return [[(u===0||u>=.75?-1:1)*(2.281-d),y,1.59+(u<.5||u===1?-1:1)*(1.338-d)],shade(oak,q)];
    });
    for(const x of [-1.636,1.636]) {
      s.turn(x,0,1.89,[[0,.259,.33],[.014,.207,.6],[.024,.189,1.17],
        [.018,.162,.31],[.048,.096,.7]],bronze,BRASS,18);
    }
  });
  logeLining(s);
  for(const x of [-1.636,1.636]){
    const y=-.567+x*side*slope;
    s.turn(x,y-.061,1.89,[[0,.056],[.032,.121],[.079,.108]],gold,BRASS,10);
    s.ball(x,y-.052,1.89,.077,0xffd69b,0,8,.52);
  }
}

// One pier covers the half-step at the joint of two adjacent boxes.
// Keep the shaft behind the rail for the view across the nearer lectern.
function boxPier(s:Work) {
  s.box(0,1.93,.08,.56,4.35,.43,umber,TIMBER);
  s.framePanel(0,2.22,.315,.431,3.04,.04,bronze);
  s.box(0,.12,2.39,.181,1.87,.55,0x571523,DAMASK);
  s.box(0,1.066,2.39,.205,.054,.55,gold,BRASS);
  // Step the beam over the raised aisle. The concealed half nests in
  // the lower ceiling, while the front keeps the original spring line.
  s.box(0,4.36,1.043,.4,.63,2.05,umber,TIMBER);
  s.box(0,4.082,1.043,.45,.089,2.05,bronze,BRASS);
  s.box(0,3.99,2.491,.4,.79,.848,umber,TIMBER);
  s.box(0,3.632,2.518,.45,.089,.904,bronze,BRASS);
  // Gather the portières up to the capitals so the view from the
  // standing ledge clears both the fabric and the tiebacks.
  for(const side of sides){
    s.grid(14,10,VELVET,(u,v)=>{
      const gather=sin(PI*v),a=3*tau*u+.61*gather;
      const width=.468+.14*v-.258*gather;
      const x=(.125+.063*cos(a))*Math.min(1,14*(1-u));
      const q=(.69+.23*gather)*(.61+.29*cos(a)+.196*sin(a));
      return [[side*x,2.627+1.042*v,shaft-.046-u*width],shade(0x731623,q*.69)];
    });
    s.rod([side*.185,3.102,shaft-.028],[side*.185,3.181,shaft-.309],.033,gold);
  }
  s.sweep(t=>[.185*cos(PI*t),3.181,shaft-.309-.097*sin(PI*t)],.033,gold,8);

  s.box(0,.054,2.687,.411,1.949,.835,umber,TIMBER);
  s.box(0,.062,3.09,.388,1.79,.153,0x541c19,TIMBER);
  s.framePanel(0,.066,3.171,.32,1.451,.033,gold);
  s.flower(0,.064,3.194,.161,7,gilt);
  for(const side of sides) {
    s.leaf(0,.192*side+.064,3.196,side*PI/2,.44,.075,gold);
    const y=side*.832+.061;
    s.box(0,y,2.761,.456,.139,.916,bronze,BRASS);
    s.box(0,y+.067*side,2.767,.495,.047,.949,gilt,BRASS);
  }
  // Tapered, fluted scagliola between two chased brass collars.
  s.turn(0,.968,shaft,[[0,.226],[.073,.238],[.128,.188],[.199,.201],[.226,.145]],gold);
  s.grid(40,8,STONE,(u,v)=>{
    const a=tau*u,flute=cos(10*a);
    const r=(.149-.014*v+.008*sin(PI*v))*(1+.062*flute);
    const light=(.46+.36*sin(a)+.22*flute)*(.62+.72*sin(PI*v)**.64);
    return [[r*cos(a),1.18+1.63*v,shaft+r*sin(a)],shade(0xb38861,Math.max(.04,light)*(.42+.74*bell((v-.83)/.32)))];
  });
  for(const y of [1.22,2.684])
    s.turn(0,y,shaft,[[0,.145],[.021,.161],[.061,.16],[.077,.135]],gilt);
  s.turn(0,2.746,shaft,[[0,.15],[.16,.154],[.33,.204],[.483,.284],[.517,.28],
    [.546,.249],[.62,.297],[.677,.311],[.73,.267]],bronze);
  for(let i=0;i<8;i++) s.at(0,2.771,shaft,i*PI/4,()=>{
    s.inFrame((x,y,z)=>[x,y,z+.137+.42*y*y],()=>s.leaf(0,0,0,PI/2,.462,.068,gilt,.24));
  });
  s.box(0,3.531,shaft,.644,.199,.804,umber,TIMBER);
  s.box(0,3.464,shaft,.689,.047,.864,gold,BRASS);
}

// A scroll console cantilevers from the wall capital to the outer post.
// The stepped fascia sits on the beam. The pendant hangs from its end.
function consoleBracket(s:Work) {
  const edge=(t:number)=>[.195+2.534*(1-cos(PI*t/2)),-2.014+.924*sin(PI*t/2)];
  s.box(0,-1.212,.122,.772,1.664,.59,umber,TIMBER);
  s.box(0,-2.004,.187,.818,.116,.68,bronze,BRASS);
  s.box(0,-.719,1.484,.395,.433,2.91,umber,TIMBER);
  s.box(0,-.838,1.528,.457,.073,2.97,gold,BRASS);
  s.grid(16,1,TIMBER,(u,v)=>{
    const [z,y]=edge(u);
    return [[mix(-.169,.169,v),y,z],shade(oak,.64-.34*u)];
  });
  for(const side of sides){
    s.grid(16,3,TIMBER,(u,v)=>{
      const [z,y]=edge(u);
      return [[side*.169,mix(y,-.791,v),z],shade(0x763b21,.46+.38*sin(PI*v))];
    });
    for(const [dy,r,c] of [[.015,.066,bronze],[.085,.024,gilt]])
      s.sweep(t=>{const [z,y]=edge(t);return [side*.17,y+dy,z]},r,c,16);
    s.at(.178*side,-1.092,.571,side*PI/2,()=>{
      s.sweep(t=>{
        const a=7.43*t,q=.282-.233*t;
        return [side*q*cos(a),q*sin(a),.036];
      },.041,gold,18,BRASS,5);
      s.leaf(-side*.057,-.144,.02,side===1?2.84:.301,.643,.092,gilt);
    });
  }
}

// The chairs turn towards the stage, but the treads stay square with the
// aisle. Adjacent platforms share a riser. The carpet meets the shoes
// flush, with a narrow brass nosing along the downhill edge.
function bench(s:Work) {
  s.box(0,-.36,0,.73,.672,.66,0x4c1d19,TIMBER);
  s.box(0,-.012,0,.73,.024,.66,0x551525,CARPET);
  s.box(0,-.021,-.331,.729,.013,.009,bronze,BRASS);
}

function footrest(s:Work) {
  s.box(0,-.084,-.464,.402,.053,.185,umber,TIMBER);
  s.box(0,-.058,-.464,.391,.018,.170,0x5c2923,VELVET);
  s.box(0,-.085,-.556,.40,.021,.011,gold,BRASS);
  for(const side of sides)s.rod([side*.17,-.278,-.138],[side*.17,-.097,-.472],.019,bronze,BRASS,6);
}

export function galleries() {
  const seats=houseSeats().filter(p=>p.tier==='box');
  const boxes:Placement[]=[],posts:Placement[]=[],brackets:Placement[]=[];
  for(const side of sides) {
    const yaw=-side*PI/2,x=side*back;
    for(const bay of boxBays){
      const z=bayV(bay);
      for(const k of [0,1])boxes.push({x,y:boxFloor(z,k),z,yaw,light:1.09-.25*k+.08*cos(bay*1.9)});
    }
    for(let i=-3;i<=3;i++){
      const z=baySpan*i;
      if(i===-3||i===0||i===3)for(const k of [0,1])
        posts.push({x,y:boxFloor(z,k),z,yaw,light:1.07-.19*k});
      brackets.push({x,y:boxFloor(z,0),z,yaw});
    }
  }
  return [
    ...aisleWalls(),
    ...sides.flatMap(side=>quadrants('Boxes',s=>loggia(s,side),boxes.filter(p=>side*p.x>0))),
    section('Boxes',bench,seats.map(({u,v,y})=>({x:u,y,z:v}))),
    section('Boxes',footrest,seats.map(({u,v,y,yaw})=>({x:u,y,z:v,yaw}))),
    ...quadrants('Loge partitions',s=>s.inFrame(
      (x,y,z)=>[x,y,z-.52*Math.min(1,Math.max(0,(z-2.0)/.66))],()=>boxPier(s)),posts),
    ...quadrants('Loge brackets',consoleBracket,brackets),
    // Keep each side small enough for 16-bit indices.
    ...sides.map(sign=>section('Arcades',s=>arcade(s,sign))),
  ];
}

// The frieze grows shallower toward the circle. Carry the foot moulding
// along the rake in one sweep, and keep the head level under the cupola.
function frieze(s:Work,side:number) {
  const end=3*baySpan;
  const base=(x:number)=>boxFloor(side*x,1)+3.94;
  const lip=(x:number)=>2.831+.151*(1-cos(tau*x/baySpan));
  s.grid(96,3,TIMBER,(u,v)=>{
    const x=(2*u-1)*end;
    const z=[0,1.99,2.37,2.66][Math.round(3*v)];
    return [[x,base(x)+(v<.5?.222:0),z],shade(oak,.58-.41*abs(2*v-1))];
  });
  s.grid(96,12,DAMASK,(u,v)=>{
    const x=(2*u-1)*end;
    const wash=.57+.37*sin(PI*v)+.25*cos(tau*x/baySpan);
    return [[x,mix(base(x)-.124,14.56,v),2.55],shade(0x742023,wash)];
  });
  const profile=[[0,-.57,.28],[.024,-.03,.36],[.089,.084,.58],[.208,.094,.91],
    [.254,.02,.46],[.376,.066,.73],[.42,-.08,.69],[.42,-.71,.35]];
  s.grid(96,profile.length-1,TIMBER,(u,v)=>{
    const x=(2*u-1)*end,[y,z,q]=profile[Math.round(v*(profile.length-1))];
    return [[x,base(x)+y,lip(x)+z],shade(oak,q)];
  });
  for(const [dy,dz,r,c] of [[.052,.042,.038,gilt],[.221,.08,.052,gold],[.385,.059,.036,gilt]])
    s.sweep(t=>{const x=(2*t-1)*end;return [x,base(x)+dy,lip(x)+dz]},r,c,96);
  s.box(0,13.864,2.633,end*2,.361,.404,umber,TIMBER);
  for(const y of [13.702,13.894])s.box(0,y,2.856,end*2,.071,.113,gold,BRASS);

  for(let i=-3;i<=3;i++){
    const x=i*baySpan,foot=base(x),height=14.54-foot;
    s.box(x,foot+(height+.222)/2,1.35,.357,height-.222,2.68,umber,TIMBER);
    s.box(x,foot+.111,2.43,.357,.222,.54,umber,TIMBER);
    for(const j of sides)s.box(x+j*.133,foot+height/2,2.721,.043,height,.084,gold,BRASS);
  }
  for (const i of boxBays) {
    const x=side*bayV(i),height=13.63-base(x)-.42;
    const y=13.63-.456*height,r=Math.min(.448,height*.264);
    s.ring(x,y,2.577,r*1.11,.049,bronze);
    s.flower(x,y,2.605,r,10);
    for(const j of sides) {
      const swag=(t:number):Point=>[
        x+j*mix(r*.93,2.27,t),
        mix(y,13.535,t)-height*.212*sin(PI*t),
        2.609+.076*sin(PI*t),
      ];
      s.sweep(swag,.033,gilt,15,BRASS,5);
      for(let k=1;k<8;k++){
        const t=k/8,a=swag(t),b=swag(t+.098);
        const angle=Math.atan2(b[1]-a[1],b[0]-a[0])+j*(k%2?.581:-.581);
        s.leaf(...a,angle,Math.min(.27,.262*height),.047,gold,j*.51);
      }
    }
  }
}

function arcade(s:Work,sign:number) {
  const facing=-sign*PI/2;
  s.at(sign*13.67,0,0,facing,()=>{
    s.grid(48,30,STONE,(a,b)=>{
      const v=(a-.5)*52,y=mix(-4.64,17.27,b);
      return [[v,y,0],shade(0x633726,.53+.33*sin(y*2)+.132*cos(2.62*v))];
    });
  });
  for(let k=-3;k<=3;k++){
    const v=k*baySpan,y=wallFoot(v)-.119,e=boxFloor(v,0)-1.97;
    s.at(sign*13.39,y,v,facing,()=>{
      s.box(0,(e-y)*.5,-.121,.88,e-y,.38,umber,TIMBER);
      pilaster(s,e-y,.32);
      for(const x of [-.39,.39])s.box(x,(e-y)*.5,.104,.049,e-y,.136,gold,BRASS);
    });
  }
  s.at(sign*back,0,0,facing,()=>frieze(s,sign));
  for(const tier of [0,1])logeAisle(s,sign,tier);
  // Service passage to the stage runs alongside the proscenium.
  for (const v of [-22.56,-18,-15.63,16.46,20.68,24.39]) {
    panel(s,sign,v);
  }
}
