import type {DocentTour, Formation, TourPoint} from '../../data/museum/museumDocentTours';

export const mix = (a: number, b: number, u: number) => a + (b-a)*u;
export const arc = (a: number, b: number) => Math.atan2(Math.sin(b-a), Math.cos(b-a));
export function ease(value: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (value-start)/(end-start)));
  return t*t*(3-2*t);
}
const gap = (a: TourPoint, b: TourPoint) => Math.hypot(a[0]-b[0], a[1]-b[1]);
const between = (a: TourPoint, b: TourPoint, u: number): TourPoint => [mix(a[0],b[0],u), mix(a[1],b[1],u)];

// Round the corners inside the control polygon. A spline that overshoots
// the points can put shoulders through the edge of a four metre doorway.
export function route(points: TourPoint[]) {
  const path = [points[0]], lengths = [0];
  let length = 0;
  function add(p: TourPoint) {
    const segment = gap(path[path.length-1], p);
    if (segment < .0001) return;
    path.push(p);
    lengths.push(length += segment);
  }
  for (let i = 1; i < points.length-1; i++) {
    const [a,b,c] = [points[i-1],points[i],points[i+1]];
    const d = Math.min(3.2, gap(a,b)*.48, gap(b,c)*.48);
    if (!d) continue;
    const entry = between(b,a,d/gap(a,b)), exit = between(b,c,d/gap(b,c));
    for (let j = 0; j <= 24; j++) {
      const u = j/24;
      add(between(between(entry,b,u),between(b,exit,u),u));
    }
  }
  add(points[points.length-1]);

  function at(distance: number) {
    if (distance <= 0) return path[0];
    if (distance >= length) return path[path.length-1];
    let low = 0, high = lengths.length-1;
    while (high-low > 1) {
      const middle = (low+high) >> 1;
      if (lengths[middle] < distance) low = middle;
      else high = middle;
    }
    return between(path[low],path[high],(distance-lengths[low])/(lengths[high]-lengths[low]));
  }
  return {length,at};
}

const ramp = .64;
export function timedPath({length, at}: ReturnType<typeof route>, start: number, end: number) {
  const cruise = end-start-ramp;
  const rate = length > 0 && cruise > 0 ? length/cruise : 0;
  const sample = (time: number) => {
    const t = Math.max(0, Math.min(cruise+ramp, time-start));
    const braking = cruise+ramp-t;
    const distance = t < ramp ? rate*t*t/(2*ramp)
      : braking < ramp ? length-rate*braking*braking/(2*ramp) : rate*(t-ramp*.5);
    const [x,z] = at(distance);
    const [ax,az] = at(distance-.19);
    const [bx,bz] = at(distance+.25);
    return {x,z,yaw: Math.atan2(bx-ax,bz-az), speed: rate*Math.min(t/ramp,braking/ramp,1), distance};
  };
  return {length, start, end, sample};
}

export function docentLeg(tour: DocentTour, index: number) {
  const to = tour.stops[index];
  const start: Formation = to.transfer ? to.places : index ? tour.stops[index-1].places : tour.gathering;
  const routes = start.map((p,i) => route([p,...(to.via ?? []).map(point=>point[i]),to.places[i]]));
  const delay = to.delay ?? [1.25,2.19,2.61,3.48];
  // Separate departures, cruising speeds and braking points. Scale each
  // path to its actual length so nobody has to run to catch up.
  const finish = Math.max(...routes.map(({length},i)=>length/1.52+delay[i]+ramp),
    routes[3].length/1.34 + delay[3] + ramp);
  const paths = routes.map((track, i) => {
    const {length} = track;
    const start = delay[i];
    const cruise = Math.max(length/1.58, Math.min(length/1.07, finish-start-ramp-[1.8,.83,.46,0][i]));
    return timedPath(track,start,start+cruise+ramp);
  });
  // Let the back of the larger group round the corner and settle before
  // the next explanation. Everyone travels on their own gait clock.
  const settle = tour.continuous ? 2.95 : 1.15;
  return {paths, duration: to.transfer ? 0 : Math.max(...paths.map(p=>p.end))+settle};
}
