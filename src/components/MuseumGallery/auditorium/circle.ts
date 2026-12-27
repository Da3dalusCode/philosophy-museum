import {house as h,circleFloor,circleTop,museumFloorLevel,auditoriumId,sides} from '../../../data/museum/museumAuditorium';
import {type Work,PI,mix,sin,cos,bell,shade,bronze,gold,lamp,oak,BRASS,TIMBER,DAMASK,VELVET,CARPET} from './craft';
import {pilaster,bouquet,parapet} from './ornament';
import {balconyTurn} from './balconyTurn';
import {bridgeRailX,guardPanel,runner} from './upperAisles';

// The carved shell sweeps away from the deck at each corner. Close the
// straight front edge all the way out to the newel of the bridge. Across
// the upper front row the same two small rails sit on the existing bolster.
function circleGuard(s:Work,tier:number) {
  const y=circleFloor(tier),v=h.boxFront;
  const piers=[8.025,9.13,10.27,11.08,bridgeRailX];
  const post=(x:number)=>{
    s.turn(x,y,v,[[.717,.043],[.803,.043],[.832,.032],[.856,.018],
      [1.045,.018],[1.061,.026],[1.073,.032],[1.092,.03]],gold,BRASS,7);
  };
  // Thin horizontal courses clear the sightlines from all four ranks.
  const rail=(a:number,b:number)=>{
    for(const dy of [.878,.982])s.rod([a,y+dy,v],[b,y+dy,v],.014,bronze);
    // An oval grip gives a full 80 mm palm rest without putting a deep
    // section between a seated visitor's eye and the speakers' faces.
    s.inFrame((x,dy,dz)=>[x,y+1.087+.5*dy,v+dz],()=>{
      s.rod([a,0,0],[b,0,0],.04,oak,TIMBER,12);
    });
  };
  if(tier){
    rail(-bridgeRailX,bridgeRailX);
    post(0);
  }
  for(const side of sides)s.inFrame((x,dy,z)=>[x*side,dy,z],()=>{
    if(tier){
      for(const x of [1.16,2.28,3.39,4.55,5.76,6.905])post(x);
    }else{
      rail(piers[0],bridgeRailX);
      s.ball(piers[0],y+1.087,v,.054,bronze,BRASS,7);
    }
    for(let i=1;i<piers.length;i++){
      const x=piers[i-1],width=piers[i]-x;
      post(x);
      // Place the lining behind the bowed carving, still inside the
      // 140 mm collision allowance on the walk side of the deck.
      s.inFrame((u,dy,z)=>[x+u,y+dy,v+.051+1.54*z],()=>guardPanel(s,width));
    }
  });
}

// The circle spans the lower promenade. Open a slot for the stair behind
// the back row, returning the deck on both sides of the stairwell.
export function upperCircle(s:Work) {
  const y=circleFloor(1), v=h.boxFront;
  const full=13.67,edge=11.5,underside=y-.46;
  const slab=(left:number,right:number,start:number,end:number,top:number)=>{
    s.box((left+right)/2,(underside+top)/2,(start+end)/2,right-left,top-underside,end-start,0x541b27,CARPET);
  };
  slab(-full,full,v,h.circleBottom,y);
  slab(-edge,edge,h.circleBottom,h.circleCross,y);
  slab(-full,full,h.circleCross,h.circleFront,circleTop);
  slab(-full,h.circleStart,h.circleFront,25.78,circleTop);
  slab(h.circleEnd,full,h.circleFront,25.78,circleTop);
  for(let i=1;i<4;i++) {
    const a=h.circleFirst+(i-.5)*h.circlePitch,b=i===3?h.circleCross:a+h.circlePitch;
    s.box(0,y+i*h.circleRise/2,(a+b)/2,edge*2,i*h.circleRise,b-a,0x4a1920,VELVET);
  }
  for(const sign of sides) {
    const floor=(x:number)=>museumFloorLevel(auditoriumId,{x,z:-sign*12.5,auditoriumStorey:2});
    s.inFrame((x,a,z)=>[x*sign,a,z],()=>{
      runner(s,edge,full,h.circleBottom,h.circleCross,floor,h.circleDescent);
      s.rod([edge,y+.878,h.circleBottom],[edge,circleTop+.878,h.circleCross],.041,oak,TIMBER);
      for(let i=0;i<=h.circleDescent;i++){
        const t=i/h.circleDescent;
        s.turn(edge,mix(y,circleTop,t)-.174,mix(h.circleBottom,h.circleCross,t),
          [[0,.051],[.221,.044],[.315,.021],[.924,.021],[.97,.042],[1.06,.029]],gold,BRASS,7);
      }
    });
  }
  for(const z of [h.circleCross+.171,h.circleFront-.203]) {
    s.box(0,circleTop+.002,z,26.12,.004,.025,0xc49a5f,VELVET);
  }
  s.at(0,y,v,PI,()=>parapet(s,16.24,()=>0,60));
  for(const tier of [0,1])circleGuard(s,tier);
  for(const side of sides) for (const level of [0,y-h.box]) {
    balconyTurn(s,side,level);
  }
  // A continuous damask lining, with pilasters between deep reveals.
  s.at(0,y,25.69,PI,()=>{
    s.grid(100,28,DAMASK,(u,v)=>{
      const x=u*27.42-13.71;
      const beam=bell((v-.55)/.39)*(.68+.61*cos(PI*x/2.4));
      return [[x,v*6.61,0],shade(0x7f1720,.22+.64*beam)];
    });
    for(let i=-2;i<=2;i++){
      const x=i*4.8;
      s.framePanel(x,3.38,.061,4.28,4.15,.093,bronze);
      s.framePanel(x,3.38,.134,3.98,3.84,.054,gold);
      s.flower(x,3.8,.165,.615,14);
      for(const sign of sides){
        for (let k=0;k<6;k++) s.leaf(x+sign*(.671+k*.156),3.8,.173,PI/2+.61*sign,.93-.09*k,.113,gold);
      }
    }
    // The pilasters read in silhouette from the stage. Recess their
    // bases and set the lamps above the head of the flight.
    for(let i=0;i<=5;i++) s.at((i-2.5)*4.8,.16,.054,0,()=>{
      s.inFrame((x,y,z)=>[x,y,z*.24],()=>pilaster(s,6.24,.27));
      s.at(0,4.23,.23,0,()=>bouquet(s,5));
    });
    for (const a of [1.14,5.82,6.01])s.box(0,a,.057,27,.101,.114,gold,BRASS);
  });
  // The soffit lights also illuminate the public promenade beneath.
  for(const [left,right,a,b,n] of [[-full,full,v+.18,h.circleFront,108],[-full,h.circleStart,h.circleFront,25.78,60]]){
    s.grid(n,13,TIMBER,(u,t)=>{
      const x=mix(left,right,u),z=mix(a,b,t);
      return [[x,y-.492,z],shade(0x71402c,.34+.27*sin(PI*(z-v)/6.8)+.19*cos(x*2.618))];
    });
  }
  for(let i=0;i<11;i++){
    const x=2.4*(i-5),b=x<h.circleStart?25.78:h.circleFront;
    s.box(x,y-.51,(v+b)/2,.14,.089,b-v,bronze,BRASS);
    for(const z of [20.37,23.321]) {
      s.turn(x,y-.655,z,[[0,.19],[.04,.241],[.109,.31]],gold,BRASS,18);
      s.ball(x,y-.641,z,.168,lamp,0,12,.63);
    }
  }
}
