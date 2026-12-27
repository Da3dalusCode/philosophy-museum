import {type Point,tau,PI,sin,cos,mix} from './craft';

export type Thread=(n:number,m:number,point:(t:number,v:number)=>[Point,number])=>void;

// Passementerie. The long diagonal pulls, shorter cords on the valance
// and the chain along the velvet use the same pair of twisted strands.
export function twist(thread:Thread,path:(t:number)=>Point,r:number,n:number,turns:number) {
  thread(n,5,(t,v)=>{
    const [x,y,z]=path(t),[u,w]=path(t>=1?t-.003:t+.003);
    const d=(t>=1?-1:1)/Math.max(.00001,Math.hypot(u-x,w-y));
    const a=Math.PI*v,k=cos(a)*r, spiral=sin(turns*tau*t+2*a);
    const ridge=sin(a);
    return [[x+(y-w)*d*k,y+(u-x)*d*k,z+r*(ridge+.143*spiral)],
      .157+.52*ridge+.28*spiral+.25*sin(2*a)];
  });
}

// A button of turned gold over a tied silk skirt. Vary the ends of the
// twisted cords that hang over the cut fringe. Drop is in local metres.
export function tassel(thread:Thread,top:Point,drop:number,heavy=false,slant=0) {
  const [x,y,z]=top;
  const size=heavy?1.14:.83;
  const bell=[ // distance along the core, radius, reflected light
    [0,.026,.55],[.023,.054,.39],[.04,.06,1.53],[.064,.053,.42],
    [.101,.109,1.34],[.153,.117,.63],[.206,.061,.31],
    [.217,.081,.94],[.239,.078,.42],[.248,.112,.77],[.279,.129,1.47],
    [.298,.124,.52],[.31,.134,1.12],[.342,.119,.34],[.36,.085,.35],
    [.47,.107,.54],[.74,.163,.62],[.91,.185,.36],[.942,.195,1.07],
    [.956,.19,.43],[.993,.186,.81],[1,.039,.21],
  ];
  const at=(d:number,r:number,a:number):Point=>[
    x+drop*(slant*d+r*cos(a)*size),y-drop*d,z+drop*r*.181*sin(a)*size,
  ];
  thread(heavy?36:18,bell.length-1,(u,t)=>{
    const [d,r,l]=bell[Math.round(t*(bell.length-1))];
    const a=u*tau,warp=.71+.37*cos((heavy?18:9)*a+.61*t);
    const q=warp*(.52+.68*sin(a+.351)+.4*(.5+.5*sin(a-.3))**9);
    return [at(d,r*(.977+.052*warp),a),Math.max(.054,l*q)];
  });
  const cords=heavy?16:7;
  for(let j=0;j<cords;j++){
    const ends=.976+.061*cos(j*11.82)+.046*cos(5*j);
    thread(heavy?10:5,2,(t,v)=>{
      const a=PI*(j+.37+v*.83+.76*sin(t*2.31+j*.21))/cords;
      const d=mix(.334,ends,t);
      const r=.135-.041*sin(1.54*PI*t)+.067*t*t+.016*sin(PI*v)+.019*cos(j*3.61);
      const h=sin(PI*v)*(.482+.32*cos(j*7.14)+.251*sin(t*55+2*j));
      return [at(d,r,a),(.155+h+.211*t)*(.33+.87*sin(a+.037))];
    });
  }
}
