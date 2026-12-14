import assert from 'node:assert/strict';
import {Box3, Color, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3} from 'three';
import {createServer} from 'vite';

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
  const {dreamRelief, musicBoxX, MUSEUM_CAMUS_VISIT: camus, camusRelief, rawlsRelief, museumInstrumentPose} = await data('museumInstrumentGeometry');
  const {getMuseumRuntimeHallNode} = await data('museumBuildingRuntime');
  const {resolveMuseumInteractionTargetAtPose: target} = await component('museumInteractionTarget');
  const {isValidMuseumPosition, moveWithCollisions, nearestInteractableItem} = await component('museumMovement');
  const {makeDream} = await component('museumInstrumentDream');
  const {makeBilliards, makeMusicBox} = await component('museumInstrumentMechanisms');
  const {makeSisyphus} = await component('museumInstrumentSisyphus');
  const {makeVeil} = await component('museumInstrumentVeil');
  assert.deepEqual(visits.map(v => v.id), [
    'china-zhuangzi-butterfly-dream','hume-causation-billiard-table','husserl-time-consciousness',
    'rawls-original-position',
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
    }
  }
  let guided = 0;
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
      guided++;
    }
    for (const item of supplementalExhibits) {
      assert.equal(target(node,item.viewpoint)?.supplementalExhibitId,item.id);
      guided++;
    }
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
    const music = node.publicGalleryNumber === 21;
    const model = music ? makeMusicBox() : makeBilliards();
    if (music) model.group.position.x = musicBoxX;
    const box = new Box3();
    const notes = [];
    for (let i=0;i<=Math.ceil(model.duration*60);i++) {
      const t = i/60;
      const note = model.sample(t,t-1/60);
      if (note) notes.push({t,note});
      box.expandByObject(model.group);
    }
    // Stay inside the existing collider and leave the art rectangle free.
    const {width,depth} = anchor.collider.size;
    assert.ok(box.min.x >= -width/2 && box.max.x <= width/2);
    assert.ok(box.min.z >= -depth/2 && box.max.z <= depth/2);
    const media = anchor.mediaMount;
    if (music) {
      assert.ok(box.min.x > media.width/2+.09);
      assert.equal(notes.length,12);
      assert.deepEqual(notes.slice(0,6).map(n=>n.note),notes.slice(6).map(n=>n.note));
      assert.ok(notes[5].t - notes[4].t < .5 && notes[11].t - notes[10].t > 1.8);
    } else {
      assert.ok(box.max.y < media.position[1]-media.height/2-.065);
      const cue = model.group.getObjectByName('Ivory');
      const red = model.group.getObjectByName('Red');
      const shutter = model.group.getObjectByName('Brass shutter');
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
  console.log('Museum instruments passed: 5 arrivals, '+guided+' original viewpoints, both optical faces, four collisions, twelve notes, the return of Sisyphus and three crossings.');
} finally {
  await server.close();
}
