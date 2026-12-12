import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {createServer} from 'vite';

const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {watch: null, middlewareMode: true, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true, include: []},
});
const load = module => server.ssrLoadModule('/src/' + module);
const data = name => load('data/museum/' + name + '.ts');
const component = name => load('components/MuseumGallery/' + name);
const near = (x,y) => assert(Math.abs(x-y)<.00001, `${x} != ${y}`);
try {
  // The physical walk layout resolves its mode once, on initial import.
  const {museumCollectionStudy} = await data('museumCoherentPilot');
  for (const search of ['', '?ref=visitor', '?museumLamps=collection', '?museumProof=coherent', '?museumProof=coherent&museumLamps=collection']) {
    assert.equal(museumCollectionStudy(search), true, search);
  }
  for (const search of ['?museumProof=legacy', '?museumProof=legacy&museumLamps=collection', '?museumProof=coherent&museumLamps=original', '?museumLamps=track']) {
    assert.equal(museumCollectionStudy(search), false, search);
  }
  globalThis.window = {location:{search:''}};
  assert(museumCollectionStudy());
  const {gallery02StudyPack, gallery02Focused} = await component('gallery02LampStudy.ts');
  assert(gallery02Focused());
  assert.equal(gallery02StudyPack('mediterranean-beginnings-classical'), 'track-g01');
  assert.equal(gallery02StudyPack('hellenistic-roman-ways'), 'track');
  const {MUSEUM_ATRIUM: roof} = await data('museumEntranceAtrium');
  const {MUSEUM_CIRCULATION_NODES: places} = await data('museumBuildingRuntime');
  const node = places.find(p => p.kind === 'entrance');
  const {layout} = node;
  const {MUSEUM_GRAND_ENTRANCE_FRONT_DESK: desk, MUSEUM_GRAND_ENTRANCE_PILASTER_SYSTEM: order,
    MUSEUM_GRAND_ENTRANCE_WELCOME_COMPOSITION: welcome} = await data('museumGrandEntranceFurnishings');
  near(node.entrances.find(e => e.id==='through-route').position.z,roof.galleryZ);
  near(desk.center.z - roof.auditoriumZ,roof.galleryZ - desk.center.z);
  near(welcome.centerlineZ,desk.center.z);
  const piers = order.placements.filter(p => p.role==='welcome-frame');
  assert.equal(piers.length,2);
  near((piers[0].z + piers[1].z)/2,desk.center.z);
  const kiosk = layout.obstacleColliders.find(c => c.kind==='visitor-map-kiosk');
  assert(kiosk.center.z - desk.center.z > 10);
  assert.deepEqual(layout.obstacleColliders.filter(c => c.kind==='reception-desk'),[desk]);
  assert(layout.wallColliders.some(w => w.center.x===-20 && Math.abs(roof.auditoriumZ-w.center.z)<w.size.width/2-2.2));
  const {makeAtriumRoof} = await component('museumAtriumRoof.ts');
  const {makeAuditoriumDoors, makeReceptionDesk, makeThreshold} = await component('museumAtriumJoinery.ts');
  const {elevations, makeAtriumElevation} = await component('museumAtriumWalls.ts');
  const ceiling = makeAtriumRoof();
  assert(ceiling.boundingBox.min.y > layout.spatialCells[0].ceilingHeight);
  assert(ceiling.boundingBox.max.y > roof.peak - .1);
  const counter = makeReceptionDesk();
  near(counter.boundingBox.max.x,desk.size.width/2);
  near(counter.boundingBox.max.z,desk.size.depth/2);
  near(counter.boundingBox.max.y,desk.height);
  const doors = makeAuditoriumDoors();
  assert(doors.boundingBox.max.z + .02 + .08 < layout.playerRadius);
  const portal = makeThreshold(false);
  const walls = elevations.map(makeAtriumElevation);
  for (const geo of [ceiling,doors,counter,portal,...walls]) {
    for (const attr of Object.values(geo.attributes)) assert(attr.array.every(Number.isFinite));
    assert(geo.index.array.every(i=>i<geo.attributes.position.count));
    geo.dispose();
  }
  const {MUSEUM_ROUTE_INLAY: inlay} = await data('museumRouteInlay');
  const {createMuseumInlayBatches} = await component('MuseumRouteInlay.tsx');
  const path = inlay.main.segments;
  let corners = 0;
  for (const {layer,segments} of createMuseumInlayBatches('main')) {
    const half = layer === 'border' ? .15 : .085;
    // Each incoming piece must continue to the outside edge. The next
    // starts flush with that edge, leaving neither a notch nor overlap.
    for (let i=1;i<path.length;i++) {
      const a=path[i-1], b=path[i];
      const ax=Math.sign(Math.round(a.to.x-a.from.x)), az=Math.sign(Math.round(a.to.z-a.from.z));
      const bx=Math.sign(Math.round(b.to.x-b.from.x)), bz=Math.sign(Math.round(b.to.z-b.from.z));
      if (ax*bx+az*bz!==0) continue;
      near(a.to.x,b.from.x);
      near(a.to.z,b.from.z);
      const end=new Vector3(.5,0,0).applyMatrix4(segments[i-1].matrix);
      const start=new Vector3(-.5,0,0).applyMatrix4(segments[i].matrix);
      near(end.x,a.to.x+ax*half);
      near(end.z,a.to.z+az*half);
      near(start.x,b.from.x+bx*half);
      near(start.z,b.from.z+bz*half);
      if (a.ownerNodeId===node.id) corners++;
    }
  }
  assert.equal(corners,4,'Both entrance elbows must join at both widths');
  console.log('Atrium passed. Desk and collider aligned, auditorium closed, roof and wall buffers finite, main inlay joined.');
} finally {
  delete globalThis.window;
  await server.close();
}
