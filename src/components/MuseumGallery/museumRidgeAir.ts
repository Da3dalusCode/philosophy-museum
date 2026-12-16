import {BufferGeometry, Color, DynamicDrawUsage, Float32BufferAttribute, Mesh, MeshBasicMaterial, Sphere, Vector3} from 'three';
import {tau} from './museumRidgeCraft';

// One translucent layer. The plumes deliberately share one profile and
// palette. The visitor has to investigate the source to tell them apart.
// Allocate the vertex grid once. Only the active, visible case animates.
export function makeAir() {
  const geometry=new BufferGeometry();
  const indices:number[]=[];
  let count=0;
  function patch(width:number,height:number) {
    const start=count;
    for(let j=0;j<height;j++) for(let i=0;i<width;i++) {
      const a=start+j*(width+1)+i,b=a+width+1;
      indices.push(a,a+1,b+1,a,b+1,b);
    }
    count+=(width+1)*(height+1);
    return start;
  }
  const cols=8, rows=32;
  const plumes=[patch(cols,rows),patch(cols,rows)];
  const mist=patch(8,12);
  const droplets=Array.from({length:40},()=>patch(1,1));
  const glow=patch(24,4);
  const flames=Array.from({length:7},()=>patch(4,7));
  const position=new Float32BufferAttribute(new Float32Array(count*3),3).setUsage(DynamicDrawUsage);
  const color=new Float32BufferAttribute(new Float32Array(count*4),4).setUsage(DynamicDrawUsage);
  geometry.setAttribute('position',position);
  geometry.setAttribute('color',color);
  geometry.setIndex(indices);
  geometry.boundingSphere=new Sphere(new Vector3(),1.6);
  const material=new MeshBasicMaterial({vertexColors:true,toneMapped:false,transparent:true,depthWrite:false});
  const mesh=new Mesh(geometry,material);
  mesh.name='Spray, smoke and firelight';
  mesh.raycast=()=>{};
  const cream=new Color(0xfffbe0), pale=new Color(0xcce9ef);
  const yellow=new Color(0xfff28a), orange=new Color(0xff7020);
  function sample(t:number,door:number) {
    for(let k=0;k<2;k++) {
      const origin=k ? .72 : -.72;
      for(let j=0;j<=rows;j++) {
        const v=j/rows, y=.036+v*.895, a=y*16-t*2.43+k*.24;
        const sway=v*(.081*Math.sin(a*.52)+.076*Math.sin(a*1.09));
        const center=origin+.18*v*v+sway;
        const width=(.055+.271*v**.83)*(1+.256*Math.cos(a*1.47));
        for(let i=0;i<=cols;i++) {
          const u=2*i/cols-1, w=width*u;
          const x=center+w+.34*w*Math.cos(a+5*u);
          const alpha=(1-u*u)**1.43*(1-v**2.14)*(.79+.192*Math.cos(a*1.87+u*3));
          const n=plumes[k]+j*(cols+1)+i;
          position.setXYZ(n,x,y+.021*u*Math.sin(a*1.4),.13);
          color.setXYZW(n,pale.r+.26*Math.abs(u),pale.g+.08*Math.abs(u),pale.b,alpha);
        }
      }
    }
    // Wind carries spray back up the fall, billowing from the plunge pool.
    for(let j=0;j<=12;j++) for(let i=0;i<=8;i++) {
      const n=mist+j*9+i, u=i/4-1, v=j/12;
      const w=.059+.28*(1-v)**2+.019*Math.sin(11*v-2*t);
      position.setXYZ(n,-.721+u*w+.06*Math.sin(8*v-3*t)*(1-v),-.458+.514*v,.124);
      color.setXYZW(n,pale.r,pale.g,pale.b,(1-u*u)*(.46+.227*Math.cos(v*12-3*t+u*2)));
    }
    for(let i=0;i<droplets.length;i++) {
      const spray=i>=24;
      const age=(t*(spray ? 1.4 : 1.18)+i*.618)%1;
      const x=-.718+(spray ? .241*age : .116+.032*age)*Math.sin(i*3.825)+(spray ? 0 : .026*Math.sin(age*5));
      const y=spray ? -.44+.15*(age-age*age)*(2+Math.sin(i)) : .066-.496*age*age;
      const n=droplets[i];
      for(let j=0;j<4;j++) {
        position.setXYZ(n+j,x+(j%2)*.008,y-(j>>1)*(spray ? .013 : .054),.116);
        color.setXYZW(n+j,cream.r,cream.g,cream.b,.93*Math.sin(age*Math.PI));
      }
    }
    // Keep all light behind the closed shutter. Spill grows on the brick
    // only as the opening appears.
    const pulse=1+.094*Math.sin(6*t)+.119*Math.sin(11*t);
    for(let j=0;j<5;j++) for(let i=0;i<=24;i++) {
      const a=i*tau/24,r=j/4,n=glow+25*j+i;
      position.setXYZ(n,.719+.359*r*Math.cos(a),-.358+.272*r*Math.sin(a),.132);
      color.setXYZW(n,1,.222,.006,.88*door*(1-r*r)**2*pulse);
    }
    for(let k=0;k<flames.length;k++) {
      const m=k%2 ? yellow : orange;
      const h=(.136+.053*Math.sin(k*.66))*(.79+.18*Math.sin(t*6.7+k));
      for(let j=0;j<=7;j++) for(let i=0;i<5;i++) {
        const r=j/7,u=(i-2)/2,n=flames[k]+j*5+i;
        const x=.719+(k-3)*.026+.052*u*(1-r)+.032*r*Math.sin(-7*t+5*r+k);
        position.setXYZ(n,x,-.425+h*r,.134);
        color.setXYZW(n,m.r,m.g,m.b,.99*(1-r*r)*(1-u*u));
      }
    }
    position.needsUpdate=color.needsUpdate=true;
  }
  sample(0,0);
  return {mesh,sample};
}
