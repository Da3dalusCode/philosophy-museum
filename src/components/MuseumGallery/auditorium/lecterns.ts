import {house as h, sides,stageY} from '../../../data/museum/museumAuditorium';
import {type Work,mix,shade,PI,sin,cos,tau,BRASS,TIMBER,LEATHER,bronze,gilt,gold,night,oak,umber,lamp} from './craft';

function cabinet(s:Work,sign:number) {
  const enamel=sign<0?0x6e1c2b:0x13414a;
  // Ebonised plinth, curved book-matched burr and two turned corner stiles.
  for(const [y,w,d,l,c,m] of [[.026,.82,.54,.052,0x221618,TIMBER],
    [.062,.83,.552,.024,bronze,BRASS],[.112,.77,.48,.079,umber,TIMBER],
    [.161,.71,.461,.022,gilt,BRASS],[.527,.665,.424,.72,0x552517,TIMBER],
    [.886,.75,.532,.068,umber,TIMBER],[.937,.799,.56,.045,gold,BRASS],
    [.987,.808,.576,.056,oak,TIMBER]])s.box(0,y,0,w,l,d,c,m);
  for(const side of sides){
    const x=side*.317;
    s.turn(x,.172,.188,[[0,.058],[.028,.057],[.044,.043],[.092,.042],[.112,.045],
      [.126,.036],[.545,.035],[.59,.051],[.612,.044],[.65,.062],[.69,.057]],gold,BRASS,18);
    s.at(side*.337,.517,0,side*PI/2,()=>{
      s.framePanel(0,0,0,.326,.58,.018,bronze);
      s.flower(0,0,.004,.084,8,gilt);
    });
  }
  s.grid(20,14,TIMBER,(u,v)=>{
    const x=(u-.5)*.544;
    return [[x,mix(.165,.85,v),.218+.042*sin(PI*u)],shade(oak,.74+.45*sin(PI*u)-.32*v**6)];
  });
  s.inFrame((x,y,z)=>[x,y,.225+.042*cos(PI*x/.544)+z],()=>{
    s.framePanel(0,.512,.001,.495,.596,.018,gold);
    s.framePanel(0,.512,.008,.458,.557,.006,gilt);
    for (const side of sides){
      const p=side*.202;
      for(const y of [.263,.76])s.ball(p,y,.007,.009,gilt);
      s.leaf(0,.296,.015,PI/2+.62*side,.169,.016,gilt,side*1.32);
    }
    s.grid(56,3,LEATHER,(u,v)=>[[.184*v*cos(u*tau),.55+.184*v*sin(u*tau),.014],shade(enamel,.77+.39*sin(u*tau)*v)]);
    s.ring(0,.55,.024,.181,.016,gold,64);
    s.ring(0,.55,.024,.159,.004,gilt,64);
    // A sun and an eclipsed moon. These carry the two colours of the cameos
    // at the entrance without assigning portraits to the future speakers.
    if(sign<0) {
      for(let i=0;i<16;i++)s.leaf(0,.55,.024,tau*i/16,i%2?.12:.142,.011,gilt);
      s.ball(0,.55,.034,.056,gold,BRASS,16);
    } else {
      s.grid(36,6,BRASS,(u,v)=>{
        const a=(u-.5)*PI;
        return [[cos(a)*(.033-.121*v),.55+.122*sin(a),.029],shade(gilt,.78+v*.6)];
      });
      s.flower(.074,.579,.029,.032,6,gilt);
    }
  });
  s.framePanel(0,.619,-.22,.553,.38,.024,bronze);
  s.box(0,.47,-.249,.56,.034,.11,umber,TIMBER);

  // Inclined reading surface with a brass lip on the speaker's edge.
  s.inFrame((x,y,z)=>[x,1.087+y*.97+z*.243,z*.97-y*.243],()=>{
    s.box(0,0,0,.928,.085,.64,0x512419,TIMBER);
    s.box(0,.028,0,.936,.013,.646,gold,BRASS);
    s.box(0,.054,0,.87,.026,.574,0x2d1715,TIMBER);
    s.box(0,.069,0,.836,.005,.55,enamel,LEATHER);
    for(const side of sides) {
      s.box(side*.403,.073,0,.003,.004,.523,gold,BRASS);
      s.box(0,.073,.261*side,.803,.004,.004,gold,BRASS);
      s.box(0,.073,.252*side,.793,.004,.003,bronze,BRASS);
    }
    s.box(0,.087,-.293,.711,.047,.025,gold,BRASS);
  });
  // A shock mount on the outer edge leaves the papers and the aisle
  // between the actors clear. Aim the grille past the top of the lamp.
  const x=.37*sign;
  s.turn(x,1.17,.142,[[0,.05],[.038,.051],[.047,.036],[.071,.022]],night,BRASS);
  s.turn(x,1.22,.142,[[0,.024],[.015,.022]],gilt);
  s.sweep(t=>[x-.26*sign*t*t,1.236+.176*sin(PI*.455*t),.142-.214*t*t],.012,0x1c1a20,18,BRASS,9);
  s.rod([sign*.111,1.409,-.071],[sign*.024,1.427,-.131],.024,night,BRASS);
  s.rod([sign*.079,1.417,-.094],[sign*.065,1.419,-.103],.026,gilt);
  s.ball(sign*.024,1.427,-.131,.036,0x25232b,BRASS,14,1.06);
  s.rod([sign*.104,1.41,-.075],[sign*.09,1.414,-.088],.025,0x8d1c18,BRASS);
  // Shielded gooseneck library lamp; clear of the sightline between faces.
  for(const d of sides) {
    const x=.264*d;
    s.turn(x,1.185,.245,[[0,.035],[.022,.034],[.039,.018],[.055,.013]],bronze,BRASS);
    s.sweep(t=>[x,1.236+.057*sin(t*PI*.72),.245-.168*(1-cos(PI*t))*.5],.011,gold,14,BRASS,9);
  }
  s.grid(2,20,BRASS,(a,b)=>{
    const t=PI*(b-.13);
    return [[(a-.5)*.626,1.28+.036*sin(t),.077+.051*cos(t)],shade(gold,.31+.89*sin(t)**2)];
  });
  s.rod([-.29,1.274,.065],[.29,1.274,.065],.014,lamp,0,12);
  for(const d of sides)s.ball(.312*d,1.283,.077,.027,gilt,BRASS,12);
}

export function lecterns(s:Work) {
  for(const sign of sides)s.at(sign*h.lectern,stageY,h.lecternV,-sign*.31,()=>cabinet(s,sign));
}
