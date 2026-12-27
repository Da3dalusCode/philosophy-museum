import type {Box3} from 'three';
import {Work, BRASS, STONE, TIMBER, tint} from './craft';
import {plaque} from './lettering';
import {vestibuleFinish} from './upperPanels';
import {house as h} from '../../../data/museum/museumAuditorium';

// A view past the jamb (u=5.6) and the end of the screen (u=2.38)
// is possible only from an oblique approach on the bookshop side.
// Widen that cone and show the house unconditionally at the threshold.
export const canSeeHouse=(u:number,v:number)=>
  v<26.5 || (v<39 && v<26+1.5*(u-5.6));

// Keep the prepared house near the southern approach, with hysteresis
// on retreat. The entrance drive controls the first preparation.
export const nearHouse=(u:number,v:number,near:boolean)=>
  v>=-h.halfLength && Math.abs(u)<=h.halfWidth &&
  (v<28 || (u>(near?-6:-4) && v<(near?52:47)));

// From the threshold, the camera frustum can contain almost every seat
// even when the timber sound lock fills the view. Project the outermost
// corners of each bank onto its solid face. With the eye inside the four
// edge planes, the nearest z is the worst case for every inequality.
// Keep anything crossing an edge, above the partition or in front of it.
export function behindScreen(box:Box3, u:number, v:number, eye:number) {
  const left=h.opening+.02, right=13.77, low=.02, high=4.13;
  const near=v-h.screen, far=h.screen-box.max.z;
  if(near<=0 || far<=0 || u<=left || u>=right || eye<=low || eye>=high) return false;
  return (u-left)*far > (left-box.min.x)*near &&
    (right-u)*far > (box.max.x-right)*near &&
    (eye-low)*far > (low-box.min.y)*near &&
    (high-eye)*far > (box.max.y-high)*near;
}

// Only the vestibule can be seen across the rotunda. Its reveals, screen,
// inlay and lamp pools are independent of the elaborate room beyond it.
export function soundLock() {
  const s=new Work(),d=h.door, brass=0xd5aa67,wood=0x563121;
  const left=h.opening,right=13.8,mid=(left+right)/2,span=right-left;
  s.box(mid,2.08,h.screen,span,4.16,.34,0x331d18,TIMBER);
  s.box(5.96,4.18,23.60,15.74,.14,4.43,0x572a1c,TIMBER);
  s.box(0,-.089,23.83,27.6,.176,4.28,0x321620);
  // Carpet turns ninety degrees between the two thresholds.
  s.grid(40,12,STONE,(u,v)=>{
    const x=-13.8+u*27.6,z=21.64+v*4.36;
    return [[x,0,z],tint(0x7b2231,.36+.4*Math.sin(v*3)+.5*Math.exp(-(((x-d)/2)**2)))];
  });
  for(const side of [-1,1]){
    for(const w of [1,1.08]){
      const r=w*side;
      s.box((d+2*r)/2,.002,23.81-r,d,.003,.022,brass,BRASS);
      s.box(d+r,.002,(49.81-r)/2,.022,.003,2.19+r,brass,BRASS);
      s.box(r,.002,(45.45-r)/2,.022,.003,2.17-r,brass,BRASS);
    }
    // The structural reveal spans v=25.82…26.18. Bed the casing 10 mm
    // into the wall with a 20 mm rebate outside the clear opening.
    s.box(d+side*2.07,1.61,25.68,.1,3.22,.30,wood,TIMBER);
    s.box(d+side*2.12,1.63,25.6,.15,3.26,.09,brass,BRASS);
  }
  s.box(d,3.31,25.67,4.37,.16,.32,wood,TIMBER);
  s.box(d,3.23,25.56,4.41,.052,.14,brass,BRASS);
  s.box(d,.004,26,4,.008,.35,0xae7b45,BRASS);
  for(let i=0;i<6;i++){
    const a=left+i*span/6, w=span/6;
    s.grid(9,20,TIMBER,(u,v)=>{
      const b=.17+.53*Math.sin(u*Math.PI)**.36*Math.sin(v*Math.PI)**.4;
      const spill=Math.exp(-(((v-.52)*3)**2))*(i%2===0?1-u:u);
      return [[a+w*u,v*4.41,21.648],tint(0x8e4f33,b+spill*.44)];
    });
    s.box(a+.047,2.18,21.668,.089,4.36,.121,wood,TIMBER);
    s.box(a+.047,2.18,21.733,.016,4.36,.02,brass,BRASS);
    for (const x of [.15,w-.11])s.box(a+x,2.2,21.666,.012,3.68,.012,0xc49054,BRASS);
  }
  for(const y of [.13,.35,3.96,4.23]){
    s.box(mid,y,21.665,span,.115,.122,wood,TIMBER);
    s.box(mid,y+.056,21.72,span,.025,.04,brass,BRASS);
  }
  for(const x of [4.32,10.91]){
    s.box(x,2.16,21.75,.39,1.68,.14,0x482214,TIMBER);
    s.box(x,2.16,21.84,.26,1.45,.16,brass,BRASS);
    s.box(x,2.16,21.94,.18,1.37,.076,0xffe4ac);
    for(const y of [1.37,2.95])s.box(x,y,21.854,.34,.105,.22,0xd8ab67,BRASS);
  }
  // The screen, its return and the sign appear with the first gap.
  s.box(13.642,2.08,23.706,.1,4.2,4.176,0x452314,TIMBER);
  s.at(d,2.182,21.742,0,()=>plaque(s,'STALLS · BOXES',4.72,.694,-1));
  vestibuleFinish(s);
  return s.geometry();
}
