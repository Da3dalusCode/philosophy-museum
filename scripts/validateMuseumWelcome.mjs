import assert from 'node:assert/strict';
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
  const {MUSEUM_RUNTIME_NODES: nodes, getMuseumRuntimeHallNode} = await data('museumBuildingRuntime');
  const {resolveMuseumInteractionTargetAtPose: resolve} = await component('museumInteractionTarget');
  const {isValidMuseumPosition} = await component('museumMovement');
  const {MUSEUM_HALLS: halls} = await server.ssrLoadModule('/src/data/museumCatalog.ts');
  const {galleryLabels} = await data('museumMapLabels');
  const {getMuseumPublicGalleryNumber} = await data('museumPublicRoute');
  const {museumRouteViewpoint} = await component('museumExhibitArrival');
  const {readingList, readingShelves, shelfForFurniture, MUSEUM_READING_QUESTIONS: questions,
    MUSEUM_MEANING_VISITS: meaning, MUSEUM_INSTRUMENT_VISITS: mechanisms} = await data('museumVisitGuide');
  const {shopRounds, shopIslands, MUSEUM_BOOKSHOP_TABLE: table, readingTable} = await data('museumBookshop');
  const entrance = nodes.find(n => n.kind === 'entrance');
  const {MUSEUM_ORIENTATION_MODEL: model, MUSEUM_ORIENTATION_SIGN: sign} = await data('museumOrientationCourt');
  const {MUSEUM_GRAND_ENTRANCE_FRONT_DESK: desk} = await data('museumGrandEntranceFurnishings');

  function checkPose(node, pose) {
    const {bounds, playerRadius, obstacleColliders, wallColliders, spatialCells} = node.layout;
    assert(isValidMuseumPosition(pose,playerRadius,bounds,[...obstacleColliders,...wallColliders],spatialCells),
      'Invalid arrival in ' + node.id + ' at ' + JSON.stringify(pose));
    return resolve(node,pose);
  }
  function approach(furniture,dx,dz) {
    const {center, id} = furniture;
    const pose = {x:center.x+dx, z:center.z+dz, yaw:Math.atan2(dx,dz), pitch:0};
    const interaction = checkPose(entrance,pose);
    assert.equal(interaction?.furnishingId,id, id + ' from ' + [dx,dz]);
    assert.notEqual(resolve(entrance,{...pose,yaw:pose.yaw+Math.PI})?.furnishingId,id);
  }
  for (const item of [model,table]) {
    for (const sign of [1,-1]) {
      approach(item,sign*(item.size.width/2+.78),0);
      approach(item,0,sign*(item.size.depth/2+.8));
    }
  }
  approach(desk,2,0);
  approach(sign,0,-1.5);
  approach(readingTable,0,3.45);
  for (const item of [...shopRounds, ...shopIslands]) {
    approach(item,0,1.85);
    const shelf = readingShelves[shelfForFurniture(item.id)];
    assert(shelf && shelf.books.length >= 2);
  }
  assert.equal(readingShelves[shelfForFurniture(shopRounds[0].id)].name, 'Film & TV');
  assert.equal(readingShelves[shelfForFurniture(shopRounds[1].id)].name, 'Games & worlds');
  assert.equal(new Set(readingList.map(b=>b.id)).size,readingList.length);
  for (const book of readingList) {
    assert(book.title && book.author);
    if (book.url) {
      assert.equal(new URL(book.url).protocol,'https:');
      assert(book.note && !questions[book.id]);
      continue;
    }
    assert(questions[book.id], book.id);
    const hall = halls.find(h=>h.exhibits.some(e=>e.entityId===book.id));
    assert(hall, book.id);
    const entry = hall.exhibits.find(e=>e.entityId===book.id);
    assert.equal(entry.entityKind,'philosopher');
    const node = getMuseumRuntimeHallNode(hall.id);
    const pose = museumRouteViewpoint(node.layout,entry.id);
    assert.equal(checkPose(node,pose)?.exhibitId,entry.id,'Book arrival for ' + book.id);
  }
  assert.equal(galleryLabels.length,halls.length);
  let total = 0, croppedBefore = 0, moved = 0;
  for (const hall of halls) {
    const label = galleryLabels[getMuseumPublicGalleryNumber(hall.id)-1];
    assert(label?.length && label.length<=2 && label.every(line=>line.length<=13), hall.id);
    const node = getMuseumRuntimeHallNode(hall.id);
    const {layout} = node;
    for (const item of [...layout.exhibits, ...layout.supplementalExhibits ?? []]) {
      const pose = museumRouteViewpoint(layout,item.id);
      const hit = checkPose(node,pose);
      assert.equal(hit?.exhibitId ?? hit?.supplementalExhibitId,item.id);
      const backing = item.scene?.objectBounds.find(b=>b.id.endsWith('-backing'));
      const front = item.label?.position[2] ?? (backing ? backing.center.z + backing.size.depth/2 + .017 : 0);
      const top = item.label ? item.label.position[1]+item.label.height/2 : item.scene.footprint.height;
      const clearance = p => {
        const span = (p.x-item.position.x)*Math.sin(p.yaw)+(p.z-item.position.z)*Math.cos(p.yaw)-front;
        return p.pitch + layout.cameraFov * Math.PI / 360 - Math.atan2(top-layout.eyeHeight,span);
      };
      if (clearance(item.viewpoint)<0) croppedBefore++;
      if (Math.hypot(pose.x-item.viewpoint.x,pose.z-item.viewpoint.z)>.01) moved++;
      assert(clearance(pose) > .06, 'Title outside arrival frame for ' + item.id);
      total++;
    }
  }
  console.log(total, 'arrivals checked,', moved, 'moved back,', croppedBefore, 'previously cropped upper edges.');
  for (const stop of [...meaning, ...mechanisms]) {
    const node = getMuseumRuntimeHallNode(stop.hallId);
    const anchor = node.layout.supplementalExhibits.find(e => e.id === stop.id);
    assert.equal(checkPose(node,stop.pose ?? museumRouteViewpoint(node.layout,anchor.id))?.supplementalExhibitId,stop.id);
  }
  console.log('Museum welcome passed.', readingList.length, 'books,', halls.length, 'map labels,',
    meaning.length+mechanisms.length, 'trail stops and entrance approaches.');
} finally {
  delete globalThis.window;
  await server.close();
}
