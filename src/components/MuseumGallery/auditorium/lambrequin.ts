import {Color} from 'three';
import {sides} from '../../../data/museum/museumAuditorium';
import {type Work, type Point, abs, sin, cos, PI, tau, mix, bell, shade} from './craft';
import {type Thread,twist,tassel} from './passementerie';

// The painted fabric and the narrow raised work share a single pattern.
// Coordinates in the drawing start at the centre seam, 94 units per metre.
function edge(x:number){
  if(x<161)return 891-56*(x/161)**2;
  if(x<609)return 835;
  if(x<633)return 858;
  if(x<662)return 889;
  if(x<682)return 1023;
  return 1031+74*Math.max(0,1-((x-782)/95)**2);
}
function sample(px:number,py:number) {
  const x=abs(px),u=x/886,t=(py-439)/(edge(x)-439);
  const y=11.71-(py-438)/94;
  const d=.021*sin(16*u+t)+.009*cos(89*u+t)+.027*sin(14*u+5*t);
  const r=Math.hypot(x,py-676);
  const seal=.11*bell(r/115)+.043*bell((r-126)/11);
  const point:Point=[px/94,y,-16.056+d+.064*t*t+seal];
  const gather=.878+.22*bell((py-681)/141)+.093*cos(u*24+.58*t)+.04*sin(89*u+t);
  const q=(.625+.31*bell(x/573))*(.16+.84*bell((py-753-193*u**5)/286))*gather;
  return {point,q};
}

function seam(px:number,py:number,relief:number) {
  const {point}=sample(px,py);
  point[2]+=relief;
  return point;
}

function needlework(s:Work) {
  const gold:Thread=(n,m,at)=>s.grid(n,m,0,(u,t)=>{
    const [p,q]=at(u,t);
    return [p,new Color(Math.max(.048,q),0,0)];
  });
  // Rolled gilt edging. The centre sits proud of the cloth and the
  // moulding takes a sliver of warm light along its upper left edge.
  function ring(r:number,w:number,depth:number,k:number){
    gold(116,4,(u,t)=>{
      const a=tau*u,d=r+w*(t-.5);
      return [seam(d*cos(a),676+d*sin(a),.013+depth*sin(PI*t)),
        k*(.3+1.1*sin(PI*t))*(.84+.21*cos(a*9)+.18*sin(a+2*t))];
    });
  }
  ring(135,6,.055,.69);
  ring(116,3,.033,.62);
  ring(49,2,.028,.73);
  // Separate beads on a folded ribbon.
  for(let i=0;i<64;i++){
    const a=i*tau/64,x=125*cos(a),y=676+125*sin(a);
    gold(6,2,(u,t)=>[
      seam(x+t*3.38*cos(u*tau),y+t*3.38*sin(u*tau),.022+.046*(1-t*t)),
      1.27-t*.77+sin(u*tau)*.35]);
  }
  for(const side of sides) {
    const at=(x:number,y:number,z=.039)=>seam(x*side,y,z);
    const cord=(ax:number,ay:number,bx:number,by:number,sag:number,thickness:number)=>{
      twist(gold,t=>at(mix(ax,bx,t),mix(ay,by,t)+4*t*(1-t)*sag,.057),thickness,38,13);
    };
    cord(603,554,808,618,56,.018);
    cord(605,554,809,618,29,.014);
    cord(185,556,405,713,43,.017);
    cord(405,713,605,554,48,.021);
    cord(193,554,605,554,65,.014);
    for(const [x,y,d] of [[317,608,42],[405,607,51],[606,551,94],[811,608,64]]) {
      cord(x,y,x,y+d,1,.017);
      tassel(gold,at(x,y+d,.083),.621,false,side*.056);
    }
    // Fine framing picks out the two date tablets. Their surfaces remain
    // a quiet part of the fabric around the sun.
    for (const py of [629,719]) {
      twist(gold,t=>at(131+134*t,py),.024,24,9);
    }
    twist(gold,t=>at(265,630+89*t),.026,24,8);
    for(const y of [787,796]){
      twist(gold,t=>at(155+466*t,y),.031,91,38);
    }
    // Raised palm veins fan out above the two inscriptions.
    for(let i=0;i<11;i++){
      const tip=524+i*7,span=197+i*13;
      gold(14,3,(t,v)=>{
        const x=mix(114,span+114,t);
        const y=mix(621,tip,t)-29*sin(t*PI)+(v-.5)*7*sin(t*PI);
        return [at(x,y,.048+.026*sin(PI*v)),(.145+.671*sin(PI*v))*(.78+.271*cos(7*t+i))];
      });
    }
  }
}

export function lambrequin(s:Work) {
  needlework(s);
  for (const side of sides) {
    const surface=(u:number,t:number)=>sample(side*u*886,mix(439,edge(886*u),t));
    s.grid(238,22,0,(u,t)=>{
      const {point,q}=surface(u,t);
      return [point,shade(0xffffff,q)];
    });
    // Return the lining under the fringe at the hem.
    s.grid(238,3,0,(u,t)=>{
      const {point,q}=surface(u,1);
      point[2]-=t*.085;
      point[1]+=.025*(1-cos(PI*t));
      return [point,shade(0xffffff,q*(1-.932*t))];
    });
  }
}
