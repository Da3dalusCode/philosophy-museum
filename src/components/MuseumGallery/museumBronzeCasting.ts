import {BufferGeometry, Color, Float32BufferAttribute, Matrix4, Mesh} from 'three';
import {atriumFinish, BRASS, tint, type Point} from './museumAtriumSurface';
import {bronzeProfiles, castingHeight, type Section, type Span} from './museumBronzeProfiles';
import {Cabinet, type mechanism} from './museumInstrumentCabinet';

// All lengths are in metres. Two narrow banks of parallel rays skim the
// panel in opposite directions. A point (x,y,z) throws shadows at
// h = x – slope*(z-screen) and v = x + slope*(z-screen), both at height y.
export const screen = .035, slope = 17, offset = 1.031;
export {castingHeight};
export const pivot = screen + offset/slope;

// At a given height *every* pairing of a point in the horse and a point
// in the vessel is allowed. The solid is the intersection of both swept
// profiles. Work in (h,y,v) until the last step to avoid a fragile CSG.
function* casting() {
  const p = new Cabinet();
  const {sorted, horseAt, vesselAt} = bronzeProfiles();
  let below: Section = {h:[],v:[]};
  for (const [i,y] of sorted.entries()) {
    if (i%14===0) yield;
    const last = i===sorted.length-1;
    const top = last ? y : sorted[i+1], mid = (y+top)/2;
    if (!last && top-y<1e-9) continue;
    const above: Section = last ? {h:[],v:[]} : {h:horseAt(mid),v:vesselAt(mid)};
    // Only cap exposed horizontal faces. In particular, do not bridge a
    // gap in the horse's legs or fill the holes inside either handle.
    const boundary = (spans: Span[]) => Array.from(new Set(spans.flat().map(e=>e.x(y)))).sort((a,b)=>a-b);
    const hs = boundary([...below.h,...above.h]), vs = boundary([...below.v,...above.v]);
    const inside = (spans: Span[],x:number) => spans.some(([l,r])=>l.x(y)<x && x<r.x(y));
    for (let j=1;j<hs.length;j++) for (let k=1;k<vs.length;k++) {
      const h0 = hs[j-1], h1 = hs[j], v0 = vs[k-1], v1 = vs[k];
      if (h1-h0<1e-9 || v1-v0<1e-9) continue;
      const covers = (s:Section)=>inside(s.h,(h0+h1)/2) && inside(s.v,(v0+v1)/2);
      if (covers(above) !== covers(below)) {
        p.quad([h0,y,v0],[h1,y,v0],[h1,y,v1],[h0,y,v1],covers(below) ? 0xffdb8d : 0x44202a,undefined,BRASS);
      }
    }
    for (const h of above.h) for (const v of above.v) {
      for (const [edge,range,alongH,front] of [
        [h[0],v,false,true],[h[1],v,false,false],[v[0],h,true,false],[v[1],h,true,true],
      ] as const) {
        const slopeY = (edge.x(top)-edge.x(y))/(top-y);
        const raking = Math.atan(slopeY)*(alongH ? -1 : 1);
        const shine = Math.max(0,Math.sin(raking+.45))**4;
        const color = new Color(alongH ? 0x9e5029 : 0x194a44).lerp(new Color(0xffce72),.07+.85*shine);
        p.grid(front ? 2 : 1,1,BRASS,(u,w)=>{
          const b = w ? top : y, t = u===.5 ? .078 : u;
          const x = range[0].x(b)*(1-t)+range[1].x(b)*t;
          const point: Point = alongH ? [x,b,edge.x(b)] : [edge.x(b),b,x];
          const light = (front ? u===.5 ? 2.12 : u ? .28 : .11 : .19)*(1.04+.72*b);
          return [point,tint(color,light)];
        });
      }
    }
    below = above;
  }
  return p;
}

export function* makeBronzeCasting({part,group}: ReturnType<typeof mechanism>) {
  const bronze = part('The casting',yield* casting());
  yield;
  const {geometry} = bronze;
  const position = geometry.getAttribute('position');
  // Share the actual triangle and vertex buffers. A change in the casting
  // therefore changes both shadows. There is no second set of silhouettes.
  const shadows = [-1,1].map(sign=>{
    const projected = new BufferGeometry();
    const colors = new Float32BufferAttribute(new Float32Array(position.count*3),3);
    const ink = new Color(sign<0 ? 0x401a23 : 0x142638);
    for (let i=0;i<position.count;i++) colors.setXYZ(i,ink.r,ink.g,ink.b);
    projected.setAttribute('position',position);
    projected.setAttribute('color',colors);
    projected.setAttribute('uv',new Float32BufferAttribute(new Float32Array(position.count*2),2));
    projected.setIndex(geometry.index);
    const mesh = new Mesh(projected,bronze.material);
    mesh.name = sign<0 ? 'Horse • projection' : 'Vessel • projection';
    mesh.raycast = ()=>{};
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
    const k = sign*slope;
    const projection = new Matrix4().set(1,0,k,-k*screen, 0,1,0,0, 0,0,0,screen, 0,0,0,1);
    return {mesh,projection};
  });
  // Invert h = x - k*z and v = x + k*z in the frame of the pin.
  const inverse = new Matrix4().set(.5,0,.5,0, 0,1,0,0, -.5/slope,0,.5/slope,0, 0,0,0,1);
  const twist = new Matrix4();
  // A uniform tint lets each lamp catch the metal. Reuse the cabinet
  // program without changing the other meshes or uploading vertex data.
  const metal = Object.assign(bronze.material.clone(),atriumFinish);
  bronze.material = metal;
  bronze.geometry.addEventListener('dispose',()=>metal.dispose());
  bronze.matrixAutoUpdate = false;
  let previous = -1;
  return (turn: number, amber = 1, green = 1) => {
    shadows[0].mesh.visible = amber>0;
    shadows[1].mesh.visible = green>0;
    metal.color.setRGB(.36+.74*amber+.14*green,.32+.46*amber+.52*green,.31+.11*amber+.82*green);
    if (turn===previous) return;
    previous = turn;
    const a = turn*.125, s = Math.sin(a), c = 1-Math.cos(a);
    const x = -.264, y = -castingHeight/2;
    bronze.matrix.makeRotationZ(a).multiply(twist.makeRotationY(-.816*turn/slope)).multiply(inverse)
      .setPosition(x*c+y*s,y*c-x*s,pivot);
    bronze.matrixWorldNeedsUpdate = true;
    for (const {mesh,projection} of shadows) {
      mesh.matrix.multiplyMatrices(projection,bronze.matrix);
      mesh.matrixWorldNeedsUpdate = true;
    }
  };
}
