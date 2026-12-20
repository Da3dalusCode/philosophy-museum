import type {DocentTour} from '../../data/museum/museumDocentTours';
import type {MuseumPose} from '../../data/museum/museumWorldTypes';
import {spokenCue} from '../../data/museum/museumSpokenCue';
import type {MuseumDocentFrame, MuseumEscortActor} from './museumDocentFrame';
import {arc, ease} from './museumDocentPath';
import {raphaelId, raphaelSubject} from './museumRaphaelStudy';
import {visitFocus} from './museumVisitFocus';

type Point = MuseumEscortActor['focus'];

// A visitor to one side can see the guide and the exhibit by turning
// their shoulders. Someone between the two would have to turn right
// around. Keep that person's feet turned towards the work instead.
export function listeningBearing(guide: number, work: number, asks = false) {
  const span = arc(guide, work);
  // A questioner needs both sightlines without having to swivel 100°
  // from a planted stance. Split the turn between the two shoulders.
  if (asks && Math.abs(span)<=2.3) return guide + span*.5;
  return guide + span * (.55 + .35 * ease(Math.abs(span), 1.65, 2.28));
}

const model: Point = [114.5, 1.12, -66.1];
const poster: Point = [95.91, 1.856, -65.075];
const reaction = [.28, .44, .22, .55, .37, .16, .62, .33];

// Select actual targets, never a point in empty space between two
// people. The skeleton eases head and chest towards the new sightline.
function target(p: MuseumEscortActor, point: Point, person = false) {
  p.attending = person;
  p.focus[0] = point[0];
  p.focus[1] = point[1];
  p.focus[2] = point[2];
}

// Even a perfectly accurate gaze at Anna looks like a stare at the
// player if the two faces line up from this particular listener's mark.
function canSee(p: MuseumEscortActor, point: Point, viewer: MuseumPose) {
  const bearing = Math.atan2(point[0]-p.x, point[2]-p.z);
  if (Math.abs(arc(p.yaw,bearing)) > 1.15) return false;
  const vx = viewer.x-p.x, vz = viewer.z-p.z;
  return Math.abs(arc(bearing,Math.atan2(vx,vz))) > .23;
}

export function createTourListening(tour: DocentTour, frame: MuseumDocentFrame) {
  const visit = tour.longVisit!;
  const first = tour.id === 'first';
  const intro = visit.recordings[tour.id+'-00'];
  const tableAt = first ? 3.2 : spokenCue(intro, 'Over the next fifty minutes') ?? intro.duration - 10;
  const tableUntil = first ? 6.6 : intro.duration - 3;
  const guide: Point = [0,1.585,0], guest: Point = [0,1.57,0];
  const intervals = tour.stops.map((_,i)=>{
    const line = visit.recordings[tour.id+'-'+String(i+1).padStart(2,'0')];
    const turns = line?.speakers;
    return turns?.flatMap(({actor,at},j)=>actor ? [{actor,at,end:turns[j+1]?.at ?? line.duration}] : []);
  });

  function rest(index:number, seconds:number, viewer:MuseumPose, still:boolean, answering:boolean) {
    const stop = tour.stops[index-1], lead = frame.actors[0];
    guide[0] = lead.x;
    guide[2] = lead.z;
    const study = visitFocus(tour,index,seconds,still);
    const fresco = stop?.id===raphaelId && first ? raphaelSubject(tour,seconds,still) : undefined;
    for (let j=1; j<frame.actors.length; j++) {
      const p = frame.actors[j], lag = still ? 0 : reaction[j-1] ?? .4;
      const t = seconds-lag;
      if (!stop) {
        const point = first && t>=29.4 && t<33.1 ? poster
          : t >= tableAt && t < tableUntil ? model : guide;
        const chosen = canSee(p,point,viewer) ? point : guide;
        target(p,chosen,chosen===guide);
        continue;
      }
      // Turn to Anna as we draw breath to speak and hold for her reply.
      // The other guests hear the first words before they turn towards us.
      const turn = !answering && intervals[index-1]?.find(c=>c.actor===j
        ? seconds>=c.at-.76 && seconds<c.end+2.45
        : t>=c.at && t<c.end+.28);
      if (turn) {
        const speaker = frame.actors[turn.actor];
        guest[0]=speaker.x;
        guest[2]=speaker.z;
        if (j !== turn.actor && canSee(p,guest,viewer)) {
          target(p,guest,true);
          continue;
        }
      }
      const speaker = Boolean(turn && j===turn.actor);
      // Stagger reactions during a change of subject. A held shot shares
      // one lookup across the group.
      const close = study?.moving && lag ? visitFocus(tour,index,t,still) : study;
      const shot = close && 'subject' in close.study ? close.study.subject : undefined;
      const centre = close && ((!shot && close.weight>.42) || shot==='exhibit')
        ? close.study.centre : fresco;
      const pointing = stop.indicate.findIndex(([a,b])=>t>=a+.18 && t<=b+2.4);
      const aim = stop.aims?.[pointing];
      const directed = !answering && (Boolean(centre) || (pointing>=0 && aim!=='group') ||
        stop.looks?.some(({from,until})=>t>=from && t<until) ||
        (stop.id==='hume-causation-billiard-table' && t<16));
      const demonstration = aim==='hand' && lead.gesture>.2 ? lead.subject : Array.isArray(aim) ? aim : undefined;
      const work = demonstration ?? centre ?? stop.object;
      const hearing = answering || aim==='group' || aim==='hand' || shot==='pair' ||
        stop.address?.some(([a,b])=>t>=a && t<b);
      // In an unmarked part of the explanation the listeners can look
      // back at the guide at different times. Hold still for quiet mode.
      const period = 13 + ((j*5+index)%9);
      const phase = (t + 3.7*j + 1.9*index) % period;
      const glance = !still && phase>1 && phase<period*.36;
      const listen = speaker || ((hearing || glance) && (!directed || aim==='hand' && !demonstration));
      const canStudy = canSee(p,work,viewer);
      if ((listen || !canStudy) && canSee(p,guide,viewer)) target(p,guide,true);
      else target(p,canStudy ? work : stop.object);
    }
  }

  function walk(index:number, seconds:number, duration:number) {
    // While waiting to depart or waiting for the others to arrive,
    // retain the last/next work instead of staring along the aisle.
    const leaving = seconds < duration/2;
    const stop = tour.stops[leaving ? index-2 : index-1];
    for (let j=1; j<frame.actors.length; j++) {
      const p = frame.actors[j];
      p.attending = false;
      if (!stop || p.speed || p.turn || p.turnPhase!==undefined && p.turnPhase>0 && p.turnPhase<1) continue;
      const bearing = Math.atan2(stop.object[0]-p.x,stop.object[2]-p.z);
      if (Math.abs(arc(p.yaw,bearing))<=1.15) target(p,stop.object);
    }
  }
  return {rest,walk};
}
