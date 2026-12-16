import type {DocentTour, TourPoint} from '../../data/museum/museumDocentTours';
import {gatheringPlaces, processionPaths} from '../../data/museum/museumProcessionPaths';
import type {MuseumRuntimeNodeDefinition} from '../../data/museum/museumWorldTypes';
import type {MuseumDocentFrame, MuseumEscortActor} from './museumDocentFrame';
import {arc, ease, mix, route, timedPath, type docentLeg} from './museumDocentPath';
import {museumPointToWorld} from './museumWorldTransform';

type Walk = ReturnType<typeof timedPath>;
type Look = [number,number,number];
const pivotTime = (angle: number) => .66+.38*Math.abs(angle);

/** The guide, speaking guests and listeners share the same turn mechanics
 * and distance clock. Only a stationary person takes a planted pivot. */
export function sampleTourWalker(
  person: MuseumEscortActor, node: MuseumRuntimeNodeDefinition, path: Walk,
  t: number, duration: number, speed: number, facingOut: number, facingIn: number, arrival: Look,
  p = path.sample(t),
) {
  const {yaw} = node.worldTransform;
  const location = museumPointToWorld(node,p);
  person.x = location.x;
  person.z = location.z;
  person.distance = p.distance;
  person.legLength = path.length;
  person.speed = p.speed * speed;
  person.mouth = person.badge = person.gesture = person.exchange = person.greeting = 0;
  person.speaking = person.answering = false;
  person.subject = undefined;
  person.yaw = p.yaw+yaw;
  person.turn = 0;
  person.turnPhase = undefined;
  if (!path.length) {
    // At neighbouring works the group turns in place. There is no tangent.
    const span = Math.min(duration,pivotTime(arc(facingOut,facingIn)));
    const phase = span ? Math.min(1,Math.max(0,t/span)) : 1;
    const angle = arc(facingOut,facingIn);
    person.turnPhase = phase;
    person.turn = span ? angle*6*phase*(1-phase)/span * speed : 0;
    person.yaw = facingOut + angle*ease(phase,0,1) + yaw;
  } else if (p.speed < .001) {
    const departure = t <= path.start+.001;
    const from = departure ? facingOut : p.yaw;
    const to = departure ? p.yaw : facingIn;
    const angle = arc(from,to);
    const span = Math.max(.001,Math.min(departure ? path.start : duration-path.end, pivotTime(angle)));
    const start = departure ? path.start-span : path.end;
    const phase = Math.min(1,Math.max(0,(t-start)/span));
    person.turnPhase = phase;
    person.turn = angle*6*phase*(1-phase)/span * speed;
    person.yaw = from + angle*ease(phase,0,1) + yaw;
  }
  const ahead = museumPointToWorld(node,path.sample(t+.8));
  const weight = ease(t,path.end,path.end+1);
  person.focus[0] = mix(ahead.x+Math.sin(person.yaw)*1.85,arrival[0],weight);
  person.focus[1] = mix(1.44,arrival[1],weight);
  person.focus[2] = mix(ahead.z+Math.cos(person.yaw)*1.85,arrival[2],weight);
}

const bearing = (from: TourPoint, x: number, z: number) => Math.atan2(x-from[0],z-from[1]);

/** Four listeners join the speaking trio. Keep the paths in the same world
 * space as the long tour, including the threshold between 02 and 03. */
export function createProcession(
  frame: MuseumDocentFrame, tour: DocentTour, legs: ReturnType<typeof docentLeg>[],
  node: MuseumRuntimeNodeDefinition,
) {
  const guests = gatheringPlaces.map((): MuseumEscortActor => ({
    x: 0, z: 0, yaw: 0, speed: 0, distance: 0, turn: 0,
    focus: [0,1.6,0], gesture: 0, mouth: 0, speaking: false,
  }));
  frame.actors.push(...guests);
  const places = [gatheringPlaces];
  const paths = tour.stops.map(({id},i) => {
    const next: TourPoint[] = [];
    const group = processionPaths[id].map(([delay,settle,...points],j) => {
      next.push(points[points.length-1]);
      return timedPath(route([places[i][j],...points]),delay,legs[i].duration-settle);
    });
    places.push(next);
    return group;
  });
  const leads: Look[] = [tour.gathering,...tour.stops.map(s=>s.places)].map(([[x,z]]) => [x,1.62,z]);
  const facing = places.map((positions,i) => positions.map(p => {
    const [x,,z] = leads[i], toward = bearing(p,x,z);
    const work = tour.stops[i-1]?.object;
    return work ? toward+.62*arc(toward,bearing(p,work[0],work[2])) : toward;
  }));

  // The man in denim is already there. The others arrive from
  // the orientation boards, the architectural model and the rotunda.
  const welcome = [
    undefined,
    timedPath(route([[98.75,-65.95],gatheringPlaces[1]]),.78,6.65),
    timedPath(route([[115.35,-69.22],[111.02,-68.88],gatheringPlaces[2]]),.45,5.42),
    timedPath(route([[112.44,-75.05],gatheringPlaces[3]]),1.12,6.76),
  ];
  const settle = 1.5;
  const gathered = Math.max(...welcome.map(path => path?.end ?? 0)) + settle;

  // In the silence after "Which of those facts could you leave out?",
  // Jon and Kit walk to see what their neighbour saw. The inside path
  // passes by the glass, the outside one between Jon and the viewer.
  // Keep track of places, never swap the models or their speech tracks.
  const bronze = tour.stops.findIndex(stop=>stop.id === 'jainism')+1;
  const {places: [,left,right],object} = tour.stops[bronze-1];
  const crossing = [
    timedPath(route([left,[-104.83,-60.32],right]),1.75,5.12),
    timedPath(route([right,[-103.29,-60.32],left]),1.64,4.97),
  ];
  const start = 43.8, duration = 6.9;
  let changedSides = false;
  let leaving = -1, elapsed = 0;
  const joins: {seat: number; path: Walk; from: number; toward: number; end: number}[] = [];
  let departure = -1, wait = 0;
  function place(actor: number) {
    return changedSides && (actor === 1 || actor === 2) ? 3-actor : actor;
  }
  function cue(index: number, seconds: number, reduced: boolean) {
    if (index <= bronze) changedSides = index === bronze && !reduced && seconds >= start+duration;
    leaving = reduced ? -1 : !index && seconds < gathered ? 1
      : index === bronze && seconds >= start && !changedSides ? bronze+1 : -1;
    elapsed = !index ? seconds : seconds-start;
    departure = -1;
  }
  function rest(index: number, seconds: number, reduced: boolean, positions: number[]) {
    const [guide,first,second] = frame.actors;
    if (index === bronze && !reduced && seconds >= start && seconds < start+duration) {
      for (let i=1;i<=2;i++) {
        sampleTourWalker(frame.actors[i],node,crossing[i-1],seconds-start,duration,1,
          positions[i],positions[3-i],object);
      }
    }
    const speaker = first.speaking ? first : second.speaking ? second : guide;
    const work = guide.subject;
    for (let j=0; j<guests.length; j++) {
      const guest = guests[j];
      guest.greeting = 0;
      const path = !index && !reduced && welcome[j];
      if (path && seconds < path.end+settle) {
        sampleTourWalker(guest,node,path,seconds,path.end+settle,1,
          path.sample(0).yaw,facing[0][j],leads[0]);
        continue;
      }
      [guest.x,guest.z] = places[index][j];
      guest.yaw = facing[index][j];
      guest.speed = guest.turn = 0;
      guest.turnPhase = undefined;
      // Stagger the glances. A question draws attention back from the
      // object, even for people standing on the far side of the group.
      const t = (seconds + j*2.9) % (9.3+j*.43);
      const look = reduced ? .65 : speaker !== guide || guide.answering ? 0 :
        Math.max(guide.gesture,ease(t,1,2.6)*(1-ease(t,6.8,8.6)));
      guest.focus[0] = mix(speaker.x,work?.[0] ?? speaker.x,look);
      guest.focus[1] = mix(1.6,work?.[1] ?? 1.6,look);
      guest.focus[2] = mix(speaker.z,work?.[2] ?? speaker.z,look);
    }
    // A small wave at the edge of the circle. She gets the guide's
    // attention just before Jon speaks up.
    if (!index && !reduced) {
      const late = guests[3];
      late.greeting = ease(seconds,6.55,8.5);
      const glance = ease(seconds,6.55,7.4)*(1-ease(seconds,7.96,8.55));
      guide.focus[0] = mix(guide.focus[0],late.x,glance);
      guide.focus[2] = mix(guide.focus[2],late.z,glance);
    }
  }
  // Next can interrupt a guest between two places. Finish that same
  // approach, then pivot directly into the outgoing lane. Most of this
  // overlaps the staggered departures. Only hold the group when the
  // incoming person couldn't otherwise be ready for their own first step.
  const catchUp = 1.12;
  function depart(index: number, positions: number[]) {
    if (departure === index) return wait;
    departure = index;
    wait = 0;
    joins.length = 0;
    if (index !== leaving) return 0;
    const reception = index === 1;
    if (!reception) changedSides = elapsed >= Math.min(...crossing.map(p=>p.start));
    (reception ? welcome : crossing).forEach((path,j) => {
      if (!path) return;
      const actor = reception ? j+3 : j+1;
      const seat = place(actor);
      const lane = reception ? paths[0][j] : legs[index-1].paths[seat];
      const moving = elapsed < path.end && (reception || changedSides);
      const from = reception ? path.sample(0).yaw : positions[actor];
      const toward = moving ? lane.sample(0).yaw : frame.actors[actor].yaw;
      const end = moving ? path.end + pivotTime(arc(path.sample(path.end).yaw,toward)) : elapsed;
      joins.push({seat,path,from,toward,end});
      wait = Math.max(wait,(end-elapsed)/catchUp-lane.start);
    });
    return wait;
  }
  function outgoing(seat: number, fallback: number) {
    return joins.find(join=>join.seat===seat)?.toward ?? fallback;
  }
  function walk(index: number, t: number, speed: number, clock: number) {
    for (let j=0; j<guests.length; j++) {
      sampleTourWalker(guests[j],node,paths[index-1][j],t,legs[index-1].duration,speed,
        outgoing(j+3,facing[index-1][j]),facing[index][j],leads[index]);
    }
    const time = elapsed + clock*catchUp;
    for (const {seat,path,from,toward,end} of joins) {
      if (time < end) sampleTourWalker(frame.actors[place(seat)],node,path,time,end,speed*catchUp,
        from,toward,leads[index]);
    }
  }
  return {rest,walk,place,cue,depart,outgoing};
}
