import {BRASS, STONE, tint, type Point} from './museumAtriumSurface';
import {Relief} from './museumFinalOrnament';

// On the opposite shore the arcade catches the first light. All the inlay
// shares the existing wall surface. Positions are metres on the elevation.
export function harbour(s: Relief) {
  const ink = 0x102631, edge = 0xffd892;
  const line = (x:number,y:number,u:number,v:number,width:number,z:number,color:number) => {
    const k = width / (2*Math.hypot(x-u,y-v));
    const dx = k*(v-y), dy = k*(x-u);
    s.quad([x-dx,y-dy,z],[x+dx,y+dy,z],[u+dx,v+dy,z],[u-dx,v-dy,z],color);
  };
  const dash = (x:number,y:number,r:number,h:number,z:number,color:number) => {
    s.quad([x-r,y,z],[x-.23*r,y+h,z],[x+r,y,z],[x+.36*r,y-h,z],color);
  };

  // The boat from the entrance, under way. A square sail stitched in
  // alternating lengths of ivory and saffron, a curled prow and a pennant.
  const x = -1.04, y = 1.786;
  const hull = (u:number) => y+.026+.103*(2*u-1)**4;
  s.grid(44,4,STONE,(u,v)=>{
    const span = .727+.286*v;
    return [[x+(u-.5)*span, hull(u)*v+(y-.025)*(1-v),.188],
      tint(0x382732,.48+v*.63)];
  });
  for (const v of [.48,.86,1]) {
    const span = .727+.286*v;
    s.grid(44,1,0,(u,j)=>[[x+(u-.5)*span,(hull(u)-.006*j)*v+(y-.025)*(1-v),.189],v===.48 ? 0xbc6a43 : edge]);
  }
  for(let i=0;i<11;i++){
    const a=x-.32+.062*i;
    line(a,y+.014,a-.096,y-.044,.004,.19,0xf5ac64);
    line(a-.071,y-.032,a-.1,y-.046,.009,.191,0xffda97);
  }
  s.ring(x+.487,y+.13,.19,.019,.009,-1,4,0xd69452);
  line(x-.04,y,x-.04,y+.63,.013,.19,ink);
  line(x-.468,y+.106,x-.04,y+.586,.004,.19,ink);
  line(x+.434,y+.084,x-.04,y+.586,.004,.19,ink);
  line(x-.337,y+.489,x+.277,y+.555,.014,.19,ink);
  s.grid(16,1,0,(u,v)=>[[x-.04-.238*u,y+.614+.017*Math.sin(7*u)-v*.057*(1-u),.191],v?0xa43728:0xde7339]);
  for(let i=0;i<9;i++) {
    s.grid(3,16,STONE,(a,b)=>{
      const u=(i+a)/9;
      const curve=Math.sin(Math.PI*b);
      return [[x-.292+.533*u+.108*curve-.039*(1-b),y+.11+.048*Math.sin(Math.PI*u)*(1-b)+.38*b+.057*u,.192],
        tint(i===2 || i===6 ? 0xbc4b30 : 0xffdfa6,.56+.36*u+.18*curve+.08*Math.sin(a*Math.PI))];
    });
  }
  for(const u of [0,1]) line(x-.33+.532*u,y+.11+.057*u,x-.44+.87*u,y+.076,.005,.194,ink);
  // Wake and broken reflection. The sail and its red bands dissolve as
  // they approach the foreground.
  for(let i=0;i<42;i++){
    const v=i/42, drift=.035*Math.sin(i*4.73)+.098*v;
    const below=y-.051-.461*v;
    dash(x+drift,below,.42-.185*v,.005,.183,i<6 ? ink : 0x945842);
    if(i>7){
      dash(x+drift-.04,below+.003,.176+.046*Math.sin(i*33),.003,.184,i%3 ? 0xcb9567 : 0xeab478);
      dash(x+drift+.058,below,.024,.004,.185,0xab5038);
    }
  }
  for(let i=0;i<12;i++) dash(x-.57-.033*i,y-.034-.007*i,.26+.16*Math.cos(i*1.9),.003,.186,i%2 ? 0xf3b873 : 0x864435);

  // Fine silhouettes against the light on either side of the sun.
  for (const [a,b,r] of [[1.43,2.52,.084],[1.71,2.61,.068],[1.98,2.55,.052],[2.24,2.57,.041],
    [-2.04,2.73,.08],[-2.24,2.86,.055],[-2.47,2.89,.042]]) {
    for(const side of [-1,1]){
      s.grid(8,1,0,(u,v)=>[[a+side*r*u,b+r*(.32*Math.sin(u*2.85)+.21*u*side-.14*v*(1-u)),.181],ink]);
    }
  }

  for(const [origin,level,n,scale] of [[2.16,2.145,6,1],[-5.66,2.07,8,.83],[7.71,2.235,9,.7]]) {
    const step = .213*scale;
    const far=origin+step*n;
    for(let i=0;i<n;i++){
      const a=origin+step*i;
      const arch=(u:number,v:number,z:number):Point=>[
        a+step*(.5+.424*Math.cos(Math.PI*u)),
        level+step*(.22+.43*Math.sin(Math.PI*u)+v),z,
      ];
      s.grid(15,1,STONE,(u,v)=>{
        const p=arch(u,0,.204);
        if(v) p[1]=level+.81*step;
        return [p,v ? 0x804a40 : ink];
      });
      s.grid(15,1,0,(u,v)=>[arch(u,.038*v,.205),0xe39154]);
      for(let j=0;j<8;j++) {
        const t=(j+1)/9;
        dash(a+.04*Math.cos(j*17+i),level-t*.169,.019+.028*t,.004,.203,j%2 ? 0x255360:ink);
      }
    }
    for(let i=0;i<=n;i++) {
      const a=origin+i*step;
      line(a,level-.012,a,level+.82*step,.157*step,.206,ink);
      line(a-.068*step,level,a-.068*step,level+.82*step,.029*step,.207,0xe69859);
    }
    line(origin-.018,level+.83*step,far+.018,level+.83*step,.025,.208,ink);
    line(origin-.018,level+.86*step,far+.018,level+.86*step,.007,.209,edge);
    dash(origin,level,.248,.021,.21,ink);
    dash(far,level,.321,.032,.21,ink);
    const a = far-.033;
    // A domed lantern over the last arch, with a sliver of gold on its rim.
    s.grid(24,1,BRASS,(u,v)=>[[a+.116*Math.cos(Math.PI*u),level+.18+v*.095*Math.sin(Math.PI*u),.211],
      tint(0x583d38,.74+u**12*5)]);
    line(a,level+.258,a,level+.336,.008,.212,ink);
    s.star(a,level+.336,.213,.015,edge);
    line(a,level,a,level+.18,.179,.211,ink);
    for(let j=-2;j<=2;j++) line(a+.032*j,level+.116,a+.032*j,level+.153,.014,.212,edge);
  }
}
