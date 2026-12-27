import {Box3, BufferAttribute, BufferGeometry, Sphere} from 'three';
import type {Section} from './craft';

type Surface = {
  position:Float32Array; color:Float32Array; uv:Float32Array|Uint8Array;
  index:Uint16Array|Uint32Array; bounds:Float32Array; sewn?:Float32Array;
};
type Packet = {
  meshes:Surface[];
  groups:(Omit<Section,'geometry'>&{mesh:number})[];
};
export function pack(sections:Section[]):Packet {
  const geometry=Array.from(new Set(sections.map(s=>s.geometry)));
  const meshes=geometry.map(g=>({
    // Both bounds were calculated in the worker when the mesh was built.
    bounds:new Float32Array([...g.boundingBox!.min.toArray(),...g.boundingBox!.max.toArray()]),
    position:g.getAttribute('position').array as Float32Array,
    color:g.getAttribute('color').array as Float32Array,
    uv:g.getAttribute('uv').array as Surface['uv'],
    index:g.getIndex()!.array as Uint16Array|Uint32Array,
    ...(g.hasAttribute('sewn')?{sewn:g.getAttribute('sewn').array as Float32Array}:{}),
  }));
  return {meshes,groups:sections.map(({name,geometry:g,copies})=>({name,copies,mesh:geometry.indexOf(g)}))};
}

export function unpack({meshes,groups}:Packet):Section[] {
  const parts=meshes.map(m=>{
    const g=new BufferGeometry();
    g.setAttribute('position',new BufferAttribute(m.position,3));
    g.setAttribute('color',new BufferAttribute(m.color,3));
    g.setAttribute('uv',new BufferAttribute(m.uv,2));
    if(m.sewn)g.setAttribute('sewn',new BufferAttribute(m.sewn,4));
    g.setIndex(new BufferAttribute(m.index,1));
    g.boundingBox=new Box3();
    g.boundingBox.min.fromArray(m.bounds);
    g.boundingBox.max.fromArray(m.bounds,3);
    g.boundingSphere=g.boundingBox.getBoundingSphere(new Sphere());
    return g;
  });
  return groups.map(({name,mesh,copies})=>({name,copies,geometry:parts[mesh]}));
}
