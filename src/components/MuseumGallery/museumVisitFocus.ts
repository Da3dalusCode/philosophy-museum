import type {PerspectiveCamera} from 'three';
import type {DocentStop,DocentTour,VisitShot} from '../../data/museum/museumDocentTours';
import type {DocentSession} from './museumDocentSession';
import {arc,ease,mix} from './museumDocentPath';

// Follow one change of attention at a time. A direct transition avoids
// panning back past the same wall between a speaker and a closer look.
function crossing(shots: VisitShot[], t:number, reduced:boolean) {
  let before=shots[0];
  for (let i=1;i<shots.length;i++) {
    const after=shots[i];
    if (t>=after.word) { before=after; continue; }
    if (reduced || t<=after.word-after.transition) break;
    return {before,after,amount:ease(t,after.word-after.transition,after.word)};
  }
  return {before,after:before,amount:1};
}

function aim(stop:DocentStop,shot:VisitShot,x:number,z:number,eye:number,aspect:number) {
  const [a,b,c]=shot.centre;
  const [guide,,listener]=stop.places;
  const yaw=Math.atan2(x-a,z-c);
  const pitch=Math.atan2(b-eye,Math.hypot(x-a,z-c));
  if (shot.subject==='guide' || shot.subject==='exhibit') return {yaw,pitch};
  const guideYaw=Math.atan2(x-guide[0],z-guide[1]);
  if (shot.subject==='pair') {
    // The visitor at the mill speaks from the guide’s side. Center the
    // angle between their faces rather than the midpoint on the floor.
    const guest=Math.atan2(x-listener[0],z-listener[1]);
    return {yaw:guideYaw+.5*arc(guideYaw,guest),pitch:-.1};
  }
  // Leave space above the print for the tour controls. A low object
  // (such as the billiard table) still needs the speaker in view.
  const table=stop.id==='hume-causation-billiard-table';
  // When listeners flank the work, give the outer shoulder room on
  // narrower screens without losing Anna on the other side.
  const share=stop.framedListeners ? mix(-.255,.03,ease(aspect,1.12,1.65))
    : table ? .25 : mix(.4,.35,ease(aspect,1.1,1.7));
  const height=table ? 1.7 : b+.16;
  return {yaw:yaw+share*arc(yaw,guideYaw),pitch:Math.atan2(height-eye,Math.hypot(x-a,z-c))};
}

export function visitComposition(stop:DocentStop,t:number,reduced:boolean,
  x:number,z:number,eye:number,aspect:number,exchange=0) {
  const {before,after,amount}=crossing(stop.shots!,t,reduced);
  const a=aim(stop,before,x,z,eye,aspect);
  const b=before===after ? a : aim(stop,after,x,z,eye,aspect);
  const yaw=a.yaw+arc(a.yaw,b.yaw)*amount;
  const pitch=mix(a.pitch,b.pitch,amount);
  const [gx,gz]=stop.places[0];
  return {
    before,after,amount,
    yaw:yaw+exchange*arc(yaw,Math.atan2(x-gx,z-gz)),
    pitch:mix(pitch,Math.atan2(1.39-eye,Math.hypot(x-gx,z-gz)),exchange),
  };
}

function composedZoom(stop:DocentStop,t:number,reduced:boolean,camera:PerspectiveCamera) {
  const {x,y,z}=camera.position;
  const {before,after,amount,yaw,pitch}=visitComposition(stop,t,reduced,x,z,y,camera.aspect);
  const error=Math.hypot(arc(camera.rotation.y,yaw),camera.rotation.x-pitch);
  // Allow a manual look to finish returning before bringing the detail in.
  const lock=reduced ? 1 : 1-ease(error,.135,.415);
  const scale=2*Math.tan(camera.fov*Math.PI/360);
  const focal=({height,width,subject,centre:[a,,c]}:VisitShot)=>{
    if (subject==='pair') {
      // On a phone the viewer starts farther back, beyond both speakers.
      // Allow room for the visitor's shoulders on the nearer side.
      const [g,,k]=stop.places;
      const side=([a,b]:[number,number])=>Math.atan2(x-a,z-b);
      const span=Math.abs(arc(side(g),side(k)))/2;
      const margin=Math.atan2(.32,Math.hypot(x-k[0],z-k[1]));
      return Math.max(1,Math.min(1.96,scale*camera.aspect/(2*Math.tan(span+margin))));
    }
    if (!height) return 1;
    const zoom=scale*Math.hypot(x-a,z-c)/Math.max(height,width/camera.aspect);
    return Math.max(1,Math.min(7.2,zoom));
  };
  // Optical crossings ease in log focal length. There is no dolly through
  // a visitor, and the selected exhibit stays under the real 3D camera.
  return Math.pow(focal(before),(1-amount)*lock)*Math.pow(focal(after),amount*lock);
}

export function visitFocus(tour:DocentTour,index:number,t:number,reduced:boolean) {
  const stop=tour.stops[index-1];
  if (!tour.longVisit || !stop) return;
  if (stop.shots?.length) {
    const {before,after,amount}=crossing(stop.shots,t,reduced);
    const study=amount<.5 ? before : after;
    const weight=study.height ? Math.abs(2*amount-1) : 0;
    return {study,weight,moving:before!==after};
  }
  const study=stop.closeup;
  if (!study) return;
  const {word}=study, start=word-3.15, end=word+study.hold;
  if (t<start || t>end+3.25) return;
  const weight=reduced ? Number(t>=word && t<end)
    : ease(t,start,word+.68)*(1-ease(t,end,end+3.25));
  return {study,weight,moving:t<word+1 || t>=end};
}

export function visitZoom(session:DocentSession|undefined,camera:PerspectiveCamera,reduced:boolean) {
  if (!session || session.freeLook) return 1;
  const {phase,index,following}=session.get();
  if (!following) return 1;
  const stop=session.tour.stops[index-1];
  if (stop?.shots?.length && phase==='walking' && !reduced && session.frame.incomingLens) {
    return Math.pow(composedZoom(stop,0,false,camera),session.frame.incomingLens);
  }
  if (stop?.shots?.length && (phase==='speaking' || phase==='meeting' || phase==='introducing')) {
    return composedZoom(stop,phase==='speaking' ? session.frame.seconds ?? 0 : 0,reduced,camera);
  }
  if (phase!=='speaking') return 1;
  const shot=visitFocus(session.tour,index,session.frame.seconds ?? 0,reduced);
  if (!shot?.weight) return 1;
  const {study:{centre:[a,b,c],width,height},weight}=shot;
  const {x,y,z}=camera.position;
  const range=Math.hypot(x-a,z-c);
  const error=Math.hypot(arc(camera.rotation.y,Math.atan2(x-a,z-c)),camera.rotation.x-Math.atan2(b-y,range));
  const lock=reduced ? 1 : 1-ease(error,.14,.46);
  const zoom=2*range*Math.tan(camera.fov*Math.PI/360)/Math.max(height,width/camera.aspect);
  return Math.pow(Math.max(1,Math.min(4.5,zoom)),weight*lock);
}
