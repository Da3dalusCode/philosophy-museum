import {MeshBasicMaterial,DoubleSide} from 'three';
import {house as h,boxBays,baySpan,bayV,boxFloor,sides} from '../../../data/museum/museumAuditorium';
import {type Work,section,PI,abs,mix,sin,bell,shade,bronze,gold,gilt,oak,umber,BRASS,TIMBER,VELVET,DAMASK} from './craft';
import {boxCarving} from './boxCarving';

const half=baySpan/2,end=3*baySpan;
const rise=(boxFloor(half,0)-boxFloor(-half,0))/baySpan;
// Local +x faces the chairs. The convex lower face turns more sharply
// than the elbow rest above it. Both run continuously from box to box.
const turn=(z:number)=>Math.max(0,(z-1.23)/1.17)**1.32;
const lip=(z:number)=>10.425+.006*(z/half)**2;
const top=1.246;
export const boxProfile=[
  [-.815,.48,.23],[-.672,.07,.28],[-.585,-.012,.37],[-.49,-.082,.84],[-.415,-.094,1.01],
  [-.384,.002,.28],[-.343,-.012,.54],[-.31,-.059,1.27],[-.254,-.055,.84],[-.217,0,.36],
  [-.155,0,.63],[.09,0,.79],[.37,0,1.19],[.78,0,.85],[.86,0,.52],[.882,-.044,.83],
  [.926,-.042,1.22],[.948,.012,.51],[.99,.015,.98],
];
export const boxPad=[[-.096,1.089,.41],[-.097,1.122,.6],[-.082,1.135,1.23],
  [-.065,1.165,1.6],[-.02,1.208,1.53],[.014,top,1.29],[.038,1.223,1.03],
  [.048,1.186,.76],[.031,1.164,.46],[.012,1.107,.32]];

export const paneName='Box glazing';
export function guardGlass(){
  const pane=new MeshBasicMaterial({side:DoubleSide,transparent:true,opacity:.054,
    toneMapped:false,depthWrite:false,vertexColors:true});
  pane.forceSinglePass=true;
  return pane;
}

// Above the solid padded parapet, a frameless safety screen without
// mullions, fittings or an opaque handrail in the view of the stage.
function glazing(s:Work,tier:number){
  s.grid(24,4,0,(u,v)=>{
    const z=(u-.5)*baySpan;
    const bounce=.096+.59*bell((u+.16*v-.34)/.064)+.13*(1-sin(PI*v));
    return [[lip(z)-.03,mix(top-.079,2.108+tier*h.seatRiser,v)+rise*z,z],shade(0xc8c4a6,bounce)];
  });
}

// The last few centimetres of each terminal box are on the diagonal
// sightline from the promenade. Mitre the glass into the solid end.
function screenEnds(s:Work,tier:number) {
  for(const side of sides)for(const sign of sides) {
    const z=sign*end,y=boxFloor(z,0);
    s.grid(1,2,0,(u,v)=>[[side*mix(lip(half)-.03,10.61,u),
      y+mix(1.09,2.108+tier*h.seatRiser,v),z],shade(0xc8c4a6,.36)]);
  }
}

// The moulded plaster, gilded carving, swept velvet rest and inner
// upholstery are different faces of the same substantial box front.
function parapet(s:Work,returning:boolean){
  const sweep=(z:number)=>returning?turn(z):0;
  const face=(z:number)=>10.265+.074*(z/half)**2+.255*sweep(z);
  const profile=boxProfile;
  for(const [a,b,c,m] of [[0,2,0x4f2019,TIMBER],[2,9,gold,BRASS],[9,14,0xaa7038,BRASS],[14,18,gilt,BRASS]]){
    s.grid(32,b-a,m,(u,t)=>{
      const z=(u-.5)*baySpan,[y,dx,q]=profile[a+Math.round(t*(b-a))];
      return [[face(z)+dx,y+rise*z,z],shade(c,q)];
    });
  }
  s.inFrame((z,y,d)=>[face(z)-d+.002,y-.155+rise*z,z],()=>boxCarving(s));
  s.grid(32,3,TIMBER,(u,v)=>{
    const z=(u-.5)*baySpan;
    return [[mix(face(z)+.015,lip(z)-.096,v),.99+rise*z+.099*v,z],shade(oak,.39+.42*v)];
  });

  const pad=boxPad;
  s.grid(32,pad.length-1,VELVET,(u,t)=>{
    const z=(u-.5)*baySpan,[dx,y,q]=pad[Math.round(t*(pad.length-1))];
    return [[lip(z)+dx,y+rise*z,z],shade(0x921728,q)];
  });
  s.grid(32,8,DAMASK,(u,v)=>{
    const z=(u-.5)*baySpan;
    return [[lip(z)+.012-.048*sin(v*PI)+.204*sweep(z)*Math.min(1,(1-v)*4),mix(-.696,1.107,v)+rise*z,z],shade(0x751523,.35+.66*sin(PI*v))];
  });
  s.grid(32,1,TIMBER,(u,v)=>{
    const z=(u-.5)*baySpan;
    return [[mix(lip(z)+.012,face(z)+.48,v),mix(-.696,-.815,v)+rise*z,z],umber];
  });
}

// The end bays return to the partition and meet the aisle guard. The
// wider landing beside the last box requires a longer return.
function returns(s:Work,lift:number) {
  for(const sign of sides) {
    const v=sign*end,y=boxFloor(sign*(end-half),0)+h.logeRise;
    const height=1.367+sign*half*rise+lift,x=10.59,last=sign<0?11.53:11.91;
    if(sign<0)s.box(10.47,boxFloor(v,0)+.211,v,.26,1.909,.082,umber,TIMBER);
    s.at(x,y,v,0,()=>{
      const w=last-x;
      s.box(w/2,height/2-.491,0,w,height+.982,.082,umber,TIMBER);
      s.box(w/2,height/2,0,w-.104,height-.133,.101,0x6a1d25,VELVET);
      for(const side of sides)s.framePanel(w/2,height/2,.052*side,w-.161,height-.211,.028,gold);
      s.rod([0,height,0],[w,height,0],.055,oak,TIMBER,9);
      for(const u of [0,w]){
        s.turn(u,0,0,[[0,.051],[height-.061,.051],[height+.046,.067]],bronze);
        s.ball(u,height+.086,0,.064,gilt);
      }
    });
  }
}

export function boxGuards() {
  const levels=[0,1].map(k=>({x:0,y:k*h.upper,z:0}));
  const placements=levels.flatMap(({y})=>boxBays.map(i=>{
    const z=bayV(i);
    return {x:0,y:y+boxFloor(z,0),z};
  }));
  const pair=(s:Work,draw:(s:Work)=>void)=>{
    for(const side of sides)s.inFrame((x,y,z)=>[side*x,y,z],()=>draw(s));
  };
  const last=bayV(boxBays[boxBays.length-1]);
  return [
    ...[false,true].map(returning=>section('Loge rails',
      s=>pair(s,t=>parapet(t,returning)),placements.filter(p=>(p.z===last)===returning))),
    ...levels.flatMap((offset,i)=>{
      const group=placements.slice(i*boxBays.length,(i+1)*boxBays.length);
      const lift=i*h.seatRiser;
      return [
        section('Loge end guards',s=>pair(s,t=>returns(t,lift)),[offset]),
        section(paneName,s=>pair(s,t=>glazing(t,i)),group),
        section(paneName,s=>screenEnds(s,i),[offset]),
      ];
    })];
}
