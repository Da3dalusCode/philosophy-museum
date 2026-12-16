import {bronzeProfiles, castingHeight} from './museumBronzeProfiles';

type Corner = [h:number, v:number, y:number];
type Strip = [Corner, Corner, Corner, Corner];

// Each section of the bronze is the union of rectangles in (h,v). With
// the lamp between the two original directions, the extremal rays hit the
// low-low and high-high corners. They travel linearly between two levels.
function makeStrips() {
  const {sorted, horseAt, vesselAt} = bronzeProfiles();
  const pieces: Strip[] = [];
  for (let i=1; i<sorted.length; i++) {
    const y = sorted[i-1], top = sorted[i];
    if (top-y < 1e-9) continue;
    const middle = (top+y)/2;
    const vessels = vesselAt(middle);
    for (const h of horseAt(middle)) for (const v of vessels) {
      const edge = (k:0|1, height:number): Corner => [h[k].x(height), v[k].x(height), height];
      pieces.push([edge(0,y), edge(1,y), edge(1,top), edge(0,top)]);
    }
  }
  return pieces;
}

let strips: Strip[] | undefined;

// For a lamp of slope k, t=(1+k/17)/2. Re-centre the lantern slide on
// the pivot. The cast at x+k*z is (1-t)*h+t*v in these coordinates.
export function projectThirdShadow(t:number, trace:(x:number, y:number, first:boolean)=>void) {
  const weight = Math.min(1, Math.max(0,t));
  for (const strip of strips ??= makeStrips()) {
    for (const [i,[h,v,y]] of strip.entries()) trace((1-weight)*h + weight*v, y, i===0);
  }
}
