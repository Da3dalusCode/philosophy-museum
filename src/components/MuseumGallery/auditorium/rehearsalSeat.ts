import type {MuseumPose} from '../../../data/museum/museumWorldTypes';
import {curvedRow, house, limit, centerSeat, rowCentre, stageY} from '../../../data/museum/museumAuditorium';

export const selectedRow=typeof window!=='undefined' && new URLSearchParams(window.location.search).get('row')==='9' ? 9 : 1;
export const rehearsalStart = {x:rowCentre(selectedRow-1)+1.15,z:0,yaw:Math.PI/2,pitch:0};
export function seatZone(p:MuseumPose,row:number=selectedRow) {
  if(p.auditoriumStorey)return 'away';
  if(Math.abs(p.z)>1.05){
    // The side aisles also lead to the stage. Route a visitor around
    // the solid bank, never through chairs or down from the boxes.
    if(p.x<house.flat+curvedRow(p.z))return 'apron';
    if(p.x<rowCentre(8)+2.35)return 'side';
    return 'away';
  }
  const distance=p.x-rowCentre(row-1);
  if(distance < -2.1) return 'past';
  return distance<=2.35 ? 'near' : distance<7 ? 'approach' : 'aisle';
}
const ease=(x:number)=>{
  const t=limit(x);
  return t*t*(3-2*t);
};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;

// Walking sees a single solid bank. Only this short, reversible movement
// uses the footwell between two rows, and always lands back in the aisle.
export class SeatMotion {
  row:number;
  constructor(row:number=selectedRow){this.row=row}
  phase:'walking'|'entering'|'seated'|'leaving'='walking';
  private from={x:0,z:0};
  private time=0;
  private heading=0;
  private tilt=0;
  lower=0;
  settled=false;

  // Both stops are reachable on an ordinary walk. Lock the row from
  // the moment a visitor sits until they are safely back in the aisle.
  approach(p:MuseumPose) {
    if(this.phase==='walking')this.row=p.x>=rowCentre(8)-2.1 ? 9 : 1;
    return seatZone(p,this.row);
  }

  sit(p:MuseumPose) {
    if(this.phase!=='walking' || seatZone(p,this.row)!=='near')return;
    const chair=centerSeat(this.row,-3);
    this.from={x:p.x,z:p.z};
    const angle=Math.atan2(-chair.u,chair.v-house.lecternV)-Math.PI/2+p.yaw;
    this.heading=-Math.atan2(Math.sin(angle),Math.cos(angle));
    this.tilt=Math.atan2(stageY+1.19-(chair.y+1.22),Math.hypot(chair.v-house.lecternV,chair.u))-p.pitch;
    this.phase='entering';
    this.time=0;
  }

  stand() {
    if(this.phase!=='seated')return;
    this.phase='leaving';
    this.settled=false;
    this.time=0;
  }

  step(p:MuseumPose,dt:number,reduce:boolean) {
    if(this.phase==='walking' || this.settled)return false;
    const previous=this.time;
    this.time+=Math.min(.08,dt);
    if(this.phase==='seated'){
      if(this.time>=.68)this.settled=true;
      return true;
    }
    const arriving=this.phase==='entering';
    const chair=centerSeat(this.row,-3);
    const duration=reduce ? .18 : 2.38;
    const progress=limit(this.time/duration);
    const t=arriving?progress:1-progress;
    const across=ease((t-.19)/.6);
    const sit=ease((t-.74)/.26);
    const line=rowCentre(this.row-1) - house.pitch*.51;
    p.z=mix(this.from.z,-chair.u,across);
    p.x=mix(this.from.x,line+curvedRow(p.z),ease(t/.28)) + house.pitch*.51*sit;
    this.lower=sit;
    if(arriving){
      // Apply only the change in heading, preserving all visitor look input.
      const turn=ease(progress)-ease(previous/duration);
      p.yaw+=this.heading*turn;
      p.pitch+=this.tilt*turn;
    }
    if(progress===1){
      this.phase=arriving?'seated':'walking';
      this.time=0;
    }
    return true;
  }
}
