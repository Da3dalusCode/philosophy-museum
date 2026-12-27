import {type Work,BRASS,STONE,gold,gilt,bronze,PI,tau,cos,sin,mix,shade} from './craft';

type Path = (t:number)=>[number,number];

// Sweep an ogival section along a cut in the plaster. Both roots return
// to the ground. A narrow polished arris sits beside a darker hollow.
function scroll(s:Work,axis:Path,n:number,width:number,depth:number) {
  s.grid(n,4,BRASS,(u,v)=>{
    const [x,y]=axis(u),[a,b]=axis(u-.001),[c,d]=axis(u+.001);
    const w=width*(1-.55*u**2),k=w*(v*2-1)/Math.hypot(c-a,d-b);
    const [h,q]=[[0,.23],[.66,1.18],[1,1.53],[.49,.54],[0,.26]][v*4];
    return [[x+k*(b-d),y+k*(c-a),depth*h*(.76+.24*sin(PI*u))],shade(gilt,q*(1-.34*u))];
  });
}

// The braid crosses itself above the recess. Terminate the strands
// under the adjoining pilasters, leaving a lozenge in every eye.
function guilloche(s:Work) {
  s.grid(32,4,BRASS,(u,v)=>{
    const [y,z,q]=[[.004,.018,.6],[.028,.003,.18],[.188,.003,.22],[.201,.037,1.65],[.22,0,.58]][v*4];
    return [[4.8*(u-.5),y,z],shade(gold,q)];
  });
  for(const side of [-1,1]){
    s.grid(96,2,BRASS,(u,v)=>{
      const a=u*tau*16,crest=sin(PI*v);
      const y=.107+side*.061*cos(a)+.053*(v-.5);
      const z=.004+crest*(.042+.018*side*sin(a));
      return [[4.8*(u-.5),y,z],shade(gilt,.41+crest*.94+.28*side*sin(a))];
    });
  }
  for(let j=-15;j<=15;j++){
    s.grid(2,1,BRASS,(u,v)=>[[.15*j+.038*(2*u-1),.107+(.002+.026*sin(PI*u))*(2*v-1),u===.5?.028:.003],v?gilt:bronze]);
  }
}

// A pale shell catches the light within the gilt lip of the cartouche.
// Two inward rolls tuck behind it and merge into the relief on each side.
function escutcheon(s:Work) {
  const edge=[[0,.835],[.107,.798],[.207,.801],[.226,.767],[.19,.706],[.17,.63],
    [.185,.453],[.153,.314],[.069,.206],[.044,.115],[0,.073]];
  const moulding=[[1.16,0,.2],[1.06,.076,.86],[1,.124,1.42],[.89,.12,.79],[.817,.082,.34]];
  const n=edge.length-1;
  s.grid(2*n,4,BRASS,(u,v)=>{
    const [x,y]=edge[Math.abs(Math.round((2*u-1)*n))],[r,z,q]=moulding[4*v];
    return [[(u<.5?-1:1)*x*r,mix(.5,y,r),z],shade(gilt,q)];
  });
  s.grid(2*n,4,STONE,(u,v)=>{
    const [x,y]=edge[Math.abs(Math.round((2*u-1)*n))];
    const z=.082+.042*(1-v*v)+.008*v*(1-v)*sin(PI*10*u)**2;
    return [[(u<.5?-1:1)*x*(.002+.815*v),mix(.5,y,.002+.815*v),z],shade(0xd39e5f,.82-.5*v*v+.13*cos(tau*10*u))];
  });
  // Scroll shell at the crown, seven flutes alternating in depth.
  s.grid(28,4,BRASS,(u,v)=>{
    const a=2.62*(u-.5),rib=sin(7*PI*u)**2;
    const r=.008+v*(.163+.048*rib);
    return [[r*sin(a),.771+r*cos(a),.123*(1-v*v)+(.012+.043*rib)*v*(1-v)],shade(gilt,.41+rib+.24*v)];
  });
}

// A console turns under the shoulder of the shield. The longer S-scroll
// to either side throws out two sprays of deeply folded acanthus.
function spray(s:Work) {
  function leaf(x:number,y:number,rise:number,a:number,l:number,w:number,ink:number,bend:number) {
    const c=cos(a),d=sin(a);
    s.grid(4,4,BRASS,(u,t)=>{
      const [extent,height]=[[.033,.18],[.81,.73],[1,1],[.86,.8],[.017,.27]][t*4];
      const [h,q]=[[0,.25],[.51,1.31],[1,1.63],[.38,.86],[0,.32]][u*4];
      const f=l*t,b=w*((2*u-1)*extent+bend*t*t);
      return [[x+f*c-b*d,y+f*d+b*c,(rise+w*.91)*h*height],shade(ink,q*(.66+.48*t))];
    });
  }
  function curl(x:number,y:number,r:number,a:number,turn:number,w:number,z:number,n:number) {
    scroll(s,t=>{
      const angle=a+turn*t,radius=r*(1-.907*t);
      return [x+cos(angle)*radius,y+sin(angle)*radius];
    },n,w,z);
    // Turn the cut end back into a small boss over the eye of each spiral.
    if(r>.2)s.grid(8,2,BRASS,(u,v)=>{
      const k=(.005+v*.049),h=.009+z*(1-v*v);
      return [[x+cos(tau*u)*k,y+sin(tau*u)*k,h],shade(gilt,.87+.68*sin(tau*u))];
    });
  }
  curl(.399,.68,.221,2.83,-7.86,.088,.12,20);
  curl(.284,.362,.141,3.06,7.35,.05,.094,16);
  for(let i=0;i<4;i++)leaf(.206,.413,.013,.46+i*.431,.379-.053*i,.067,gilt,-.82);
  leaf(.095,.17,.056,.786,.216,.055,gold,1.12);
  leaf(.327,.825,.054,.65,.299,.058,gold,-1.37);

  scroll(s,t=>[.329+.704*t,.305+.318*(1-sin(PI*t/2))],9,.079,.087);
  curl(.985,.575,.265,-PI/2,8.13,.069,.09,23);
  scroll(s,t=>[1.17+.521*t,.614+.214*sin(PI*t/2)],8,.072,.079);
  curl(1.656,.555,.273,PI/2,-7.61,.057,.082,22);
  curl(2.144,.593,.183,-2.9,-7.91,.051,.079,17);

  for(let i=0;i<4;i++){
    leaf(.572,.366,.031,.36+i*.351,.379-.029*i,.057,i%2?gold:gilt,.91);
    leaf(1.235,.607,.021,-.412-i*.396,.41-.022*i,.059,i%2?gilt:gold,-1.03);
    leaf(1.795,.353,.023,.118+i*.205,.5-.049*i,.049,i%2?gold:gilt,-1.27);
  }
  leaf(.875,.693,.017,.838,.333,.072,gilt,-1.2);
  leaf(.928,.721,.014,.299,.463,.055,gold,.65);
  leaf(1.345,.736,.025,.394,.321,.058,gilt,.67);
  leaf(1.874,.679,.017,1.182,.304,.066,gold,-1.03);
  leaf(1.883,.675,.033,.516,.369,.066,gilt,-.72);
}

// One 4.8 m bay. Applied before bending the front into the room.
export function boxCarving(s:Work) {
  guilloche(s);
  for(const side of [-1,1])s.inFrame((x,y,z)=>[side*x,y,z],()=>spray(s));
  escutcheon(s);
}
