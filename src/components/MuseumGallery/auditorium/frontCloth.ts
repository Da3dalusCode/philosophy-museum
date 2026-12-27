import {Color} from 'three';
import {limit, sides, stageY} from '../../../data/museum/museumAuditorium';
import {Work, type Point,type Section,mix,bell,cos,sin,tau,PI,abs,exp} from './craft';
import {halfDrop,dropV} from './curtain';
import {type Thread, twist, tassel} from './passementerie';
import {dressCurtain} from './rigging';

// The warp runs vertically on the train and across the great diagonal
// festoon. Carry coordinates for the figured silk all the way round each
// folded edge. The three colour channels hold light, coverage and gilt.
export function houseCurtain():Section {
  const s=new Work(), coords:number[]=[],lines:number[]=[];
  function panel(rope:number,cols:number,rows:number,
    at:(u:number,t:number)=>[Point,number,number,number,number,number]){
    s.grid(cols,rows,0,(u,t)=>{
      const [p,light,silk,gold,i,j]=at(u,t);
      coords.push(i,j);
      lines.push(rope);
      return [p,new Color(Math.max(.023,light),silk,gold)];
    });
  }

  // A continuous train. Concentrate the warp at the deck, where the
  // vertical flutes turn out over the weights of the gathered hem.
  for(const side of sides)panel(side,171,90,(fraction,v)=>{
    const t=v**1.52,x=side*fraction*halfDrop,u=.5+x/(2*halfDrop);
    const length=11.88*t;
    const crest=.44+.68*bell((x+5.4)/1.3)+.94*bell((x-1.8)/2.16)+
      .18*sin(x*2+.33)+.087*cos(7.61*x+.872);
    const ratio=length/crest;
    const foot=exp(-ratio*ratio*1.42);
    const pull=bell((x-1.45)/4)*sin(PI*t)*1.23;
    const a=u*tau*25+.51*sin(17*u+6*t)+.91*sin(56*u+2*t)-pull*6+
      .58*sin(61*u-14*t)+foot*(.91*sin(14*u)+.59*sin(34*t+31*u))+
      1.72*bell((t-.127)/.13)*sin(4.24*u*PI+12*t);
    const r=cos(a)+.39*cos(2*a-.43)+.19*cos(3*a-.67);
    const pinch=1.39*sin(3.28*x-.48*ratio)+.64*sin(8.04*x)+.29*cos(11*x+3*ratio);
    const path=2.74*tau*ratio+.92*pinch+.33*cos(4.47*x+5.04*ratio)+.11*sin(17*x);
    const ridge=cos(path)+.27*cos(2*path-.84);
    const y=stageY+length*(1+.106*foot*pinch);
    const z=dropV-.163+.055*r*(1-.62*foot)+.018*sin(44*u+2*t)+
      .233*foot+.067*foot*ridge+.038*foot*cos(x*5.21);
    const flute=.184+.473*(.5+.5*sin(a+.91))**1.64+.109*r+.092*sin(2*a+.76);
    const crumple=.151+.37*(.5+.5*cos(path-.941))**2+.088*ridge+.043*sin(a+ratio);
    const nap=mix(flute,crumple,foot);
    const footLight=(.86+.24*bell((x-1)/4))*(.29+.53*bell((y+.12)/4.11)+.33*foot);
    const seam=.281+.022*sin(3.13*x+.36*r)+.063*cos(1.47*x-.26*r)
      -.111*bell((x+1.6)/2.81)+.113*bell((x-3.7)/1.52)+.121*bell((x+6.32)/1.73);
    const silk=Math.max(limit((seam-t)*28),limit((.143-t)*25));
    const vertical=limit((abs(x)-8.29)*3.4);
    const patch=bell((length-.17)/.071)+bell((t-seam+.037)/.012);
    const weight=.39+.61*limit(length*6.71);
    return [[x,y,z],Math.max(.055,nap)*footLight*weight*(1-.6*limit((t-.71)*4)),
      Math.max(silk*(.891+.086*cos(a+.6)+.132*foot),vertical),.51+.47*foot+.61*patch,
      u*21.31+.087*sin(a)-pull*.69+.116*foot*pinch+.18*sin(2*x+2*t),
      length*.994+.077*cos(a+.61)+foot*(.167*sin(2*x+33*t)+.083*sin(path))+.39*cos(2.82*x+8*t)];
  });

  // The cloth turns over on itself under the diagonal sweep. The lining
  // broadens towards the deck and drops into the gathered silk below.
  for(const side of sides) {
    const right=side>0;
    const lining=(u:number,t:number)=>{
      const fan=sin(PI*t),a=(u*5+.128*sin(5*t+8*u))*tau;
      const pleat=.116*sin(a)+.026*sin(2*a+.56);
      const x=right?.74+4.38*u+t*(4.97-2.66*u)-.28*fan+pleat:
        -7.68+2.55*u+fan*(.34+.47*u)+pleat;
      const low=right?-3.27+2.19*(u**1.42)+.147*sin(14*u):-3.09+.781*u+.214*sin(9*u);
      const y=mix(low,right?8.16:8.13,t);
      const z=dropV+.026+.043*cos(a)+.019*cos(2*a+.7)-.057*t-.143*bell((y-stageY)/.55)-.071*limit((y-4.5)/1.57);
      const light=(.218+.52*(.5+.5*sin(a+1.17))**2+.072*cos(2*a)+.062*sin(13*t+a))*
        (.69+.15*sin(18*t+7*u))*(1-.69*limit(t*1.24));
      return {x,y,z,a,light};
    };
    panel(side,77,60,(u,t)=>{
      const {x,y,z,a,light}=lining(u,t);
      const gold=right?.984-.328*bell((u-.24)/.117)-.146*bell((u-.61)/.117):.944-.245*sin(7*u+t);
      const hem=bell((t-.022)/.012)*.84+.21*cos(12*PI*u)+.66*bell((t-.068)/.014);
      const band=t<.079||u>.93||u<.071;
      return [[x,y,z],Math.max(.048,light)*(band?1.02+.41*hem:1),band?1:gold,
        band?1.04+.68*hem:.92, u*(right?5.33:3.72)+.076*sin(a)+t*.93,t*10.2+.143*cos(a)+.28*sin(12*u+2*t)];
    });
    // The folds in the lining end in a turned edge, with a pair of
    // couched threads along the selvedge and cut silk loops below.
    const trim:Thread=(n,m,at)=>panel(side,n,m,(u,t)=>{
      const [p,q]=at(u,t);
      return [p,q,1,-1,u,t];
    });
    trim(172,7,(u,v)=>{
      const {x,y,z,light}=lining(u,.021*v);
      const edge=.102+.077*abs(sin(PI*23*u));
      return [[x,Math.max(stageY+.009,y-edge*(1-v)),z+.036+.012*sin(v*PI)],
        (.42+.58*light)*(.69+.22*cos(5*PI*v)+.26*cos(u*tau*57))];
    });
    for(const t of [.001,.028])twist(trim,u=>{
      const {x,y,z}=lining(u,t);
      return [x,y,z+.052];
    },.028,164,54);
    // A ribbon continues up the inward edge of the figured lining.
    trim(99,6,(t,v)=>{
      const {x,y,z,light}=lining(right?.036*v:1-.036*v,t);
      const rib=.5+.5*cos(PI*v*4+.42*sin(t*97));
      return [[x,y,z+.024+.013*rib],(.28+light)*(.47+.94*rib)];
    });
  }

  // Each course comes off the low tieback, drops under its own
  // weight, then sweeps up towards the fly rail. Draft the two ends
  // and the lowest point separately to give each fold its own bias.
  //       left pin     lowest point     right pin   curvature
  const courses=[
    [-5.39, .91,      -2.89, -.449,     6.94,7.98,   1.56,1.413],
    [-5.62,1.84,      -3.04,  .426,     6.28,8.15,   1.49,1.552],
    [-5.84,3.19,      -2.88, 1.184,     5.19,8.26,   1.76,1.641],
    [-6.15,4.96,      -3.23, 2.53,      4.41,8.35,   1.42,1.578],
    [-6.52,6.27,      -3.47, 3.796,     3.64,8.41,   1.38,1.462],
    [-6.82,7.65,      -3.16, 5.248,     2.21,8.48,   1.71,1.604],
    [-7.31,8.12,      -2.41, 6.201,     1.16,8.52,   1.48,1.412],
    [-7.32,8.52,      -2.21, 7.495,      .41,8.59,   1.57,1.712],
    [-7.32,8.63,      -1.94, 8.61,       .24,8.68,   1.48,1.45],
  ];
  const sweep=(u:number,t:number)=>{
    const q=(u-.235)/(u<.235?.235:.765);
    const reach=abs(q), tension=1-reach**1.34;
    const row=t*(courses.length-1),i=Math.min(courses.length-2,Math.floor(row)),f=row-i;
    const knot=(j:number)=>mix(courses[i][j],courses[i+1][j],f);
    const x=mix(knot(2),knot(q<0?0:4),reach);
    const r=reach**knot(q<0?6:7);
    const y=mix(knot(3),knot(q<0?1:5),r)+
      (.067*sin(19*u-13*t)+.036*cos(42*t+17*u)+.052*sin(23*t+14*u))*tension*(1-t);
    const pull=.11*sin(12*u+9*t)+.098*cos(13*t+11*u)+.159*cos(6.41*u+13*t)
      +.334*reach*sin(5.21*t+3.1*u)+.053*cos(26*u-4*t)+.079*sin(22*u-24*t);
    const band=tau*(row+.126*sin(18*t+8*u)+pull);
    const slack=sin(PI*u)*sin(PI*t);
    const wrinkle=(.39+.68*slack)*sin(39*u+8*t+1.636*sin(7*t))*sin(59*t+5*u+.36*band);
    const fold=cos(band)+.31*cos(2*band-.62)+.092*cos(3*band-.23);
    const crinkle=sin(2*band+4.77*u+9.65*t)*sin(4*u+t*16);
    const fine=sin(13*u+21*t)*sin(tau*19.87*t+21*u+2.1*sin(10*u));
    const depth=(.417+.58*tension)*(.039*fold+.016*crinkle+.011*fine+.014*wrinkle);
    const z=dropV+.123+depth+.012*sin(PI*4*u+t*9.18)+.019*tension;
    const key=(.5+.5*cos(band+.79))**2.29;
    const ridge=(.5+.5*cos(2*band-.43))**3.64;
    const spot=bell((x-.26)/6.31)*bell((y-3.08)/4.84);
    const valance=7.46-.561*bell(x/1.13);
    const wash=(.43+.61*spot)*(1-.8*limit((y-valance+.667)/.714));
    const crack=.091*sin(4.6*band+4*wrinkle)*(.5+.5*sin(21*u-7*t));
    const pool=.958+.161*sin(13*u+3*t)+.113*sin(23*t+5*u);
    const light=(.249+.302*key+.101*fold+.126*ridge+.117*crinkle+.091*fine+
      .14*wrinkle+crack)*wash*pool*(.9+.54*ridge);
    return {x,y,z,light:Math.max(.047,light)};
  };
  panel(0,145,168,(u,t)=>{
    const {x,y,z,light}=sweep(u,t);
    return [[x,y,z],light,.007,.34,u*24,t*15];
  });

  // A double plait framing a scalloped, cut-work lower edge. All the
  // stitch and knot paths share the lift of the cloth underneath.
  const thread:Thread=(n,m,at)=>panel(0,n,m,(u,t)=>{
    const [p,q]=at(u,t);
    return [p,q,1,-1,u,t];
  });
  const border=(u:number):Point=>{
    const {x,y,z}=sweep(u,0);
    return [x,y,z+.037];
  };
  panel(0,368,11,(u,v)=>{
    const {x,y,z,light}=sweep(u,.024*v);
    const scallop=.091+.158*(.5+.5*cos(u*tau*31))+.042*abs(sin(tau*93*u));
    const braid=1+cos(v*PI*6);
    return [[x,y-scallop*(1-v)**1.48,z+.039+.007*braid],(.27+light)*(.45+.45*braid),
      1,1.34,u*18,v*.47];
  });
  for(const d of [-.016,.033])twist(thread,u=>{
    const [x,y,z]=border(u);
    return [x,y+d,z+.021];
  },.029,352,56);
  // Loop bullion over the scallops, a spray of three stitches inside each fan.
  for(let i=0;i<31;i++){
    const hem=(t:number,f:number):Point=>{
      const [x,y,z]=border((i+t)/31);
      return [x,y-(.144+.131*cos(PI*t)**2)*f,z+.017];
    };
    thread(12,2,(u,v)=>[hem(u,.81+.19*v),.43+.67*sin(PI*v)-.26*cos(PI*u*8)]);
    for(let k=-1;k<=1;k++)thread(5,2,(u,v)=>{
      const p=hem(.5+(.26*k+.086*cos(PI*v)*sin(PI*u))*u,.04+.61*u);
      return [p,.38+.85*sin(PI*v)*sin(PI*u)];
    });
    if(i%2===0) {
      const [x,y,z]=border(i/31);
      thread(5,3,(u,v)=>[[x+(u-.5)*.054,y-.171-.18*v*(.68+.35*cos(17*u)),z+.021],
        .57+.496*cos(13*u)+.21*v]);
    }
  }
  const [x,y]=border(0);
  const lowPin:Point=[x-.04,y-.013,dropV+.228];
  for(const side of sides) {
    const left=side<0;
    const [x0,y0,z0]=left?lowPin:border(.746);
    for(let k=0;k<(left?1:2);k++){
      const end=left?1.864:6.51-k*.464;
      // Carry the cord through the outer fold. A short return behind
      // the cloth keeps the end buried even when seen obliquely.
      twist(thread,u=>[mix(x0,side*(halfDrop-.11),u),mix(y0,end,u)-.21*sin(PI*u),
        mix(z0+.02,dropV+.047,u)-.271*limit((u-.928)/.072)**2],.031,left?86:133,left?21:32);
    }
  }
  for(const k of [0,1]){
    const l=lowPin[0]+.38+.514*k;
    const p:Point=[l,y-.306-.27*k,dropV+.224-.019*k];
    twist(thread,t=>[mix(lowPin[0],p[0],t),mix(y,p[1],t)+.092*sin(PI*t),p[2]],.029,31,6);
    tassel(thread,p,k?1.158:.956,true,k?.16:-.121);
  }
  // The larger bunches at the lower ends of the two heavy side
  // linings hang independently when the centre panels collect.
  for(const side of sides){
    const hemThread:Thread=(n,m,at)=>panel(side,n,m,(u,t)=>{
      const [p,q]=at(u,t);
      return [p,q*.86,1,-1,u,t];
    });
    const right=side===1;
    const end:Point=[right?4.62:-6.88,right?.31:-.56,dropV+.107];
    const top:Point=[right?6.84:-7.56,right?7.9:6.02,dropV-.074];
    twist(hemThread,t=>[mix(end[0],top[0],t)-.097*sin(2*PI*t),
      mix(end[1],top[1],t),mix(end[2],top[2],t**3)],.036,98,27);
    tassel(hemThread,end,1.3,true,.059*side);
    tassel(hemThread,[end[0]-.29*side,end[1]-.162,end[2]-.038],.85,false,-.08*side);
  }
  const geometry=s.geometry();
  geometry.getAttribute('uv').array.set(coords);
  dressCurtain(geometry,lines);
  return {name:'House curtain',geometry};
}
