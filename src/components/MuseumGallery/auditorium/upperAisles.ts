import {baySpan,bayV,boxBays,boxFloor,circleFloor,house as h,logeFloor} from '../../../data/museum/museumAuditorium';
import {type Work,BRASS,CARPET,TIMBER,VELVET,gold,bronze,gilt,umber,garnet,oak,lamp,mix,shade,PI,tau,cos,sin} from './craft';

// A run can be a flat landing or a short flight. The shared walking section
// supplies the exact height at the centre of each tread, including descents.
export function runner(s:Work,x0:number,x1:number,start:number,end:number,
  surface:(v:number)=>number,steps=1,underside?:number) {
  const x=(x0+x1)/2,w=x1-x0,dir=Math.sign(end-start);
  for(let i=0;i<steps;i++) {
    const a=mix(start,end,i/steps),b=mix(start,end,(i+1)/steps);
    const v=(a+b)/2,y=surface(v),d=Math.abs(a-b);
    const bottom=underside??y-.256;
    s.box(x,(y+bottom)/2,v,w,y-bottom,d+(steps>1?.0001:0),0x762535,CARPET);
    // Raised standing ledges have a polished riser facing the chairs.
    if(underside!==undefined && y-bottom>.59){
      s.quad([x0-.002,bottom,a],[x0-.002,bottom,b],[x0-.002,y,b],[x0-.002,y,a],umber,oak,TIMBER);
      s.quad([x0-.004,y-.07,a],[x0-.004,y-.07,b],[x0-.004,y-.042,b],[x0-.004,y-.042,a],bronze,gilt,BRASS);
    }
    // A narrow woven binding interrupted by the brass stair rods.
    for(const u of [x0+.25,x1-.41]){
      s.quad([u,y+.003,a],[u+.026,y+.003,a],[u+.026,y+.003,b],[u,y+.003,b],0xc49a5f,0xe9c585,VELVET);
      if(steps>1)s.box(u,y-.072,a+.002*dir,.101,.021,.005,lamp);
    }
    if(steps>1)s.box(x,y-.018,a+.011*dir,w,.024,.021,gold,BRASS);
  }
}

// A woven star marks the place in each bay where both lecterns are
// visible between the posts and over the backs of the chairs.
export const logeStars=[
  [[12.08,-12],[12.08,-7.2],[12.08,-2.4],[12.08,2.8],[12.08,7.4],[12.08,12.7]],
  [[11.95,-11.9],[12.08,-8.3],[12.08,-3.1],[11.95,2.4],[11.95,7.2],[11.95,12.1]],
] as const;
function star(s:Work,x:number,y:number,z:number) {
  const bearing=Math.atan2(h.lecternV-z,-x);
  s.grid(24,1,VELVET,(u,v)=>{
    const a=tau*u,r=.145+.012*v;
    return [[x+r*cos(a),y+.004,z+r*sin(a)],shade(0xe6bd7c,.83+.31*sin(4*a))];
  });
  s.grid(16,2,VELVET,(u,v)=>{
    const i=Math.round(u*16),a=bearing+tau*u;
    const r=v===0?.013:v===.5?.029:i%2?.043:i%4?.091:.132;
    return [[x+r*cos(a),y+.004,z+r*sin(a)],i%2?0xad7336:0xedc890];
  });
}

// The bridge and the return to the circle share a panelled dado. Its
// local +z faces the visitor. Recess the velvet below a chased brass lip.
export const bridgeRailX=11.903;
export function guardPanel(s:Work,width:number) {
  const mid=width/2;
  s.box(mid,.334,0,width,.918,.066,umber,TIMBER);
  s.box(mid,.781,0,width,.042,.096,bronze,BRASS);
  const w=mid-.065,half=.263,centre=.448;
  const profile=[[0,.034,.39],[.008,.043,1.13],[.023,.041,.72],[.034,.036,.46]];
  s.grid(4,profile.length-1,BRASS,(u,v)=>{
    const [step,z,q]=profile[Math.round(v*(profile.length-1))];
    const x=mid+(u===0||u>=.75?-1:1)*(w-step);
    return [[x,centre+(u<=.25||u===1?-1:1)*(half-step),z],shade(gold,q)];
  });
  // The pile swells between the moulding and a small quatrefoil button.
  s.grid(4,4,VELVET,(u,v)=>{
    const tuck=u===.5&&v===.5;
    const depth=tuck?.035:.036+.008*sin(PI*u)*sin(PI*v);
    const light=tuck?.36:(.55+.61*v)*(.64+.42*sin(PI*u));
    return [[mid+(2*u-1)*(w-.033),centre+(2*v-1)*(half-.033),depth],shade(garnet,light)];
  });
  s.grid(8,2,BRASS,(u,v)=>{
    const r=v===.5?.019:v*(Math.round(8*u)%2?.028:.057);
    return [[mid+r*cos(tau*u),centre+r*sin(tau*u),.055-.021*v*v],shade(gold,.46+.48*(1-v))];
  });
}

// Rake the joinery over the seven treads. On the upper bridge the highest
// nosing is 155 mm above this line, so allow that much extra at the cap.
function bridgeGuard(s:Work,tier:number,end:number) {
  const x=bridgeRailX;
  const points=[end,(end+h.logeEnd)/2,h.logeEnd,(h.logeEnd+h.logeStart)/2,h.logeStart,h.boxFront];
  const height=(v:number)=>logeFloor(v,tier,true);
  // The first post belongs to the solid end of the adjoining box.
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],ya=height(a),yb=height(b);
    s.inFrame((u,v,w)=>[x+w,mix(ya,yb,u/(b-a))+v,a+u],()=>guardPanel(s,b-a));
    s.turn(x,yb,b,[[0,.052],[.124,.047],[.735,.041],[.796,.054],[.84,.024],
      [1.128,.024],[1.166,.045],[1.212,.04],[1.273,.053],[1.301,0]],gold,BRASS,8);
    for(const dy of [.878,.982,1.086])s.rod([x,ya+dy,a],[x,yb+dy,b],.014,bronze);
    s.rod([x,ya+1.21,a],[x,yb+1.21,b],.052,oak,TIMBER,10);
  }
}

// Cut through the rear of every partition, stopping short of the upholstered
// benches. The proscenium end of the aisle closes against the last box.
export function logeAisle(s:Work,side:number,tier:number) {
  const end=3*baySpan,flat=baySpan/2-h.logeInset;
  const level=(v:number)=>logeFloor(v,tier);
  s.inFrame((x,y,z)=>[x*side,y,z],()=>{
    for(const i of boxBays){
      const z=bayV(i);
      const a=i===-2?-end:z-flat,b=i===3?end:z+flat;
      runner(s,11.595,13.63,a,b,level,1,boxFloor(z,tier)-.11);
      if(i<3)runner(s,11.595,13.63,b,b+2*h.logeInset,level,h.logeCount,boxFloor(i*baySpan,tier)-.14);
      const [x,v]=logeStars[tier][i+2];
      star(s,x,level(v),v);
    }
    const foot=level(-end);
    s.at(12.526,foot,-end,0,()=>{
      s.box(0,-.458,-.018,2.123,3.098,.139,umber,TIMBER);
      s.framePanel(0,.515,.064,1.961,.93,.044,bronze);
      s.framePanel(0,.515,.077,1.797,.806,.017,gold);
      s.flower(0,.515,.082,.246,9);
      s.box(0,1.018,.026,2.155,.051,.179,gold,BRASS);
      // Wrap the pad over the front bead, rounding both exposed ends.
      const pad=[[1.04,-.08,.45],[1.04,.11,.46],[1.059,.133,.68],[1.103,.14,.91],
        [1.139,.105,1.05],[1.149,-.02,1.12],[1.128,-.084,.61],[1.04,-.08,.45]];
      s.grid(3,pad.length-1,VELVET,(u,v)=>{
        const sign=u<.5?-1:1;
        if(u===0||u===1)return [[sign*1.095,1.094,.025],shade(garnet,.62)];
        const [y,z,q]=pad[Math.round(v*(pad.length-1))];
        return [[sign*1.076,y,z],shade(garnet,q)];
      });
      s.rod([-1.095,1.026,.116],[1.095,1.026,.116],.017,gilt);
    });

    // The floor follows the inside of the great curved balcony return.
    // Keep the handrail on the walk side of the carved scrollwork.
    const base=circleFloor(tier);
    runner(s,11.87,13.67,end,h.logeEnd,level,1,base-.196);
    runner(s,11.87,13.67,h.logeStart,h.logeEnd,level,h.logeRampCount,base-.196);
    runner(s,11.87,13.67,h.logeStart,h.boxFront,level,1,base-.196);

    bridgeGuard(s,tier,end);
  });
}
