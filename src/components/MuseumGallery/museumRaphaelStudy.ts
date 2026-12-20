import type {PerspectiveCamera} from 'three';
import {decodedTextureBytes} from '../../data/museum/museumTexturePolicy';
import type {DocentTour} from '../../data/museum/museumDocentTours';
import type {DocentSession} from './museumDocentSession';
import {arc, ease, mix} from './museumDocentPath';

// World metres at the Gallery 01 east wall, after the label clearance in
// museumPrintArea. Use the same 1280 × 870 photo coordinates as the reels.
export const raphaelId = 'greek-philosophy-reception';
const wall = 75.801, centreZ = -75.885, centreY = 2.17076, pixel = 2.188477/870;

// The observer stays on the original viewing mark. On a phone the visitor
// behind the group cannot physically walk closer without hitting a guest.
function framing(tour:DocentTour, t:number, reduced:boolean) {
  const [,,perspective,hands,books,returning] = tour.longVisit!.directions['first-02'];
  const start=perspective.at+1.65, close=hands.end-.65;
  const wide=tour.longVisit!.recordings['first-02'].duration-.15;
  const amount = reduced ? Number(t>=hands.at && t<wide)
    : ease(t,start,close)*(1-ease(t,returning.end+2.65,wide));
  const reading = reduced ? .4 : ease(t,books.at-.5,books.end);
  const steps = reduced ? Number(t>=returning.at+.75) : ease(t,returning.at-.65,returning.end-.25);
  // Frame both faces with their gestures. Settle just a little lower
  // when the rings move to the other hands, then reveal the steps again.
  return {
    amount,steps,x:mix(644+11*reading,713,steps),y:mix(542+13*reading,646,steps),
    moving:(t>=start && t<=close+.35) || (t>=books.at-.5 && t<=books.end+.35) ||
      (t>=returning.at-.65 && t<=wide+.35),
  };
}

export function raphaelMoving(tour:DocentTour,t:number) {
  return framing(tour,t,false).moving;
}

export function raphaelSubject(tour:DocentTour,t:number,reduced:boolean): [number,number,number] | undefined {
  const shot=framing(tour,t,reduced);
  if (shot.amount<.3) return;
  return [wall,centreY+(435-shot.y)*pixel,centreZ-(shot.x-640)*pixel];
}

export function raphaelView(tour:DocentTour,t:number,reduced:boolean,
  x:number,z:number,eye:number,yaw:number,pitch:number) {
  const shot=framing(tour,t,reduced);
  const side=z-centreZ+(shot.x-640)*pixel;
  const height=centreY+(435-shot.y)*pixel-eye;
  return {
    yaw:mix(yaw,Math.atan2(x-wall,side),shot.amount),
    pitch:mix(pitch,Math.atan2(height,Math.hypot(x-wall,side)),shot.amount),
  };
}

export function raphaelZoom(session:DocentSession|undefined, camera:PerspectiveCamera, reduced:boolean) {
  if (session?.tour.id!=='first' || session.frame.exhibit!==raphaelId || session.freeLook) return 1;
  const {phase,following}=session.get();
  if (!following || phase!=='speaking') return 1;
  const shot=framing(session.tour,session.frame.seconds ?? 0,reduced);
  if (!shot.amount) return 1;
  // Let a manual turn or an answer finish returning to the fresco before
  // magnifying anything. The FOV changes with aspect on narrow screens.
  const {x,y,z}=camera.position;
  const yaw=Math.atan2(x-wall,z-centreZ+(shot.x-640)*pixel);
  const pitch=Math.atan2(centreY+(435-shot.y)*pixel-y,x-wall);
  const error=Math.hypot(arc(camera.rotation.y,yaw),camera.rotation.x-pitch);
  const lock=reduced ? 1 : 1-ease(error,.06,.27);
  const height=pixel*mix(Math.max(188,211/camera.aspect),Math.max(355,350/camera.aspect),shot.steps);
  const zoom=2*(x-wall)*Math.tan(camera.fov*Math.PI/360)/height;
  // Ease in log focal length so the last metre doesn't rush at the visitor.
  return Math.pow(Math.max(1,zoom),shot.amount*lock);
}

// Only the centre of the photograph needs a close-up. Include its entire
// mip chain in the same optional study budget as the ordinary panel.
export const raphaelTile = {left:424,top:368,width:448,height:416};
const levels = [4.5,3.375,2.25,1.125].map(scale=>{
  const width=raphaelTile.width*scale, height=raphaelTile.height*scale;
  return {width,height,bytes:decodedTextureBytes({width,height,mipmaps:true})};
});

export function raphaelReservation(session:DocentSession|undefined,compact:boolean) {
  if (session?.tour.id!=='first') return 0;
  const {index,phase}=session.get();
  if (session.tour.stops[index-1]?.id!==raphaelId || phase==='walking' || phase==='aside') return 0;
  return levels[compact ? 2 : 0].bytes;
}

export const raphaelLevel = (available:number) => levels.find(level=>level.bytes<=available);
