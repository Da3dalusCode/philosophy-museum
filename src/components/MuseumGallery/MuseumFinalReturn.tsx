import {useLayoutEffect, useMemo} from 'react';
import {Color, type BufferAttribute} from 'three';
import {returnFinish} from '../../data/museum/museumGalleryFinishes';
import {BRASS, STONE, TIMBER, tint} from './museumAtriumSurface';
import {Stonework} from './MuseumEntranceAtrium';
import {Relief, bronze, enamel, gold, shade, tau, walnut} from './museumFinalOrnament';
import {sunrise} from './museumFinalSky';

function sconce(s:Relief,x:number) {
  s.box(x,2.715,.087,.498,4.827,.126,walnut,TIMBER);
  s.box(x,2.715,.149,.395,4.827,.043,bronze,BRASS);
  s.box(x,2.715,.171,.344,4.827,.034,enamel);
  for (const offset of [-1.19,1.19]) {
    s.box(x,2.715+offset,.183,.292,.102,.099,gold,BRASS);
    s.star(x,2.715+offset*1.53,.202,.124);
  }
  s.grid(12,4,0,(u,v)=>[[x+.094*Math.cos(Math.PI*u),1.571+2.288*v,.19+.055*Math.sin(Math.PI*u)],
    tint(0xfff3cf,.86+.404*Math.sin(Math.PI*u)*Math.sin(Math.PI*v))]);
}

function wall(s:Relief,x:number,w:number) {
  const dusk = new Color(returnFinish.wash);
  s.grid(22,8,STONE,(u,v)=>{
    const bounce=.48+.375*Math.sin(v*Math.PI)+.56*Math.cos(u*tau)**6*v;
    return [[x+(u-.5)*w,v*5.655,.038],tint(dusk,bounce).lerp(tint(0xffd79c),.47*Math.sin(u*tau)**8*bounce)];
  });
  s.box(x,.21,.063,w,.42,.088,shade,TIMBER);
  s.box(x,.417,.101,w,.043,.051,gold,BRASS);
  s.box(x,5.322,.071,w,.475,.128,walnut,TIMBER);
  s.box(x,5.092,.142,w,.052,.039,gold,BRASS);
}

// A pair of brass instruments on deep blue enamel. The reverse elevation
// frames the true Gallery 26 threshold, without adding a second entrance.
function instrument(s:Relief,x:number,n:number) {
  const y=2.874;
  s.box(x,y,.085,5.892,3.783,.07,shade,TIMBER);
  s.box(x,y,.122,5.807,3.697,.013,gold,BRASS);
  s.grid(14,7,STONE,(u,v)=>[[x+(u-.5)*5.723,y+(v-.5)*3.61,.135],
    tint(n%2 ? 0x17323d : 0x1c2e43,.54+1.67*Math.sin(v*Math.PI)*Math.sin(u*Math.PI))]);
  for (let i=0;i<47;i++) {
    const a=Math.sin(i*9.17+n)*2.599;
    const b=Math.sin(i*2.4+n)*1.542;
    if(Math.hypot(a,b)>1.46) s.star(x+a,y+b,.149,.032+.021*Math.cos(i*58));
  }
  for(const r of [1.44,1.541,1.589]) s.ring(x,y,.146,r,.015);
  // The two ends of the room face each other across the brass line.
  if (n%2) {
    const moon = n===3;
    for (let i=0;i<24;i++) {
      const a=i*tau/24;
      if (moon) {
        s.star(x+1.135*Math.cos(a),y+1.135*Math.sin(a),.156,i%3 ? .054 : .143);
      } else {
        const q=(angle:number,r:number):[number,number,number]=>[x+r*Math.cos(angle),y+r*Math.sin(angle),.164];
        s.quad(q(a-.083,.718),q(a,.617),q(a+.083,.718),q(a,i%2 ? 1.063 : 1.343),0xffdf92);
      }
    }
    s.grid(60,1,0,(u,v)=>{
      const a=u*Math.PI;
      const dx=-.697*Math.sin(a)*(v ? 1 : moon ? .16 : -1), dy=.697*Math.cos(a);
      return [[x+.8*dx-.6*dy,y+.6*dx+.8*dy,.17],moon ? 0xffedce : 0xffd78f];
    });
    s.ring(x,y,.181,.786,.018);
    return;
  }
  for(let i=0;i<4+n;i++) {
    s.grid(84,1,BRASS,(u,v)=>{
      const a=u*tau, tilt=i*tau/(8+2*n);
      const r=(1.41+v*.019)*Math.cos(a), h=(.46+v*.017)*Math.sin(a);
      return [[x+r*Math.cos(tilt)+h*Math.sin(tilt),y-r*Math.sin(tilt)+h*Math.cos(tilt),.155],gold];
    });
  }
  s.grid(44,1,0,(u,v)=>[[x+.265*v*Math.cos(u*tau),y+.265*v*Math.sin(u*tau),.163],0xffe7a5]);
  s.ring(x,y,.171,.313,.026);
}

function wings(s:Relief) {
  for(const side of [-1,1]) {
    s.face(13.82*side,0,-side,0);
    wall(s,0,11.648);
    sconce(s,-4.431);
    sconce(s,4.431);
    instrument(s,0,side>0 ? 1 : 3);
    s.box(0,.694,.149,5.89,.504,.043,enamel);
    s.title(side>0 ? 'HOW SHOULD WE LIVE?' : 'WHAT CAN WE KNOW?',0,.696,.181,.245);
  }
  s.face(0,5.82,0,-1);
  for (const side of [-1,1]) {
    wall(s,7.892*side,11.712);
    sconce(s,3.755*side);
    sconce(s,12.015*side);
    instrument(s,7.907*side,side>0 ? 0 : 2);
    s.box(side*2.18,2.669,.096,.364,5.338,.174,walnut,TIMBER);
    s.box(side*2.073,2.669,.181,.045,5.338,.035,gold,BRASS);
  }
  s.box(0,4.355,.098,4.192,2.279,.177,walnut,TIMBER);
  s.box(0,4.241,.192,4.165,.79,.02,gold,BRASS);
  s.box(0,4.241,.214,4.106,.736,.028,enamel);
  s.title('GALLERY 26',0,4.252,.236,.331);
  s.box(0,3.26,.164,4.741,.083,.143,bronze,BRASS);
}

function canopy(s:Relief) {
  const blue = new Color(returnFinish.ceiling);
  s.face(0,0);
  s.box(0,5.693,0,27.634,.092,11.64,walnut,TIMBER);
  for(let i=-3;i<=3;i++) for(let j=-1;j<=1;j++) {
    const x=i*3.856,z=j*3.748;
    s.box(x,5.619,z,3.779,.039,3.692,bronze,BRASS);
    s.box(x,5.596,z,3.684,.025,3.592,shade,TIMBER);
    s.grid(6,6,STONE,(u,v)=>[[x+(u-.5)*3.462,5.575,z+(v-.5)*3.38],
      tint(blue,.93+2.12*Math.sin(u*Math.PI)*Math.sin(v*Math.PI))]);
    if (j===0) {
      s.box(x,5.542,z,3.292,.093,3.207,bronze,BRASS);
      s.box(x,5.477,z,3.12,.056,3.058,0xffedbf);
      for (const sign of [-1,1]) {
        s.box(x+.691*sign,5.424,z,.042,.046,3.148,shade,TIMBER);
        s.box(x,5.424,z+.69*sign,3.196,.046,.042,shade,TIMBER);
      }
    }
  }
  for(const sign of [-1,1]) {
    s.box(0,5.466,5.587*sign,27.568,.355,.471,walnut,TIMBER);
    s.box(0,5.319,5.562*sign,27.568,.045,.493,gold,BRASS);
    s.box(13.52*sign,5.47,0,.531,.306,11,walnut,TIMBER);
    s.box(13.51*sign,5.363,0,.571,.041,11,gold,BRASS);
  }
}

function returnHall() {
  const s = new Relief();
  const stars = sunrise(s);
  wings(s);
  canopy(s);
  const geometry = s.geometry();
  // Keep the original gold gradients. Only this short span of vertex colours
  // changes as someone walks, even when they return to the same gallery.
  const colors = geometry.getAttribute('color') as BufferAttribute;
  const offset = stars[0].start * 3;
  const golds = colors.array.slice(offset, stars[stars.length - 1].end * 3);
  function illuminate(visited: readonly number[]) {
    colors.array.set(golds, offset);
    for (const star of stars) {
      if (visited.includes(star.number)) continue;
      for (let v = star.start; v < star.end; v++) colors.setXYZ(v, .19, .078, .036);
    }
    colors.addUpdateRange(offset, golds.length);
    colors.needsUpdate = true;
  }
  return {geometry, illuminate};
}

export function MuseumFinalReturn({visited}: {visited: readonly number[]}) {
  const {geometry, illuminate} = useMemo(returnHall, []);
  useLayoutEffect(() => illuminate(visited), [illuminate, visited]);
  return <group rotation={[0,-Math.PI/2,0]}>
    <Stonework geometry={geometry} feature="final-return"/>
  </group>;
}
