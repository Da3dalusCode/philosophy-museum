import {boxCarving} from './boxCarving';
import {sides} from '../../../data/museum/museumAuditorium';
import {type Work,type Point,type Tint,BRASS,STONE,TIMBER,VELVET,bronze,gold,gilt,ivory,lamp,garnet,PI,tau,cos,sin,mix,shade,abs} from './craft';

export const circleProfile=[
  [-.67,-.39,.22],[-.64,-.07,.32],[-.58,.02,.71],[-.49,.105,1],[-.43,.112,.73],
  [-.4,.03,.4],[-.36,.031,.38],[-.33,.075,1.08],[-.28,.078,1],[-.245,.025,.39],
  [-.215,.025,.76],[.04,.042,1.01],[.29,.043,1.03],[.43,.063,.58],[.48,.075,.44],
  [.49,.096,.74],[.57,.106,1.06],[.59,.063,.41],[.62,.102,.53],[.66,.151,1.16],
  [.694,.139,.62],[.729,.071,.35],[.729,-.116,.54],[-.19,-.14,.21],
];

// Gilded plaster on a projecting balcony. The section, including the
// handrail, can turn a corner or follow the bow of a single opera box.
export function parapet(s:Work,width:number,curve:(x:number)=>number,n:number) {
  const profile=circleProfile;
  for(const [a,b,ink,m] of [[0,2,0x4f2019,TIMBER],[2,9,gold,BRASS],[9,14,0xb47844,STONE],
    [14,20,gilt,BRASS],[20,23,0x511e14,TIMBER]]){
    s.grid(n,b-a,m,(u,v)=>{
      const x=(u-.5)*width,[y,z,q]=profile[a+Math.round((b-a)*v)];
      return [[x,y,curve(x)+z],shade(ink,q*(.82+.18*cos(x*2.46)))];
    });
  }
  // One continuous gilt ground beneath the relief, right around the
  // turns and across the fronts of both rear galleries.
  s.grid(n,4,BRASS,(u,v)=>{
    const x=width*(u-.5);
    return [[x,mix(-.176,.435,v),curve(x)+.079],shade(0xaa7038,.72+.42*sin(PI*v))];
  });
  s.sweep(t=>{const x=(t-.5)*width;return [x,.739,curve(x)+.036]},.085,garnet,n,VELVET,10);
  for(const y of [-.176,.435]) s.sweep(t=>{const x=(t-.5)*width;return [x,y,curve(x)+.086]},.024,bronze,n);
}

// The same escutcheon and guilloche turn around both balcony returns.
export function relief(s:Work) {
  s.inFrame((x,y,z)=>[x,-.181+y*.621,z+.078],()=>boxCarving(s));
}

export function newel(s:Work,r:number,h:number,c:Tint) {
  s.turn(0,0,0,[[0,r*1.34,.52],[.07*h,r*1.34],[.09*h,r*1.22],[.14*h,r*.97],
    [.16*h,r*1.15],[.19*h,r],[.72*h,r*.8],[.76*h,r*1.04],[.79*h,r*.87],
    [.89*h,r*1.21],[.94*h,r*1.31],[h,r*1.5]],c,BRASS,12);
}

export function bouquet(s:Work,arms=3) {
  // The lamps are frosted tulips in chased brass cups.
  s.turn(0,-.62,0,[[0,.013],[.23,.087],[.27,.127],[.35,.072],[.45,.046],[.56,.102],[.67,.139]],bronze);
  for(let j=0;j<arms;j++){
    const a=(j-(arms-1)/2)*.84;
    const x=sin(a)*.45, y=.35-.106*abs(a), z=cos(a)*.38;
    s.sweep(t=>[x*sin(t*1.8),y*t-.22*sin(t*PI),z*t],.031,gold,9);
    s.turn(x,y-.104,z,[[0,.034],[.066,.132],[.084,.132],[.098,.086],[.15,.106]],gilt,BRASS,10);
    s.ball(x,y+.157,z,.105,lamp,0,9,1.66);
    s.turn(x,y+.296,z,[[0,.061],[.04,.031],[.09,.001]],gold,BRASS,8);
  }
}

// Fluted scagliola shaft, cast base and two ranks of capital leaves.
export function pilaster(s:Work,h:number,r:number,ink:Tint=0xb4936c) {
  s.box(0,.28,0,2.43*r,.56,2.34*r,0x51241a,TIMBER);
  s.turn(0,.47,0,[[0,1.38*r,.46],[.124,1.38*r],[.17,1.12*r],[.22,1.24*r],[.31,1.03*r]],bronze);
  s.grid(48,13,STONE,(u,v)=>{
    const a=u*PI,r1=r*(1-.086*v-.078*sin(12*a)**2);
    return [[r1*cos(a),mix(.78,h-.58,v),r1*sin(a)],shade(ink,
      (.21+.42*sin(a)+.28*sin(a*12))*(.29+.43*sin(PI*v)**.42))];
  });
  for(const y of [.813,h-.62])s.turn(0,y,0,[[0,r*.93,.57],[.018,r*1.053],[.061,r*1.04],[.084,r*.91]],gold);
  s.turn(0,h-.58,0,[[0,.92*r],[.24,r*1.02],[.356,r*1.51],[.419,r*1.53],[.46,r*1.41],[.58,r*1.68]],bronze);
  for(let k=0;k<=6;k++)s.at(0,h-.58,0,k*PI/6-PI/2,()=>{
    s.leaf(0,.01,r*.97,PI/2,.326,r*.3,gilt,-.23);
  });
}
