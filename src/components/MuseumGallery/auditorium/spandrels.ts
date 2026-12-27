import {sides} from '../../../data/museum/museumAuditorium';
import {type Work,type Point,section,quadrants,cos,sin,abs,PI,tau,shade,mix,bronze,gold,gilt,BRASS,TIMBER} from './craft';

// A carved frieze turns from a vertical face at the springing to a deep
// soffit under the drum. The shaded relief takes a little raking light.
function wave(s:Work,x:number,y:number,z:number,r:number,side:number) {
  const at=(t:number,n=0):Point=>{
    const a=8.16*t+.411,w=r*(1.19-t+n);
    return [x-w*cos(a),y+side*w*sin(a),z+r*(.29+.248*sin(a-.85))];
  };
  s.grid(36,5,BRASS,(u,v)=>{
    const p=at(u,.397*(v-.5));
    p[2]+=.18*r*sin(PI*v);
    return [p,shade(0xb07439,.36+.76*sin(v*PI)+.23*cos(13*u))];
  });
  s.sweep(t=>at(t,.19),r*.069,gold,29,BRASS,5);
  s.sweep(t=>at(t,-.19),r*.059,bronze,29,BRASS,5);
  s.ball(...at(1),r*.167,gold);
  for(let j=0;j<7;j++) {
    const t=.16+j*.051;
    s.leaf(...at(t,.189),side*(.812-t*6.91),r*(.963-j*.059),r*.174,gilt,-.92*side);
  }
}

function pediment(s:Work) {
  const crown=(x:number)=>.783*cos(x*.198)+.16;
  const profile=[
    [-.32,-.58,.18],[-.31,.057,.42],[-.21,.092,.78],[-.16,.116,1.13],
    [-.094,.074,.41],[-.051,.056,.94],[.015,0,.36],[.104,-.045,.11],
    [.91,-.047,.13],[1,.042,.65],[1.087,.214,1.08],[1.149,.171,.46],
    [1.282,.291,.72],[1.39,.587,.91],[1.46,.551,.23],[1.47,.129,.33],
    [2.44,-.07,.27],[2.64,-.9,.129],
  ];
  s.inFrame((x,y,z)=>[x,y*.932+12.582+crown(x)-z*.364,-17.64+z*.932+y*.364],()=>{
    s.grid(128,profile.length-1,BRASS,(u,v)=>{
      const x=(u-.5)*26.84,[y,z,f]=profile[Math.round(v*(profile.length-1))];
      return [[x,y,z],shade(0xad6b36,f*(.66+.29*cos(3.16*x)))];
    });
    s.grid(128,9,TIMBER,(u,v)=>{
      const x=(u-.5)*26.84;
      return [[x,v,0],shade(0x351815,(.48+.72*sin(v*PI))*(.83+.4*cos(2*x)))];
    });
    for(let i=0;i<87;i++){
      const x=(i-43)*.303;
      s.box(x,1.236,.278,.227,.162,.214,i%2?bronze:0x88582c,BRASS);
      s.leaf(x,.083,.034,PI/2,.282,.093,bronze);
    }
    s.flower(0,.489,.21,.34,11,gilt);
    for(const side of sides) s.inFrame((x,y,z)=>[side*x,y,z],()=>{
      for(let i=0;i<6;i++){
        const x=.82+i*2.12,k=i%2===0?1:-1;
        wave(s,x,.57,.095,.421,k);
        const curve=(t:number):Point=>[x+.17+t*1.38,.549-k*.348*cos(PI*t),.214+.115*sin(tau*t)];
        s.sweep(curve,.051,gold,14);
        for(let j=0;j<6;j++) {
          s.leaf(...curve(.161*j+.02),k*(.21+.951*cos(j*.84)),.487,.102,j%2?gold:gilt,k*.83);
        }
        s.ball(x+1.096,.42,.381,.117,bronze);
      }
    });
  });
}

// A fluted shell with twin scrolls. It bridges the shadow line between the
// heavy rear cornice and the lighter, lamp-studded moulding on the oval.
function clasp(s:Work) {
  s.grid(80,15,BRASS,(u,v)=>{
    const a=(u-.5)*2.031,b=u*11*tau;
    const r=.194+v*(1.34+.051*cos(b)),f=.72+.28*cos(b);
    return [[r*sin(a),r*cos(a)-.658,.064+.31*sin(PI*v)*f+.132*v*f],
      shade(0xd5a255,(.19+.95*f**2)*(.32+.88*v))];
  });
  for(const side of sides)s.inFrame((x,y,z)=>[side*x,y,z],()=>{
    wave(s,1.3,-.041,.037,.516,-1);
    for(let i=0;i<6;i++){
      s.leaf(.052,-.62,.347,.047+i*.31,1.021-i*.081,.122,gold,.8);
    }
    s.sweep(t=>[1.97*t,-.642+.225*sin(PI*t),.32-.17*t],.061,bronze,25);
  });
  s.flower(0,-.49,.462,.287,9,gilt);
  s.ball(0,-.849,.35,.098,gilt,BRASS,8,1.374);
}

function corbel(s:Work){
  // Fan-shaped, fluted coffers viewed primarily from below. The return
  // disappears into the outer wall rather than exposing the back of a leaf.
  s.inFrame((x,y,z)=>[x,1.15-z,y],()=>{
    const edge=(u:number,v:number):Point=>{
      const t=u-.5,r=.49+2.231*v;
      return [r*sin(t*.924),r*cos(t*.924)-1.26,.276*v+.081*cos(PI*14*u)*v];
    };
    s.grid(42,12,BRASS,(u,v)=>[edge(u,v),shade(0x743e23,(.56-.3*cos(14*PI*u))*(.49+.49*v))]);
    for(const y of [.15,.86,.97])s.sweep(t=>edge(t,y),.036,gold,24);
    for(const side of sides) s.inFrame((x,y,z)=>[side*x,y,z],()=>{
      wave(s,.521,.436,.228,.363,1);
      for(let i=0;i<6;i++)s.leaf(.04,-.637,.11,.78+i*.142,1.024-i*.081,.14,gold,.76);
    });
    s.flower(0,-.223,.295,.197,11,gilt);
  });
}

export function spandrels(){
  const ends=sides.map(side=>({x:0,y:0,z:1.4,yaw:side===1?PI:0}));
  const consoles=sides.flatMap(sign=>sides.flatMap(side=>[0,1,2].map(i=>({
    x:side*(6.5+i*2.41),y:13.622,z:1.4+sign*(16.22-i*2.184),yaw:(sign>0?PI:0)-side*sign*(.51+.176*i),
  }))));
  const edge=section('Cove frieze',pediment);
  return [
    ...ends.map(copy=>({...edge,copies:[copy]})),
    section('Shell keys',clasp,sides.map(side=>({x:0,y:14.265,z:1.4+side*14.337,yaw:side>0?PI:0}))),
    ...quadrants('Pendentive consoles',corbel,consoles),
  ];
}
