import {house as h,sides} from '../../../data/museum/museumAuditorium';
import {type Work,section,shade,bronze,gold,oak,umber,BRASS,DAMASK,TIMBER,PI,sin} from './craft';

// Solid flanks join the proscenium to the side walls under the boxes.
function lining(s:Work){
  s.box(0,2.61,-.174,4.16,5.42,.28,umber,TIMBER);
  s.grid(30,22,DAMASK,(u,v)=>[[(u-.5)*4.1,.12+5.14*v,-.029],
    shade(0x701727,.21+.57*sin(PI*u)*sin(PI*v))]);
  for(const y of [.09,.73,.86,4.33,4.52]){
    s.box(0,y,0,4.12,.114,.084,oak,TIMBER);
    s.box(0,y+.049,.043,4.12,.02,.028,bronze,BRASS);
  }
  s.box(0,.397,0,4.11,.57,.048,umber,TIMBER);
  s.framePanel(0,2.602,-.012,3.365,2.918,.046,bronze);
  s.flower(0,2.651,.006,.414,12,gold);
  for(const side of sides)for(let i=0;i<5;i++)
    s.leaf(side*(.415+i*.139),2.606,.002,side===1?.82:PI-.82,.492-.047*i,.068,bronze);
}
export function wings(){
  return [
    section('Stage flanks',lining,sides.map(side=>({x:side*11.637,y:h.bowl,z:h.wingWall-.099}))),
    section('Acoustic returns',s=>{
      for(const side of sides)s.box(side*h.wing,-1.88,(h.rear+h.wingWall)/2,.12,5.32,h.wingWall-h.rear,umber,TIMBER);
    }),
  ];
}
