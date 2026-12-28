import {
  Box3,BufferAttribute,DynamicDrawUsage,Frustum,Group,InstancedBufferGeometry,InstancedInterleavedBuffer,
  InterleavedBufferAttribute,Matrix4,Mesh,Sphere,SRGBColorSpace,Texture,Vector3,type Camera,
} from 'three';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {house} from '../../../data/museum/museumAuditorium';
import {behindScreen} from './foyer';
import {crowdLighting} from './crowdLighting';
import {seatAudience,type CrowdSeat} from './crowdSeating';

type Level={vertices:number;indices:number;data:number;faces:number};
type Header={people:{name:string;levels:Level[]}[];map:number;width:number;height:number;copyright:string};

// The same decoder as the GLB loader. A person has three meshes in a
// single seated pose. There are no bone textures, mixers or per-seat nodes.
export function unpackCrowd(file:ArrayBuffer){
  const size=new DataView(file).getUint32(0,true);
  const header:Header=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,size)));
  let at=4+size;
  function take(length:number){
    const view=new Uint8Array(file,at,length);
    at+=length;
    return view;
  }
  const map=take(header.map);
  const people=header.people.map(({name,levels})=>({name,levels:levels.map(({vertices,indices,data,faces})=>{
    const bytes=new Uint8Array(vertices*36);
    MeshoptDecoder.decodeVertexBuffer(bytes,vertices,36,take(data));
    const order=new Uint16Array(indices);
    MeshoptDecoder.decodeIndexBuffer(new Uint8Array(order.buffer),indices,2,take(faces));
    // Keep byte and short streams on four-byte boundaries for ANGLE.
    const xyz=new Float32Array(vertices*3),normal=new Int8Array(vertices*4),uv=new Uint16Array(vertices*2);
    const ink=new Uint8Array(vertices*4),masks=new Uint8Array(vertices*4),blink=new Float32Array(vertices*3);
    const clap=new Int16Array(vertices*4),release=new Int16Array(vertices*4);
    const read=new DataView(bytes.buffer);
    for(let i=0;i<vertices;i++){
      const offset=i*36;
      for(let j=0;j<3;j++){
        xyz[3*i+j]=read.getInt16(offset+2*j,true)*.0001;
        normal[4*i+j]=read.getInt8(offset+10+j);
        ink[4*i+j]=bytes[offset+14+j];
        blink[3*i+j]=read.getInt8(offset+20+j)/6000;
        clap[4*i+j]=read.getInt16(offset+24+2*j,true);
        release[4*i+j]=read.getInt16(offset+30+2*j,true);
      }
      uv[2*i]=read.getUint16(offset+6,true);
      uv[2*i+1]=read.getUint16(offset+8,true);
      masks[4*i]=bytes[offset+13];
      masks[4*i+1]=bytes[offset+18];
      masks[4*i+2]=bytes[offset+19];
      ink[4*i+3]=bytes[offset+17];
    }
    const geometry=new InstancedBufferGeometry();
    geometry.setIndex(new BufferAttribute(order,1));
    geometry.setAttribute('position',new BufferAttribute(xyz,3));
    geometry.setAttribute('normal',new BufferAttribute(normal,4,true));
    geometry.setAttribute('uv',new BufferAttribute(uv,2,true));
    geometry.setAttribute('ink',new BufferAttribute(ink,4,true));
    geometry.setAttribute('masks',new BufferAttribute(masks,4,true));
    geometry.setAttribute('blink',new BufferAttribute(blink,3));
    geometry.setAttribute('clap',new BufferAttribute(clap,4));
    geometry.setAttribute('release',new BufferAttribute(release,4));
    return geometry;
  })}));
  return {header,map,people};
}

type Pack=ReturnType<typeof unpackCrowd>;

export function placeCrowd({people}:Pack,texture:Texture<ImageBitmap>,dimmer:{value:number}){
  const group=new Group();
  group.name='Auditorium audience';
  const lighting=crowdLighting(texture,dimmer);
  const names=people.map(p=>p.name);
  const batches=people.map(({levels,name})=>levels.map((geometry,index)=>{
    const mesh=new Mesh(geometry,lighting.material);
    mesh.name='Audience / '+name+' / '+index;
    mesh.frustumCulled=false;
    mesh.visible=false;
    group.add(mesh);
    return {mesh,count:0,slots:[] as Float32Array[],first:Infinity,end:0};
  }));
  const all=batches.flat();
  const frame=new Frustum(),eye=new Vector3(),sphere=new Sphere(new Vector3(),1.01);
  const projection=new Matrix4(),previous=new Matrix4(),body=new Box3();
  let seats:CrowdSeat[]=[];
  function cast(onStage:readonly string[]){
    seats=seatAudience(names,onStage);
    previous.identity();
    for(const [id,levels] of batches.entries()){
      const count=seats.filter(s=>s.person===id).length;
      for(const {mesh,slots} of levels){
        slots.length=0;
        const geometry=mesh.geometry;
        // Reserve room to redistribute the seats when actors change.
        // Leave the shared position and index data on the GPU.
        const current=geometry.getAttribute('seat');
        if(!current||current.count<count){
          if(current)geometry.dispose();
          const instances=new InstancedInterleavedBuffer(new Float32Array(20*Math.max(count,96)),20);
          instances.setUsage(DynamicDrawUsage);
          instances.onUpload(()=>instances.clearUpdateRanges());
          ['seat','attention','coat','shape','variation'].forEach((key,i)=>
            geometry.setAttribute(key,new InterleavedBufferAttribute(instances,4,i*4)));
        }
        geometry.instanceCount=0;
        mesh.visible=false;
      }
    }
  }
  // Cull in house coordinates, after the visitor camera has moved. A
  // body-centred sphere also contains the shoes and the full leaning range.
  // Looking through the magnifier brings the high-detail threshold closer
  // to the stage. A settled view never rebuilds the instance lists.
  function update(camera:Camera){
    camera.updateMatrixWorld();
    group.updateWorldMatrix(true,false);
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(group.matrixWorld);
    if(previous.equals(projection))return;
    previous.copy(projection);
    frame.setFromProjectionMatrix(projection);
    group.worldToLocal(eye.copy(camera.position));
    const lens=Math.min(3,Math.max(1,camera.projectionMatrix.elements[5]*.63));
    for(const batch of all){
      batch.count=0;
      batch.first=Infinity;
      batch.end=0;
    }
    for(const {chair:{u,y,v},person,pose} of seats){
      sphere.center.set(u,y+.75,v-.15);
      if(!frame.intersectsSphere(sphere))continue;
      if(eye.z>house.screen){
        body.min.set(u-.71,y-.08,v-.76);
        body.max.set(u+.71,y+1.62,v+.53);
        if(behindScreen(body,eye.x,eye.z,eye.y))continue;
      }
      const d=sphere.center.distanceToSquared(eye)/(lens*lens);
      const batch=batches[person][d<10?0:d<103?1:2];
      // A pose is immutable for this cast. Camera motion changes the
      // projection much more often than it changes the seats in a batch.
      // Retain the tail so shrinking or restoring a prefix is free.
      const slot=batch.count++;
      if(batch.slots[slot]===pose)continue;
      batch.slots[slot]=pose;
      batch.first=Math.min(batch.first,slot);
      batch.end=slot+1;
      const data=batch.mesh.geometry.attributes.seat as InterleavedBufferAttribute;
      data.data.array.set(pose,20*slot);
    }
    for(const {mesh,count,first,end} of all){
      mesh.geometry.instanceCount=count;
      mesh.visible=count>0;
      if(first<end){
        const {data}=mesh.geometry.attributes.seat as InterleavedBufferAttribute;
        data.addUpdateRange(20*first,20*(end-first));
        data.needsUpdate=true;
      }
    }
  }
  return {group,cast,update,cue:lighting.cue,dispose(){
    group.removeFromParent();
    for(const {mesh} of all)mesh.geometry.dispose();
    lighting.material.dispose();
    texture.dispose();
    texture.image.close();
  }};
}

export async function loadCrowd(url:string,dimmer:{value:number},signal:AbortSignal){
  const [response]=await Promise.all([fetch(url,{signal}),MeshoptDecoder.ready]);
  if(!response.ok)throw Error('Missing auditorium audience');
  const pack=unpackCrowd(await response.arrayBuffer());
  const bitmap=await createImageBitmap(new Blob([pack.map],{type:'image/webp'}),{premultiplyAlpha:'none'});
  const texture=new Texture(bitmap);
  texture.colorSpace=SRGBColorSpace;
  texture.needsUpdate=true;
  return placeCrowd(pack,texture,dimmer);
}
