import assert from 'node:assert/strict';
import {Box3,PerspectiveCamera,Raycaster,Vector3} from 'three';

export async function checkMuseumRidge(data,component) {
  const {MUSEUM_NYAYA_VISIT:visit,ridgeCase:mount,museumInstrumentPose,facingRidgeCase}=await data('museumInstrumentGeometry');
  const {MUSEUM_WORKING_VISITS:visits}=await data('museumVisitGuide');
  const {getMuseumRuntimeHallNode}=await data('museumBuildingRuntime');
  const {resolveMuseumInteractionTargetAtPose:target}=await component('museumInteractionTarget');
  const {museumRouteViewpoint}=await component('museumExhibitArrival');
  const {isValidMuseumPosition}=await component('museumMovement');
  const {makeRidge}=await component('museumRidge');
  const {createRidgeMotion}=await component('museumRidgeMotion');
  const hall=getMuseumRuntimeHallNode(visit.hallId);
  const {bounds,playerRadius,wallColliders,obstacleColliders,spatialCells,cameraFov,eyeHeight}=hall.layout;
  const wall=wallColliders.find(w=>w.id.endsWith('partition-3-east'));
  const face=wall.center.z-wall.size.depth/2;
  const photo=hall.layout.supplementalExhibits.find(e=>e.id===visit.id);
  assert.equal(visits.filter(v=>v.id===visit.id).length,1);
  assert.equal(photo.rotationY,Math.PI);
  assert.equal(photo.assetId,visit.id);
  assert(!facingRidgeCase(photo.viewpoint));
  assert(!facingRidgeCase({...visit.pose,yaw:0}));
  for(const {id,viewpoint} of [...hall.layout.exhibits,...hall.layout.supplementalExhibits]) {
    for(const pose of [viewpoint,museumRouteViewpoint(hall.layout,id)]) {
      const item=target(hall,pose);
      assert.equal(item?.exhibitId??item?.supplementalExhibitId,id,'Reader displaced for '+id);
    }
  }
  const eyes=[];
  for(const aspect of [9/21,390/844,.5,9/16,.75,1,4/3,16/9]) {
    const view=museumInstrumentPose(visit.id,visit.pose,aspect);
    assert(isValidMuseumPosition(view,playerRadius,bounds,[...wallColliders,...obstacleColliders],spatialCells));
    assert.equal(target(hall,view)?.supplementalExhibitId,visit.id);
    assert(facingRidgeCase(view));
    const direct=museumRouteViewpoint(hall.layout,photo.id);
    assert.deepEqual(museumInstrumentPose(photo.id,direct,aspect),direct,'Photograph arrival moved');
    const camera=new PerspectiveCamera(cameraFov,aspect,.08,100);
    camera.position.set(view.x,eyeHeight,view.z);
    camera.rotation.set(view.pitch,view.yaw,0,'YXZ');
    camera.updateMatrixWorld(true);
    for(const x of [-1.731,1.731]) for(const y of [-1.74,1.59]) {
      const p=new Vector3(mount.x+x,mount.y+y,mount.z-.226).project(camera);
      assert(Math.abs(p.x)<.99 && Math.abs(p.y)<.97 && Math.abs(p.z)<1,'Case clipped at '+aspect+' '+JSON.stringify(p));
    }
    eyes.push(new Vector3(mount.x-view.x,eyeHeight-mount.y,mount.z-view.z));
  }

  const model=makeRidge();
  const group=model.group;
  const mesh=name=>group.getObjectByName(name);
  const triangles=group.children.reduce((n,m)=>n+m.geometry.index.count/3,0);
  assert(triangles<30000 && group.children.every(m=>!m.material.map));
  // The same model is prepared as the gallery becomes resident, even
  // when a direct jump interrupts construction between two frames.
  for(const interrupt of [0,6,Infinity]) {
    const delayed=makeRidge(true);
    assert(!delayed.group.visible);
    let frames=0;
    while(frames<interrupt && !delayed.prepare()) assert(++frames<32);
    if(!Number.isFinite(interrupt)) assert(frames>8);
    delayed.sample(createRidgeMotion(),0);
    assert(delayed.group.visible && delayed.prepare());
    assert.equal(delayed.group.children.length,group.children.length);
    for(const [i,o] of group.children.entries()) {
      const other=delayed.group.children[i];
      assert.equal(o.name,other.name);
      assert.deepEqual(o.geometry.index.array,other.geometry.index.array);
      for(const key of ['position','color']) assert.deepEqual(o.geometry.attributes[key].array,other.geometry.attributes[key].array);
    }
    delayed.dispose();
  }
  const box=new Box3();
  // Aiming at the fire or the water must really hit the appropriate
  // cutout. Reading labels in the overlay alone can't reveal a leak.
  const ray=new Raycaster();
  function observe(firstRight,step) {
    group.updateMatrixWorld(true);
    const visible=group.children.filter(c=>c.visible);
    assert(visible.length<=10);
    const label=step===5?'Observation':step===4?'Report':'Gilt inscription';
    for(const eye of eyes) {
      const first=(x,y,z)=>{
        ray.set(eye,new Vector3(x,y,z).sub(eye).normalize());
        return ray.intersectObjects(visible,false)[0]?.object.name;
      };
      assert.equal(first(0,-1.026,.195),label);
      const leftVisible=step>=3 || step===1 && !firstRight;
      const rightVisible=step>=3 || step===2 && firstRight;
      assert.equal(first(-.72,-.328,.083),leftVisible ? visit.title : 'Left ridge');
      assert.equal(first(.719,-.357,.099),!rightVisible ? 'Right ridge' : step===5 ? visit.title : 'Kiln door');
      if(!rightVisible) assert.equal(first(.719,.036,.099),'Right ridge');
    }
    assert.equal(mesh('The potter').rotation.z>0,step>=4);
    assert.equal(mesh('Kiln door').position.x>.99,step===5);
  }
  for(const mode of ['timed','stills','skip']) for(const right of [false,true]) {
    const motion=createRidgeMotion();
    model.sample(motion,0);
    observe(right,0);
    for(const stage of [right?2:1,3,4,5,0]) {
      motion.advance(right);
      assert(motion.moving);
      for(let i=0;motion.moving;i++) {
        assert(i<80);
        if(mode==='skip' && i===2) motion.advance();
        motion.tick(1/30,mode==='stills');
        if(mode==='stills') assert(!motion.moving);
        model.sample(motion,i/30);
        assert(group.children.filter(m=>m.visible).length<=11);
        box.expandByObject(group,true);
      }
      assert.equal(motion.step,stage);
      observe(right,stage);
    }
  }
  // The wall clearance alone absorbs the entire moving assembly. At the
  // closest legal eye position even the drum clears the 80 mm near plane.
  const margin=playerRadius-(face-mount.z+box.max.z);
  assert(face-mount.z+box.min.z>=0 && margin>.08,'Camera enters cabinet, clearance '+margin);
  assert(mount.x-box.max.x>photo.collider.center.x+photo.collider.size.width/2);
  assert(mount.x-box.min.x<wall.center.x+wall.size.width/2);
  assert(mount.y+box.min.y>.28 && mount.y+box.max.y<wall.height);
  const resources=new Set(group.children.flatMap(m=>[m.geometry,m.material]));
  for(const item of resources) item.addEventListener('dispose',()=>resources.delete(item));
  model.dispose();
  assert.equal(resources.size,0);
  console.log('Nyāya passed both choices, stills, skips, '+eyes.length+' views and all Gallery 04 readers. '+triangles+' triangles, '+(1000*margin).toFixed(1)+' mm clearance.');
}
