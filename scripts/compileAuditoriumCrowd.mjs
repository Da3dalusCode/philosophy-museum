// Offline only. Run with Node 22.18+ and FFmpeg. Read the installed models,
// rig, recorded pose and garment masks. The house loads just one small file,
// without parsing a collection of glTF scenes or keeping live skeletons.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {AnimationMixer,MathUtils,Matrix4,Quaternion,Vector3,Vector4} from 'three';
import {MeshoptEncoder as encoder, MeshoptSimplifier as simplify} from 'meshoptimizer';
import {museumGarmentMask} from '../src/components/MuseumGallery/museumGarments.ts';
import {armReach} from '../src/components/MuseumGallery/auditorium/actorArms.ts';
import {readRig} from './museumPersonTestRig.mjs';

const seated='motion/seated-female';
const roster=[
  ['Female_Adult_01',2.1],['Female_Adult_04',17],['Female_Adult_05',12],
  ['Female_Adult_07',28],['Female_Adult_08',5.3],['Female_Adult_14',9],
  ['Male_Adult_07',12.7],['Male_Adult_04',1.8],['Male_Adult_08',14],
  ['Male_Adult_12',16],['Male_Adult_18',3],['Male_Adult_16',10.9],
];
const {clamp,smoothstep}=MathUtils;
const root='src/assets/museum/people/';
const width=456,height=190,atlas=Buffer.alloc(width*height*4);

function source(path){
  const bytes=readFileSync(root+path+'.glb');
  const end=20+bytes.readUInt32LE(12);
  const doc=JSON.parse(bytes.subarray(20,end));
  return {doc,binary:bytes.subarray(end+8)};
}

function ffmpeg(input,args){
  const result=spawnSync('ffmpeg',['-v','error',...args,'-'],{input,windowsHide:true});
  if(result.status!==0)throw result.error??Error(result.stderr.toString());
  return result.stdout;
}

// Give the brows, eyes and mouth a larger share of the small head map.
// Keep the entire UV layout, including the separate island for each eye.
function warp(x,c){
  return (Math.atan(5*(x-c))+Math.atan(5*c))/(Math.atan(5*(1-c))+Math.atan(5*c));
}
function inverse(x,c){
  return c+Math.tan(x*(Math.atan(5*(1-c))+Math.atan(5*c))-Math.atan(5*c))/5;
}
function paint({doc,binary},name,id){
  const material=doc.materials.find(m=>m.name===name);
  const map=doc.textures[material.pbrMetallicRoughness.baseColorTexture.index];
  const image=doc.images[map.extensions.EXT_texture_webp.source];
  const {byteOffset,byteLength}=doc.bufferViews[image.bufferView];
  const rgba=ffmpeg(binary.subarray(byteOffset,byteOffset+byteLength),['-i','-','-pix_fmt','rgba','-f','rawvideo']);
  const size=Math.sqrt(rgba.length/4);
  assert(Number.isInteger(size));
  const offset=(u,v)=>4*(clamp(Math.floor(size*v),0,size-1)*size+clamp(Math.floor(size*u),0,size-1));
  const head=name.endsWith('_head'),body=name.endsWith('_body');
  const tile=head?76:38;
  const x=head?id%6*tile:id*tile,y=head?Math.floor(id/6)*tile:152;
  if(!body){
    for(let j=0;j<tile;j++)for(let i=0;i<tile;i++){
      const values=[0,0,0,0];
      for(let a=0;a<6;a++)for(let b=0;b<6;b++){
        const u=(i+(a+.5)/6)/tile,v=(j+(b+.5)/6)/tile;
        const at=head?offset(inverse(u,.5),inverse(v,.32)):offset(u,v);
        for(let k=0;k<4;k++)values[k]+=rgba[at+k];
      }
      for(let k=0;k<4;k++)atlas[4*((y+j)*width+x+i)+k]=Math.round(values[k]/36);
    }
  }
  // Three short haircuts have no opacity layer. Use those otherwise
  // empty squares for full-size eye islands from the packed head maps.
  if(head&&id>=9)for(let j=0;j<38;j++)for(let i=0;i<38;i++){
    const at=4*((152+j)*width+38*id+i);
    const src=4*((249+j)*size+57+i);
    rgba.copy(atlas,at,src,src+4);
  }
  return (u,v)=>{
    const at=offset(u,v);
    const eye=head&&Math.hypot(u*288-75.5,v*288-268.5)<17.85;
    const uv=head?[warp(u,.5),warp(v,.32)]:[u,v];
    return {
      rgb:[rgba[at],rgba[at+1],rgba[at+2]],eye,
      uv:eye?[((9+id%3)*38+u*288-57)/width,(152+v*288-249)/height]:
        body?[0,0]:uv.map((s,i)=>((i?y:x)+clamp(s*tile,.5,tile-.5))/(i?height:width)),
    };
  };
}

const world=o=>o.getWorldPosition(new Vector3());
function direct(joint,axis,target){
  const rotation=new Quaternion().setFromUnitVectors(axis.normalize(),target.normalize());
  const basis=joint.getWorldQuaternion(new Quaternion());
  joint.quaternion.copy(joint.parent.getWorldQuaternion(new Quaternion()).invert()).multiply(rotation).multiply(basis);
}

// Fit the bench take to the narrower chair. Some sit with both feet under
// the knees, others tuck one ankle behind the other. The palms rest on the
// lap, on one knee, or on opposite knees. Preserve the original fingers.
function pose(scene,clip,phase,id){
  const mixer=new AnimationMixer(scene);
  mixer.clipAction(clip).play().time=phase;
  mixer.update(0);
  const bone=name=>scene.getObjectByName('Bip01_'+name);
  const head=bone('Head');
  const forward=new Vector3(0,1,0).applyQuaternion(head.getWorldQuaternion(new Quaternion()));
  direct(head,forward,new Vector3(0,0,1));
  for(const side of [-1,1]){
    const joint=name=>bone((side>0?'L_':'R_')+name);
    const aim=(a,b,target)=>{
      const origin=world(joint(a));
      direct(joint(a),world(joint(b)).sub(origin),target.sub(origin));
    };
    if(id%3){
      const spread=id%3===1?.118:.082;
      aim('Thigh','Calf',new Vector3(side*spread,.51,.36));
      aim('Calf','Foot',new Vector3(side*(.212-spread),.1,.314+side*(id%2?.035:-.033)));
    }
    const folded=id%4===1||id%4===3&&side===1;
    const out=id%4===2&&side===-1;
    aim('UpperArm','Forearm',new Vector3(.218*side,.79,folded?.021:out?.06:-.074));
    aim('Forearm','Hand',new Vector3(side*(folded?.045:out?.121:.164),folded?.687:out?.65:.645,
      folded?.205:out?.268:.156));
    aim('Hand','Finger2',new Vector3(side*(folded?-.052:out?.076:.119),folded?(side===1?.683:.632):.614,
      folded?.226:out?.391:.322));
  }
  scene.updateMatrixWorld(true);
}

// Use the same two-bone reach as the performers, with opposed palms and
// lightly cupped fingers. Capture both extremes in model space, then
// restore the seated take. No other joint or facial shape needs a copy.
function applause(scene,id){
  const meshes=[];
  scene.traverse(m=>{if(m.isSkinnedMesh&&m.material.name.endsWith('_body'))meshes.push(m)});
  assert.equal(meshes.length,1);
  const mesh=meshes[0],skeleton=mesh.skeleton;
  const rest=skeleton.bones.map(b=>b.quaternion.clone());
  const {skinIndex,position}=mesh.geometry.attributes;
  const hands=skeleton.bones.map(b=>/_(Hand|Finger)/.test(b.name)?(b.name.includes('_L_')?1:-1):0);
  const contact=new Uint8Array(position.count);
  const raised=[];
  const frames=[0,1].map(open=>{
    for(const side of [-1,1]){
      const {joint,place}=armReach(scene,side===1?'L':'R',1);
      const pitch=.78+side*.13+.12*Math.sin(id)+.052*open;
      const yaw=side*(-.22+.18*open);
      const finger=new Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
      const across=new Vector3(Math.cos(yaw),0,-Math.sin(yaw));
      const basis=new Matrix4().makeBasis(finger,across.clone().cross(finger),across);
      const palm=new Quaternion().setFromRotationMatrix(basis);
      palm.multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),-side*Math.PI/2));
      const wrist=new Vector3(side*(.036+open*(.059+.016*side)),.917+.039*Math.cos(id)+.009*open,.242+.012*side-.011*open);
      place(new Matrix4(),new Quaternion(),wrist,palm,.3);
      for(let i=1;i<=4;i++){
        const root=joint('Finger'+i);
        root.quaternion.setFromAxisAngle(new Vector3(0,0,1),.022);
        root.quaternion.multiply(new Quaternion().setFromAxisAngle(new Vector3(0,1,0),side*(2.5-i)*.022));
        joint('Finger'+i+'1').quaternion.identity();
        joint('Finger'+i+'2').quaternion.identity();
      }
    }
    scene.updateMatrixWorld(true);
    const sides=[[],[]];
    const frame=Array.from({length:position.count},(_,i)=>{
      const p=mesh.getVertexPosition(i,new Vector3()).applyMatrix4(mesh.matrixWorld);
      const side=hands[skinIndex.getX(i)];
      if(side){
        // Compress the opposing folds of the cuffs at contact.
        p.x=side*Math.max(.00035,side*p.x);
        sides[side===1?0:1].push(i);
      }
      return p;
    });
    // Keep a matching contact pair and the top of each hand throughout
    // simplification. Sparse views must not collapse a palm into a wrist.
    let gap=Infinity,pair=[];
    for(const a of sides[0])for(const b of sides[1]){
      const distance=frame[a].distanceTo(frame[b]);
      if(distance<gap){gap=distance;pair=[a,b]}
    }
    if(!open){
      // Bake the changed orientation of sleeves and hands as well.
      // Otherwise a palm keeps the shading from the resting lap pose.
      const {normal}=mesh.geometry.attributes;
      for(let i=0;i<position.count;i++){
        const n=new Vector4(normal.getX(i),normal.getY(i),normal.getZ(i),0);
        mesh.applyBoneTransform(i,n).applyMatrix4(mesh.matrixWorld);
        raised.push(new Vector3(-n.x,n.y,-n.z).normalize());
      }
      for(const side of sides)pair.push(side.reduce((a,b)=>frame[a].y>frame[b].y?a:b));
      // Preserve a whole triangle. A single locked vertex can still
      // disappear as the surrounding triangles collapse.
      const order=mesh.geometry.index.array;
      for(const i of pair){
        const start=Math.floor(order.indexOf(i)/3)*3;
        for(let j=start;j<start+3;j++)contact[order[j]]=1;
      }
    }
    assert(open?gap>.085:gap<.005,'Palm gap outside the clapping range '+gap);
    return frame;
  });
  skeleton.bones.forEach((bone,i)=>bone.quaternion.copy(rest[i]));
  scene.updateMatrixWorld(true);
  return {frames,contact,raised};
}

// Keep the face and outer silhouette on the very near models. Sample
// clothing onto vertices. Only loose hair and lashes need alpha.
function bake(mesh,name,id,sample,{frames,contact,raised}){
  const g=mesh.geometry,{position,uv,normal,_blink}=g.attributes;
  const head=mesh.material.name.endsWith('_head'),body=mesh.material.name.endsWith('_body');
  const mask=body?museumGarmentMask(name,g):null;
  if(body)assert(mask?.some(Boolean),name);
  const vertices=[];
  const p=new Vector3(),direction=new Vector4();
  const delta=(attribute,i)=>{
    direction.set(attribute.getX(i),attribute.getY(i),attribute.getZ(i),0);
    mesh.applyBoneTransform(i,direction).applyMatrix4(mesh.matrixWorld);
    return new Vector3(-direction.x,direction.y,-direction.z);
  };
  for(let i=0;i<position.count;i++){
    mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld);
    const u=uv.getX(i),v=uv.getY(i);
    const {rgb,uv:st,eye}=sample(u,v);
    const n=delta(normal,i).normalize();
    // Store the raised normal delta in the unused body blink channel.
    const blink=body?raised[i].sub(n).multiplyScalar(.0025):_blink?delta(_blink,i):new Vector3();
    const coat=(mask?.[i]??0)/255;
    const hair=head?Math.max(1-smoothstep(v,.095,.158),smoothstep(Math.abs(u-.5),.183,.287)*(1-smoothstep(v,.32,.463)),
      smoothstep(v,.734,.81)*smoothstep(u,.42,.5)):Number(!body&&v<1);
    const skin=eye?0:head?1-hair:body&&!coat&&p.y>.545&&rgb[0]>rgb[2]*1.16?1:0;
    const male=id>=6;
    const weight=smoothstep(p.y,male?1.144:1.048,male?1.278:1.18);
    const shoulder=smoothstep(p.y,.68,1.08);
    // Seat top 46 cm. Settle the shoulders against the sloping upholstery.
    const x=-p.x*(male?.932:.968);
    const y=p.y+.016-Math.max(0,p.y-.64)*(male?.103:.058);
    const z=-p.z-.061-.032*shoulder;
    const arms=body?frames.flatMap(frame=>{
      const q=frame[i];
      return [(p.x-q.x)*(male?.932:.968),q.y+.016-Math.max(0,q.y-.64)*(male?.103:.058)-y,
        p.z-q.z+.032*(shoulder-smoothstep(q.y,.68,1.08))];
    }):[];
    vertices.push({p:[x,y,z],n:n.toArray(),st,rgb,coat,hair,skin,weight,blink:blink.toArray(),arms});
  }
  // Level both soles on the row platform. Keep the heel and toe
  // together and blend the offset back to the planted knee.
  if(body)for(const side of [-1,1]){
    const key=side>0?'_L_':'_R_';
    const leg=vertices.filter((v,i)=>v.p[1]<.51&&mesh.skeleton.bones[g.attributes.skinIndex.getX(i)].name.includes(key));
    const shoe=leg.filter(v=>v.p[1]<.15);
    const floor=Math.min(...shoe.map(v=>v.p[1]));
    contact[vertices.indexOf(shoe.find(v=>v.p[1]===floor))]=1;
    const toe=Math.min(...shoe.map(v=>v.p[2]));
    const tuck=-toe-.371+.023*Math.sin(1.61*id+side*1.84);
    for(const {p} of leg){
      const flex=1-smoothstep(p[1],.14,.51);
      p[1]-=floor*flex;
      p[2]+=tuck*flex;
    }
  }
  const points=Float32Array.from(vertices.flatMap(v=>v.p));
  // A sleeve lying flat on the lap can look expendable in the resting
  // pose. Include its raised shape in the simplifier's error metric so
  // that the elbow, cuff and palm keep their volume during applause.
  const values=Float32Array.from(vertices.flatMap(v=>[...v.n,...v.st,...v.rgb.map(x=>x/255),v.coat,...v.arms]));
  const weights=[.065,.065,.065,.7,.7,.14,.14,.14,.19];
  if(body)weights.push(1.5,1.5,1.5,1.2,1.2,1.2);
  return depth=>{
    const goals=body?[1960,405,116]:head?[1620,318,100]:[450,108,40];
    const target=Math.min(g.index.count,goals[depth]*3);
    const [indices]=simplify.simplifyWithAttributes(Uint32Array.from(g.index.array),points,3,values,weights.length,
      weights,body?contact:null,target,1,depth?body?['Permissive']:['Permissive','Prune']:[]);
    return Array.from(indices,i=>vertices[i]);
  };
}

const blocks=[];
function pack(triangles){
  const indices=new Map();
  const order=Uint32Array.from(triangles,v=>{
    if(!indices.has(v))indices.set(v,indices.size);
    return indices.get(v);
  });
  const [remap]=encoder.reorderMesh(order,true,true);
  const bytes=Buffer.alloc(36*indices.size);
  for(const [v,index] of indices){
    const at=remap[index]*36;
    v.p.forEach((x,i)=>bytes.writeInt16LE(Math.round(x*10000),at+2*i));
    v.st.forEach((x,i)=>bytes.writeUInt16LE(Math.round(x*65535),at+6+2*i));
    v.n.forEach((x,i)=>bytes.writeInt8(Math.round(x*127),at+10+i));
    bytes[at+13]=Math.round(v.weight*255);
    bytes.set(v.rgb,at+14);
    bytes[at+17]=v.coat*255;
    bytes[at+18]=Math.round(v.hair*255);
    bytes[at+19]=Math.round(v.skin*255);
    v.blink.forEach((x,i)=>bytes.writeInt8(clamp(Math.round(x*6000),-127,127),at+20+i));
    v.arms.forEach((x,i)=>bytes.writeInt16LE(Math.round(x*10000),at+24+2*i));
  }
  const data=encoder.encodeVertexBuffer(bytes,indices.size,36);
  const faces=encoder.encodeIndexBuffer(new Uint8Array(order.buffer),order.length,4);
  blocks.push(data,faces);
  return {vertices:indices.size,indices:order.length,data:data.byteLength,faces:faces.byteLength};
}

const {animations}=await readRig(seated);
const copyright=source(seated).doc.asset.copyright;
assert(copyright.includes('Copyright (c) 2020 Microsoft')&&copyright.includes('Copyright (c) 2026 bassem chagra'));
await Promise.all([encoder.ready,simplify.ready]);
const people=[];
for(const [id,[name,phase]] of roster.entries()){
  const path='models/'+name;
  const model=source(path);
  assert(copyright.includes(model.doc.asset.copyright.trim()));
  const {scene}=await readRig(path);
  pose(scene,animations[0],phase,id);
  const clapping=applause(scene,id);
  const parts=[];
  scene.traverse(mesh=>{
    if(mesh.isSkinnedMesh)parts.push(bake(mesh,name,id,paint(model,mesh.material.name,id),clapping));
  });
  const levels=[0,1,2].map(depth=>pack(parts.flatMap(part=>part(depth))));
  console.log(name,...levels.map(level=>level.indices/3));
  people.push({name,levels});
}
const webp=ffmpeg(atlas,['-f','rawvideo','-pix_fmt','rgba','-s',width+'x'+height,'-i','-',
  '-frames:v','1','-c:v','libwebp','-quality','94','-f','webp']);
const header=Buffer.from(JSON.stringify({copyright,people,map:webp.length,width,height}));
const length=Buffer.alloc(4);
length.writeUInt32LE(header.length);
const file=Buffer.concat([length,header,webp,...blocks]);
console.log('Crowd pack',file.length,'bytes including',webp.length,'for the map.');
writeFileSync(root+'crowd.bin',file);
