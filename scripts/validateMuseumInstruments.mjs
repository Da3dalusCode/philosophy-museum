import assert from 'node:assert/strict';
import {Box3, Color, DoubleSide, Mesh, MeshBasicMaterial, PerspectiveCamera, Raycaster, Vector3} from 'three';
import {createServer} from 'vite';
import {checkMuseumRidge} from './checkMuseumRidge.mjs';

const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {watch: null, middlewareMode: true, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true, include: []},
});
const data = name => server.ssrLoadModule('/src/data/museum/' + name + '.ts');
const component = name => server.ssrLoadModule('/src/components/MuseumGallery/' + name + '.ts');

try {
  globalThis.window = {location: {search: ''}};
  const {MUSEUM_INSTRUMENT_VISITS: visits} = await data('museumVisitGuide');
  const {dreamRelief, musicBoxX, musicBoxZ, humeTable, berkeleyCase, MUSEUM_BERKELEY_VISIT: berkeley, MUSEUM_CAMUS_VISIT: camus,
    camusRelief, rawlsRelief, museumInstrumentPose} = await data('museumInstrumentGeometry');
  const {getMuseumRuntimeHallNode} = await data('museumBuildingRuntime');
  const {resolveMuseumInteractionTargetAtPose: target} = await component('museumInteractionTarget');
  const {isValidMuseumPosition, moveWithCollisions, nearestInteractableItem} = await component('museumMovement');
  const {makeDream} = await component('museumInstrumentDream');
  const {makeBilliards, makeMusicBox, makePerspective} = await component('museumInstrumentMechanisms');
  const {createInstrumentPlayback, guidedInstrumentTiming} = await component('museumInstrumentExperience');
  const {carillonNotes,carillonKeyAt} = await component('museumInstrumentCarillon');
  const {makeSisyphus} = await component('museumInstrumentSisyphus');
  const {makeVeil} = await component('museumInstrumentVeil');
  assert.deepEqual(visits.map(v => v.id), [
    'china-zhuangzi-butterfly-dream','hume-causation-billiard-table','husserl-time-consciousness',
    'rawls-original-position','berkeley-vision-learned-distance',
  ]);
  for (const {hallId,id,pose} of [...visits,camus]) {
    const node = getMuseumRuntimeHallNode(hallId);
    const {bounds,playerRadius,obstacleColliders,wallColliders,spatialCells} = node.layout;
    const colliders = [...wallColliders,...obstacleColliders];
    for (const aspect of [9/21,9/18,9/16,3/4,1,4/3,16/9]) {
      const view = museumInstrumentPose(id,pose,aspect);
      assert.ok(isValidMuseumPosition(view,playerRadius,bounds,colliders,spatialCells),id);
      assert.equal(target(node,view)?.supplementalExhibitId,id);
      if (aspect>1.2) assert.deepEqual(view,pose);
      // The active ends of the mechanism must stay on screen on narrow
      // displays, including the highest lamp and the last cushion.
      const camera = new PerspectiveCamera(node.layout.cameraFov,aspect,.08,node.layout.cameraFar);
      camera.position.set(view.x,node.layout.eyeHeight,view.z);
      camera.rotation.set(view.pitch,view.yaw,0,'YXZ');
      camera.updateMatrixWorld(true);
      const details = id===berkeley.id ? [[-11.02,2.03,-8.93],[-8.12,2.58,-9.02]] :
        id==='husserl-time-consciousness' ? [[8.26,1.33,-27.58],[9.92,2.82,-27.58],[9.31,3.37,-27.70]] :
          id==='hume-causation-billiard-table' ? [
            [-7.30,.84,12.2],[-3.80,.84,12.2],
            [-7.69,2.23,11.77],[-3.41,2.23,11.77],
            ...aspect<=1 ? [[-7.499,.84,13.174],[-3.601,.84,13.174]] : [],
          ] : [];
      for (const detail of details) {
        const p = new Vector3(...detail).project(camera);
        assert.ok(Math.abs(p.x)<.98 && Math.abs(p.y)<.97 && Math.abs(p.z)<1,id+' is clipped at '+aspect);
      }
    }
  }
  let guided = 0;
  const checked = new Set();
  for (const {hallId,id,pose} of visits) {
    const node = getMuseumRuntimeHallNode(hallId);
    const {bounds,playerRadius,obstacleColliders,wallColliders,spatialCells,supplementalExhibits,exhibits} = node.layout;
    const walk = [playerRadius,bounds,[...wallColliders,...obstacleColliders],spatialCells];
    const anchor = supplementalExhibits.find(e => e.id === id);
    assert.equal(anchor.rotationY,node.publicGalleryNumber === 24 ? Math.PI : 0);
    assert.ok(isValidMuseumPosition(pose,...walk),id);
    assert.equal(target(node,pose)?.supplementalExhibitId,id);
    // In the compact Chinese bays several primary viewpoints are closer
    // to another primary. Keep the existing proximity rule at those poses.
    for (const {viewpoint} of exhibits) {
      const previous = nearestInteractableItem(viewpoint,[...exhibits,...supplementalExhibits]);
      assert.equal(target(node,viewpoint)?.exhibitId,previous.id);
      if (!checked.has(node)) guided++;
    }
    for (const item of supplementalExhibits) {
      assert.equal(target(node,item.viewpoint)?.supplementalExhibitId,item.id);
      if (!checked.has(node)) guided++;
    }
    checked.add(node);
    if (node.publicGalleryNumber === 24) {
      const model = makeVeil();
      const blinds = model.group.children.filter(o=>o.name === 'Veil');
      const wall = wallColliders.find(w => w.id.endsWith('partition-2-west'));
      assert.equal(blinds.length,3);
      const box = new Box3();
      for (let i=0;i<=model.duration*30;i++) {
        model.sample(i/30);
        box.expandByObject(model.group,true);
        if (i<86) assert.ok(blinds.every(b=>b.position.y===.314));
      }
      assert.ok(blinds.every(b=>b.position.y>.95));
      model.sample(4);
      assert.ok(blinds[0].position.y>blinds[1].position.y && blinds[1].position.y>blinds[2].position.y);
      const face = wall.center.z-wall.size.depth/2;
      const inset = face - (anchor.position.z-rawlsRelief.z);
      assert.ok(inset+box.min.z >= 0 && inset+box.max.z < playerRadius-.05);
      assert.ok(anchor.position.x-rawlsRelief.x-box.max.x > wall.center.x-wall.size.width/2);
      assert.ok(rawlsRelief.x+box.min.x > anchor.collider.size.width/2);
      model.dispose();
      continue;
    }
    if (node.publicGalleryNumber === 6) {
      const mesh = new Mesh(makeDream(),new MeshBasicMaterial({side:DoubleSide}));
      const centre = new Vector3(anchor.position.x+dreamRelief.x,dreamRelief.y,anchor.position.z+dreamRelief.z);
      const wall = wallColliders.find(w => w.id.endsWith('cct-sw-horizontal-baffle'));
      const box = mesh.geometry.boundingBox.clone().translate(centre);
      const face = wall.center.z+wall.size.depth/2;
      assert.ok(box.min.z >= face && box.max.z < face+playerRadius-.1);
      assert.ok(box.max.x < wall.center.x+wall.size.width/2);
      assert.ok(box.min.x > anchor.position.x+anchor.collider.size.width/2);
      // Walk the actual side step. The relief wins on both sides, and
      // releases the nearby Laozi exhibit when we turn back towards it.
      const dx = 2*(centre.x-pose.x);
      for (let i=0;i<=40;i++) {
        const point = moveWithCollisions(pose,{x:dx*i/40,z:0},...walk);
        assert.ok(Math.abs(point.x - pose.x - dx*i/40) < 1e-6);
        const yaw = Math.atan2(point.x-centre.x,point.z-centre.z);
        assert.equal(target(node,{...point,yaw,pitch:0})?.supplementalExhibitId,id);
      }
      assert.equal(target(node,{...pose,x:pose.x+dx,yaw:Math.PI})?.exhibitId,'laozi');
      // Ray through the same point in the upper field. The moon is gold
      // on the sleeper side and the other face is deep blue-green.
      for (const sign of [-1,1]) {
        const eye = new Vector3(sign*dx/2,0,pose.z-centre.z);
        const ray = new Raycaster(eye,new Vector3(.01,.21,0).sub(eye).normalize());
        const hit = ray.intersectObject(mesh)[0];
        const colour = new Color().fromBufferAttribute(mesh.geometry.attributes.color,hit.face.a);
        assert.ok(sign < 0 ? colour.r > colour.b * 2 : colour.b > colour.r * 2);
      }
      mesh.geometry.dispose();
      mesh.material.dispose();
      continue;
    }
    const music = node.publicGalleryNumber === 21, optics = id===berkeley.id;
    const model = optics ? makePerspective() : music ? makeMusicBox() : makeBilliards();
    const {group} = model;
    if (!optics) {
      // The distance pass must fit within each earlier cabinet's budget.
      const triangles = group.children.reduce((sum,o)=>sum+o.geometry.index.count/3,0);
      assert.ok(triangles<=(music ? 29732 : 32908));
      assert.ok(group.children.length<=(music ? 14 : 15));
      assert.ok(group.children.every(o=>!o.material.map));
    }
    if (optics) group.position.copy(berkeleyCase);
    else group.position.set(music ? musicBoxX : 0,0,music ? musicBoxZ : humeTable.z);
    const box = new Box3(), parts = new Map();
    for (const child of group.children) {
      assert.ok(child.geometry.attributes.position.count > 0);
      parts.set(child,new Box3());
    }
    const notes = [];
    for (let i=0;i<=Math.ceil(model.duration*60);i++) {
      const t = i/60;
      const note = model.sample(t,t-1/60);
      if (note) notes.push({t,note});
      group.updateMatrixWorld(true);
      for (const [part,bound] of parts) {
        // Exact swept bounds for the moving hammers, gears and inlays.
        if (i===0 || part.position.lengthSq() || part.rotation.x || part.rotation.z) bound.expandByObject(part,true);
      }
    }
    for (const [part,bound] of parts) {
      if (part.name==='Woven carpet' || part.name==='Floor shade') {
        assert.ok(bound.min.y >= 0 && bound.max.y < .013);
        continue;
      }
      box.union(bound);
    }
    if (!optics) assert.equal(box.min.y,0);
    const media = anchor.mediaMount;
    if (optics) {
      const wall = wallColliders.find(w => w.id.endsWith('partition-1-west'));
      const face = wall.center.z+wall.size.depth/2;
      assert.ok(box.max.x < -Math.max(media.width/2+.09,anchor.collider.size.width/2));
      assert.ok(box.min.x+anchor.position.x > wall.center.x-wall.size.width/2);
      assert.ok(box.min.z+anchor.position.z >= face && box.max.z+anchor.position.z < face+playerRadius-.05);
      assert.equal(notes.length,0);
      const moving = group.getObjectByName('Door'), near = group.getObjectByName('Near door');
      const upper = group.getObjectByName('Upper sight'), lower = group.getObjectByName('Lower sight');
      const image = group.getObjectByName('Projected door');
      const pivot = upper.position.x;
      let maximum = 0;
      for (let i=0;i<=120;i++) {
        model.sample(i*model.hold/120);
        const range = moving.position.x-pivot;
        const ratio = (image.position.x-pivot)/range;
        maximum = Math.max(maximum,ratio);
        assert.ok(Math.abs(image.scale.y-ratio)<1e-6);
        assert.ok(Math.abs(Math.tan(upper.rotation.z)*range-.54)<1e-6);
        assert.equal(upper.rotation.z,-lower.rotation.z);
      }
      assert.ok(Math.abs(maximum - 2*image.scale.y)<1e-6);
      assert.ok(near.position.y<-.8);
      model.sample(model.duration);
      assert.ok(Math.abs(near.position.y-moving.position.y)<1e-6);
      assert.equal((near.position.x-pivot)/(moving.position.x-pivot),near.scale.y);
    } else if (music) {
      // Beside Beethoven, wholly in front of the wall and safely behind
      // the visitor's collision margin, even at full hammer lift.
      const wall = wallColliders.find(w => w.id.includes('north-wall'));
      const face = wall.center.z+wall.size.depth/2;
      assert.ok(box.min.x > Math.max(media.width/2+.09,anchor.collider.size.width/2));
      assert.ok(box.max.x + anchor.position.x < wall.center.x + wall.size.width/2);
      // Keep the hammer tips behind the camera's 80 mm near plane.
      assert.ok(box.min.z + anchor.position.z >= face && box.max.z + anchor.position.z < face+playerRadius-.083);
      const planter = obstacleColliders.find(item => item.kind==='planter' && item.center.z < -25);
      assert.ok(box.max.z + anchor.position.z < planter.center.z-Math.hypot(planter.size.width,planter.size.depth)/2);
      assert.equal(notes.length,12);
      assert.deepEqual(notes.slice(0,6).map(n=>n.note),notes.slice(6).map(n=>n.note));
      assert.ok(notes[5].t - notes[4].t < .5 && notes[11].t - notes[10].t > 1.8);
      assert.equal(new Set(notes.map(n => n.note)).size,6);
      for (const {note,t} of notes) {
        const key = carillonNotes.indexOf(note);
        const arm = group.getObjectByName('Hammer '+(key+1));
        model.sample(t-.18);
        const lifted = arm.rotation.z;
        model.sample(t);
        assert.ok(lifted > .14 && arm.rotation.z < .03);
        assert.equal(carillonKeyAt(arm.position.x,1.9),key);
      }
      assert.equal(carillonKeyAt(0,.4),undefined);
      assert.equal(carillonKeyAt(-1,1.7),undefined);
      // Each jewel is an illuminated hemisphere, with the outer ring
      // retained after its light wanes. The last ring waits for release.
      const light = group.getObjectByName('Afterglow').geometry.attributes;
      const stride = light.position.count/6;
      assert.ok(Number.isInteger(stride) && light.color.array.byteLength<=30000);
      function lamps() {
        return Array.from({length:6},(_,slot)=>{
          const p = light.position;
          const first = slot*stride;
          let moon = 0, rim = 0, total = 0;
          for (let k=first;k<first+stride;k++) {
            if (p.getY(k)<2.53) continue;
            const r = Math.hypot(p.getX(k)-p.getX(first),p.getY(k)-p.getY(first));
            const lit = light.color.getX(k)>.53;
            if (r<.104) {total++;if (lit) moon++;}
            if (r>.11 && lit) rim++;
          }
          return {moon:moon/total,rim:rim>0};
        });
      }
      model.sample(.62);
      assert.ok(lamps()[0].moon>.96);
      model.sample(.6+1.95/2);
      const halfMoon = lamps()[0].moon;
      assert.ok(halfMoon>.26 && halfMoon<.58);
      model.sample(model.hold);
      assert.deepEqual(lamps().map(l=>l.rim),[true,true,true,true,true,false]);
      assert.equal(lamps()[5].moon,0);
      model.sample(model.duration);
      assert.ok(lamps().every(l=>l.rim && !l.moon));
      const cabinet = group.getObjectByName('Husserl · celestial carillon');
      for (const [slot,{note}] of notes.slice(0,6).entries()) {
        const key = carillonNotes.indexOf(note);
        const arm = group.getObjectByName('Hammer '+(key+1));
        const manual = carillonNotes.map((_,j)=>j===key ? 0 : Infinity);
        model.sample(model.duration,model.duration,manual);
        assert.deepEqual(lamps().map(l=>l.moon>.95),manual.map((_,i)=>i===slot));
        group.updateMatrixWorld(true);
        const top = new Box3().setFromObject(arm,true).max.y;
        const pivot = arm.getWorldPosition(new Vector3());
        const up = new Raycaster(new Vector3(pivot.x,top-.01,pivot.z+.013),new Vector3(0,1,0));
        const hit = up.intersectObject(cabinet)[0];
        assert.ok(Math.abs(hit.point.y-top)<.00001,'Missing contact on hammer '+key);
      }
    } else {
      // The new freestanding table extends the existing obstacle. Sweep
      // the actual mesh through its full arc and check the collision face.
      const obstacle = obstacleColliders.find(item => item.id===anchor.collider.id);
      const half = obstacle.size.width/2, depth = obstacle.size.depth/2;
      const rear = obstacle.center.z-depth, front = obstacle.center.z+depth;
      assert.ok(box.min.x >= -half && box.max.x <= half);
      assert.ok(box.min.z + anchor.position.z >= rear && box.max.z + anchor.position.z <= front + 1e-6);
      const floor = media.position[1]-media.height/2-.065;
      const cues = group.getObjectByName('Ash cues');
      for (const side of [-1,1]) {
        const ray = new Raycaster(new Vector3(side*1.92,node.layout.eyeHeight,humeTable.z-.43),new Vector3(0,1,0));
        const lamp = ray.intersectObject(cues)[0];
        assert.ok(Math.abs(lamp.point.y-2.09)<.001);
        const lit = new Color().fromBufferAttribute(cues.geometry.attributes.color,lamp.face.a);
        assert.ok(lit.r>.99 && lit.g>.45);
      }
      // The shades extend toward the viewer. Bounding boxes alone cannot
      // tell us whether a lamp appears in front of Chardin from a set pose.
      for (const aspect of [9/21,9/18,9/16,3/4,1,4/3,16/9]) {
        const view = museumInstrumentPose(id,pose,aspect);
        const eye = new Vector3(view.x-anchor.position.x,node.layout.eyeHeight,view.z-anchor.position.z);
        for (let i=0;i<=10;i++) for (let j=0;j<=6;j++) {
          const ray = new Raycaster();
          const p = new Vector3(...media.position);
          p.x += (i/10-.5)*media.width;
          p.y += (j/6-.5)*media.height;
          ray.far = p.distanceTo(eye);
          ray.set(eye,p.sub(eye).normalize());
          assert.equal(ray.intersectObject(cues).length,0,'Lamp in front of the painting');
        }
      }
      for (const [part,bound] of parts) {
        if (part.name!=='Ash cues') assert.ok(bound.max.y < floor);
        else {
          const vertices = part.geometry.attributes.position;
          for (let i=0;i<vertices.count;i++) {
            assert.ok(vertices.getY(i)<floor || Math.abs(vertices.getX(i)) > media.width/2+.09);
          }
        }
      }
      const fast = moveWithCollisions(pose,{x:0,z:-6},...walk);
      assert.ok(fast.z >= front + playerRadius - 1e-6 && fast.z < front + playerRadius + .12);
      for (const sign of [-1,1]) {
        const from = {x:obstacle.center.x+sign*(half+1), z:anchor.position.z+humeTable.z};
        const point = moveWithCollisions(from,{x:-sign*4,z:0},...walk);
        assert.ok(Math.abs(point.x-obstacle.center.x) >= half + playerRadius - 1e-6);
      }
      assert.deepEqual(notes.map(n=>n.note),[1,2,1,-2,1,2,1]);
      const cue = model.group.getObjectByName('Ivory');
      const red = model.group.getObjectByName('Red');
      const shutter = model.group.getObjectByName('Brass shutter');
      const eye = new Vector3(pose.x-anchor.position.x,node.layout.eyeHeight,pose.z-anchor.position.z);
      for (const t of [model.hold,model.hold+1.65]) {
        model.sample(t);
        group.updateMatrixWorld(true);
        for (const ball of [red,cue]) {
          const centre = ball.localToWorld(new Vector3(0,.094,0));
          const ray = new Raycaster(eye,centre.sub(eye).normalize());
          const hit = ray.intersectObjects([ball,shutter,group.children[0]])[0];
          assert.equal(hit.object.name,t===model.hold ? shutter.name : ball.name);
        }
      }
      // A rail or slab built a few millimetres too high can hide the baize.
      const top = new Raycaster(new Vector3(.6,1,humeTable.z-.36),new Vector3(0,-1,0));
      const cloth = top.intersectObject(group.children[0])[0];
      const colour = new Color().fromBufferAttribute(cloth.object.geometry.attributes.color,cloth.face.a);
      assert.ok(colour.g > 3*colour.r);
      for (let i=0;i<4;i++) {
        const contact = (i+.5)*model.duration/4;
        model.sample(contact);
        assert.ok(Math.abs(red.position.x-cue.position.x-.188) < 1e-6);
        assert.equal(shutter.position.y > .98,i === 2);
        model.sample(contact+.15);
        assert.equal(red.position.x > .15,i%2 === 0);
        assert.equal(cue.position.x < -.15,i%2 === 1);
      }
    }
    const clock = createInstrumentPlayback(model);
    const events = [];
    const cue = guidedInstrumentTiming[id];
    clock.restart(cue.delay,cue.wait);
    for (let i=0;i<=20*60;i++) {
      clock.tick(i/60,false);
      const event = model.sample(clock.time,clock.consumePrevious());
      if (event) events.push(i/60);
    }
    assert.equal(events.length,notes.length);
    if (optics) assert.equal(group.getObjectByName('Near door').position.y,group.getObjectByName('Door').position.y);
    else assert.ok(Math.abs(events[music ? 11 : 4] - (music ? 12.75 : 11.43)) < .025);
    assert.equal(clock.phase(),'finished');
    clock.restart();
    clock.tick(0,false);
    clock.tick(.1,false);
    clock.act(false);
    clock.tick(30,false);
    assert.equal(clock.time,.1);
    clock.act(false);
    clock.suspend();
    clock.tick(40,false);
    assert.equal(clock.time,.1);
    for (let i=1;i<200;i++) clock.tick(40+i*.1,false);
    assert.equal(clock.phase(),'waiting');
    assert.equal(clock.time,model.hold);
    clock.act(false);
    assert.equal(clock.phase(),'released');
    clock.restart();
    for (const still of model.steps) {
      clock.act(true);
      clock.tick(100+still,true);
      assert.equal(clock.time,still);
      if (still===model.hold) assert.equal(clock.phase(),'waiting');
    }
    assert.equal(clock.phase(),'finished');
    model.dispose();
  }
  // The Camus relief is a separate destination on the same wall as
  // Stuck's painting. Check its full arc, including the descending walk.
  const hall = getMuseumRuntimeHallNode(camus.hallId);
  const {bounds,playerRadius,obstacleColliders,wallColliders,spatialCells,supplementalExhibits} = hall.layout;
  const artwork = supplementalExhibits.find(e=>e.id === camus.id);
  const wall = wallColliders.find(w=>w.id.endsWith('partition-4-west'));
  assert.ok(isValidMuseumPosition(camus.pose,playerRadius,bounds,[...wallColliders,...obstacleColliders],spatialCells));
  assert.equal(target(hall,camus.pose)?.supplementalExhibitId,camus.id);
  assert.equal(target(hall,{...camus.pose,yaw:0})?.exhibitId,'camus');
  assert.equal(artwork.rotationY,Math.PI);
  const relief = makeSisyphus();
  const stone = relief.group.getObjectByName('Stone'), figure = relief.group.getObjectByName('Sisyphus');
  const initial = stone.position.clone();
  const fullArc = new Box3();
  for (let i=0;i<=Math.ceil(relief.duration*30);i++) {
    relief.sample(i/30);
    fullArc.expandByObject(relief.group,true);
  }
  const face = wall.center.z-wall.size.depth/2;
  const inset = face - (artwork.position.z-camusRelief.z);
  assert.ok(inset+fullArc.min.z >= 0 && inset+fullArc.max.z < playerRadius-.05);
  assert.ok(artwork.position.x-camusRelief.x-fullArc.max.x > wall.center.x-wall.size.width/2);
  assert.ok(camusRelief.x+fullArc.min.x > artwork.collider.size.width/2);
  relief.sample(6);
  const crest = stone.position.y;
  assert.ok(crest > initial.y+.65 && stone.rotation.z < -5);
  relief.sample(6.7);
  assert.ok(crest > stone.position.y && stone.position.y > initial.y);
  relief.sample(7.5);
  assert.ok(stone.position.distanceTo(initial)<1e-7 && figure.position.x>0);
  relief.sample(10.77);
  assert.ok(figure.position.x<initial.x && figure.scale.x<0);
  relief.sample(relief.duration);
  assert.ok(stone.position.y>initial.y+.18 && figure.scale.x>0);
  relief.dispose();
  await checkMuseumRidge(data,component);
  console.log('Museum instruments passed: 7 arrivals, '+guided+' original viewpoints plus Gallery 04, both optical faces, two matching projections, four collisions, twelve notes, the return of Sisyphus, three crossings and the hidden kiln.');
} finally {
  await server.close();
}
