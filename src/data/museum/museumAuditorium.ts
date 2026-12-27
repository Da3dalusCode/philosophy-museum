import type {MuseumCollider, MuseumWalkPoint} from './museumWorldTypes';

// The plan compiler leaves the room unrotated. In the drawing section, u is
// transverse (right on entry) and v runs up the rake. Local (x,z) = (v,-u).
export const auditoriumId = 'place:grand-auditorium';
export const sides = [-1, 1] as const;
export const house = {
  halfWidth: 14, halfLength: 26, height: 21.6,
  screen: 21.46, opening: 2.38, door: 7.6,
  bowl: -4.5, flat: -10.1, crown: 18.45,
  stageRise: 1.05, apron: -14.85, apronHalf: 3.88,
  wing: 9.72, wingWall: -15.60, rear: -24.96, lectern: 2.06, lecternV: -17.23,
  pitch: .926, seat: .558, radiusRows: 36, rows: 28,
  box: 4.32, stairStart: 1.86, stairEnd: 10.62, stairCount: 27, returnV: 21.68,
  boxFront: 18.96, boxSide: 3.34, galleryEdge: 10.181, upper: 4.65,
  circleStart: 1.4, circleEnd: 11.45, circleCount: 37, circleFront: 23.94, circleBack: 25.4,
  circleCross: 22.59, circleBottom: 19.42, circleDescent: 8,
  circleFirst: 19.68, circlePitch: .83, circleRise: .38,
  logeStart: 18.3, logeEnd: 16.32, logeRampCount: 7,
  logeCount: 4, logeInset: .495, logeRise: .74, upperLedge: .587, seatRiser: .255,
} as const;
export const stageY = house.bowl+house.stageRise;
export const limit = (x:number) => Math.min(1,Math.max(0,x));
export function stallsHeight(v:number) {
  const t=limit((v-house.flat)/(house.crown-house.flat));
  return house.bowl * (1 - t*(.5+.5*t));
}
export function apronEdge(u:number) {
  const t = limit((Math.abs(u)-house.apronHalf)/(house.wing-house.apronHalf));
  return house.apron - 1.49*t*t;
}
export const boxStep = (n:number) =>
  -house.stairStart-(house.stairEnd-house.stairStart)*n/house.stairCount;
export const circleStep = (n:number) =>
  house.circleStart+(house.circleEnd-house.circleStart)*n/house.circleCount;


function flight(progress:number,count:number,walking:boolean) {
  // Pick physical treads exactly, interpolate the eye along the nosings.
  return walking ? limit(progress) : Math.ceil(limit(progress)*count-1e-8)/count;
}
export function auditoriumHeight(u:number,v:number,walking = false) {
  if (v >= house.returnV && u < -house.stairStart) {
    return house.box * flight((-u-house.stairStart)/(house.stairEnd-house.stairStart),house.stairCount,walking);
  }
  if (v>=house.boxFront && u <= -house.boxSide) return house.box;
  if (v>=house.flat) return stallsHeight(v);
  if (Math.abs(u) >= house.wing) return house.bowl;
  return v<=apronEdge(u) ? stageY : house.bowl;
}

export type HouseSeat = {u:number; v:number; y:number; yaw:number; tier:'stalls'|'box'|'circle'};
export const curvedRow = (u:number) => Math.sqrt(house.radiusRows**2-u*u)-house.radiusRows;
export const rowCentre = (i:number) => -9.60+i*house.pitch+(i>=9?1.12:0)+(i>=18?1.12:0);
export const boxBays = [-2,-1,0,1,2,3] as const;
export const baySpan = 4.8;
export const bayV = (i:number) => (i-.5)*baySpan;
export const boxFloor = (v:number,tier:number) =>
  1.38+limit((v+14.4)/28.8)*(house.box-1.38) + tier*house.upper;
export const circleFloor = (tier:number) => house.box+tier*house.upper;
export const circleTop = circleFloor(1) + 3*house.circleRise;

// Each row of side boxes is level behind its chairs. Only the short
// flights at the partitions and the bridge to the circle change height.
export function logeFloor(v:number,tier:number,walking = false) {
  const {logeStart,logeEnd,logeRise,logeCount,logeInset} = house;
  // Behind the second row of boxes the steeper view to the speakers
  // calls for a raised standing aisle. The chairs keep their own level.
  const deck = (bay:number) => boxFloor(bayV(bay),tier)+logeRise+tier*house.upperLedge;
  if (v >= logeEnd) {
    const start = circleFloor(tier);
    return start + (deck(3)-start)*flight((logeStart-v)/(logeStart-logeEnd),house.logeRampCount,walking);
  }
  const bay = Math.max(-2,Math.min(2,Math.round(v/baySpan)));
  const t = (v - bay*baySpan + logeInset)/(2*logeInset);
  return deck(bay) + (deck(bay+1)-deck(bay))*flight(t,logeCount,walking);
}

// The two levels on either side of a flight share the same treads and
// rails. Hand off halfway up, well clear of the overlapping landings.
export function auditoriumStoreyAt(p:MuseumWalkPoint,storey=p.auditoriumStorey) {
  const u=-p.z,v=p.x;
  if (storey !== 2 && v>=house.returnV && u<=-house.stairStart) {
    return u<=boxStep(house.stairCount/2) ? 1 : undefined;
  }
  // The original viewing box sits over enclosed joinery. A point on
  // that part of the plan without a storey can only be on its deck.
  if (!storey && v>=house.boxFront && v<house.returnV && u<=-house.boxSide) return 1;
  if (storey && v>=house.circleFront && u>=house.circleStart) {
    return u>=circleStep(house.circleCount/2) ? 2 : 1;
  }
  return storey;
}

export function museumFloorLevel(id:string,p:MuseumWalkPoint,walking = false) {
  if (id!==auditoriumId) return 0;
  const u=-p.z, v=p.x, level=p.auditoriumStorey;
  if (!level || (level===1 && v>=house.returnV && u<=-house.stairStart)) {
    return auditoriumHeight(u,v,walking);
  }
  if (v<=house.boxFront) return logeFloor(v,level-1,walking);
  if (v>=house.circleFront && u>=house.circleStart) {
    const t=(u-house.circleStart)/(house.circleEnd-house.circleStart);
    return house.box+(circleTop-house.box)*flight(t,house.circleCount,walking);
  }
  if (level===1) return house.box;
  const t=(v-house.circleBottom)/(house.circleCross-house.circleBottom);
  return circleFloor(1)+3*house.circleRise*flight(t,house.circleDescent,walking);
}

export const chairAngle = (u:number) => Math.asin(u/house.radiusRows);
const blocks = (i:number) => [[1.37,9],[7.74,8-(i<2?5:i===2?1:0)]];
export function stallSeat(row:number, arc:number): HouseSeat {
  const yaw = arc/house.radiusRows;
  const u = house.radiusRows*Math.sin(yaw);
  const v = rowCentre(row)+curvedRow(u);
  return {u,v,y:stallsHeight(v),yaw,tier:'stalls'};
}

// Row and chair numbers here start at one, counted from the stage and
// the center aisle respectively. Negative chairs are on the visitor's left.
export const centerSeat = (row:number,chair:number) =>
  stallSeat(row-1, Math.sign(chair)*(blocks(row-1)[0][0]+(Math.abs(chair)-1)*house.seat));

export function houseSeats() {
  const seats: HouseSeat[] = [];
  for(const side of sides) {
    for(let i=0;i<house.rows;i++) for(const [start,n] of blocks(i)) for(let j=0;j<n;j++) {
      seats.push(stallSeat(i,side*(start+j*house.seat)));
    }
    // Shallow loges keep the view across the house open, even at the
    // acute angle looking across the nearer lectern from the first bay.
    for(const tier of [0,1]) for(const bay of boxBays) {
      const centre=bayV(bay);
      for(let j=0;j<6;j++) seats.push({u:side*11.23,v:centre+(j-2.5)*.66,
        y:boxFloor(centre+(j-2.5)*.66,tier)+house.logeRise+tier*house.seatRiser,yaw:side*1.03,tier:'box'});
    }
    for(let i=0;i<4;i++) for(let j=0;j<18;j++) {
      seats.push({u:side*(.96+j*.585),v:house.circleFirst+i*house.circlePitch,
        y:circleFloor(1)+i*house.circleRise,yaw:side*.104,tier:'circle'});
    }
  }
  return seats;
}

function block(id:string,u:number,v:number,width:number,depth:number,yaw=0):MuseumCollider {
  return {id:auditoriumId+':'+id,center:{x:v,z:-u},size:{width:depth,depth:width},rotation:yaw};
}

function firstRails() {
  return [house.returnV+.25,25.49].map(v =>
    block('rail-'+v,-(house.stairStart+house.stairEnd)/2,v,house.stairEnd-house.stairStart,.116));
}

// All upper decks occupy the existing building footprint. Keep its
// exterior collision walls and substitute these rail and furniture runs
// for the stalls directly below, including the two enclosed stairwells.
function upperDeck(level:1|2) {
  const h=house, end=3*baySpan, rear=25.44, cap=.058;
  const span=(id:string,left:number,right:number,front:number,back:number) =>
    block(id,(left+right)/2,(front+back)/2,right-left,back-front);
  const walls=[
    // Include projecting upholstered caps and the backs of the signs.
    span('front-rail',-14,14,-26,-end+.16),
    span('boxes',-11.6,11.6,-end,end),
    span('bridge',-11.97,11.97,end,h.boxFront+.14),
    span('upper-back',-14,14,rear,26),
  ];
  for (const side of sides) {
    walls.push(block('loge-wall-'+side,side*13.605,0,.79,2*end));
    walls.push(block('gallery-wall-'+side,side*13.675,20.2,.65,11.6));
  }
  for (const v of [h.circleFront,h.circleBack]) {
    walls.push(block('circle-rail-'+v,(h.circleStart+h.circleEnd)/2,v,h.circleEnd-h.circleStart,2*cap));
  }
  if (level===1) {
    walls.push(...firstRails(),
      span('west-arcade',-h.stairEnd,-1.43,21.43,21.8),
      span('east-arcade',h.circleStart-.11,14,21.43,h.circleFront),
      span('stair-divider',-h.stairStart,-1.63,21.8,rear),
    );
  } else {
    walls.push(
      span('rear-circle',-11.5-cap,11.5+cap,h.boxFront,h.circleCross+cap),
      span('rear-rail',-14,h.circleStart,h.circleFront-cap,26),
    );
  }
  return walls;
}

export const auditoriumUpperObstacles = {1:upperDeck(1), 2:upperDeck(2)} as const;

export function auditoriumObstacles() {
  const list:MuseumCollider[] = [];
  // The apron is a continuous edge. There is no public backstage route.
  list.push(block('apron-centre',0,house.apron,house.apronHalf*2,.18));
  for(const side of sides) {
    list.push(block('lectern-'+side,side*house.lectern,house.lecternV,.94,.70,-side*.31));
    list.push(block('wing-'+side,side*(9.64+14)/2,(house.wingWall-26)/2,14-9.64,26+house.wingWall));
    for(let i=0;i<8;i++) {
      const a=house.apronHalf+(house.wing-house.apronHalf)*i/8;
      const b=a+(house.wing-house.apronHalf)/8;
      const h=apronEdge(b)-apronEdge(a);
      list.push(block('apron-'+side+'-'+i,side*(a+b)/2,apronEdge(a)+h/2,Math.hypot(b-a,h),.084,-side*Math.atan2(h,b-a)));
    }
    for(let i=-3;i<=3;i++) list.push(block('pier-'+side+'-'+i,side*13.34,i*baySpan,1.08,1.02));
    list.push(block('lining-'+side,side*13.86,0,.68,52));
    list.push(block('curtain-'+side,side*8.54,-18.88,3.16,2.25));
    list.push(block('gather-'+side,side*7.92,-16.46,1.72,.604));
    list.push(block('column-'+side,side*9.02,-17.134,.84,.84));
    // Four seats to a chord, leaving each of the five long aisles open.
    for(let i=0;i<house.rows;i++) for(const [start,n] of blocks(i)) {
      for(let j=0;j<n;j+=4) {
        const count=Math.min(4,n-j);
        const yaw=side*(start+(j+(count-1)/2)*house.seat)/house.radiusRows;
        const u=house.radiusRows*Math.sin(yaw);
        list.push(block('row-'+[side,i,start,j].join('-'),u,rowCentre(i)+curvedRow(u),
          count*house.seat,.737,yaw));
      }
    }
  }
  list.push(block('exit-post',house.opening+.05,18.95,.16,.19));
  list.push(block('return-sign',-.53,25.56,4.16,.21));
  list.push(block('backdrop',0,-25.10,28,1.06));
  for (const u of [4.32,10.91]) list.push(block('sconce-'+u,u,21.81,.4,.34));
  list.push(...firstRails());
  list.push(block('screen',(house.halfWidth+house.opening)/2,house.screen,house.halfWidth-house.opening,.34));
  list.push(block('stair-wall',-(house.stairStart+house.stairEnd)/2,house.returnV,house.stairEnd-house.stairStart,.28));
  list.push(block('box-front',-(house.boxSide+14)/2,house.boxFront,14-house.boxSide,.2));
  list.push(block('box-return',-house.boxSide,(house.returnV+house.boxFront)/2,.22,house.returnV-house.boxFront));
  return list;
}
