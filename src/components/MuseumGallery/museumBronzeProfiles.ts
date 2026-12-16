import {amphora, horse, vesselHandle, type Cut} from './museumCaveProfiles';

export const castingHeight = .78;

type Edge = {low:number; high:number; x:(y:number)=>number};
export type Span = [left:Edge,right:Edge];
export type Section = {h:Span[]; v:Span[]};

function handle(sign: number): Cut {
  const {x,y,radius,width,start,sweep,aspect,steps} = vesselHandle(sign);
  const path: Cut = [];
  for (const side of [1,-1]) for (let i=0;i<=steps;i++) {
    const a = start + sweep*(side>0 ? i/steps : 1-i/steps), r = radius + side*width/2;
    path.push([x+r*Math.cos(a),y+aspect*r*Math.sin(a)]);
  }
  return path;
}

// Normalise each cutout to the same height so the topmost point of one
// has a partner in the other. Split where a handle crosses the pot too.
function profile(paths: Cut[], levels: Set<number>) {
  const points = paths.flat(), xs = points.map(p=>p[0]), ys = points.map(p=>p[1]);
  const cx = (Math.min(...xs)+Math.max(...xs))/2, cy = (Math.min(...ys)+Math.max(...ys))/2;
  const scale = castingHeight/(Math.max(...ys)-Math.min(...ys));
  const outlines = paths.map(path=>{
    const edges: Edge[] = [];
    for (let i=0;i<path.length;i++) {
      const [x0,y0] = path[i], [x1,y1] = path[(i+1)%path.length];
      const a = (y0-cy)*scale, b = (y1-cy)*scale;
      levels.add(a);
      if (a !== b) edges.push({low:Math.min(a,b), high:Math.max(a,b),
        x:y=>(x0-cx)*scale + (y-a)*(x1-x0)/(y1-y0)});
    }
    return edges;
  });
  for (const [i,edges] of outlines.entries()) for (const other of outlines.slice(i+1)) {
    for (const a of edges) for (const b of other) {
      const low = Math.max(a.low,b.low), high = Math.min(a.high,b.high);
      if (low>=high) continue;
      const x = a.x(low)-b.x(low), z = a.x(high)-b.x(high);
      if (x*z<0) levels.add(low+(high-low)*x/(x-z));
    }
  }
  return (y: number) => {
    const byX = (a:Edge,b:Edge)=>a.x(y)-b.x(y);
    const spans: Span[] = [];
    for (const outline of outlines) {
      const hits = outline.filter(e=>y>e.low && y<e.high).sort(byX);
      for (let i=0;i<hits.length;i+=2) spans.push([hits[i],hits[i+1]]);
    }
    const union: Span[] = [];
    for (const [l,r] of spans.sort((a,b)=>byX(a[0],b[0]))) {
      const last = union.at(-1);
      if (!last || byX(l,last[1])>0) union.push([l,r]);
      else if (byX(r,last[1])>0) last[1] = r;
    }
    return union;
  };
}

// Outlines for the bronze casting and its projected shadows.
export function bronzeProfiles() {
  const levels = new Set<number>();
  const horseAt = profile([horse],levels);
  const vesselAt = profile([amphora,handle(-1),handle(1)],levels);
  const sorted = Array.from(levels).sort((a,b)=>a-b);
  return {sorted, horseAt, vesselAt};
}
