import {house as h,sides} from '../../../data/museum/museumAuditorium';
import {type Work,type Point,type Section,section,PI,tau,sin,cos,mix,abs,bell,shade,bronze,gilt,gold,oak,umber,lamp,BRASS,TIMBER,DAMASK,CARPET} from './craft';
import {bouquet,parapet,pilaster,relief} from './ornament';
import {plaque} from './lettering';
import {circleStair} from './upperStair';

// A mitred bead sits on the wall. Leave its concealed back open and
// share the corner vertices, including the bevel that catches the light.
function bead(s:Work,x:number,y:number,w:number,h:number,r:number,c:number,finish=BRASS) {
  const profile=[[0,.001,.54],[.28,.031,1.28],[.69,.025,.98],[1,.001,.41]];
  s.grid(4,3,finish,(u,v)=>{
    const [d,z,light]=profile[Math.round(v*3)];
    const left=u===0 || u>=.75, bottom=u<=.25 || u===1;
    return [[x+(left?-1:1)*(w/2-r*d),y+(bottom?-1:1)*(h/2-r*d),z],shade(c,light)];
  });
}

function dado(s:Work,w:number,height:number,count:number) {
  const pitch=w/count;
  s.grid(count*8,14,TIMBER,(u,v)=>{
    const x=(u-.5)*w;
    const diffuse=(.24+.38*sin(PI*v)**.55+.39*bell((v-.7)/.21))*(.31+.73*abs(sin(PI*count*u))**.32);
    const lampLight=bell((height*v-(height-.94)*.71-.42)/.62)*Math.max(0,-sin(PI*count*u))**2;
    return [[x,height*v,0],shade(0x80442a,diffuse+.982*lampLight)];
  });
  for(const y of [.097,.32,height-.22,height-.072]){
    s.box(0,y,.026,w,.111,.05,umber,TIMBER);
    s.box(0,y+.031,.054,w,.019,.022,bronze,BRASS);
  }
  for(let i=0;i<count;i++){
    const x=(i+.5-count/2)*pitch;
    const high=height-.94;
    bead(s,x,height*.52,pitch-.21,high+.09,.049,umber,TIMBER);
    bead(s,x,height*.52,pitch-.341,high-.013,.016,gold);
    s.box(x-pitch*.5+.029,.5*height,.036,.063,height,.07,oak,TIMBER);
    if(i%2===1) {
      s.at(x,high*.71+.42,.021,0,()=>{
        s.box(0,0,.025,.176,.647,.05,bronze,BRASS);
        s.box(0,0,.059,.108,.48,.039,0xffdba3);
        s.box(0,0,.071,.064,.406,.021,lamp);
        for(const side of sides)s.box(0,.246*side,.075,.18,.046,.085,gold,BRASS);
      });
    }
  }
}

function foyer(s:Work) {
  // Closings on the entrance side stop precisely at each jamb.
  for (const [x0,x1] of [[-13.7,h.door-2.17],[h.door+2.17,13.71]]){
    const w=x1-x0;
    s.at((x0+x1)/2,0,25.729,PI,()=>dado(s,w,4.49,Math.round(w/1.72)));
  }
  s.at(-7.73,4.49,25.729,PI,()=>dado(s,11.82,4,6));
  s.at(11.67,4.59,25.648,PI,()=>s.inFrame((x,y,z)=>[-x,y,z],()=>dado(s,3.94,3.9,2)));
  s.at(h.door,3.681,25.632,PI,()=>plaque(s,'GRAND ENTRANCE',4.53,.613));
  // Keep the words in the sightline through the arch. At the long
  // angle from the stage only the ornamental end falls behind the stair.
  s.at(-.53,1.918,25.61,PI,()=>{
    s.box(0,0,-.022,4.16,.871,.184,umber,TIMBER);
    s.at(-.367,0,0,0,()=>plaque(s,'GRAND ENTRANCE',3.23,.705,-1));
    s.inFrame((x,y,z)=>[x,y,.53*z],()=>s.flower(1.701,0,.145,.284,9,gilt));
  });
  // The second turn is to the right for someone approaching the stair.
  s.at(h.opening+.253,3.353,23.708,PI/2,()=>{
    const width=2.537;
    plaque(s,'STALLS',width,.573,1);
    for(const side of sides)
      s.rod([1.043*side,.327,.034],[1.043*side,.768,.034],.027,gilt);
    s.at(0,0,-.031,PI,()=>{
      s.framePanel(0,0,.014,width,.583,.035,bronze);
      for(const side of sides)for(let i=0;i<6;i++)s.leaf((.12+.138*i)*side,-.102,.015,
        PI/2-side*1.062,.394,.079,gold,.44*side);
    });
  });
  s.at(-4.13,2.892,21.866,0,()=>plaque(s,'BOXES',2.87,.692,-1));
  s.at(-6.14,0,21.822,0,()=>{
    dado(s,8.61,5.216,6);
    for (let i=0;i<3;i++){
      const x=-2.8+i*2.85;
      s.flower(x,4.536,.041,.294,8);
    }
  });
}

// The sight of the lit arch at the upper end of the central aisle also
// tells the visitor which way to go from either side of the stage.
function aisleExit(s:Work) {
  const x0=-h.boxSide,x1=h.opening,w=x1-x0,mid=(x0+x1)/2;
  s.at(mid,0,19.01,PI,()=>{
    const curve=(u:number)=>2.78+.695*Math.sqrt(Math.max(0,1-(2*u-1)**2));
    s.grid(56,6,TIMBER,(u,v)=>{
      const x=(u-.5)*w,y=mix(curve(u),4.36,v);
      return [[x,y,0],shade(oak,.54+.49*sin(PI*u))];
    });
    s.grid(56,8,TIMBER,(u,v)=>[[(u-.5)*w,curve(u),-2.67*v],shade(0x643927,.34+.5*sin(PI*v))]);
    for (const [dy,r,c] of [[.011,.074,bronze],[.153,.037,gilt],[.274,.048,gold]]){
      s.sweep(u=>[(u-.5)*w,curve(u)+dy,.054],r,c,56);
    }
    for(const side of sides) {
      s.box(side*(w/2+.05),1.493,.074,.159,2.987,.121,oak,TIMBER);
      s.box(side*(w/2+.031),1.472,.134,.04,2.945,.04,gold,BRASS);
    }
    s.at(0,3.903,.164,0,()=>plaque(s,'EXIT',1.978,.535));
    for(const side of sides)for(let k=0;k<5;k++){
      const x=side*(1.24+k*.317);
      s.ball(x,3.79-.033*k,.119,.061,lamp,0,8);
    }
  });
  for(const side of sides)for(const k of [0,1])s.grid(1,1,BRASS,(u,t)=>{
    const edge=mix(.94+k*.073+u*(k?.012:.032),1+k*.08+(u-.5)*.022,t);
    return [[edge*side,mix(.004,.003,t),mix(h.crown,21.64,t)],gilt];
  });
  // Projecting canopy over the return passage between lobby and house.
  s.box(7.987,3.97,20.223,11.21,.574,2.48,0x542319,TIMBER);
  s.at(7.99,-.056,21.261,PI,()=>dado(s,11.253,3.884,7));
  s.at(-8.499,-.051,18.865,PI,()=>dado(s,10.246,3.899,7));
  s.at(-h.boxSide+.119,.009,20.235,PI/2,()=>dado(s,2.492,3.746,2));
  // Close the narrow face between the turning passage and the stair.
  s.at(-(h.boxSide+h.stairStart)/2,0,h.returnV-.135,PI,()=>{
    s.inFrame((x,y,z)=>[x,y,z*.064],()=>dado(s,h.boxSide-h.stairStart-.07,3.884,1));
  });
  for(let i=0;i<6;i++){
    const x=3.201+i*1.838;
    s.turn(x,3.553,20.12,[[0,.13],[.052,.247],[.175,.271]],gold);
    s.ball(x,3.567,20.12,.12,lamp,0,10,.66);
  }
}

function returns(s:Work) {
  s.at(0,h.box,h.boxFront,PI,()=>{
    // Step the gilded face out over the solid front of the public box.
    const bow=(x:number)=>.139*Math.min(1,Math.max(0,(x-2.106)/.259),Math.max(0,(8.116-x)/.27));
    parapet(s,16.24,bow,64);

    // End stops cover the join where the two galleries turn onto the rail.
    for(const side of sides)s.at(8.483*side,0,.227,0,()=>{
      s.box(0,.063,-.087,1.189,1.14,.287,bronze,BRASS);
      for(const y of [-.486,-.371,.502,.61])s.box(0,y,.021,1.244,.079,.211,gold,BRASS);
      s.flower(0,.065,.102,.404,12,gilt);
      for(let i=0;i<6;i++)s.leaf(-.604*side,.081,.082,side===1?PI+.201-.144*i:-.201+.144*i,1.113-i*.113,.064,gilt,side*.94);
    });

  });
}

// The central arch opens into the stair to the upper circle. A pair
// of blind arches stands to either side of it, framing the two returns.
const bay=(h.stairEnd-.245)/2.5;
const spring=2.144, top=4.165;
const lining=h.returnV+.028;

function arch(s:Work) {
  s.grid(28,18,DAMASK,(u,t)=>{
    const x=(u-.5)*bay,y=.98+t*(top-.98);
    const spill=bell((y-2.58)/.96)*bell(x/1.23);
    const edge=bell((Math.hypot(x,Math.max(0,y-spring))-1.536)/.124);
    return [[x,y,0],shade(0x981d2b,(.21+1.38*spill+.23*sin(u*PI))*(1-.72*edge))];
  });
  // A moulded archivolt, with a shadow between two rolls of gilt.
  const profile=[
    [1.425,.031,.67],[1.452,.078,1.47],[1.49,.068,.63],[1.509,.023,.27],
    [1.607,.027,.51],[1.638,.081,1.04],[1.693,.119,1.28],[1.738,.11,.81],
    [1.768,.069,.56],[1.793,.088,1.05],[1.818,.067,.72],[1.84,.018,.25],
  ];
  s.grid(36,profile.length-1,BRASS,(u,v)=>{
    const i=Math.round(u*36), [r,z,q]=profile[Math.round(v*(profile.length-1))];
    const a=PI*(i-1)/34;
    const x=i===0?r:i===36?-r:r*cos(a),y=i===0||i===36?.93:spring+r*sin(a);
    return [[x,y,z],shade(gilt,q*(.77+.19*cos(a*2.1)))];
  });
  for(const side of sides) {
    const x=1.633*side;
    for(const [dy,w] of [[-.09,.334],[0,.436],[.068,.41]])
      s.box(x,spring+dy,.069,w,.057,.129,dy===0?gilt:bronze,BRASS);
    s.leaf(x*1.04,3.571,.026,side>0?PI-.42:.42,.657,.118,gold,-side*.62);
    s.leaf(x*1.04,3.571,.032,PI/2,.408,.089,gilt,.74*side);
    for(let k=0;k<4;k++) {
      const angle=PI*.5+side*(.37+.27*k);
      s.leaf(1.591*cos(angle),spring+1.591*sin(angle),.053,angle-side*1.69,.368,.043,gilt,.81*side);
    }
  }
  s.flower(0,3.175,.031,.279,9,gilt);
  s.at(0,2.12,.047,0,()=>{
    s.inFrame((x,y,z)=>[x*1.175,y*.91,z*.221],()=>bouquet(s));
  });
  // A small shell where the vault meets its keystone.
  for(let i=-3;i<=3;i++)s.leaf(0,3.574,.103,PI/2+i*.218,.478-.017*abs(i),.063,gilt);
}

function pier(s:Work) {
  s.inFrame((x,y,z)=>[x,y+.947,z*.308+.077],()=>pilaster(s,3.17,.168));
  for(const y of [1.088,3.971])s.box(0,y,.082,.522,.062,.146,bronze,BRASS);
}

function landingArch(s:Work) {
  const radius=(13.56-bay*2.5)/2, rise=1.099;
  const curve=(u:number)=>2.65+rise*sin(PI*u);
  for(const z of [0,-.119])
    s.grid(28,3,TIMBER,(u,v)=>[[radius*cos(PI*u),mix(curve(u),top,v),z],shade(oak,.45+.47*v)]);
  s.grid(28,1,TIMBER,(u,t)=>[[radius*cos(PI*u),curve(u),-.119*t],shade(umber,.6+.48*t)]);
  for(const side of sides)for(const [dy,r,c] of [[.049,.048,gilt],[.173,.084,gold],[.305,.036,gilt]]) {
    s.sweep(a=>[radius*cos(PI*a),2.65+rise*sin(PI*a)+dy,side*.092-.048],r,c,28);
  }
  for(const side of sides){
    s.box(side*1.58,2.737,-.054,.207,.235,.375,bronze,BRASS);
    s.box(side*1.58,2.61,-.054,.245,.076,.419,gold,BRASS);
    for(let k=0;k<3;k++) s.leaf(1.515*side,2.844,.062,PI/2+side*(.081+k*.163),.659,.077,gilt,-.81*side);
  }
  s.turn(0,3.397,0,[[0,.06],[.17,.03],[.26,.16],[.39,.19]],gold);
  s.ball(0,3.26,0,.174,lamp,0,12,1.34);
}

// Paired sprays of laurel, raised off the red field and curved around
// the same rosette that appears on the gallery fronts.
function laurel(s:Work,r:number) {
  for(const side of sides) {
    const stalk=(t:number):Point=>[side*r*(.37+.91*sin(t*1.393)),r*(.078+t*t*1.524),.053];
    s.sweep(stalk,.018*r,gold,12,BRASS,5);
    for(let i=0;i<9;i++) {
      const t=.046+i*.11, a=stalk(t), b=stalk(t+.05);
      const slope=Math.atan2(b[1]-a[1],b[0]-a[0]);
      s.leaf(...a,slope+side*(i%2?.67:-.61),r*(.45-.14*t),.067*r,i%2?gold:gilt,-.64*side);
    }
  }
}

function wall(s:Work) {
  // A suspended two-sided sign is legible along the promenade from
  // either landing. The matching arch identifies the turn from the house.
  const signV=20.18;
  for(const side of sides){
    s.at(0,h.box+3.137,signV,side*PI/2,()=>plaque(s,'UPPER BOXES',1.84,.409,-side));
    s.rod([0,h.box+3.418,signV+side*.76],[0,h.box+3.98,signV+side*.76],.019,gold);
  }
  const left=-h.boxSide,right=13.67;
  s.box((left+right)/2,h.box-.033,(h.boxFront+h.returnV)/2,
    right-left,.066,h.returnV-h.boxFront,0x722130,CARPET);
  s.at(0,h.box,lining,PI,()=>{
    for(const side of sides)s.at(side*(bay*2.5+13.56)/2,0,0,0,()=>landingArch(s));
    for(const y of [3.99,4.09])s.box(0,y,.053,27.06,.055,.157,gold,BRASS);
    s.inFrame((x,y,z)=>[x*.892,y,z],()=>landingArch(s));
    s.at(0,3.018,.142,0,()=>plaque(s,'UPPER BOXES',2.335,.437));
    s.at(11.968,3.018,.134,0,()=>plaque(s,'EXIT',1.548,.437));
  });

  for(const side of sides) {
    const start=side<0?1.43:h.circleStart;
    const end=side<0?h.stairEnd:13.63;
    const w=end-start,x=side*(start+end)/2;
    s.box(x,h.box+2.053,21.754,w,4.106,.108,umber,TIMBER);
    s.at(x,h.box,lining-.161,PI,()=>{
      s.box(0,.495,-.112,w,.997,.22,umber,TIMBER);
      for(const y of [.126,.833,.977])s.box(0,y,.002,w,.054,.008,y===.833?gilt:gold,BRASS);
      const count=side<0?4:6;
      s.inFrame((x,y,z)=>[x,y,z*.19],()=>{
        for(let i=0;i<count;i++)bead(s,w*((i+.5)/count-.5),.475,w/count-.171,.524,.044,bronze);
      });
    });
  }
  // The east return is a recessed end wall. The west opens onto the
  // first flight. Keep its edge clear of the passage into the side boxes.
  s.at(11.968,h.box,21.682,PI,()=>{
    s.grid(18,16,DAMASK,(u,t)=>[[(u-.5)*3.161,1+t*2.76,0],shade(0x952031,.29+.69*sin(u*PI)*sin(t*PI))]);
    s.at(0,1.88,.02,0,()=>plaque(s,'EXIT',1.99,.442,1));
  });
  s.at(-6.225,5.314,21.814,0,()=>dado(s,8.787,3.151,5));
  // This wall faces the descent from the public box.
  s.at(-1.896,6.446,23.707,-PI/2,()=>{
    s.grid(34,20,DAMASK,(u,t)=>{
      const x=(u-.5)*3.998,y=(t-.5)*3.94;
      return [[x,y,0],shade(0x981928,.17+.97*sin(PI*u)*sin(PI*t))];
    });
    for(const [r,w] of [[.739,.101],[.922,.051]])s.ring(0,.165,.054,r,w,gilt);
    s.flower(0,.165,.094,.576,13,gilt);
    s.at(0,-.829,0,0,()=>laurel(s,1.057));
    for(const k of [.13,.289])s.framePanel(0,0,.042,3.973-k,3.918-k,.045,gold);
    s.at(0,-1.273,.047,0,()=>plaque(s,'EXIT',2.013,.597));
  });
  s.box(-1.802,6.424,23.711,.12,4.218,4.051,0x401c14,TIMBER);
}

function stairHead(s:Work) {
  // Frame the wall lamp where the approach turns from the stair.
  const face=-1;
  s.at(-13.541,h.box,24.39,PI/2,()=>{
    s.at(0,3.365,.159,0,()=>plaque(s,'BOXES',2.07,.374,1));
    // The shallow pilaster returns onto the end wall, outside the walk.
    s.at(-face*(24.39-lining),.003,0,0,()=>{
      s.inFrame((x,y,z)=>[x,y,.082*z],()=>pilaster(s,2.581,.152));
    });
    s.grid(22,18,DAMASK,(u,v)=>{
      const spill=bell((u-.5)/.31)*bell((v-.52)/.23);
      return [[(u-.5)*2.54,.17+v*3.764,0],shade(0x8b1827,.33+2.43*spill)];
    });
    s.inFrame((x,y,z)=>[x,y,.113*z],()=>{
      for(const r of [.92,1.117])s.sweep(t=>[r*cos(PI*t),2.548+r*sin(PI*t),.058],r<1?.048:.092,gilt,28);
      for(const side of sides) {
        for(const r of [.92,1.117])s.box(side*r,1.365,.054,r<1?.079:.154,2.426,.143,gold,BRASS);
        s.box(1.017*side,2.543,.066,.364,.103,.158,gilt,BRASS);
      }
      for(const y of [1.741,3.052])s.box(0,y,.089,.486,.057,.094,gold,BRASS);
      s.at(0,.585,0,0,()=>laurel(s,.501));
      s.flower(0,1.006,.067,.297,11,gilt);
    });
  });
}

function landing(s:Work) {
  // The two gold lines on the stair run round the half-turn at the
  // head of the flight, then follow the inside of the velvet rail.
  const start=-h.stairEnd;
  const middle=(h.returnV+25.81)/2;
  const contour=(r:number)=>[
    [start,middle+r],[-11.93-r,middle+r],[-11.93-r,20.326-r],[12.49+r*.48,20.326-r],
    [12.49+r*.48,20.326+r],[-11.93+r,20.326+r],[-11.93+r,middle-r],[start,middle-r],
  ];
  for(const r of [1.069,1.132])s.grid(7,1,BRASS,(u,v)=>{
    const [x,z]=contour(r-.026*v)[Math.round(u*7)];
    return [[x,h.box+.005,z],v?gold:gilt];
  });
}

const repeated=[
  {name:'Promenade arches',draw:arch,copies:[-2,-1,1,2].map(i=>({x:i*bay,y:h.box,z:lining,yaw:PI}))},
  {name:'Promenade piers',draw:pier,copies:[-2.5,-1.5,-.5,.5,1.5,2.5].map(i=>({x:i*bay,y:h.box,z:lining,yaw:PI}))},
  {name:'Circle scrolls',draw:(s:Work)=>s.inFrame((x,y,z)=>[x*.84375,y,z],()=>relief(s)),
    copies:[-1.5,-.5,.5,1.5].map(i=>({x:i*4.05,y:h.box+h.upper,z:h.boxFront,yaw:PI}))},
  {name:'Promenade scrolls',draw:(s:Work)=>s.inFrame((x,y,z)=>[x*.943,y,z],()=>relief(s)),
    copies:[-1,0,1].map(i=>({x:i*4.47,y:h.box,z:h.boxFront-(i<0?.139:0),yaw:PI}))},
];

function joinery(s:Work) {
  foyer(s);
  aisleExit(s);
  returns(s);
  wall(s);
  landing(s);
  stairHead(s);
}

export function promenade():Section[] {
  return [
    section('Promenade',joinery),
    section('Circle stair',circleStair),
    ...repeated.map(({name,draw,copies})=>section(name,draw,copies)),
  ];
}
