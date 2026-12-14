import {BRASS, STONE, TIMBER, tint, type Point} from './museumAtriumSurface';
import {bronze, enamel, gold, Relief, walnut} from './museumFinalOrnament';

const horizon=2.295;
const half=13.475;
const mix=(a:number,b:number,t:number)=>tint(a).lerp(tint(b),t);

// A layered panorama in the manner of a marquetry screen. Warmth increases
// toward the centre of the lake, moving from deep blue to amber.
export function sunrise(s: Relief) {
  s.face(0,-5.82);
  s.box(0,2.764,.048,27.61,5.526,.078,walnut,TIMBER);
  s.box(0,2.746,.092,27.126,3.646,.035,gold,BRASS);
  s.grid(100,13,STONE,(u,v)=>{
    const x=(u*2-1)*half;
    const glow=.987*Math.exp(-.047*x*x-1.66*v*v);
    const sky=mix(0x976a59,0x0c2038,1-(1-v)**3);
    return [[x,horizon+v*2.203,.113],sky.lerp(mix(0xffdf91,0xca4f2c,v),glow)];
  });
  const random=(i:number)=>{
    const a=Math.sin(i*207.03+38.6)*43877.136;
    return a-Math.floor(a);
  };
  for(let j=0;j<107;j++) {
    const x=26.18*(random(j)-.5);
    if(Math.abs(x)>2.13) s.star(x,3.26+random(j+47)*1.134,.116,.014+.032*random(j+27),0xffe1a3);
  }
  // The 26 stars count the galleries, following one continuous brass arc.
  const wheel=(a:number,r:number,d:number):Point=>[r*Math.cos(a),horizon+r*Math.sin(a),d];
  for (let i=0;i<26;i++) {
    const a=Math.PI*(i+.5)/26;
    const [x,y]=wheel(a,1.891,.128);
    s.star(x,y,.128,.061,0xffecbc);
    const reach=i%2===0 ? 1.58 : 1.69;
    s.quad(wheel(a-.029,.798,.121),wheel(a+.029,.798,.121),wheel(a+.005,reach,.121),
      wheel(a-.005,reach,.121),0xfff5af,0xffb34c,BRASS);
  }
  for(const r of [.797,.869,1.126,1.744,1.785,1.998,2.062]) {
    s.ring(0,horizon,.124,r,.018,0,Math.PI,0xffd574);
  }
  s.grid(60,1,0,(u,v)=>[wheel(u*Math.PI,.771*v,.129),v ? 0xffeba3 : 0xffffd5]);
  const hues=[0xbd7456,0x84464a,0x59344b,0x28405a,0x132e3c,0x0f2329];
  hues.forEach((hue,j)=>{
    s.grid(300,1,STONE,(u,v)=>{
      const x=half*(2*u-1);
      const a=x*(1.273+.048*j)+j*2.741;
      const rough=.23*Math.cos(a)+.135*Math.sin(2.28*a)+.046*Math.cos(9.33*a)+.038*Math.sin(22.43*a);
      const ridge=(1.624-j*.238+rough)*(1-Math.exp(-.11*x*x))-.073*j;
      const band=mix(hue,0xec9461,Math.exp(-x*x*.18)*.61);
      const height=Math.max(.002,ridge);
      return [[x,horizon+height*v,.136+j*.006],v ? band : tint(band,.615)];
    });
  });
  // Flat facets catch small lines of light below the solar disc.
  s.grid(118,7,STONE,(u,v)=>{
    const x=(u*2-1)*half;
    return [[x,1+v*(horizon-1),.173],mix(0x102934,0xffaf57,(.1+.9*v)*Math.exp(-x*x*.58))];
  });
  for (let j=0;j<252;j++) {
    const v=random(j);
    const y=1.056+v*1.204;
    const reflection=j<118;
    const d=random(2*j+32)*2-1;
    const x=reflection ? d**3*(1.017-.668*v) : 11.85*d;
    const r=.024+(.177+v*.111)*random(j+138);
    const w=.002+.011*random(j+24);
    s.quad([x-r,y,.178],[x,y+w,.178],[x+r,y,.178],[x,y-w,.178],
      reflection ? 0xffdb8a : 0x346478,reflection ? 0xffedab : 0x4b7282);
  }
  // Stepped silhouettes and cypresses mark the two shores.
  for (const side of [-1,1]) {
    for (let j=0;j<4;j++) {
      const start=2.24+j*1.065+.71*Math.sin(j+side*2);
      const y=2.224-j*.312;
      const depth=.184+j*.006;
      const hue=[0x284b57,0x203947,0x1b2c37,0x0c2027][j];
      const ridge=(u:number) => y+u*.24+.053*u*Math.cos(u*23+j)+.037*u*Math.sin(u*77+side);
      const edge=(u:number)=>side*(start+(half-start)*u);
      s.grid(96,1,STONE,(u,v)=>[[edge(u),ridge(u)-u*.497*(1-v),depth],tint(hue,v ? 1.2 : .69)]);
      for(let k=0;k<13;k++) {
        const u=.084+random(k+side*104+j*17)*.89;
        const x=edge(u),base=ridge(u)-.026;
        const h=.113+random(k*1.733+j)*u*.584;
        s.grid(1,6,0,(a,v)=>[[x+(a-.5)*(.056+h*.25)*Math.sin((v*.88+.12)*Math.PI)**.6,
          base+v*h,depth+.002],tint(hue,.76+.28*v)]);
      }
    }
  }
  for(const i of [-3,-2,-1,1,2,3]) s.box(Math.sign(i)*(Math.abs(i)*3.26+.306),2.744,.213,.032,3.529,.027,bronze,BRASS);
  for(const y of [1,4.49]) s.box(0,y,.205,27.068,.059,.061,gold,BRASS);
  s.box(0,4.968,.109,27.29,.751,.065,enamel,STONE);
  s.box(0,.549,.107,27.29,.713,.066,enamel,STONE);
  s.title('EXIT · RETURN',0,4.969,.16,.426);
  s.title('WHAT WILL YOU QUESTION NEXT?',0,.558,.16,.25);
  for(const side of [-1,1]) {
    for(const y of [.55,4.97]) {
      s.star(side*12.961,y,.159,.154);
      s.star(side*4.144,y,.159,.147);
      s.box(side*8.53,y,.151,8.146,.014,.013,gold,BRASS);
    }
  }
}
