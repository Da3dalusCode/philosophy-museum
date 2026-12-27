import {house as h} from '../../../data/museum/museumAuditorium';
import {type Work,PI,bell,sin,shade,oak,gold,gilt,bronze,lamp,umber,BRASS,TIMBER} from './craft';

// Only the lower panels and lamps can be seen through the entrance.
// Split these two bays at the deck so that the upper lining still uses
// the house lighting and is built only with the rest of the auditorium.
export function panel(s:Work,sign:number,v:number,vestibule=false) {
  const low=v<0?h.bowl-.24:0;
  const split=sign>0 && v>20;
  const start=split && !vestibule?h.box:v<=16.46?4.38:0,end=vestibule?h.box:14.71-low;
  s.at(sign*13.59,low,v,-sign*PI/2,()=>{
    const w=v===24.39?3.17:v===-15.63?2.43:v===-18?2.28:v<0?6.73:4.22;
    s.grid(15,split?vestibule?9:21:30,TIMBER,(u,t)=>{
      const y=start+t*(end-start);
      return [[(u-.5)*w,y,.02],shade(0x682f21,.21+.92*bell((y-2.3)/1.77)*sin(u*PI)+.42*bell((y-6)/1.5))];
    });
    for(let j=start?1:0;j<(vestibule?1:3);j++){
      s.framePanel(0,2.35+j*4.38,.045,w-.19,4.09,.078,umber,TIMBER);
      s.framePanel(0,2.35+j*4.38,.079,w-.38,3.92,.029,gold);
      s.box(0,2.35+j*4.38,.103,.38,1.51,.137,bronze,BRASS);
      s.box(0,2.35+j*4.38,.18,.206,1.32,.096,lamp);
    }
  });
}

export function vestibuleFinish(s:Work) {
  for(const v of [20.68,24.39])panel(s,1,v,true);
  // The upper stair landing rests on the coffered lid of the sound lock.
  for(let i=0;i<=6;i++){
    const x=-1.849+2.57*i;
    s.box(x,4.099,23.815,.16,.145,4.13,oak,TIMBER);
    s.box(x,4.023,23.815,.047,.021,4.13,gold,BRASS);
    if(i===6)continue;
    for(const z of [22.841,24.77]){
      s.turn(x+1.285,4.046,z,[[0,.163],[.064,.271],[.1,.231]],gilt,BRASS,24);
      s.ball(x+1.285,4.06,z,.153,0xffefc9,0,16,.54);
    }
  }
  for(const z of [21.817,23.807,25.68])s.box(5.963,4.091,z,15.72,.14,.106,umber,TIMBER);
}
