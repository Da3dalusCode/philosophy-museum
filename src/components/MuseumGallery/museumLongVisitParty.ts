import type {DocentTour, TourPoint} from '../../data/museum/museumDocentTours';
import {seats, lanes, jon, marks as recorded, giantMarks, type VisitPath, type VisitPaths} from '../../data/museum/museumLongVisitPartyPaths';
import type {MuseumEscortActor} from './museumDocentFrame';
import {ease, route, timedPath} from './museumDocentPath';
import {sampleTourWalker, type createProcession} from './museumProcession';
import {listeningBearing} from './museumTourListening';

type Look = [number, number, number];
type Walk = ReturnType<typeof timedPath>;
const aim = ([x,z]: TourPoint, [u,,v]: Look) => Math.atan2(u-x,v-z);
const point = ([x,z]: TourPoint, height = 1.58): Look => [x,height,z];
const endPoint = (path: VisitPath) => path[path.length-1] as TourPoint;
const pulse = (t: number, a: number, b: number, c: number, d: number) => ease(t,a,b)*(1-ease(t,c,d));

// Keep both ends of Zeno's track visible from the portrait and wide
// positions. At the Cave, leave a sightline to the second illustration
// beyond the shadow theatre. Retain the recorded path through each door.
function standBack([delay,settle,...points]: VisitPath, arrival: boolean, [dx,dz]: TourPoint, reach=arrival ? 11 : 8): VisitPath {
 return [delay,settle,...points.map(([x,z],i): TourPoint=>{
   const weight=1-ease(arrival ? points.length-i-1 : i,0,reach)
   return [x+dx*weight,z+dz*weight]
 })]
}
const track=(n: number,arrive: boolean)=>recorded[n].map((line,k)=>k===4 ? standBack(line,arrive,[.04,-.48],arrive ? 3 : 2)
  : k===5 ? standBack(line,arrive,[.1,.65],4) : line)
// Leave negative space either side of the speaker as she explains the
// pause in "In the beginning". Two onlookers previously framed her head.
const listeners=(n: number,arrive: boolean)=>recorded[n].map((line,k)=>k===0 ? standBack(line,arrive,[-.53,0])
  : k===5 ? standBack(line,arrive,[.51,-.21]) : line)
const marks: VisitPaths = {...recorded,
  3:track(3,true),4:track(4,true),5:track(5,false),
  7:recorded[7].map((line,k)=>k===4 ? standBack(line,true,[.61,-.64]) : line),
  8:recorded[8].map((line,k)=>k===4 ? standBack(line,false,[.61,-.64]) : line),
  18:listeners(18,true),19:listeners(19,false),
}

// Interpolate the cast at the solved times. Keep stride distance monotone even
// when a visitor slows briefly in a doorway to let the others pass.
function clockPath([start,settle,...pts]: VisitPath, duration: number): Walk {
 const end=duration-settle,N=pts.length-1
 if(!N)return timedPath(route(pts),0,duration)
 const step=(end-start)/N
 const lengths=[0]
 for(let i=1;i<=N;i++) lengths.push(lengths[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
 function point(time: number){
   const u=Math.max(0,Math.min(N,(time-start)/step)),k=Math.min(N-1,Math.floor(u)),s=u-k
   const a=pts[Math.max(0,k-1)],b=pts[k],c=pts[k+1],d=pts[Math.min(k+2,N)]
   function at(f: 0|1){
     const v=k?(c[f]-a[f])/2:0,w=k+1<N?(d[f]-b[f])/2:0
     return b[f]+(c[f]-b[f])*s*s*(3-2*s)+s*(1-s)*(v*(1-s)-w*s)
   }
   return [at(0),at(1),lengths[k]+(lengths[k+1]-lengths[k])*s]
 }
 return {start,end,length:lengths[N],sample(time: number){
   const t=Math.max(start,Math.min(end,time)),[x,z,distance]=point(t)
   const a=point(t-.29),b=point(t+.32)
   const speed=time<=start||time>=end?0:Math.max(.002,(b[2]-a[2])/.61)
   return {x,z,distance,speed,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])}
 }}
}

/** Keep the four standard walking clocks. Fit the two speaking guests
 * to the same formation as the other six people on the Giants tour. */
export function stageGiants(tour: DocentTour): DocentTour {
  return {...tour,stops:tour.stops.map((stop,i)=>{
    const [a,b] = giantMarks[i+1];
    return {...stop,places:[stop.places[0],endPoint(a),endPoint(b),stop.places[3]]};
  })};
}

export function longVisitParty(...[frame,tour,legs,node]: Parameters<typeof createProcession>) {
  const first = tour.id === 'first';
  const guests = seats.map((): MuseumEscortActor => ({
    x:0,z:0,focus:[0,1.62,0],yaw:0,speed:0,distance:0,turn:0,gesture:0,mouth:0,speaking:false,
  }));
  frame.actors.push(...guests);
  const positions: TourPoint[][] = [seats];
  const reception: Look = first ? [108.6,1.59,-66.55] : point(tour.gathering[0]);
  const faces = [seats.map((p,j)=>aim(p,reception)+(first ? .04*Math.sin(j*2.41) : 0))];
  const paths: Walk[][] = [];
  for(let i=1; i<=tour.stops.length; i++){
    const {object,places} = tour.stops[i-1];
    const guide: Look = !first ? point(places[0]) : i===1 ? [80.1,1.58,-60.3] : point(places[0],1.59);
    const lines = !first ? giantMarks[i] : i===1 ? lanes : marks[i];
    positions[i] = (first ? lines : lines.slice(2)).map(endPoint);
    faces[i] = positions[i].map(p=>listeningBearing(aim(p,guide),aim(p,object)));
    const leg = legs[i-1];
    if (!leg.duration) continue;
    if (first && i===1) {
      // Visitors fan out around the reception model before entering the narrow passage.
      const [delay,settle,...points] = jon;
      leg.paths[1] = timedPath(route([tour.gathering[1],...points]),delay,leg.duration-settle);
      paths[i] = lanes.map(([start,hold,...pts],j)=>timedPath(route([seats[j],...pts]),start,leg.duration-hold));
    } else {
      const walks = lines.map(line=>clockPath(line,leg.duration));
      if (!first) leg.paths.splice(1,2,...walks.splice(0,2));
      paths[i] = walks;
    }
  }

  function rest(index: number,t: number,still: boolean){
    if(first && !index && !still){
     const guide=frame.actors[0];
     const table: Look=[114.5,1.12,-66.1],poster: Look=[95.91,1.856,-65.075];
     // Let the group see where to look before the pause. Return to the listener before the first question.
     const hint=pulse(t,2.65,4.04,5.94,7.23),scan=pulse(t,6.15,7.39,8.25,9.73)
     const left=pulse(t,11.1,12.2,13.28,14.43)+pulse(t,22.62,23.58,24.64,25.88)
     const right=pulse(t,18.38,19.13,19.27,20.14)
     const painting=pulse(t,28.04,29.27,32.65,33.57)
     const angle=.015+.68*hint-.30*scan+.18*left-.17*right-.73*painting
     guide.focus=[guide.x+4*Math.sin(angle),1.57-.68*hint+.13*painting,guide.z-4*Math.cos(angle)]
     guide.subject=painting>.1?poster:table
     guide.gesture=.77*pulse(t,2.85,3.68,4.78,5.82)+.84*pulse(t,28.67,29.54,32.57,33.55);
    }
    guests.forEach((person,j)=>{
      [person.x,person.z] = positions[index][j];
      person.yaw = faces[index][j];
      person.speed = person.turn = person.gesture = person.greeting = person.mouth = 0;
      person.turnPhase = undefined;
      person.speaking = false;
    });
  }
  function walk(i: number,t: number,speed: number){
    guests.forEach((p,j)=>sampleTourWalker(p,node,paths[i][j],t,legs[i-1].duration,speed,
      faces[i-1][j],faces[i][j],tour.stops[i-1].object));
  }
  return {cue(){},place:(i: number)=>i,depart:()=>0,outgoing:(_i: number,yaw: number)=>yaw,rest,walk};
}
