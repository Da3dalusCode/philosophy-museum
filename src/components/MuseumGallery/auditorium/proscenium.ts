import {herald} from './herald';
import {sides,stageY} from '../../../data/museum/museumAuditorium';
import {type Work,type Point,mix,bell,shade,PI,cos,sin,tau,abs,sqrt,BRASS,TIMBER,STONE,DAMASK,gold,gilt,bronze,umber,ivory,lamp} from './craft';

// This profile turns through the flat, scotia, ovolo and bead at the crown
// of the arch. The tangent is horizontal on axis and vertical at the jamb.
export function proscenium(s:Work) {
  const sy=8.74,z=-17.18, face=-15.98;
  const mold:number[][]=[
    [0,-.27,.27],[0,.19,.38],[.11,.31,1.08],[.19,.27,.9],[.23,.17,.45],
    [.31,.31,1.34],[.38,.32,.67],[.43,.16,.23],[.53,.17,.46],[.6,.22,.87],
    [.7,.23,.64],[.77,.17,.48],[.81,.36,1.21],[.96,.41,.86],[1.02,.24,.21],
    [1.15,.28,.59],[1.2,.52,1.07],[1.35,.61,1.37],[1.52,.52,.71],[1.62,.35,.3],
    [1.8,.42,.63],[1.92,.46,1.1],[2.01,.41,.62],[2.1,.29,.28],[2.14,.56,.83],[2.3,.63,1.27],[2.42,.56,.56],[2.54,.19,.45],
  ];
  const arch=(t:number,r:number,d:number):Point=>{
    const q=Math.min(t,1-t)*2*(6.96+2.22*PI/2),side=t<.5?1:-1;
    const a=Math.min(PI/2,q/2.22),x=6.96-Math.max(0,q-2.22*PI/2);
    return [side*(x+(2.22+r)*cos(a)),sy+(2.22+r)*sin(a)+.24*(1-(x/6.96)**2),face+d];
  };
  // Continue the bronze sections without changing the alloy at the spring.
  // Restrict worn gold to the narrow rolled edge next to the valance.
  const leaf=(r:number)=>r<.44?gilt:bronze;
  const light=(r:number,u:number)=>r<.44?1.27:r<1.2?.79:.59+.27*sin(PI*u);
  s.grid(128,mold.length-1,BRASS,(u,v)=>{
    const [r,d,k]=mold[Math.round(v*(mold.length-1))];
    const p=arch(u,r,d);
    const recess=r>1.02&&r<2.14&&abs(p[0])<5.04;
    if(recess) p[2]=face+.173;
    return [p,shade(recess?0x391f17:leaf(r),k*light(r,u))];
  });
  s.grid(128,10,DAMASK,(u,v)=>{
    const p=arch(u,2.47,.045);
    p[1]=mix(p[1],15.8,v);
    return [p,shade(0x511825,.38+.64*sin(v*PI))];
  });
  for(let i=0;i<=86;i++){
    const [x,y,z1]=arch(i/86,.589,.31);
    s.ball(x,y,z1,.067,i%2===0?gilt:gold,BRASS,8);
    const [xx,yy,zz]=arch(i/86,1.79,.52);
    if(abs(xx)<4.98)continue;
    const a=Math.min(PI/2,Math.min(i,86-i)*.11)*(i<=43?1:-1)+(i>43?PI:0);
    s.leaf(xx,yy,zz,a+.53,.285,.084,gilt);
    s.leaf(xx,yy,zz,a-.53,.235,.071,gold);
  }
  // Fanfare relief in a recessed tablet. The wings follow the curve of
  // the cornice, with the bell of each instrument pointing to the axis.
  s.flower(0,12.811,face+.39,.288,10,gilt);
  for(const side of sides) {
    s.inFrame((i,j,k)=>{
      const x=side*(2.53-i);
      return [x,12.792-.24*(x/6.96)**2+.836*j,face+.238+.96*k];
    },()=>herald(s));
    for(const x of [4.936,5.03])s.rod([side*x,12.16,face+.429],[side*x,13.24,face+.451],.051,gold);
    s.flower(side*5.12,12.65,face+.5,.397,9,gold);
    s.grid(12,mold.length-1,BRASS,(u,v)=>{
      const [r,d,k]=mold[Math.round(v*(mold.length-1))];
      // Recess a carved drop between the beads and gradually return the
      // moulding to its full projection as it runs into the curved arch.
      const panel=r>1.02 && r<2.14;
      const rise=Math.max(0,5*u-4);
      const depth=panel?mix(.167,d,rise*rise):d;
      const q=k*light(r,0)*(.59+.41*u);
      return [[side*(9.18+r),mix(.55,sy,u),face+depth],shade(panel&&u<.96?umber:leaf(r),q)];
    });
    s.box(side*10.56,7.87,-16.666,2.75,14.67,1.1,0x361610,TIMBER);
    // The lower pedestal cantilevers over the stage access passage.
    s.box(side*11.5,7.8,z-.46,4.58,15.8,.83,0x401b17,TIMBER);
    s.box(side*12.23,7.68,z+.008,2.79,15.54,.39,0x56141e,DAMASK);
    for(const x of [9.02,11.98,12.83]) {
      const r=x<10?.31:.386, y=x<10?stageY:.19;
      s.turn(x*side,y,z+.046,[[0,.36],[.16,.42],[.23,.36],[.39,.348],[.47,.405],[.57,.31],
        [.67,.355],[.74,r*.9]],gold,BRASS,32);
      const top=x<10?8.12:11.58;
      s.grid(80,15,STONE,(u,v)=>{
        const a=tau*u,t=r*(1-.078*v-.083*cos(20*a));
        const glow=(.78-.22*cos(20*a))*(.38+.54*sin(a*.5)+.44*sin(PI*v));
        return [[x*side+t*cos(a),mix(y+.74,top,v),z+.046+t*sin(a)],shade(x<10?bronze:ivory,glow)];
      });
      s.turn(x*side,top,z+.046,[[0,r,.61],[.086,r*1.09],[.18,r],[.45,r*1.36],[.56,r*1.6],[.67,r*1.48],[.74,r*1.7]],gold,BRASS,32);
      for(let i=0;i<10;i++) s.at(side*x,top,z+.046,i*tau/10,()=>{
        s.leaf(0,.06,r,PI/2,.54,.115,gilt);
        s.sweep(t=>[0,.18+.32*t,r+.065+.26*t*t],.025,gold,7);
      });
    }
    // A pendant of acanthus branches between the stage and each row
    // of boxes. The lower shoe sits on the cornice over the wing passage.
    s.at(side*10.76,0,face+.247,0,()=>{
      for(const [y,r] of [[.598,.193],[.834,.116],[7.31,.139]]){
        s.box(0,y,0,1.13,r,.35,umber,TIMBER);
        s.box(0,y+.036,.173,1.16,.047,.09,bronze,BRASS);
      }
      for(const h of [-1,1])s.rod([h*.455,.77,.036],[h*.455,7.48,.036],.043,bronze);
      for(let i=0;i<4;i++){
        const y=1.13+i*1.53;
        s.flower(0,y,.083,.224,6,gold);
        for(const sign of sides) {
          s.sweep(t=>[sign*(.366*sin(PI*t)+.062*sin(2*PI*t)),y+.062+1.34*t,.085+.027*sin(PI*t)],
            .027,gold,12,BRASS,5);
          for(let k=0;k<3;k++)s.leaf(0,y+.215+k*.211,.074,PI/2-sign*(.774-.182*k),
            .52,.128,k%2?gilt:gold,sign*.57);
        }
        s.leaf(0,y+.477,.112,PI/2,.71,.103,gilt);
      }
      for(let i=-3;i<=3;i++)s.leaf(0,7.47,.176,PI/2+i*.21,.696-.09*abs(i),.1,gold);
    });
    // Gilded arms carrying graduated lights on the returns.
    for(const y of [1.39,5.28,9.29,13.35]){
      s.at(side*12.28,y,z+.38,0,()=>{
        s.turn(0,-.45,0,[[0,.11],[.18,.28],[.65,.21],[.83,.39],[.91,.3]],bronze,BRASS,24);
        for(let k=-2;k<=2;k++) {
          s.sweep(t=>[k*.322*t,.22+.68*t*t,.75*t],.045,gold,10);
          s.ball(k*.322,.98,.75,.126,lamp,0,12,1.52);
        }
      });
    }
  }
}
