import {baySpan,bayV,boxBays,boxFloor,house as h,sides,stallsHeight} from '../../../data/museum/museumAuditorium';
import {type Work,type Placement,section,quadrants,abs,cos,sin,PI,tau,mix,bell,gold,gilt,bronze,oak,shade,BRASS,TIMBER,DAMASK} from './craft';
import {applique} from './applique';

// The same skirting continues across the flat front of the stalls.
export const wallFoot=stallsHeight;
const wall=13.667,limit=3*baySpan;
const bays=[-22.28,-17.76,...boxBays.map(bayV),16.481];
const edges=[-24.951,-20.02,...bays.slice(2,-1).map(z=>z-baySpan/2),limit,18.573];
const lampSpacing=1.445,lampHeight=2.083;

// A low, scalloped acanthus cartouche set into the silk. The alternating
// long and short rays pick up the sun on the house curtain.
function cartouche(s:Work) {
  s.inFrame((x,y,z)=>[x,y,.009+z*.53],()=>{
    const rim=[[0,.009,.38],[.17,.145,.87],[.49,.112,.78],[.57,.047,.43],
      [.67,.051,.53],[.69,.084,1.26],[.732,.065,.76],[.8,.037,.41],[.94,.093,1.1],[1,0,.29]];
    s.grid(40,rim.length-1,BRASS,(u,v)=>{
      const a=tau*u,[radius,z,q]=rim[Math.round(v*(rim.length-1))];
      const r=.58*radius*(1+Math.max(0,v-.69)*.21*cos(8*a));
      return [[r*cos(a),r*sin(a),z],shade(gold,(.77+.22*sin(a))*q)];
    });
    for(let i=0;i<16;i++)s.leaf(0,0,.106,i*PI/8,i%2?.287:.337,.052,i%2?bronze:gilt,.57);
    s.ring(0,0,.076,.398,.023,gold,44);
    s.ring(0,0,.142,.109,.024,gilt,22);
    s.ball(0,0,.135,.086,gold,BRASS,9);
    // Two olive sprays start under the seal, well inside its lip.
    for(const side of sides){
      const arc=(t:number)=>mix(-1.42,.49,t);
      s.sweep(t=>[side*.69*cos(arc(t)),.646*sin(arc(t)),.052],.019,gold,17,BRASS,5);
      for(let i=0;i<9;i++){
        const a=arc(i/9),tilt=a+(i%2?.96:1.43);
        s.leaf(side*.69*cos(a),.646*sin(a),.039,side===1?tilt:PI-tilt,
          .343-.013*i,.053,i%2?gold:gilt,side*.67);
      }
    }
  });
}

function base(s:Work){
  const profile=[
    [-.082,.108,.25],[.089,.108,.56],[.112,.126,.8],[.179,.126,.95],[.216,.073,.44],
    [.267,.059,.55],[.31,.059,.48],[.651,.059,.91],[.759,.059,.46],[.802,.086,.84],
    [.837,.083,.48],[.884,.139,1.09],[.949,.139,.86],[.982,.11,.73],[.994,0,.35],
  ];
  // Explicit joints at both ends of the rake prevent the rail from
  // taking a shortcut across the flat and leaving a gap at floor level.
  const joints=[edges[0],h.flat,h.crown,edges[edges.length-1]];
  for(let i=0;i<joints.length-1;i++){
    const a=joints[i],b=joints[i+1],n=Math.ceil((b-a)/.61);
    s.grid(n,profile.length-1,TIMBER,(u,t)=>{
      const v=mix(a,b,u),[y,d,q]=profile[Math.round(t*(profile.length-1))];
      return [[v,wallFoot(v)+y,d],shade(0x79432c,q*(.74+.22*cos(2.65*v)))];
    });
    for(const [y,d,w,c] of [[.191,.118,.028,bronze],[.293,.061,.013,bronze],[.745,.063,.016,bronze],[.896,.14,.022,gold]]){
      s.grid(n,2,BRASS,(u,t)=>{
        const v=mix(a,b,u);
        return [[v,wallFoot(v)+y+w*t,d+.003*sin(t*PI)],shade(c,.39+sin(PI*t))];
      });
    }
  }
}

function lining(s:Work) {
  base(s);
  bays.forEach((centre,i)=>{
    const start=edges[i],end=edges[i+1];
    const stalls=abs(centre)<limit;
    const top=stalls?boxFloor(centre,0)-.41:centre>0?4.415:h.bowl+4.18;
    // Cast a shallow segmental arch from one console to the next,
    // keeping the ledge behind it level with the actual floor above.
    const spring=(u:number)=>stalls?top-.49-.82*(2*u-1)**2+.346*(u-.5):top-.32;
    s.grid(24,14,DAMASK,(u,t)=>{
      const v=mix(start,end,u),x=abs(v-centre),foot=wallFoot(v);
      const y=mix(foot+.84,spring(u)+.062,t);
      const light=bell((x-lampSpacing)/.59)*bell((y-foot-lampHeight-.267)/.92);
      const shadow=.38+.61*sin(t*PI)**.46;
      const rose=bell(x/.66)*bell((y-wallFoot(centre)-2.06)/.57);
      return [[v,y,.011],shade(0x751e27,(.66+2.5*light-.46*rose)*shadow*(.37+.63*sin(u*PI)**.35))];
    });
    const head=[[.019,0,.38],[.072,.035,.78],[.123,.095,1],[.094,.16,.51],[.058,.211,.81],[.045,.251,.51]];
    s.grid(24,head.length,TIMBER,(u,t)=>{
      const k=Math.round(t*head.length),[d,y,q]=head[k]??[.045,0,.25];
      return [[mix(start,end,u),k===head.length?top:spring(u)+y,d],shade(oak,q)];
    });
    for(const dy of [.062,.196]){
      s.grid(24,2,BRASS,(u,t)=>[[mix(start,end,u),spring(u)+dy+.032*t,(dy<.1?.123:.081)+.014*sin(PI*t)],
        shade(gold,.31+.81*sin(PI*t))]);
    }
  });
}

export function aisleWalls(){
  const lamps:Placement[]=[],roses:Placement[]=[];
  for(const side of sides){
    const x=side*(wall-.011),yaw=-side*PI/2;
    for(const centre of bays) {
      for(const sign of sides){
        const z=centre+sign*lampSpacing;
        lamps.push({x,y:wallFoot(z)+lampHeight,z,yaw});
      }
      roses.push({x,y:wallFoot(centre)+2.09,z:centre,yaw});
    }
  }
  return [
    ...sides.map(side=>section('Stalls lining',s=>s.inFrame((v,y,d)=>[side*(wall-d),y,v],()=>lining(s)))),
    ...quadrants('Wall sconces',applique,lamps),
    ...quadrants('Silk cartouches',cartouche,roses),
  ];
}
