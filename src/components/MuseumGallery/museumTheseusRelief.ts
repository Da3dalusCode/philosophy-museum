import {Box3, DynamicDrawUsage, Sphere, Vector3} from 'three';
import {AtriumSurface, BRASS, TIMBER, tint, type Point} from './museumAtriumSurface';
import {shipyard, parts} from '../../data/museum/museumShipyard';

export const yardSpacing = 1.226;
const pi = Math.PI;
const ease = (v:number) => {
  const t=Math.max(0,Math.min(1,v));
  return t*t*(3-2*t);
};

// Two sets of independently cut, curved timbers. One batch holds both
// models. In this mesh UV.x identifies the carriage that supports a piece.
function buildFleet() {
  const hull = new AtriumSurface();
  let part = 0;
  function line(a:Point,b:Point,w:number,colour:number) {
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const u=.5*w*Math.sin(angle),v=.5*w*Math.cos(angle);
    hull.quad([a[0]-u,a[1]+v,a[2]],[b[0]-u,b[1]+v,b[2]],
      [b[0]+u,b[1]-v,b[2]],[a[0]+u,a[1]-v,a[2]],colour,tint(colour,.68),part);
  }
  function pin(x:number,y:number,z:number,r:number,colour:number,n=12) {
    hull.grid(n,1,part,(u,v)=>[[x+v*r*Math.cos(2*pi*u),y+v*r*Math.sin(2*pi*u),z+.002*(1-v)],
      tint(colour,1.05+.37*Math.sin(2*pi*u))]);
  }
  const ink=0x15212e, gilt=0xffcd75;
  for (let bank=0;bank<2;bank++) {
    const timbers=bank ? [0x65291d,0xb75428,0xd57432,0xfb9c3a,0xffb253,0xbd5824,0x813622] :
      [0x112b47,0x13416c,0x256e87,0x267f95,0x349eb2,0x154579,0x183550];
    // Parametric sheer from the keel to the gunwale. Each plank sits a
    // little proud of the one above and carries its own rivets.
    function edge(u:number, row:number): Point {
      const v=row/7, q=2*u-1;
      const width=.604+.37*(1-(1-v)**2.35);
      const tip=Math.pow(Math.abs(q),3.4)*(.064+.089*v);
      return [width*q+.012*v,-.478+v*.362+tip,.085+.018*Math.sin(v*pi)-.012*q*q];
    }
    for(let j=0;j<=6;j++) {
      part=bank*parts+j;
      const color=timbers[j];
      hull.grid(29,4,part,(u,v) => {
        const p=edge(u,j+v*.978);
        p[2]+=.005*Math.sin(pi*v);
        return [p,tint(color,[.32,.89,1.13,1.07,.53][Math.round(v*4)]*(1-.28*u))];
      });
      hull.grid(26,1,part,(u,v)=>{
        const p=edge(u,j+.81+v*.082+.032*Math.cos(u*32));
        p[2]+=.008;
        return [p,tint(j===6?gilt:0xfff3bb,j===6?1:.4)];
      });
      if(j===1||j===3||j===5) for(const u of [.105,.28,.50,.72,.895]){
        const [x,y,z]=edge(u,j+.41);
        pin(x,y,z+.008,.007,gilt,6);
      }
    }
    part=bank*parts+7;
    const colour=timbers[1];
    // The curved sternpost and its chased brass lip.
    hull.grid(25,5,part,(u,v)=>{
      const a=.23+u*3.37,r=.216-.082*v;
      return [[-.815-r*Math.sin(a),.056-r*Math.cos(a),.102+.006*Math.sin(v*pi)],
        tint(v===1?gilt:colour,.5+.84*Math.cos(3*(v-.63)))];
    });
    pin(-.735,.229,.108,.046,gilt);
    pin(-.735,.229,.112,.022,ink);
    part=bank*parts+8;
    hull.grid(15,5,part,(u,v)=>[[.727+.256*u+.054*v,-.287+.412*u+.158*v,.109+.006*Math.sin(v*pi)],
      tint(v===1?gilt:timbers[2],.6+.3*v+.38*Math.sin(v*pi))]);
    pin(.91,.048,.115,.076,ink);
    pin(.91,.048,.119,.061,gilt);
    pin(.922,.048,.123,.041,0xfff2bd);
    pin(.937,.046,.127,.024,ink);
    part=bank*parts+9;
    line([-.073,-.134,.051],[.01,.838,.051],.057,bank ? 0x9f431f : 0x124966);
    line([-.055,-.123,.056],[.027,.836,.056],.009,gilt);
    for(const x of [-.89,.89]) line([x,-.026,.048],[.01,.753,.048],.009,ink);
    part=bank*parts+10;
    // Ribs and broad alternating panels on a billowed, foot-loose sail.
    const panels=9;
    const cloth=(u:number,v:number):Point=>[
      (u-.5)*(1.002+.209*v)-.108*Math.sin(v*pi)-.031*(1-v),
      .029+v*.62+.061*(u-.5)-.094*Math.sin(u*pi)*(1-v),
      .068+.052*Math.sin(pi*v)*Math.sin(u*pi)+.009*Math.sin(panels*pi*u)**2,
    ];
    for(let i=0;i<panels;i++) {
      const color=i%2 ? 0xffefb9 : bank?0xdc562c:0x174d78;
      hull.grid(4,8,part,(u,v)=>{
        const a=(i+u)/panels;
        const shade=.88+.19*Math.sin(pi*u)+.13*Math.sin(pi*v)-.29*a;
        return [cloth(a,v),tint(v===0?gilt:color,shade)];
      });
    }
    line([-.724,.616,.103],[.713,.693,.103],.047,ink);
    line([-.724,.63,.106],[.713,.707,.106],.009,gilt);
    line([-.72,.62,.052],[.011,.81,.052],.009,ink);
    line([.708,.694,.052],[.011,.81,.052],.009,ink);
    part=bank*parts+11;
    hull.grid(15,2,part,(u,v)=>[[.012-.392*u,.717+.098*(u+(1-u)*v)-.034*Math.sin(u*2*pi),.075+.03*u*(1-u)],
      tint(bank ? 0xa53628 : 0x16416a,.89+.4*Math.sin(6.28*u))]);
    pin(.012,.854,.081,.031,gilt);
  }
  return hull.geometry();
}

export function makeTheseusFleet() {
  const geometry=buildFleet();
  const vertices=geometry.getAttribute('position');
  const cuts=geometry.getAttribute('uv');
  const rest=vertices.array.slice();
  const starts:number[]=[];
  for(let i=0;i<vertices.count;i++) starts[cuts.getX(i)]??=i;
  starts.push(vertices.count);
  if ('setUsage' in vertices) vertices.setUsage(DynamicDrawUsage);
  // A fixed swept volume prevents frustum pops while the rail is moving.
  geometry.boundingBox=new Box3(new Vector3(-2.52,-.87,-.17),new Vector3(2.52,1.18,.228));
  geometry.boundingSphere=geometry.boundingBox.getBoundingSphere(new Sphere());
  let last=NaN;
  function sample(time:number) {
    if(time===last) return;
    for(let i=0;i<2*parts;i++) {
      const newWood=i>=parts, j=i%parts;
      const a=time-j, b=a-parts;
      const previous=last-j;
      if ((a<=0 && previous<=0) || (a>=1 && previous>=1 &&
        (newWood || (b<=0 && previous<=parts) || (b>=1 && previous>=parts+1)))) continue;
      // Withdraw the old piece onto the middle rail. The new cut comes
      // forward out of the backboard. Later, lift the very same old piece
      // from the store and drive it home on the second cradle.
      const out=ease(a*1.5), back=ease(b);
      const u=newWood ? ease(2*a-1) : out-back;
      const flight=newWood ? Math.sin(u*pi) : Math.sin(pi*(out+back));
      const x=newWood ? -yardSpacing : yardSpacing*(out+back-1);
      const y=newWood ? .115*(1-u) : .12*Math.abs(flight)-.24*u;
      const depth=newWood ? -.198*(1-u) : .068*Math.abs(flight)-.19*ease((u-.83)/.17);
      const turn=.106*flight, cos=Math.cos(turn), sin=Math.sin(turn);
      for(let k=starts[i];k<starts[i+1];k++){
        const px=rest[k*3],py=rest[k*3+1];
        vertices.setXYZ(k,x+cos*px-sin*py,y+sin*px+cos*py,rest[k*3+2]+depth);
      }
    }
    last=time;
    vertices.needsUpdate=true;
  }
  sample(0);
  return {geometry,sample};
}

export function shipyardFrame() {
  const frame = new AtriumSurface();
  const {width,height}=shipyard;
  frame.box(0,0,.012,width,height,.024,0x2d1b16,TIMBER);
  for (const side of [-1,1]) {
    for(const [inset,w,d,colour,surface] of [
      [.05,.105,.078,0x50261a,TIMBER],[.115,.03,.068,0xdca35e,BRASS],
      [.021,.022,.086,0xf0be70,BRASS],[.084,.012,.092,0xb5884e,BRASS],
    ]) {
      frame.box(0,side*(height/2-inset),d/2,width-2*inset+w,w,d,colour,surface);
      frame.box(side*(width/2-inset),0,d/2,w,height-2*inset-w,d,colour,surface);
    }
  }
  return frame.geometry();
}
