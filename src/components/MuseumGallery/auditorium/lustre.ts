import {type Work,type Point,tau,PI,cos,sin,section,shade,BRASS,gold,gilt,bronze,lamp} from './craft';

// A basket chandelier, 24 repeating ribs. The outer strings hang
// between the bronze hoops, the inner ones drape under the lamp tray.
const crystal=11;
const opal=0xfff4dc;

function pendant(s:Work,r:number,y:number,a:number,w:number,h:number) {
  const x=r*cos(a),z=r*sin(a);
  s.grid(6,3,crystal,(u,v)=>{
    const t=tau*u,q=v===0||v===1?.013:v>.5?w*.53:w;
    return [[x+q*cos(t),y+v*h,z+q*sin(t)],shade(opal,v===1?.43:v===0?.91:.35+.24*cos(12*t+7*v))];
  });
}

function rib(s:Work) {
  const point=(r:number,y:number,a=0):Point=>[r*cos(a),y,r*sin(a)];
  const step=tau/24;
  for(const a of [0,step/2]){
    const reach=(t:number)=>point(.39+1.699*(1-(1-t)**.612),18.91-4.32*t,a);
    s.sweep(reach,.012,bronze,14,BRASS,4);
    for(let j=1;j<=11;j++)s.ball(...reach(j/12),.043+j*.0018,opal,crystal,5,1.57);
    // Lower crystal net.
    s.sweep(t=>point(.245+1.676*t,12.039+.87*t*t,a),.018,gilt,12,crystal,4);
    for(let j=1;j<=8;j++){
      const t=j/8;
      pendant(s,.27+1.649*t,11.82+.847*t*t,a,.056+.036*t,.296);
    }
    for(let j=0;j<2;j++){
      const phi=a+j*step*.25;
      const end=11.945-.275*j;
      s.rod(point(2.149,12.92,phi),point(2.149,end+.337,phi),.015,opal,crystal,4);
      pendant(s,2.149,end,phi,.065,.385);
    }
  }
  // Forged S bracket and the two staggered lamp cups.
  s.sweep(t=>point(.56+1.85*t,13.55+.35*t-.45*sin(PI*t),0),.043,bronze,16);
  s.sweep(t=>point(1.23+1.26*t,14.02+.53*t-.42*sin(PI*t),step/2),.036,gilt,14);
  for(const [r,y,a] of [[2.41,13.89,0],[2.49,14.54,step/2],[1.17,16.69,0]]){
    const [x,,z]=point(r,y,a);
    s.turn(x,y-.04,z,[[0,.058],[.102,.149],[.144,.136],[.167,.094],[.282,.081]],gold,BRASS,10);
    s.ball(x,y+.417,z,.126,0xfff3d1,0,10,1.64);
    pendant(s,r,y-.348,a,.063,.323);
  }
  s.sweep(t=>point(1.22,16.687-.346*sin(PI*t),step*t),.025,opal,crystal,8);
  s.sweep(t=>point(2.41,14-.46*sin(PI*t),step*t),.027,opal,crystal,10);
  s.sweep(t=>point(.39+.78*t,18.5-1.817*t,0),.027,bronze,8);
  for(let i=0;i<4;i++){
    s.ball(...point(1.34,12.335,step*i/4),.066,lamp,0,6);
    s.ball(...point(2.093,13.031,step*i/4),.05,opal,crystal,6);
  }
  s.at(.47,18.75,0,PI/2,()=>{
    s.leaf(0,0,0,PI/2,.69,.083,gilt);
    s.rod([0,.02,.031],[0,.65,.047],.011,bronze);
  });
}

function fittings(s:Work) {
  const mount=(y:number,r:number,w:number,c:number)=>{
    s.turn(0,y,0,[[-.71*w,r-.74*w,.49],[-.48*w,r+.12*w,.98],[.27*w,r+.51*w,1.43],
      [.65*w,r+.04*w,.73],[.68*w,r-.5*w,.48],[-.74*w,r-.73*w,.49]],c,BRASS,80);
  };
  s.at(0,0,1.4,0,()=>{
    s.turn(0,11.55,0,[[0,.01],[.24,.185],[.35,.146],[.46,.361],[.681,.41],[.91,.18],
      [1.16,.31],[1.27,.16],[1.63,.52],[1.79,.34],[2.22,.43],[2.44,.67],
      [2.59,.39],[2.92,.41],[3.03,.216],[3.65,.35],[3.99,.156],[4.89,.13],
      [5.14,.31],[5.53,.259],[5.94,.122],[6.95,.159],[7.21,.48],[7.36,.48],[7.57,.23],
      [7.73,.09],[9.38,.087],[9.59,.38],[9.79,1.42],[9.92,1.86]],gold,BRASS,48);
    s.ball(0,11.38,0,.177,opal,crystal,16,1.23);
    s.ball(0,11.992,0,.267,lamp,0,20,.65);
    s.turn(0,12.21,0,[[0,.28,.91],[.09,.86,.49],[.41,1.58,.88],[.78,2.05,1.23],[1.13,2.01,.62],
      [1.619,1.44,.57],[2.22,2.02,.93],[2.312,2.096,.74]],0xffdf9e,crystal,72);
    for(const [y,r,w,c] of [[12.196,.88,.122,gold],[12.53,1.56,.134,gold],[12.918,2.108,.231,bronze],
      [13.17,2.06,.075,gilt],[13.68,1.891,.114,gold],[14.51,2.09,.189,bronze],
      [14.69,2.08,.079,gilt],[16.68,1.151,.16,gold],[18.39,.39,.138,gilt],[18.953,.43,.13,gilt],
      [21.157,.697,.147,bronze],[21.282,1.13,.145,gilt],[21.414,1.81,.176,gold]])mount(y,r,w,c);
    for(let i=0;i<8;i++) {
      const a=tau*i/8;
      s.rod([2.081*cos(a),14.54,2.081*sin(a)],[.27*cos(a),18.86,.27*sin(a)],.021,bronze);
      s.rod([.346*cos(a),16.95,.346*sin(a)],[1.185*cos(a),16.68,1.185*sin(a)],.039,bronze);
    }
  });
}

export function chandelier(){
  const ribs=Array.from({length:24},(_,i)=>({x:0,y:0,z:1.4,yaw:tau*i/24,light:1+.12*cos(i*3.6)}));
  return [section('Crystal pendants',rib,ribs),section('Chandelier',fittings)];
}
