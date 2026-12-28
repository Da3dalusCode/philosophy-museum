// Exercise the distributed pack with the same decoder and drawing lists
// as the browser. The actual silhouettes and motion still need a walk.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PerspectiveCamera,Texture,Vector3} from 'three';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {createServer} from 'vite';

const server=await createServer({
  configFile:false,appType:'custom',logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false},
  optimizeDeps:{noDiscovery:true,include:[]},
});
const data=name=>server.ssrLoadModule('/src/data/museum/'+name+'.ts');
const component=name=>server.ssrLoadModule('/src/components/MuseumGallery/auditorium/'+name+'.ts');

try{
  const {house,houseSeats,centerSeat,stageY}=await data('museumAuditorium');
  const {performances}=await data('museumRehearsal');
  const {portraitFor}=await component('portraits');
  const {decodedTextureBytes}=await data('museumTexturePolicy');
  const {museumPersonMapSize}=await data('museumPeopleBudget');
  const {floorMark}=await component('curtain');
  const {deskMark}=await component('moderatorProps');
  const {lane}=await component('moderatorBlocking');
  const {seatAudience}=await component('crowdSeating');
  const {unpackCrowd,placeCrowd}=await component('crowdMeshes');
  const file=readFileSync('src/assets/museum/people/crowd.bin');
  await MeshoptDecoder.ready;
  const pack=unpackCrowd(file.buffer.slice(file.byteOffset,file.byteOffset+file.length));
  const {header,people,map}=pack;
  assert(header.copyright.includes('Copyright (c) 2020 Microsoft')&&
    header.copyright.includes('Copyright (c) 2026 bassem chagra'));
  assert.equal(header.copyright.match(/Permission is hereby granted/g)?.length,2);
  const notices=readFileSync('public/credits/notices.txt','utf8');
  for(const author of ['2020 Microsoft','2026 bassem chagra'])assert(notices.includes(author));
  const webp=Buffer.from(map);
  assert.equal(webp.toString('ascii',8,16),'WEBPVP8X');
  const width=webp.readUIntLE(24,3)+1,height=webp.readUIntLE(27,3)+1;
  assert.equal(width,header.width);assert.equal(height,header.height);
  const bytes=decodedTextureBytes({width,height,mipmaps:true});
  const reserved=['_head','_body','_opacity'].reduce((sum,name)=>{
    const size=museumPersonMapSize('listener',false,name);
    return sum+3*decodedTextureBytes({width:size,height:size,mipmaps:true});
  },0);
  assert(bytes<=reserved,'Crowd map exceeds the three previous spectator allocations');
  assert(file.length<850000);
  let worstGap=0;
  const longestEdge=[0,0,0];
  for(const {name,levels} of people){
    assert.equal(levels.length,3);
    for(const [i,level] of levels.entries()){
      const {position,uv,clap,release,blink}=level.attributes;
      assert(level.index.count<=3*[4800,1000,320][i],name+' detail '+i);
      assert(level.index.array.every(index=>index<position.count));
      for(const attr of Object.values(level.attributes)){
        assert.equal(attr.count,position.count);
        assert(attr.array.every(Number.isFinite));
        assert.equal(attr.array.BYTES_PER_ELEMENT*attr.itemSize%4,0,'Unaligned vertex stream');
      }
      level.computeBoundingBox();
      const {min,max}=level.boundingBox;
      assert(min.x>=-.28&&max.x<=.28&&min.z>-.66&&max.z<.27,name+' exceeds chair');
      assert(min.y<.06&&max.y>1.2&&max.y<1.54,name+' wrong seated height');
      const soles=[Infinity,Infinity],hands=[[],[]];
      let eyes=0;
      for(let j=0;j<position.count;j++){
        if(position.getY(j)<.15){
          const side=Number(position.getX(j)>0);
          soles[side]=Math.min(soles[side],position.getY(j));
          assert(position.getZ(j)>-.398,name+' shoe over the platform edge');
        }
        if(uv.getX(j)>.75&&uv.getY(j)>.8)eyes++;
        const motion=new Vector3().fromBufferAttribute(clap,j).multiplyScalar(.0001);
        if(motion.length()<.2)continue;
        const rest=new Vector3().fromBufferAttribute(position,j);
        const at=motion.add(rest);
        if(at.z>-.25||at.y<.8)continue;
        const apart=new Vector3().fromBufferAttribute(release,j).multiplyScalar(.0001).add(rest);
        hands[Number(apart.x>0)].push({at,apart});
      }
      if(i===0){
        assert(eyes>30,'Lost the iris islands on '+name);
        assert(soles.every(y=>Math.abs(y)<.003),name+' foot off the ground');
      }
      // A sleeve vertex collapsed onto the torso can produce a long
      // spike as the hands move. Inspect both raised shapes after packing.
      const a=new Vector3(),b=new Vector3(),c=new Vector3(),d=new Vector3();
      let relit=0;
      for(let k=0;k<level.index.count;k+=3)for(let edge=0;edge<3;edge++){
        const left=level.index.array[k+edge],right=level.index.array[k+(edge+1)%3];
        a.fromBufferAttribute(clap,left);
        b.fromBufferAttribute(clap,right);
        if(Math.max(a.length(),b.length())<1600)continue;
        if(c.fromBufferAttribute(blink,left).length()>.0005)relit++;
        for(const attr of [clap,release]){
          c.fromBufferAttribute(position,left).addScaledVector(a.fromBufferAttribute(attr,left),.0001);
          d.fromBufferAttribute(position,right).addScaledVector(b.fromBufferAttribute(attr,right),.0001);
          longestEdge[i]=Math.max(longestEdge[i],c.distanceTo(d));
        }
      }
      assert(relit>5,name+' raised sleeves keep lap shading');
      assert(longestEdge[i]<[.25,.35,.41][i],name+' overstretched arm on level '+i);
      let gap=Infinity,releaseGap=Infinity;
      for(const a of hands[0])for(const b of hands[1]){
        gap=Math.min(gap,a.at.distanceTo(b.at));
        releaseGap=Math.min(releaseGap,a.apart.distanceTo(b.apart));
      }
      worstGap=Math.max(gap,worstGap);
      assert(gap<.005&&releaseGap>.07,name+' LOD '+i+' hands '+gap+' / '+releaseGap);
    }
  }
  console.log(file.length+' bytes for '+people.length+' models, one '+width+' × '+height+
    ' map, '+bytes+'/'+reserved+' texture bytes including mipmaps.');
  console.log('Largest nearest-point gap between clapping hands across all models and detail levels '+
    (worstGap*1000).toFixed(2)+' mm.');

  const names=people.map(p=>p.name);
  assert(!names.includes('Male_Adult_14'),'Repeated bare crown restored');
  const seats=houseSeats();
  const key=({u,v,y})=>[u,v,y].join(',');
  const realChairs=new Set(seats.map(key));
  const occupancy=seatAudience(names,[]);
  assert(occupancy.length>600&&occupancy.length<seats.length*.77);
  const filled=new Set(occupancy.map(s=>key(s.chair)));
  assert.equal(filled.size,occupancy.length);
  assert([...filled].every(s=>realChairs.has(s)));
  assert(new Set(occupancy.map(s=>s.pose[6])).size>500,'Synchronized attention');
  assert(new Set(occupancy.map(s=>s.pose[8])).size>=20,'Lost the garment palette');
  const joining=occupancy.filter(s=>s.pose[17]>.24).length;
  assert(joining>occupancy.length*.5&&joining<occupancy.length*.9,'All or none clapping');
  console.log(joining+' joining the applause. Longest raised arm edges in mm by detail level',longestEdge.map(n=>Math.round(n*1000)));
  for(const row of [1,9]){
    const seat=centerSeat(row,-3);
    assert(!occupancy.some(s=>s.pose[17]>.24&&Math.hypot(s.chair.u-seat.u,s.chair.v-seat.v)<1.16),
      'Clapping too close to visitor row '+row);
  }
  const groups=['stalls','box','circle'].map(tier=>{
    const count=occupancy.filter(s=>s.chair.tier===tier).length;
    assert(count>30,'Unoccupied tier '+tier);
    return count+' '+tier;
  });
  console.log(occupancy.length+' of '+seats.length+' seats occupied, '+groups.join(', ')+'.');
  for(const show of performances){
    const stage=show.cast.map(p=>portraitFor(p.model[0]).source);
    const guests=seatAudience(names,stage);
    assert.equal(guests.length,occupancy.length);
    for(const [i,{person,chair,pose}] of guests.entries()){
      assert(!stage.includes(names[person]),'Stage actor duplicated in the audience');
      if(names[person]==='Female_Adult_01')assert(pose[17]<=.24,'Raised pose with collapsed fingers');
      assert.equal(key(chair),key(occupancy[i].chair));
      assert(pose.every(Number.isFinite));
      for(let j=0;j<i;j++)if(person===guests[j].person){
        const other=guests[j].chair;
        assert(Math.hypot(chair.u-other.u,chair.y-other.y,chair.v-other.v)>1.6,'Duplicate face nearby');
      }
    }
  }

  // Check a swept head volume, including a tilted crown and an off-centre
  // lean. Follow the floor host and both sides of the walk-on crossing.
  const targets=[
    [floorMark.u,house.bowl+1.51,floorMark.v],
    [deskMark.u,stageY+1.08,deskMark.v],
    ...[-1,1].map(side=>[side*house.lectern,stageY+1.24,house.lecternV]),
    ...Array.from({length:17},(_,i)=>[.49-.44*i,stageY+1.33,lane]),
  ];
  let rays=0;
  for(const row of [1,9]){
    for(let j=1;j<=4;j++)assert(!filled.has(key(centerSeat(row,-j))),'Blocked seat or footwell');
    const eye=centerSeat(row,-3);
    for(const [x,y,z] of targets)for(const side of [-.22,0,.22]){
      for(const {chair} of occupancy){
        if(chair.tier!=='stalls'||chair.v>=eye.v-.45)continue;
        const t=(chair.v-eye.v)/(z-eye.v);
        const dx=Math.abs(eye.u+t*(x+side-eye.u)-chair.u);
        const h=eye.y+1.22+t*(y-eye.y-1.22)-chair.y;
        assert(h>1.52||dx>.262,'Blocked face at '+[x,y,z]+' by seat '+key(chair));
      }
      rays++;
    }
  }
  console.log('Both entries clear, '+rays+' sightlines to the two speakers and three visible moderator positions.');

  let closed=false;
  const texture=new Texture({close(){closed=true}});
  const dimmer={value:0};
  const audience=placeCrowd(pack,texture,dimmer);
  const meshes=audience.group.children;
  const materials=new Set(meshes.map(mesh=>mesh.material));
  assert.equal(materials.size,1);assert(meshes.length<=36);
  const uniforms=meshes[0].material.uniforms;
  assert.equal(uniforms.houseDim,dimmer);
  const camera=new PerspectiveCamera(65,16/9,.08,90);
  const visible=()=>meshes.filter(m=>m.visible);
  const total=fn=>visible().reduce((n,m)=>n+fn(m.geometry),0);
  const drawn=()=>total(g=>g.instanceCount);
  const render=(x,y,z,to)=>{
    camera.position.set(x,y,z);camera.lookAt(...to);
    audience.update(camera);
    const triangles=total(g=>g.index.count*g.instanceCount/3);
    assert(triangles<425000);
    return {count:drawn(),triangles,calls:visible().length};
  };
  const seen=new Set();
  let firstBuffers;
  for(const show of performances){
    audience.cast(show.cast.map(p=>portraitFor(p.model[0]).source));
    const buffers=meshes.map(m=>m.geometry.attributes.seat.data);
    firstBuffers??=buffers;
    assert(buffers.every((b,i)=>b===firstBuffers[i]),'Reallocated audience when the cast changed');
    const vestibule=render(house.door,1.7,24.2,[house.door,1.7,-17]);
    assert(vestibule.count<180,'Audience submitted behind the sound lock');
    const back=render(0,1.7,20,[0,-2,-17]);
    assert(back.count>430,'Missing rear entrance crowd');
    for(const row of [1,9]){
      const {u,v,y}=centerSeat(row,-3);
      const front=render(u,y+1.22,v,[0,stageY+1.19,house.lecternV]);
      if(row===9)assert(front.count>50);
      const turned=render(u,y+1.22,v,[0,y+3,19]);
      assert(turned.count>300,'Missing stalls on return');
      const again=render(u,y+1.22,v,[0,stageY+1.19,house.lecternV]);
      assert.deepEqual(again,front);
      for(const mesh of visible())seen.add(mesh.name.split(' / ').at(-1));
      const versions=visible().map(m=>m.geometry.attributes.seat.data.version);
      audience.update(camera);
      assert.deepEqual(visible().map(m=>m.geometry.attributes.seat.data.version),versions,'Static view uploaded again');
    }
    const turn=show.score.lines.findIndex(l=>l.side===2);
    const line=show.score.lines[turn];
    const player={show,time:line.at+.6,line,get:()=>({phase:'paused',turn})};
    audience.cue(player,true,false);
    assert.equal(uniforms.toMark.value.x,floorMark.u);
    assert.equal(uniforms.seconds.value,player.time);
    const cast=[new Vector3(-4,-20,1),new Vector3(4,-20,1),new Vector3(0,-19,1)];
    for(const [side,at] of show.score.entrance.guests.entries()){
      player.time=at+2.5;
      audience.cue(player,false,false,cast);
      assert(uniforms.toMark.value.x*(side?1:-1)>2,'Missing head turn for a guest');
    }
    player.time=Math.max(...show.score.entrance.guests)+7.8;
    audience.cue(player,false,false,cast);
    assert.equal(uniforms.toMark.value.x,0,'Failed to return to chair');
    for(const {at,duration} of show.score.entrance.breaks){
      player.time=at+.4;
      audience.cue(player,true,false);
      assert.equal(uniforms.applause.value.y,duration);
      assert(Math.abs(uniforms.applause.value.x-.4)<1e-6);
      audience.cue(player,true,true);
      assert.equal(uniforms.applause.value.y,0);
      player.time=at+duration+.4;
      audience.cue(player,true,false);
      assert.equal(uniforms.applause.value.y,0);
    }
    audience.cue(player,true,true);
    assert.equal(uniforms.seconds.value,-1);
    assert.equal(uniforms.toMark.value.length(),0);
  }
  assert.equal(seen.size,3);
  // Simulate the interleaved GPU buffers during a slow pan from row 9.
  // Changing which seats are visible must still leave the exact pose
  // stream in each call, even when no transfer is needed for a prefix.
  const {u,v,y}=centerSeat(9,-3);
  const target=[0,stageY+1.19,house.lecternV];
  render(u,y+1.22,v,target);
  const snapshots=meshes.map(m=>{
    const data=m.geometry.attributes.seat.data;
    data.clearUpdateRanges();
    return {data,prior:data.array.slice(),version:data.version};
  });
  camera.rotateY(.0000001);
  audience.update(camera);
  assert(snapshots.every(s=>s.version===s.data.version),'Unchanged seats uploaded during camera motion');
  let calls=0,updates=0,bytesMoved=0,whole=0;
  for(let frame=0;frame<144;frame++){
    camera.rotateY(frame<72?.006:-.006);
    audience.update(camera);
    for(const [i,state] of snapshots.entries()){
      const {data,prior}=state;
      const mesh=meshes[i];
      if(!mesh.visible)continue;
      calls++;
      whole+=data.array.byteLength;
      if(data.version!==state.version){
        assert.equal(data.updateRanges.length,1);
        const {start,count}=data.updateRanges[0];
        assert(count>0&&start+count<=mesh.geometry.instanceCount*data.stride);
        const changed=data.array.subarray(start,start+count);
        assert(changed.some((n,j)=>n!==prior[start+j]),'Unchanged batch uploaded during pan');
        prior.set(changed,start);
        state.version=data.version;
        data.clearUpdateRanges();
        updates++;
        bytesMoved+=count*4;
      }
      const end=mesh.geometry.instanceCount*data.stride;
      assert(data.array.subarray(0,end).every((n,j)=>n===prior[j]),'Missing seat transfer during pan');
    }
  }
  assert(updates>0&&updates<calls/5&&bytesMoved<whole/10);
  console.log('144-frame camera pan, '+updates+' updates for '+calls+' audience draws, '+bytesMoved+' of '+whole+' buffer bytes.');
  const disposed=new Set();
  for(const resource of [texture,...materials,...meshes.map(m=>m.geometry)]){
    resource.addEventListener('dispose',()=>disposed.add(resource));
  }
  audience.dispose();
  assert(closed);assert.equal(disposed.size,meshes.length+2);
  console.log(performances.length+' performances, three detail levels, one shared material, paused and reduced cues, return views and disposal passed.');
}finally{
  await server.close();
}
