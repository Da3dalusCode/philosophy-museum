import assert from 'node:assert/strict';
import {DoubleSide, Line3, Mesh, Raycaster, Triangle, Vector3} from 'three';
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
  const {MUSEUM_RUNTIME_NODES: places, museumRuntimePointToWorld, getMuseumHallDefinition} = await data('museumBuildingRuntime');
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
  const portalWalls = layout.wallColliders.filter(w => w.center.x===-20 && w.size.depth < 1);
  const door = node.entrances.find(e=>e.id==='auditorium');
  near(door.position.z,roof.auditoriumZ);
  near(door.transitionBounds.size.depth,4);
  // The auditorium and Gallery 01 share one edge of the entrance cell.
  // A second slot on that edge must not open a strip behind the solid wall.
  const {isValidMuseumPosition} = await component('museumMovement.ts');
  near(layout.bounds.minX,door.position.x - .6);
  assert(!isValidMuseumPosition({x:-20.72,z:0},layout.playerRadius,layout.bounds,
    [...layout.wallColliders,...layout.obstacleColliders],layout.spatialCells), 'Walkable behind the east wall');
  const lintel = node.architectureWalls.find(w=>w.openingId===node.id+':auditorium');
  near(lintel.bottom,3.2);
  near(lintel.size.width,4);
  assert(portalWalls.every(w=>Math.abs(door.position.z-w.center.z)>=w.size.width/2+2-1e-6));
  for(const side of [-1,1]) assert(portalWalls.some(w=>
    Math.abs(w.center.z-side*w.size.width/2-door.position.z-side*2)<1e-6),'Missing auditorium jamb');
  const {makeAtriumRoof, makeAtriumGlazing} = await component('museumAtriumRoof.ts');
  const {makeAuditoriumDoors, makeAuditoriumRunner, makeListeningStation, makeReceptionDesk, makeThreshold} =
    await component('museumAtriumJoinery.ts');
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
  const eastIndex = elevations.findIndex(e => e.wall === 'east');
  const east = elevations[eastIndex];
  const station = makeListeningStation();
  const envelope = station.boundingBox.clone();
  for (const corner of [envelope.min,envelope.max]) {
    corner.multiplyScalar(.54).add(new Vector3(-roof.listeningZ,roof.listeningY-2.17*.54,roof.stationStandOff));
  }
  const {screenHousing} = await component('auditorium/doorJoinery.ts');
  const frame = screenHousing();
  const screen = frame.boundingBox.clone().translate(new Vector3(-roof.screenZ,roof.screenY,roof.stationStandOff));
  assert(screen.min.x > 12.58+.3 && screen.max.x < -roof.auditoriumZ-2.72);
  assert(envelope.min.x > -roof.auditoriumZ+2.72 && !screen.intersectsBox(envelope));
  assert(screen.min.y > .55 && screen.max.y < 4 && screen.max.x-screen.min.x > 5);
  assert(screen.max.z+.08 < layout.playerRadius);
  frame.dispose();
  const triangle = new Triangle(), wall = walls[eastIndex], indices = wall.index.array;
  for (let i=0;i<indices.length;i+=3) {
    triangle.setFromAttributeAndIndices(wall.attributes.position,indices[i],indices[i+1],indices[i+2]);
    assert(!envelope.intersectsTriangle(triangle), 'East wall fixture overlaps the listening station');
    assert(!screen.intersectsTriangle(triangle), 'East wall fixture overlaps the auditorium screen');
  }

  // Pick the actual stone runner from a visitor's eye on the approach.
  const {planMuseumFloorWalk} = await component('museumFloorWalk.ts');
  const runner = new Mesh(makeAuditoriumRunner());
  runner.material.side = DoubleSide;
  runner.position.set(east.x,0,door.position.z);
  runner.rotation.y = east.yaw;
  runner.updateMatrixWorld();
  const eye = new Vector3(-13.5,layout.eyeHeight,door.position.z);
  const aim = new Vector3(door.arrivalPose.x,0,door.arrivalPose.z);
  const [hit] = new Raycaster(eye,aim.sub(eye).normalize()).intersectObject(runner);
  assert(hit && hit.point.y > 0 && hit.point.y <= .01, 'Runner is outside the entrance floor tolerance');
  const destination = {...museumRuntimePointToWorld(node,hit.point),y:hit.point.y};
  assert(planMuseumFloorWalk(node,eye,destination), 'Cannot click the runner toward the auditorium');
  runner.material.dispose();
  const glass = makeAtriumGlazing();
  near(glass.boundingBox.min.y, roof.spring);
  near(glass.boundingBox.max.x, roof.radius);
  const {directSun} = await component('museumDaylight.ts');
  let clear = 0;
  for (let x=-20;x<=20;x+=.25) for (let z=-28;z<=28;z+=.25) {
    const transmission = directSun(x,z);
    assert(transmission >= 0 && transmission <= 1);
    if (Math.hypot(x - roof.spring*roof.sunSlope,z + roof.spring*roof.sunSlope)>roof.radius+.5) near(transmission,0);
    if (transmission > .75) clear++;
  }
  assert(clear > 1000, 'Insufficient sunlit floor beneath the aperture');
  const {makeArmillaryGeometry} = await component('museumArmillaryGeometry.ts');
  const instrument = makeArmillaryGeometry();
  // Each moving assembly turns about the same centre. A sphere about
  // this pivot bounds the entire sweep, including the tilted rotor.
  const point = new Vector3();
  for (const part of [instrument.carriage,instrument.rotor]) {
    const p = part.attributes.position;
    for (let i=0;i<p.count;i++) {
      const radius = point.fromBufferAttribute(p,i).length();
      assert(roof.armillaryHeight - radius > layout.eyeHeight + 1);
      assert(roof.armillaryHeight + radius < roof.soffit);
    }
  }
  const {makeReceptionObjects} = await component('museumReceptionObjects.ts');
  const papers = makeReceptionObjects();
  near(papers.boundingBox.min.y,0);
  for (const p of [papers.boundingBox.min, papers.boundingBox.max]) {
    assert(Math.abs(p.x)<desk.size.width/2 && Math.abs(p.z)<desk.size.depth/2, 'Objects overhang reception');
  }
  const {MUSEUM_ATRIUM_PLANTS: placements} = await data('museumAtriumPlants');
  const {makeAtriumPlant} = await component('museumAtriumPlantGeometry.ts');
  const plants = [makeAtriumPlant(137), makeAtriumPlant(721)];
  assert.deepEqual(layout.obstacleColliders.filter(c=>c.kind==='planter'),placements);
  for (const {attributes:{position,uv,blade}} of plants) {
    assert.equal(position.count,blade.count);
    for (let i=0;i<position.count;i++) {
      if (uv.getX(i)<=1) {
        near(blade.getZ(i),0);
        assert(Math.hypot(position.getX(i),position.getZ(i))<=placements[0].size.width/2);
      }
      assert(blade.getZ(i)>=0 && blade.getZ(i)<=1.1);
    }
  }
  const {museumAtriumDetailsResident} = await data('museumTextureBudget');
  assert.deepEqual(places.filter(p=>museumAtriumDetailsResident(p.id)).map(p=>p.id).sort(),
    [node.id,'hall:mediterranean-beginnings-classical','place:grand-auditorium'].sort());
  for (const geo of [ceiling,glass,doors,station,runner.geometry,counter,portal,...walls,...Object.values(instrument),papers,...plants]) {
    for (const attr of Object.values(geo.attributes)) assert(attr.array.every(Number.isFinite));
    assert(geo.index.array.every(i=>i<geo.attributes.position.count));
    geo.dispose();
  }
  const {MUSEUM_ROUTE_INLAY: inlay} = await data('museumRouteInlay');
  const {createMuseumInlayBatches} = await component('MuseumRouteInlay.tsx');
  const path = inlay.main.segments;
  const local = ({x,z}) => new Vector3(x,0,z);
  const routes = [...path,...inlay.crosscut.segments].map(({from,to})=>new Line3(local(from),local(to)));
  const {galleryPlants} = await data('museumGalleryPlants');
  const {makeGalleryPlant} = await component('museumGalleryFoliage.ts');
  const {galleryHangings, designs} = await data('museumGalleryTextiles');
  const {hangingGeometry} = await component('MuseumGalleryTextiles.tsx');
  const radii = new Map(), weaves = new Set();
  let crossroads = 0;
  for (const room of places.filter(p => p === node || p.publicHallId)) {
    const furnishings = room === node ? placements : galleryPlants(room.publicHallId);
    const obstacles = room.layout.obstacleColliders.filter(c=>c.kind==='planter');
    assert(furnishings.length, 'Missing planting in '+room.id);
    assert.deepEqual(obstacles,furnishings);
    assert.equal(new Set(obstacles.map(o=>o.id)).size, obstacles.length);
    const hall = room.publicHallId && getMuseumHallDefinition(room.publicHallId);
    const hub = hall?.entrances.find(e=>e.id===room.routePortals.entry)?.inwardNormal.x;
    if (hall) {
      assert.equal(new Set(furnishings.map(o=>o.species)).size, furnishings.length, 'Duplicate species in '+room.id);
      if (hub) crossroads++;
      const panels = galleryHangings(hall);
      assert.equal(panels.length,hub ? 4 : 2);
      weaves.add(panels[0].design);
      for (const {x,z,width,yaw,top,height} of panels) {
        // Include the finials. Both supports must land on solid wall.
        for (const side of [-1,1]) {
          const end = (width/2+.13)*side;
          const px = x+end*Math.cos(yaw), pz = z-end*Math.sin(yaw);
          assert(room.layout.wallColliders.some(w =>
            Math.abs(px-w.center.x)<=w.size.width/2+.001 && Math.abs(pz-w.center.z)<=w.size.depth/2+.001
            && top < w.height && top-height > .8), 'Unbacked fabric in '+room.id);
        }
      }
      const {textile,contact} = hangingGeometry(hall);
      for (const geo of [textile,contact]) {
        for (const attr of Object.values(geo.attributes)) {
          assert.equal(attr.count,geo.attributes.position.count);
          assert(attr.array.every(Number.isFinite));
        }
        geo.dispose();
      }
    }
    for (const {id,center,size,species} of furnishings) {
      const world = local(museumRuntimePointToWorld(room,center));
      const clearance = Math.hypot(size.width,size.depth)/2 + room.layout.playerRadius;
      for (const line of routes) {
        const gap = world.distanceTo(line.closestPointToPoint(world,true,point));
        assert(gap > clearance + .15, id+' obstructs the inlay');
      }
      if (room === node) continue;
      if (!radii.has(species)) {
        const mesh = makeGalleryPlant(species);
        const {position,blade,uv} = mesh.attributes;
        let radius = 0;
        for (const attr of Object.values(mesh.attributes)) assert(attr.array.every(Number.isFinite));
        assert.equal(blade.count,position.count);
        for (let i=0;i<position.count;i++) {
          const r = Math.hypot(position.getX(i),position.getZ(i));
          if (uv.getX(i)<=1) {
            near(blade.getZ(i),0);
            assert(r<=size.width/2+.00001, 'Vessel outside collider '+species);
          }
          radius = Math.max(radius,r);
        }
        radii.set(species,radius+.01);
        mesh.dispose();
      }
      const radius = radii.get(species);
      for (const wall of room.layout.wallColliders) {
        const dx = Math.max(0,Math.abs(center.x-wall.center.x)-wall.size.width/2);
        const dz = Math.max(0,Math.abs(center.z-wall.center.z)-wall.size.depth/2);
        assert(Math.hypot(dx,dz)>radius, 'Foliage against wall '+id);
      }
      if (hub) {
        // Off-route visitors cut across the central aisle and turn between
        // the short baffles. Keep the entire fan of paths into each bay open.
        const clear = Math.max(Math.abs(center.x),Math.abs(center.z)) - 10;
        assert(clear > radius + room.layout.playerRadius, 'Blocked side approach '+id);
      }
      for (const exhibit of [...room.layout.exhibits,...(room.layout.supplementalExhibits ?? [])]) {
        const sight = new Line3(local(exhibit.viewpoint),local(exhibit.position));
        const pot = local(center);
        assert(pot.distanceTo(sight.closestPointToPoint(pot,true,point)) > 1, id+' obscures '+exhibit.id);
      }
    }
  }
  assert.equal(crossroads,7);
  assert.equal(radii.size,5);
  assert.deepEqual(weaves,new Set(designs));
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
  console.log('Atrium passed. Desk objects, glazing, sunlight, armillary clearance, planter bounds, texture residency, auditorium and main inlay verified.');
} finally {
  delete globalThis.window;
  await server.close();
}
