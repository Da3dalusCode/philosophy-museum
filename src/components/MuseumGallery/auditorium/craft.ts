import {Color, type BufferGeometry} from 'three';
import {AtriumSurface, BRASS, STONE, TIMBER, tint, type Point, type Tint} from '../museumAtriumSurface';
export {BRASS, STONE, TIMBER, tint, type Point, type Tint};
export const VELVET=4, LEATHER=5, PARQUET=6, DAMASK=7, SKY=8, STAGE_VELVET=9, CARPET=10;
export const gold=0xc89048, gilt=0xf3c883, bronze=0x89532e, umber=0x351c16,
  oak=0x673525, ivory=0xe6c9a4, garnet=0x691528, night=0x102b32, lamp=0xffeac4;
export const tau=2*Math.PI;
export const {sin,cos,PI,abs,sqrt,pow,exp}=Math;
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export const bell=(d:number)=>Math.exp(-d*d);
export const shade=(c:Tint,f:number)=>tint(c,f);
export const blend=(a:Tint,b:Tint,t:number)=>tint(a).lerp(b instanceof Color?b:new Color(b),t);

type Frame=(x:number,y:number,z:number)=>Point;
const identity:Frame=(x,y,z)=>[x,y,z];
/** Reuse the same joinery on differently oriented and curved elevations. */
export class Work extends AtriumSurface {
  private frame:Frame=identity;
  override grid(cols:number,rows:number,finish:number,sample:(u:number,v:number)=>[Point,Tint]) {
    const f=this.frame;
    if(f===identity) return super.grid(cols,rows,finish,sample);
    super.grid(cols,rows,finish,(u,v)=>{
      const [p,c]=sample(u,v);
      return [f(p[0],p[1],p[2]),c];
    });
  }
  inFrame(f:Frame,draw:()=>void) {
    const old=this.frame;
    this.frame=old===identity?f:(x,y,z)=>old(...f(x,y,z));
    draw();
    this.frame=old;
  }
  at(x:number,y:number,z:number,yaw:number,draw:()=>void) {
    const c=cos(yaw),s=sin(yaw);
    this.inFrame((i,j,k)=>[x+c*i+s*k,y+j,z-s*i+c*k],draw);
  }
  /** Turned vertical profile. Each course specifies height, radius and bounce. */
  turn(x:number,y:number,z:number,profile:number[][],ink:Tint,finish=BRASS,n=16) {
    this.grid(n,profile.length-1,finish,(u,v)=>{
      const [dy,r,q=1]=profile[Math.round(v*(profile.length-1))],a=tau*u;
      return [[x+r*cos(a),y+dy,z+r*sin(a)],shade(ink,q*(.80+.18*sin(a)+.09*cos(a)))];
    });
  }
  ball(x:number,y:number,z:number,r:number,c:Tint,finish=BRASS,n=8,stretch=1) {
    // A short bead subtends only a few pixels even at the adjoining box.
    const bands=finish!==0&&r*Math.max(1,stretch)<.099&&n<=8?4:6;
    this.grid(n,bands,finish,(u,v)=>{
      const a=u*tau,b=(v-.5)*PI;
      return [[x+r*cos(a)*cos(b),y+r*stretch*sin(b),z+r*sin(a)*cos(b)],
        shade(c,finish===0?.82+.64*v:.31+.99*v+.55*Math.max(0,cos(a-1)*cos(b))**5)];
    });
  }
  /** Round bead swept through space, with a parallel transported section. */
  sweep(point:(t:number)=>Point,r:number,c:Tint,n:number,finish=BRASS,sides=6) {
    let a:Point=[0,1,0];
    const unit=([x,y,z]:Point):Point=>{const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l]};
    const cross=(a:Point,b:Point):Point=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const points=Array.from({length:n+1},(_,i)=>point(i/n));
    const frames=points.map((_,i)=>{
      const p=points[Math.max(0,i-1)],q=points[Math.min(n,i+1)];
      const d=unit([q[0]-p[0],q[1]-p[1],q[2]-p[2]]);
      if(i===0 && abs(d[1])>.91)a=[1,0,0];
      const b=unit(cross(d,a));
      a=unit(cross(b,d));
      return [a,b];
    });
    this.grid(sides,n,finish,(u,v)=>{
      const i=Math.round(v*n),p=points[i],[a,b]=frames[i];
      const k=cos(u*tau),l=sin(u*tau);
      const x=k*a[0]+l*b[0],y=k*a[1]+l*b[1],z=k*a[2]+l*b[2];
      return [[p[0]+r*x,p[1]+r*y,p[2]+r*z],shade(c,.81+.45*y+.16*z+.13*x)];
    });
  }
  rod(a:Point,b:Point,r:number,c:Tint,finish=BRASS,n=6) {
    this.sweep(t=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)],r,c,1,finish,n);
  }
  // A convex leaf with a fluted vein from root to tip in an elevation.
  leaf(x:number,y:number,z:number,angle:number,l:number,w:number,c:Tint,bend=0) {
    const a=cos(angle),b=sin(angle);
    this.grid(4,6,BRASS,(u,v)=>{
      const j=Math.round(u*4),edge=Math.max(0,sin(PI*v))**.7;
      const i=l*v,k=w*((2*u-1)*edge+bend*v*v);
      const h=[0,.42,.82,.37,0][j]*w;
      return [[x+i*a-k*b,y+i*b+k*a,z+h*edge+w*.38*v],shade(c,(.5+.68*v)*[.47,1.41,.8,1.12,.48][j])];
    });
  }
  ring(x:number,y:number,z:number,r:number,w:number,c:Tint,n=36) {
    this.grid(n,2,BRASS,(u,v)=>{
      const a=tau*u,t=r+w*(v-.5);
      return [[x+t*cos(a),y+t*sin(a),z+w*sin(PI*v)*.37],shade(c,(.87+.23*sin(a))*(v===.5?1.43:.56))];
    });
  }
  flower(x:number,y:number,z:number,r:number,n=8,c:Tint=gold) {
    this.ring(x,y,z,r,.13*r,c,Math.max(16,n*2));
    for(let k=0;k<n;k++) this.leaf(x,y,z+.02*r,k*tau/n,.93*r,2.05*r/n,c);
    this.ball(x,y,z+.13*r,.22*r,gilt,BRASS,6);
  }
  framePanel(x:number,y:number,z:number,w:number,h:number,trim:number,c:Tint,finish=BRASS) {
    for(const side of [-1,1]) {
      this.box(x+side*(w-trim)/2,y,z,trim,h,trim*.68,c,finish);
      this.box(x,y+side*(h-trim)/2,z,w-trim*2,trim,trim*.68,c,finish);
    }
  }
}
export type Placement={x:number;y:number;z:number;yaw?:number;size?:number;light?:number};
export type Section={name:string;geometry:BufferGeometry;copies?:Placement[]};
export function section(name:string,draw:(s:Work)=>void,copies?:Placement[]):Section {
  const parts=new Work();
  draw(parts);
  return {name,geometry:parts.geometry(),copies};
}

// Each quadrant can be culled as a unit. Keep one vertex buffer and the
// same feature name for all four sections, including the seat supports.
export function quadrants(name:string,draw:(s:Work)=>void,placements:Placement[]) {
  const surface=section(name,draw);
  const groups:Placement[][]=[[],[],[],[]];
  for (const p of placements)groups[(p.x<0?2:0)+(p.z<0?1:0)].push(p);
  return groups.filter(group=>group.length).map(copies=>({...surface,copies}));
}
