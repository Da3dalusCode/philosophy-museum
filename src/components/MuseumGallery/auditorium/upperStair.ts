import {house as h,circleStep,circleTop} from '../../../data/museum/museumAuditorium';
import {type Work,PI,sin,mix,shade,bell,bronze,gilt,gold,oak,umber,garnet,lamp,BRASS,TIMBER,DAMASK,CARPET,VELVET} from './craft';
import {plaque} from './lettering';

const left=-1.74,back=25.625;
const well=(h.circleBack+h.circleFront)/2;
const rise=(circleTop-h.box)/h.circleCount;

// A panelled alcove on the far side of the centre arch turns the visitor
// towards the second stair. The flight climbs above the vestibule door.
function alcove(s:Work) {
  const w=h.circleStart-left,x=(h.circleStart+left)/2;
  const v=(h.returnV+back)/2;
  s.box(x,h.box-.084,v,w,.168,back-h.returnV,0x722130,CARPET);
  const y=h.box+2.08;
  s.box(h.circleStart+.063,y,(h.returnV+h.circleFront)/2,.108,4.16,h.circleFront-h.returnV,umber,TIMBER);
  for(const side of [-1,1]){
    const width=(side<0?back:h.circleFront)-h.returnV;
    s.at(side<0?left:h.circleStart,h.box,h.returnV+width/2,-side*PI/2,()=>{
      s.grid(24,16,DAMASK,(u,t)=>{
        const light=.32+.944*sin(PI*u)*bell((t-.45)/.31);
        return [[(u-.5)*width,t*4.13,.01],shade(0x862232,light)];
      });
      for(const d of [.14,.314])s.framePanel(0,2.08,.046,width-d,3.86-d,.037,gold);
      s.box(0,.168,.046,width,.197,.116,oak,TIMBER);
      if(side<0)s.at(0,1.706,.019,0,()=>s.inFrame((x,y,z)=>[x,y,.51*z],()=>plaque(s,'EXIT',2.088,.53,1)));
      else s.inFrame((x,y,z)=>[x,y,z*.302],()=>s.flower(0,2.021,.093,.561,10));
    });
  }
  s.at(x,h.box,back,PI,()=>{
    s.box(0,2.08,-.079,w,4.16,.126,umber,TIMBER);
    for(const d of [.13,.27])s.framePanel(0,2.093,.019,w-d,3.93-d,.043,d<.2?bronze:gilt);
    s.at(0,1.943,.023,0,()=>plaque(s,'UPPER BOXES',2.537,.538,-1));
    s.box(0,.168,.017,w,.197,.102,oak,TIMBER);
  });
}

// Brass nosings, a bound carpet, shielded lights and a pair of handrails.
// The tops are kept on the physical treads even along the selvedge.
function secondFlight(s:Work) {
  const width=h.circleBack-h.circleFront;
  const y=(n:number)=>h.box+rise*n;
  for(let i=1;i<=h.circleCount;i++){
    const a=circleStep(i-1),b=circleStep(i),x=(a+b)/2,t=y(i);
    s.box(x,(t+h.box)/2,well,b-a,t-h.box,width,oak,TIMBER);
    s.box(x-.002,t-.078,well,b-a+.004,.163,width-.21,0x772434,CARPET);
    s.box(a+.011,t-.019,well,.021,.033,width,gold,BRASS);
    for(const v of [h.circleFront+.207,h.circleBack-.207]) {
      s.box(x,t+.003,v,b-a,.004,.026,0xc29a5c,VELVET);
      s.box(a+.002,t-.077,v,.005,.021,.093,lamp);
    }
  }
  for(const v of [h.circleFront,h.circleBack]){
    s.rod([h.circleStart,h.box+.964,v],[h.circleEnd,circleTop+.964,v],.049,oak,TIMBER,10);
    s.rod([h.circleStart,h.box+.875,v],[h.circleEnd,circleTop+.875,v],.019,gilt);
    for(let i=0;i<=h.circleCount;i+=i===0?1:2) {
      s.turn(circleStep(i),y(i),v,[[0,.051],[.191,.051],[.212,.028],[.343,.018],[.73,.022],[.84,.046],[.928,.026]],gold,BRASS,7);
    }
  }
  const len=h.circleEnd-h.circleStart,mid=(h.circleEnd+h.circleStart)/2;
  s.box(mid,(circleTop+h.box)/2,h.circleFront-.021,len,circleTop-h.box,.042,umber,TIMBER);
  s.box(mid,(circleTop+h.box)/2,back+.041,len,circleTop-h.box,.092,umber,TIMBER);

  // The damask dado follows the slope of the rail. Its lamps fall
  // between the pilasters high on the wall behind the circle.
  const pitch=len/5;
  s.inFrame((x,y,z)=>[mid+x,y+h.box+rise*h.circleCount*(x/len+.5),back-.13-z],()=>{
    s.grid(65,15,DAMASK,(u,t)=>{
      const light=.23+1.074*sin(PI*t)+.84*sin(5*PI*u)**6*bell((t-.64)/.164);
      return [[(u-.5)*len,-.317+t*3.345,0],shade(0x71212b,light)];
    });
    for(const y of [.298,2.912,3.017])s.box(0,y,.012,len,.045,.024,gold,BRASS);
    for(let i=-2;i<=2;i++){
      const x=i*pitch;
      s.framePanel(x,1.59,.021,pitch-.19,2.355,.026,bronze);
      s.framePanel(x,1.59,.023,pitch-.297,2.25,.017,gilt);
    }
  });
  for(let i=0;i<5;i++) {
    const t=(i+.5)/5,x=mix(h.circleStart,h.circleEnd,t),a=mix(h.box,circleTop,t)+1.881;
    s.box(x,a,back-.162,.195,.871,.042,bronze,BRASS);
    s.box(x,a,back-.187,.106,.723,.037,lamp);
    for(const j of [-1,1])s.box(x,a+.374*j,back-.177,.221,.045,.069,gold,BRASS);
  }
}

function guard(s:Work) {
  // Keep the flight separate from its return along the top row of seats.
  // The upholstered cap ends exactly where the flight meets the landing.
  const w=h.circleEnd+13.64,x=h.circleEnd-w*.5;
  s.at(x,circleTop,h.circleFront,PI,()=>{
    s.box(0,.442,0,w,.898,.087,umber,TIMBER);
    s.box(0,.943,0,w,.137,.114,garnet,VELVET);
    for(const y of [.087,.781,.863])s.box(0,y,0,w,.042,.115,gilt,BRASS);
    const pitch=w/14;
    for(let i=0;i<14;i++){
      const x=(i-6.5)*pitch;
      s.framePanel(x,.444,.047,pitch-.169,.51,.021,bronze);
      if(i%2===0)s.box(x,.152,.052,.318,.026,.012,lamp);
    }
    // A return beneath the cap as seen from the stair itself.
    for(const y of [.087,.781])s.box(0,y,-.04,w,.043,.033,gold,BRASS);
  });
  for(const sign of [-1,1]){
    s.at(12.353*sign,circleTop+1.789,25.569,PI,()=>s.inFrame((x,y,z)=>[x,y,z*.49],()=>plaque(s,'EXIT',1.625,.343,sign)));
  }
  s.at(13.431,circleTop+2.156,24.116,-PI/2,()=>s.inFrame((x,y,z)=>[x,y,z*.49],()=>plaque(s,'BOXES',2.086,.417,-1)));
}

export function circleStair(s:Work) {
  alcove(s);
  secondFlight(s);
  guard(s);
}
