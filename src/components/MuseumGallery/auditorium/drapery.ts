import {sides, stageY} from '../../../data/museum/museumAuditorium';
import {type Work,type Point,mix,shade,bell,PI,sin,cos,tau,exp,abs,BRASS,TIMBER,STAGE_VELVET,DAMASK,gold,gilt,bronze,oak} from './craft';

// Two different families of pleats. The vertical legs tighten under a
// tasseled cord and pool at the deck. A hanging swag instead folds along
// the catenaries between its two pins.
function leg(s:Work,side:number,layer:number) {
  const fall=(u:number,v:number) => {
    const tuck=bell((v-.32)/.135);
    const fan=v*v*(.32+.68*v);
    const angle=tau*(u*(layer===0?8:6)+.091*sin(8*v+4*u)+.023*cos(9*u));
    const fold=cos(angle)+.26*cos(2*angle+.68)+.07*sin(angle*3);
    const depth=(.25-.151*tuck+.11*bell(v/.08))*fold;
    const a=7.08+.89*tuck-4.8*fan;
    const b=9.465-.49*tuck;
    const x=mix(a,b,u)+layer*.129;
    const y=stageY+v*15.06+.057*(1+cos(angle))*exp(-v*22)*Math.min(1,54*v);
    const z=-18.51-.87*layer+depth+.19*cos(v*tau)-.31*tuck;
    const catchLight=.105+.62*(.5+.5*sin(angle+.91))**1.68+.16*fold+.20*bell(u/.054);
    const light=Math.max(.048,catchLight)*(.51+.75*bell((v-.55)/.37)+.4*bell((v-.08)/.12))*(1-layer*.52);
    return {p:[side*x,y,z] as Point,light};
  };
  s.grid(112,54,STAGE_VELVET,(u,v)=>{
    const {p,light}=fall(u,v);
    return [p,shade(layer?0x7f2725:0x8b2332,light)];
  });
  for(const du of [.009,.031,.082]){
    s.grid(2,60,BRASS,(u,v)=>{
      const {p,light}=fall(du+.009*u,v);p[2]+=.035;
      return [p,shade(gilt,.45+light*.7)];
    });
  }
  if(layer) return;
  for(let i=0;i<4;i++)s.sweep(u=>[side*(7.95+1.64*u),1.42+.076*i-.44*sin(PI*u),-18.2+.11*sin(PI*u)],.038,gold,26);
  s.sweep(t=>[side*(8.09-.47*sin(t*2.1)),1.33-1.31*t,-18.10+.06*t],.039,gilt,13);
  s.turn(side*7.69,-.74,-18.02,[[0,.17,.5],[.08,.145,.95],[.46,.08,1.08],[.51,.118,.77],[.59,.11],[.64,.064],[.72,.026]],gold);
}
// The acoustic drop is quiet at the speakers' shoulders. Its line of
// gathering starts off centre, following the weight of the hanging velvet.
function drop(s:Work) {
  s.grid(248,42,STAGE_VELVET,(u,v)=>{
    const x=(u-.5)*15.18,y=v*15.83+stageY;
    const fall=u*tau*21+.53*sin(tau*u*3+v*.76)+.35*cos(u*tau*5+.5*v)+.46*sin(9*v+8*u);
    const pleat=.61*cos(fall)+.29*cos(fall*2+.4)+.086*cos(fall*3);
    const ripple=.123*sin(4.25*x+7.1*y)*bell((y-stageY)*1.8);
    const z=-24.935+.109*pleat+ripple*.44;
    const catchLight=.51+.28*sin(fall+.92)+.13*cos(fall*2-.17)+.084*cos(3.7*x-y);
    const light=(.36+.58*bell((y+.68)/2.65)+1.01*bell((y-stageY)/.85))*(.34+.82*bell((abs(x)-2)/3));
    return [[x,y,z],shade(0x6a1621,Math.max(.07,catchLight)*light)];
  });
  for(const e of [.31,.44,.49])s.sweep(t=>[(t-.5)*14.18,stageY+e+.05*cos(tau*12*t),-24.77],.013,bronze,132,BRASS,4);
  s.sweep(t=>[(t-.5)*14.18,stageY+.84-.27*abs(sin(tau*6*t)),-24.772],.014,bronze,144,BRASS,4);
  for (let j=0;j<12;j++){
    const x=14.18*(j-5.5)/12;
    s.flower(x,stageY+.96,-24.761,.13,6,bronze);
  }

}

export function drapery(s:Work) {
  // Deeply recessed textile behind the speakers. Quiet below head height.
  s.box(0,6,-25.39,27.6,21,.71,0x1b1014);
  drop(s);
  s.box(0,stageY+.061,-24.958,15.32,.122,.226,0x201317,TIMBER);
  for (const side of sides) {
    for(let i=0;i<2;i++) leg(s,side,i);
    // The tall stage wings return all the way into the acoustic shell.
    for(let k=0;k<6;k++){
      const x=side*(7.12+.5*k);
      s.box(x,3.56,-24.82,.43,14.5,.16,shade(oak,.5+k*.1),TIMBER);
      s.box(x,3.56,-24.69,.095,14.5,.22,bronze,BRASS);
    }
    for(const x of [6.94,6.83,5.93])s.box(x*side,2.37,-24.906,.036,11.53,.035,bronze,BRASS);
    for(let i=0;i<7;i++){
      const x=side*(.5+i*.95);
      s.box(x,stageY+.083,-24.861,.948,.164,.199,0x201317,TIMBER);
      s.box(x,stageY+.161,-24.906,.583,.026,.084,bronze,BRASS);
      s.box(x,stageY+.152,-24.757,.91,.068,.059,0x4d291b,BRASS);
    }
  }
  s.box(0,12.76,-19.26,20,4.76,.32,0x44141a,DAMASK);
}
