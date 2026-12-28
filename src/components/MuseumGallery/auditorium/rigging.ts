import {BufferAttribute, type BufferGeometry} from 'three';
import {stageY,limit} from '../../../data/museum/museumAuditorium';
import {dropV,halfDrop} from './curtain';

// Two ropes pick up the front cloth. The high diagonal piece has its own
// line, gathered behind the valance. The carriers at the far ends travel
// much less than the centre edges, so the weighted train trails each pull.
export function dressCurtain(g:BufferGeometry,lines:number[]) {
  const p=g.getAttribute('position'), rest=new Float32Array(4*p.count);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const h=limit((y-stageY)/11.88),unit=limit(Math.abs(x)/halfDrop);
    const side=lines[i],lift=1-unit;
    let delay:number;
    if(side){
      const shoulder=limit((h-.35)/.65);
      const pull=1-shoulder**1.83;
      const length=1.53+6.72*(1-pull);
      const gathered=halfDrop-length*lift;
      const wind=Math.sin(10*x+2.63*h+.94*Math.sin(x*3.51));
      // The outer selvage stays at the jamb. Lift and fan the leading
      // edge, keeping the carrier fixed at the top of the opening.
      const raised=.058+4.21*lift**1.86*(1-.79*h)+.37*h+.368*lift*Math.sin(1.12*x+.64*h);
      p.setXYZ(i,side*(gathered+wind*.051*lift),y+raised,z+.032*wind-.009*pull);
      delay=.29-.69*h-.31*lift;
    } else {
      const slack=1-limit((y+.58)/9.18);
      const line=.629+.271*Math.cos(2.1*x)+.077*Math.sin(5*x);
      const yoke=8.36+.25*Math.cos(x*.6);
      p.setXYZ(i,x*.974,yoke+2.8*(1-slack)+.21*line,
        dropV+.134+.086*Math.sin(y*6.4+line)+.018*Math.sin(x*5.2));
      delay=-.62+.22*slack;
    }
    rest.set([x,y,z,delay],4*i);
  }
  g.setAttribute('sewn',new BufferAttribute(rest,4));
  g.computeBoundingBox();
  g.computeBoundingSphere();
}

// Drive the physical vertices and the raycast mesh together. No work is
// scheduled at rest. The original raised mesh also drives the sightline
// checks and remains unchanged across residency releases.
export function reeve(g:BufferGeometry) {
  const rest=g.getAttribute('sewn').array,open=g.getAttribute('position');
  const position=new BufferAttribute(new Float32Array(open.array),3);
  const p=position.array;
  g.setAttribute('raised',open);
  g.setAttribute('position',position);
  function move(t:number){
    const arrival=t*t*(3-2*t), swing=arrival*(1-arrival);
    // Accumulate tight bounds from the rounded buffer values in this
    // pass. The click, collision and visibility checks share the mesh.
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
    for(let i=0,j=0;i<p.length;i+=3,j+=4){
      const a=arrival-swing*rest[j+3],b=1-a;
      p[i]=b*rest[j]+a*open.array[i];
      p[i+1]=b*rest[j+1]+a*open.array[i+1];
      p[i+2]=b*rest[j+2]+a*open.array[i+2]+(swing?swing*.089*Math.sin(rest[j]*2.41+rest[j+1]*1.63-8.15*t):0);
      const x=p[i],y=p[i+1],z=p[i+2];
      if(x<x0)x0=x;
      if(y<y0)y0=y;
      if(z<z0)z0=z;
      if(x>x1)x1=x;
      if(y>y1)y1=y;
      if(z>z1)z1=z;
    }
    // Position is the CPU raycast surface. The cloth shader reads only
    // the immutable sewn and raised attributes, so no upload is needed.
    g.boundingBox!.min.set(x0,y0,z0);
    g.boundingBox!.max.set(x1,y1,z1);
    g.boundingBox!.getBoundingSphere(g.boundingSphere!);
  }
  return {move,release(){
    g.dispose();
    g.deleteAttribute('raised');
    g.setAttribute('position',open);
    g.computeBoundingBox();
    g.boundingBox!.getBoundingSphere(g.boundingSphere!);
  }};
}
