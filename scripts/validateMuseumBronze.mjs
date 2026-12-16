import assert from 'node:assert/strict';
import {Box3, PerspectiveCamera, Raycaster, Vector3} from 'three';
import {createServer} from 'vite';

const server = await createServer({
  configFile:false, appType:'custom', logLevel:'error',
  server:{watch:null,middlewareMode:true,hmr:false,ws:false}, optimizeDeps:{noDiscovery:true,include:[]},
});
const component = n=>server.ssrLoadModule('/src/components/MuseumGallery/'+n+'.ts');
const data = n=>server.ssrLoadModule('/src/data/museum/'+n+'.ts');
const approximately = (a,b,tolerance=1e-6) => assert(Math.abs(a-b)<tolerance, a+' vs '+b);

try {
  globalThis.window = {location:{search:''}};
  const {makeBronze,createBronzePlayback} = await component('museumBronzeMechanism');
  const {castingHeight,screen,offset,slope} = await component('museumBronzeCasting');
  const {amphora,horse,vesselHandle} = await component('museumCaveProfiles');
  const {getMuseumRuntimeHallNode} = await data('museumBuildingRuntime');
  const {MUSEUM_BRONZE_VISIT:visit,bronzeCase:mount,bronzeSightline,museumInstrumentPose} = await data('museumInstrumentGeometry');
  const {resolveMuseumInteractionTargetAtPose:target} = await component('museumInteractionTarget');
  const {isValidMuseumPosition} = await component('museumMovement');
  const {museumRouteViewpoint} = await component('museumExhibitArrival');
  const hall = getMuseumRuntimeHallNode(visit.hallId);
  const {bounds,playerRadius,wallColliders,obstacleColliders,spatialCells,cameraFov,eyeHeight} = hall.layout;
  const wall = wallColliders.find(c=>c.id.endsWith('partition-1-west'));
  const returnFace = wall.center.z+wall.size.depth/2;
  const map = obstacleColliders.find(c=>c.id.endsWith('jain-jambudvipa-moral-geography'));
  const eyes = [9/21,390/844,.5,9/16,.75,1,4/3,16/9];
  for (const aspect of eyes) {
    const pose = museumInstrumentPose(visit.id,visit.pose,aspect);
    assert(isValidMuseumPosition(pose,playerRadius,bounds,[...wallColliders,...obstacleColliders],spatialCells));
    assert.equal(target(hall,pose)?.exhibitId,visit.id);
    const camera = new PerspectiveCamera(cameraFov,aspect,.08,100);
    camera.position.set(pose.x,eyeHeight,pose.z);
    camera.rotation.set(pose.pitch,pose.yaw,0,'YXZ');
    camera.updateMatrixWorld(true);
    for (const x of [-1.68,1.68]) for (const y of [-.66,.66]) {
      const p = new Vector3(mount.x+x,mount.y+y,mount.z+screen).project(camera);
      assert(Math.abs(p.x)<.984 && Math.abs(p.y)<.97 && Math.abs(p.z)<1,'Clipped '+aspect+' '+JSON.stringify(p));
    }
  }
  const neighbours = [...hall.layout.exhibits,...hall.layout.supplementalExhibits];
  for (const {id,viewpoint} of neighbours) {
    for (const pose of [viewpoint,museumRouteViewpoint(hall.layout,id)]) {
      const item = target(hall,pose);
      assert.equal(item?.exhibitId ?? item?.supplementalExhibitId,id,'Reading displaced for '+id);
    }
  }

  const {group,sample,dispose} = makeBronze();
  // A walk in from Gallery 03 prepares pieces while the walls still
  // occlude them. A direct visit may interrupt that work at any point.
  const ready = makeBronze(true);
  assert.equal(ready.group.children.length,0);
  let slices = 1;
  while (!ready.prepare()) {
    slices++;
    assert(slices<64);
  }
  assert(slices>8);
  ready.sample(1,0,0);
  const partial = makeBronze(true);
  for (let i=0;i<Math.floor(slices/2);i++) partial.prepare();
  partial.sample(1,0,0);
  for (const model of [ready,partial]) {
    assert(model.prepare());
    assert.equal(model.group.children.length,group.children.length);
    for (const [i,obj] of model.group.children.entries()) {
      const expected = group.children[i];
      assert.equal(obj.name,expected.name);
      assert.equal(obj.visible,expected.visible);
      assert.deepEqual(obj.geometry.index.array,expected.geometry.index.array);
      for (const name of ['position','color','uv']) {
        assert.deepEqual(obj.geometry.attributes[name].array,expected.geometry.attributes[name].array);
      }
    }
    model.dispose();
  }
  const bronze = group.getObjectByName('The casting');
  const shadows = ['Horse','Vessel'].map(n=>group.getObjectByName(n+' • projection'));
  const lamps = ['Amber','Green'].map(n=>group.getObjectByName(n+' lamp'));
  const shutters = ['West','East'].map(n=>group.getObjectByName(n+' iris'));
  const positions = bronze.geometry.attributes.position;
  const draws = group.children.length;
  const triangles = group.children.reduce((sum,mesh)=>sum+mesh.geometry.index.count/3,0);
  assert(draws<=10 && triangles<=27000 && group.children.every(mesh=>!mesh.material.map));
  for (const mesh of shadows) {
    assert.equal(mesh.geometry.attributes.position,positions);
    assert.equal(mesh.geometry.index,bronze.geometry.index);
  }

  const swept = new Box3(), point = new Vector3(), cast = new Vector3(), source = new Vector3();
  sample(1,1,0);
  group.updateMatrixWorld(true);
  const slots = lamps.map(lamp=>new Box3().setFromObject(lamp,true));
  for (let i=0;i<=60;i++) {
    const t = i/60;
    sample(1,1,t);
    group.updateMatrixWorld(true);
    swept.expandByObject(group,true);
    const foot = new Box3().setFromObject(bronze,true).min.y;
    approximately(foot,-castingHeight/2,.001);
    for (let j=0;j<positions.count;j++) {
      point.fromBufferAttribute(positions,j).applyMatrix4(bronze.matrix);
      for (const sign of [-1,1]) {
        const n = sign<0 ? 0 : 1;
        cast.fromBufferAttribute(positions,j).applyMatrix4(shadows[n].matrix);
        approximately(cast.x,point.x+sign*slope*(point.z-screen));
        approximately(cast.y,point.y);
        approximately(cast.z,screen);
        assert(Math.hypot(cast.x-offset*sign,cast.y)<.621,'Shadow outside the glass');
        const x = lamps[n].position.x;
        source.set(x,cast.y,screen+(cast.x-x)/(sign*slope));
        assert(slots[n].containsPoint(source) && source.z>point.z,'Ray missing its lamp');
      }
    }
  }
  // Stay behind the 80 mm camera near plane even nose to the lamp.
  assert(swept.min.z+mount.z>=returnFace && swept.max.z+mount.z<returnFace+playerRadius-.085);
  assert(swept.min.x+mount.x>bounds.minX+.18 && swept.max.x+mount.x<map.center.x-map.size.width/2);
  assert(swept.min.y+mount.y>.28 && swept.max.y+mount.y<wall.height);
  // The most generous ray through the two four-metre openings runs
  // diagonally from the east edge of the far one to the west edge of
  // the near one. It still misses the easternmost point of this case.
  const near = wallColliders.find(c=>c.id.endsWith('partition-2-west'));
  const far = wallColliders.find(c=>c.id.endsWith('partition-3-east'));
  const limit = near.center.x + near.size.width/2;
  const gradient = (far.center.x-far.size.width/2-limit)/(far.center.z-near.center.z);
  assert(far.center.z<bronzeSightline.front && wall.center.z>bronzeSightline.rear);
  assert(near.height>=wall.height && far.height>=wall.height && gradient>0);
  assert(swept.max.x+mount.x<limit+gradient*(swept.min.z+mount.z-near.center.z));
  const east = wallColliders.find(c=>c.id.endsWith('partition-1-east'));
  const opening = east.center.x-east.size.width/2-(wall.center.x+wall.size.width/2);
  const sightFromRear = (swept.max.z+mount.z-returnFace)*opening/wall.size.depth;
  assert(swept.max.x+mount.x<wall.center.x+wall.size.width/2-sightFromRear);

  // Independently shine both bundles through the *actual solid*. Compare
  // against a point-in-polygon test of the two original Gallery 01 figures.
  sample(1,1,0);
  group.updateMatrixWorld(true);
  function inside(path,x,y) {
    let hit = false;
    for (let i=0,j=path.length-1;i<path.length;j=i++) {
      const [a,b] = path[i], [c,d] = path[j];
      if ((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a) hit = !hit;
    }
    return hit;
  }
  const handles = [-1,1].map(sign=>{
    const {x,y,radius,width,start,sweep,aspect,steps} = vesselHandle(sign);
    const arc = r=>Array.from({length:steps+1},(_,i)=>{
      const a = start+sweep*i/steps;
      return [x+r*Math.cos(a),y+aspect*r*Math.sin(a)];
    });
    return [...arc(radius+width/2),...arc(radius-width/2).reverse()];
  });
  let rays = 0, hits = 0;
  for (const sign of [-1,1]) {
    const original = sign<0 ? horse : amphora;
    const xs = original.map(p=>p[0]), ys = original.map(p=>p[1]);
    const cx = (Math.min(...xs)+Math.max(...xs))/2, cy = (Math.min(...ys)+Math.max(...ys))/2;
    const scale = (Math.max(...ys)-Math.min(...ys))/castingHeight;
    const ray = new Raycaster();
    ray.ray.direction.set(-sign*slope,0,1).normalize();
    for (let v=0;v<31;v++) for (let u=0;u<39;u++) {
      const x = (u+.389)/39*1.18-.59, y = (v+.237)/31*.86-.43;
      const a = cx + x*scale, b = cy + y*scale;
      const expected = inside(original,a,b) || (sign>0 && handles.some(h=>inside(h,a,b)));
      ray.ray.origin.set(sign*offset+x,y,screen);
      const caught = ray.intersectObject(bronze).length>0;
      assert.equal(caught,expected,'Wrong silhouette at '+[sign,x,y]);
      rays++;
      if (caught) hits++;
    }
  }
  assert(hits>360);

  // Check the casting at intermediate angles against independent rays,
  // including openings that disappear between the two end views.
  const {projectThirdShadow} = await component('museumThirdShadow');
  let proofRays = 0;
  for (const t of [0,.07,.19,.34,.5,.66,.81,.93,1]) {
    const pieces = [];
    projectThirdShadow(t,(x,y,first)=>{
      if (first) pieces.push([]);
      pieces.at(-1).push([x,y]);
    });
    assert(pieces.every(shape=>shape.length===4));
    const ray = new Raycaster();
    const sign = 2*t-1;
    ray.ray.direction.set(-sign*slope,0,1).normalize();
    for (let j=0;j<25;j++) for (let i=0;i<37;i++) {
      const x = (i+.347)/37*1.16-.58, y = (j+.617)/25*.84-.42;
      ray.ray.origin.set(sign*offset+x,y,screen);
      const actual = ray.intersectObject(bronze).length>0;
      assert.equal(pieces.some(shape=>inside(shape,x,y)),actual,'Third shadow '+[t,x,y]);
      proofRays++;
    }
  }

  // A closed iris should completely hide its screen, with no gap at
  // the centre or between the tips of the blades near the rim.
  let occluded = 0;
  for (let n=0;n<2;n++) {
    sample(n,1-n,0);
    group.updateMatrixWorld(true);
    const ray = new Raycaster();
    ray.ray.direction.set(0,0,-1);
    assert(!shadows[n].visible && shutters[n].visible && !lamps[n].visible);
    assert(shadows[1-n].visible && !shutters[1-n].visible && lamps[1-n].visible);
    for (const radius of [.0001,.16,.38,.59,.623]) for (let i=0;i<120;i++) {
      const a = (i+.293)*Math.PI/60;
      ray.ray.origin.set(shutters[n].position.x+radius*Math.cos(a),radius*Math.sin(a),1);
      assert(ray.intersectObject(shutters[n]).length>0,'Light through closed iris '+[n,radius,a]);
      occluded++;
    }
  }

  for (const reduced of [false,true]) {
    const play = createBronzePlayback();
    for (const [time,h,v] of [[0,1,0],[8,1,0],[11,0,1],[18.9,0,1],[22,1,1],[50.93,1,1]]) {
      play.tick(0,reduced,time);
      assert.deepEqual([play.left,play.right,play.turn],[h,v,0]);
    }
    for (const [h,v,t] of [[1,1,1],[1,0,0],[0,1,0],[1,1,0]]) {
      play.advance();
      const wasMoving = play.tick(.01,reduced,51);
      assert.equal(wasMoving,!reduced);
      const paused = [play.left,play.right,play.turn];
      play.tick(0,reduced,51);
      assert.deepEqual([play.left,play.right,play.turn],paused);
      for (let i=0;i<120;i++) play.tick(1/60,reduced,51);
      assert.equal(play.tick(.01,reduced,52),false);
      assert.deepEqual([play.left,play.right,play.turn],[h,v,t]);
    }
    play.restart();
    assert.deepEqual([play.left,play.right,play.turn,play.manual],[1,0,0,false]);
    play.advance();
    assert.equal(play.tick(.24,false),true);
    play.advance();
    assert.equal(play.tick(0,false),false);
    assert.deepEqual([play.left,play.right,play.turn,play.step],[0,1,0,1]);
  }
  let releases = 0;
  const objects = new Set(group.children.flatMap(o=>[o.geometry,o.material]));
  objects.forEach(o=>o.addEventListener('dispose',()=>releases++));
  dispose();
  assert.equal(releases,objects.size);
  console.log('One bronze, two shadows passed', {rays,hits,proofRays,occluded,draws,triangles,releases,slices,
    viewpoints:eyes.length,neighbours:neighbours.length,clearance:playerRadius+returnFace-mount.z-swept.max.z});
} finally {
  await server.close();
}
