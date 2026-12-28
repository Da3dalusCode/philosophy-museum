import assert from 'node:assert/strict';
import {validateAuditoriumClearance} from './validateAuditoriumClearance.mjs';
import {validateAuditoriumDoors} from './validateAuditoriumDoors.mjs';
import {validateAuditoriumApproach} from './validateAuditoriumApproach.mjs';
import {validateAuditoriumReturns} from './validateAuditoriumReturns.mjs';
import {validateAuditoriumTiers} from './validateAuditoriumTiers.mjs';
import {Box3, Group, Matrix4, Mesh, Ray, Raycaster, Triangle, Vector3} from 'three';
import {createServer} from 'vite';

const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {watch: null, middlewareMode: true, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true, include: []},
});
const data = name => server.ssrLoadModule('/src/data/museum/' + name + '.ts');
const component = name => server.ssrLoadModule('/src/components/MuseumGallery/' + name + '.ts');
const near = (a, b, label = '') => assert(Math.abs(a - b) < 1e-6, `${label} expected ${b}, got ${a}`);
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// Reuse a small tree per shared mesh. The generated strips keep adjacent
// faces close in memory. Test double-sided triangles only in candidate runs.
function meshTree(name, geometry) {
  const {position} = geometry.attributes, index = geometry.index.array;
  for (const [key, width] of [['position',3], ['color',3], ['uv',2]]) {
    const attribute = geometry.attributes[key];
    assert.equal(attribute.itemSize, width, name + ' ' + key);
    assert.equal(attribute.count, position.count, name + ' ' + key);
    assert(attribute.array.every(Number.isFinite), name + ' has non-finite ' + key);
  }
  assert(index.length && !(index.length % 3) && index.every(j => j < position.count), name + ' invalid triangles');
  const p = new Vector3(), triangle = new Triangle();
  function split(lo, hi) {
    const box = new Box3();
    if (hi - lo <= 3 * 64) {
      for (let i = lo; i < hi; i++) box.expandByPoint(p.fromBufferAttribute(position, index[i]));
      return {box, lo, hi};
    }
    const mid = 3 * Math.floor((lo + hi) / 6);
    const a = split(lo, mid), b = split(mid, hi);
    return {box: box.union(a.box).union(b.box), a, b};
  }
  const root = split(0, index.length);
  function hits(ray, far, node = root) {
    if (!ray.intersectsBox(node.box)) return false;
    if (node.a) return hits(ray, far, node.a) || hits(ray, far, node.b);
    for (let i = node.lo; i < node.hi; i += 3) {
      triangle.setFromAttributeAndIndices(position, index[i], index[i+1], index[i+2]);
      if (ray.intersectTriangle(triangle.a, triangle.b, triangle.c, false, p) &&
          p.distanceToSquared(ray.origin) <= far * far) return true;
    }
    return false;
  }
  return {box: root.box, hits};
}

// Exercise the worker's transfer list with a separate packet so the
// main-thread fallback remains available for byte-for-byte comparison.
function workerRoundTrip(source, pack, unpack) {
  const packet = structuredClone(pack(source));
  const transfer = packet.meshes.flatMap(m => Object.values(m).map(a => a.buffer));
  const bytes = transfer.reduce((n, b) => n + b.byteLength, 0);
  const sections = unpack(structuredClone(packet, {transfer}));
  assert.equal(sections.length, source.length);
  const shared = new Map();
  for (const [i, {name, geometry, copies}] of sections.entries()) {
    const original = source[i];
    assert.equal(name, original.name);
    assert.deepEqual(copies, original.copies);
    if (shared.has(original.geometry)) {
      assert(geometry === shared.get(original.geometry), name + ' lost instancing');
      continue;
    }
    shared.set(original.geometry, geometry);
    for (const [key, attribute] of Object.entries(original.geometry.attributes)) {
      assert.deepEqual(geometry.attributes[key].array, attribute.array, name + ' ' + key);
    }
    assert.deepEqual(geometry.index.array, original.geometry.index.array, name + ' indices');
    assert(geometry.boundingBox.equals(original.geometry.boundingBox), name + ' worker bounds');
    assert(geometry.boundingSphere && geometry.boundingSphere.radius > 0, name + ' missing sphere');
  }
  assert.equal(shared.size, packet.meshes.length, 'Duplicated mesh buffers in worker');
  return {sections, bytes};
}

function instances(sections, house, faults) {
  const trees = new Map(), models = [], bounds = new Box3();
  let triangles = 0;
  for (const {name, geometry, copies} of sections) {
    if (!trees.has(geometry)) trees.set(geometry, meshTree(name, geometry));
    const tree = trees.get(geometry);
    assert(!copies || copies.length, name + ' has no instances');
    for (const {x,y,z,yaw=0,size=1,light=1} of copies ?? [{x:0,y:0,z:0}]) {
      assert([x,y,z,yaw,size,light].every(Number.isFinite) && size > 0, name + ' invalid placement');
      const matrix = new Matrix4().makeRotationY(yaw).scale(new Vector3(size,size,size)).setPosition(x,y,z);
      const box = tree.box.clone().applyMatrix4(matrix);
      bounds.union(box);
      // Allow foundations beneath the rake and the shared foyer threshold.
      const {min, max} = box;
      if (min.x < -house.halfWidth || max.x > house.halfWidth ||
          min.z < -house.halfLength || max.z > house.halfLength + (name === 'Vestibule' ? .18 : 0) ||
          min.y < house.bowl - 1 || max.y > house.height || min.distanceTo(max) < .01) {
        faults.push(`${name} outside auditorium bounds [${min.toArray()}]..[${max.toArray()}]`);
      }
      const inverse = matrix.clone().invert(), local = new Ray();
      const hits = (ray, far) => ray.intersectsBox(box) && tree.hits(local.copy(ray).applyMatrix4(inverse), far / size);
      models.push({name, geometry, matrix, hits, x, y, z, yaw, size});
      triangles += geometry.index.count / 3;
    }
  }
  assert(bounds.max.y > house.height - 1 && bounds.min.y <= house.bowl, 'Missing auditorium crown or bowl');
  return {models, triangles};
}

try {
  globalThis.window = {location: {search: ''}};
  const {MUSEUM_BUILDING_MANIFEST: building} = await data('museumBuildingManifest');
  const {getMuseumRuntimeNode: node, getMuseumNodeConnections: links} = await data('museumBuildingRuntime');
  const {MUSEUM_VISITOR_MAP_NODE_PROJECTIONS: map, MUSEUM_VISITOR_MAP_EDGES: edges,
    MUSEUM_VISITOR_MAP_DOORWAYS: doors, projectMuseumVisitorMapPoint: marker,
    projectMuseumVisitorMapHeading: heading} = await data('museumVisitorMapProjection');
  const {auditoriumId, house, houseSeats, apronEdge, museumFloorLevel: floor} = await data('museumAuditorium');
  const {MUSEUM_ROUTE_INLAY: inlay} = await data('museumRouteInlay');
  const {advanceMuseumPhysicalFrame: move, museumWalkColliders} = await component('museumHallTransitions');
  const {isValidMuseumPosition, MUSEUM_STANDARD_WALK_SPEED: speed} = await component('museumMovement');
  const {museumPoseToWorld: world, museumPointToWorld: place, museumPointFromWorld: local} =
    await component('museumWorldTransform');
  const {planMuseumFloorWalk: plan, advanceMuseumFloorWalk: clickStep} = await component('museumFloorWalk');
  const {resolveMuseumInteractionTargetAtPose: interact} = await component('museumInteractionTarget');
  const {resolveMuseumHallApproachAtPose: approach, museumHallContentIsActive: active} = await component('museumRuntime');
  const {resolveMuseumHallResidencyPlan: residency} = await component('museumResidency');
  const {estimateMuseumHallTextureResidency: estimate} = await data('museumTextureBudget');
  const {MUSEUM_ATRIUM} = await data('museumEntranceAtrium');
  // Run every original open-aperture walk with the retracted leaves present.
  const {hall,foyer} = await validateAuditoriumDoors({component,house,move,plan,place,
    hall:node(auditoriumId),foyer:node(building.mainEntrance.nodeId)});
  const branch = building.nodes.find(n => n.id === hall.id);
  const mapped = map.find(n => n.id === hall.id);
  assert.equal(mapped.kind, 'auditorium');
  assert.equal(mapped.label, 'Grand Auditorium');
  assert.equal(mapped.status, 'open');
  assert.equal(mapped.fastTravelEligible, false);
  assert.equal(hall.publicHallId, undefined);
  assert.equal(hall.publicGalleryNumber, undefined);
  assert.deepEqual(mapped.labelPoint, {x: -63, y: 98});
  assert.deepEqual(mapped.cells[0].points, [
    {x: -37, y: 112}, {x: -89, y: 112}, {x: -89, y: 84}, {x: -37, y: 84},
  ]);
  assert.equal(hall.layout.spatialCells[0].ceilingHeight, 21.6);
  const room = branch.bounds;
  assert.deepEqual(room, {minX: 37, maxX: 89, minZ: -112, maxZ: -84});
  for (const other of [...building.nodes, ...building.reserves]) {
    if (other === branch) continue;
    const b = other.bounds;
    assert(b.minX >= room.maxX || b.maxX <= room.minX || b.minZ >= room.maxZ || b.maxZ <= room.minZ,
      'Auditorium overlaps ' + other.id);
    if (other.publicGalleryNumber === 1) near(b.minZ - room.maxZ, 2, 'Gallery 01 setback');
  }

  // A cul-de-sac on the physical map. Every prior seam still walks both ways.
  assert.equal(edges.length, 44);
  assert.equal(links(hall.id).length, 1);
  const first = 'mediterranean-beginnings-classical';
  assert.deepEqual(links(foyer.id).map(c => c.targetNodeId).sort(), [hall.id, 'hall:' + first].sort());
  for (const [role, route, count] of [['through-route', building.throughRoute, 37], ['crosscut', building.crosscut, 6]]) {
    const order = route.nodeOrder;
    assert.deepEqual((role === 'crosscut' ? inlay.crosscut : inlay.main).spans.map(s => s.nodeId), order);
    assert.equal(order.length, count + 1);
    assert(!order.includes(hall.id));
    assert.equal(edges.filter(e => e.routeRole === role).length, count);
    for (let i = 0; i < count; i++) {
      const a = order[i], b = order[i + 1];
      assert(edges.some(e => e.routeRole === role && e.fromNodeId === a && e.toNodeId === b), a + ' to ' + b);
      for (const [from, to] of [[a,b], [b,a]]) {
        assert(links(from).some(c => c.routeRole === role && c.targetNodeId === to), from + ' to ' + to);
      }
    }
  }
  assert.deepEqual(building.reserves.map(r => [r.id, r.bounds, r.accessible, r.boundaryWall.openingState]), [
    ['reserve:north-west-gallery', {minX: 5, maxX: 61, minZ: 84, maxZ: 112}, false, 'closed-solid-wall'],
    ['reserve:north-east-gallery', {minX: -61, maxX: -5, minZ: 84, maxZ: 112}, false, 'closed-solid-wall'],
  ]);
  const spur = edges.find(e => e.routeRole === 'entrance-link');
  assert.deepEqual([spur.fromNodeId, spur.toNodeId], [foyer.id, hall.id]);
  assert.deepEqual(spur.points, [-91,-89,-87].map(x => ({x, y: 105.6})));

  // The URL can still refer to Gallery 01 after visiting it. Crossing
  // the foyer must not promote a cached gallery back to a full visit.
  const visit = {activeNodeId: hall.id, logicalActiveHallId: first};
  assert.deepEqual(residency(visit).hallIds, []);
  assert(!active({physicalNodeId: hall.id, logicalActiveHallId: first, hallId: first}));
  const returning = residency({...visit, recentHallId: first});
  assert(returning.decodedTextureBytes - returning.persistentDecodedTextureBytes <=
    estimate(first, 'entry-resident', null).totalBytes, 'Full Gallery 01 promoted in auditorium');

  function valid(definition, point) {
    const {layout} = definition;
    return isValidMuseumPosition(point, layout.playerRadius, layout.bounds,
      museumWalkColliders(definition, point), layout.spatialCells);
  }
  const readyHallEntryKeys = new Set();
  let crossings = 0;
  function advance(definition, pose, input, rawDelta) {
    const step = move({definition, pose, input, rawDelta, readyHallEntryKeys});
    assert.notEqual(step.kind, 'blocked', definition.id + ' ' + step.reason);
    if (step.kind === 'moved') return [definition, step.pose];
    const {targetNode, arrival} = step.transition;
    const destination = definition === hall ? foyer : hall;
    assert.equal(targetNode, node(destination.id));
    const before = world(definition, step.pose), after = world(targetNode, arrival);
    near(distance(before, after), 0, 'Portal displacement');
    near(before.yaw, after.yaw);
    near(before.pitch, after.pitch);
    near(floor(definition.id, step.pose, true), floor(targetNode.id, arrival, true));
    assert(valid(destination, arrival));
    crossings++;
    return [destination, arrival];
  }

  for (const [origin, target, id, sign] of [[foyer, hall, 'auditorium', 1], [hall, foyer, 'foyer', -1]]) {
    const door = origin.entrances.find(e => e.id === id);
    const symbol = doors.find(d => d.nodeId === origin.id && d.entranceId === id);
    assert.deepEqual(door.inwardNormal, {x: sign, z: 0});
    assert.deepEqual(symbol.position, {x: -89, y: 105.6});
    assert.deepEqual(symbol.start, {x: -89, y: 105.6 + sign * 2});
    assert.deepEqual(symbol.end, {x: -89, y: 105.6 - sign * 2});
    assert.deepEqual(marker(origin.id, door.position), symbol.position);
    const pose = (depth, side) => ({x: door.position.x + sign * depth, z: door.position.z + side,
      yaw: sign * Math.PI / 2, pitch: -.13});
    near(heading(origin.id, pose(1,0).yaw), sign * 90);
    const edge = 2 - origin.layout.playerRadius;
    for (const lateral of [0, -edge + .01, edge - .01]) {
      for (let i = 0; i <= 40; i++) {
        const point = pose(i / 10, lateral);
        const where = `${origin.id} landing at depth ${i / 10}, offset ${lateral}`;
        assert(valid(origin, point), 'Blocked ' + where);
        assert(!interact(origin, point), 'Interaction intercepts ' + where);
        near(floor(origin.id, point), 0);
      }
      // Reverse the very next frame without turning or snapping to a spawn.
      const input = {forward: 1, strafe: 0, walkingSpeed: speed};
      const start = pose(.08, lateral);
      const [entered, inside] = advance(origin, start, input, .025);
      assert.equal(entered.id, target.id);
      const [returned, end] = advance(entered, inside, {...input, forward: -1}, .025);
      assert.equal(returned.id, origin.id);
      near(distance(start, end), 0);
      assert(!plan(origin, start, {...world(origin, pose(-.1, lateral)), y: 0}), 'Click crossed doorway');
    }
    for (const side of [-1,1]) {
      assert(!valid(origin, pose(0, side * (edge + .01))), 'Shoulder through jamb');
      const start = pose(.75, side * 2.6);
      assert(valid(origin, start));
      const [stopped, end] = advance(origin, start, {forward: 1, strafe: 0, walkingSpeed: speed}, .05);
      assert.equal(stopped.id, origin.id);
      assert(valid(origin, end) && distance(start, end) < speed * .05 - .01, 'Walked through wall');
    }
    assert.equal(approach(origin, pose(2,0))?.hallId, origin === foyer ? first : undefined);
  }
  const listening = {x: -17, z: MUSEUM_ATRIUM.listeningZ, yaw: Math.PI / 2, pitch: .35};
  assert(valid(foyer, listening));
  assert.equal(interact(foyer, listening)?.stop, 'listening');
  assert.equal(interact(foyer, {...listening,pitch:0})?.stop, 'listening');
  const oblique = {x:-18.2,z:-22.6,yaw:Math.atan2(1.44,2.56),pitch:0};
  assert(valid(foyer,oblique));
  assert.equal(interact(foyer,oblique)?.stop,'listening','Oblique approach to Audio Plays');
  const selector={x:-15.6,z:MUSEUM_ATRIUM.screenZ,yaw:Math.PI/2,pitch:0};
  assert(valid(foyer,selector));
  for(const z of [selector.z-2.46,selector.z,selector.z+2.46]){
    assert.equal(interact(foyer,{...selector,z})?.stop,'auditorium');
    assert(!interact(foyer,{...selector,z,yaw:-Math.PI/2})?.stop?.includes('auditorium'));
  }
  const fromLeft={...oblique,z:-20.6,yaw:Math.atan2(1.46,-4.62)};
  assert.equal(interact(foyer,fromLeft)?.stop,'auditorium','Left jamb to screen');
  assert(!interact(foyer,{...fromLeft,yaw:Math.PI/2}),'Selector covers doorway');
  assert.notEqual(interact(foyer,{...selector,x:-8})?.stop,'auditorium');
  assert.equal(interact(foyer,{...oblique,pitch:.32})?.stop,'listening');
  assert(!interact(foyer,{...oblique,yaw:Math.PI/2}),'Screen intercepts straight walk through the door');
  assert.equal(interact(foyer, {...listening, yaw: -Math.PI / 2})?.stop, 'bookshop');

  // Movement ignores decorative geometry. Test the aperture through the
  // actual triangle faces too, including triangles spanning both jambs.
  const {makeAuditoriumDoors} = await component('museumAtriumJoinery');
  const {makeAtriumElevation, elevations} = await component('museumAtriumWalls');
  const {soundLock} = await component('auditorium/foyer');
  const vestibule = soundLock();
  // The clearance box below cannot detect coincident faces just outside
  // the opening. Test both jamb planes and the soffit across the full
  // structural depth, including triangles which extend past the wall.
  const head=foyer.architectureWalls.find(w=>w.openingId===foyer.id+':auditorium');
  const half=head.size.width/2, depth=head.size.depth/2, v=house.halfLength;
  const plane=(x,y,width,height)=>new Box3(
    new Vector3(house.door+x-width,y-height,v-depth),
    new Vector3(house.door+x+width,y+height,v+depth));
  const reveals=[plane(-half,1.6,.001,1.58),plane(half,1.6,.001,1.58),plane(0,head.bottom,half-.01,.001)];
  const face=new Triangle(), trimIndices=vestibule.index.array;
  for(let i=0;i<trimIndices.length;i+=3){
    face.setFromAttributeAndIndices(vestibule.attributes.position,trimIndices[i],trimIndices[i+1],trimIndices[i+2]);
    reveals.forEach((box,j)=>assert(!box.intersectsTriangle(face),
      'Wood overlaps structural '+['left jamb','right jamb','header'][j]));
  }
  const east = makeAtriumElevation(elevations.find(e => e.wall === 'east'));
  for (const [mesh, x, z] of [[makeAuditoriumDoors(), 0, 0], [east, -MUSEUM_ATRIUM.auditoriumZ, 0],
    [vestibule, house.door, 26]]) {
    const clear = new Box3(new Vector3(x - 1.999, .01, z - 1), new Vector3(x + 1.999, 3.199, z + 1));
    const tri = new Triangle(), index = mesh.index.array;
    for (let i = 0; i < index.length; i += 3) {
      tri.setFromAttributeAndIndices(mesh.attributes.position, index[i], index[i+1], index[i+2]);
      assert(!clear.intersectsTriangle(tri), 'Finish crosses the 4 × 3.2 m doorway');
    }
    if (mesh !== vestibule) mesh.dispose();
  }

  // Work in the auditorium section (u across, v towards the foyer). Keep
  // the same visitor moving from the public entrance to the stage and back.
  const point = (u, v) => ({x: v, z: -u});
  const onBox = (u, v) => ({...point(u, v), auditoriumStorey: 1});
  function roundTrip(label, path, maxGrade) {
    const start = foyer.layout.spawn;
    let definition = foyer, pose = {...start};
    const before = crossings;
    const wayIn = [{x: -11, z: -11.5}, {x: -11, z: -21.6}].map(p => place(foyer, p));
    const targets = [...wayIn, ...path.map(([u,v]) => place(hall, point(u,v))),
      ...wayIn.toReversed(), place(foyer, start)];
    for (const target of targets) {
      const dest = local(definition, target);
      pose.yaw = Math.atan2(pose.x - dest.x, pose.z - dest.z);
      const length = distance(pose, dest);
      const frames = Math.ceil(length / .09);
      const dt = length / frames / speed;
      for (let i = 0; i < frames; i++) {
        const level = floor(definition.id, pose, true);
        [definition, pose] = advance(definition, pose, {forward: 1, strafe: 0, walkingSpeed: speed}, dt);
        const where = `${label} in ${definition.id} at (${pose.x.toFixed(2)}, ${pose.z.toFixed(2)})`;
        assert(valid(definition, pose), where);
        near(distance(place(definition, pose), target), length - (i + 1) * speed * dt, 'Obstruction ' + where);
        const eyeFloor = floor(definition.id, pose, true);
        assert(Math.abs(eyeFloor - level) <= speed * dt * maxGrade + 1e-6, 'Sudden rise ' + where);
        const tread = floor(definition.id, pose);
        assert(eyeFloor <= tread + 1e-6 && tread - eyeFloor <= .16 + 1e-6, 'Eye and tread disagree ' + where);
      }
    }
    assert.equal(crossings - before, 2, label);
    assert.equal(definition.id, foyer.id);
    near(distance(start, pose), 0, label);
  }
  const entry = [[7.6,23.7], [0,23.7]], exit = entry.toReversed();
  roundTrip('Stage front', [...entry, [0,-14.12], [7.8,-14.12], [-7.8,-14.12], [0,-14.12], ...exit], .24);
  roundTrip('Inner aisles', [...entry, [0,18.47], [6.72,18.47], [6.72,-11.55],
    [-6.72,-11.55], [-6.72,18.47], [0,18.47], ...exit], .24);
  roundTrip('Closed wings', [...entry, [0,18.47], [12.3,18.47], [12.3,-14.3], [-12.3,-14.3],
    [-12.3,18.47], [0,18.47], ...exit], .24);
  roundTrip('Rear box', [...entry, [-11.9,23.7], [-11.9,20.2], [-5.2,20.2],
    [-11.9,20.2], [-11.9,23.7], ...exit], .50);

  // Check each physical tread of the box stair against the moving eye.
  for (const [count, rise, base, at] of [
    [27, .16, 0, n => point(-1.86 - n * 8.76 / 27, 23.7)],
  ]) {
    for (let n = 0; n < count; n++) for (const fraction of [.01, .5, .99]) {
      const p = at(n + fraction);
      near(floor(hall.id, p), base + (n + 1) * rise, 'Tread ' + (n + 1));
      near(floor(hall.id, p, true), base + (n + fraction) * rise, 'Eye over tread ' + (n + 1));
    }
  }
  // No concealed ramp between the audience floor and the stage.
  for (const u of [-12.3, -11.5, 0, 11.5, 12.3]) for (let i = 0; i <= 126; i++) {
    const p = point(u, -10.1 - i / 30);
    assert(valid(hall, p), `Front aisle blocked at ${u}, ${p.x}`);
    near(floor(hall.id, p), -4.5, 'Audience floor must stay level');
    near(floor(hall.id, p, true), floor(hall.id, p));
  }

  const hit = p => ({...place(hall, p), y: floor(hall.id, p)});
  function barrier(label, start, solid, beyond) {
    assert(valid(hall, start) && !valid(hall, solid), label);
    assert(!plan(hall, start, hit(solid)), 'Clicked into ' + label);
    if (beyond) {
      assert(valid(hall, beyond), 'Invalid control point beyond ' + label);
      assert(!plan(hall, start, hit(beyond)), 'Clicked through ' + label);
    }
    let pose = {...start, yaw: Math.atan2(start.x - solid.x, start.z - solid.z), pitch: 0};
    const length = distance(start, solid), frames = Math.ceil(length / (speed * .05));
    for (let i = 0; i < frames; i++) {
      const [room, next] = advance(hall, pose, {forward: 1, strafe: 0, walkingSpeed: speed}, length / frames / speed);
      assert(room === hall && valid(hall, next), label);
      pose = next;
    }
    assert(distance(start, pose) < length - .01, 'Walked through ' + label);
  }
  barrier('screen', point(7.6,23.7), point(7.6,21.46), point(7.6,20.4));
  barrier('box rail', onBox(-6,20.2), onBox(-6,18.96), point(-6,18.47));
  barrier('exit post', point(0,18.95), point(2.43,18.95), point(4.2,18.95));
  barrier('return sign', point(-.53,23.7), point(-.53,25.48));
  barrier('backdrop', point(0,-23.64), point(0,-25.4));
  for (const side of [-1,1]) {
    const p = (u,v) => point(side * u, v);
    barrier('side wall', p(12.3,-12.8), p(13.67,-12.8));
    barrier('row', p(0,-9.6), p(1.37,-9.6), p(6.72,-9.6));
    barrier('lectern', p(0,-17.23), p(2.06,-17.23), p(3.4,-17.23));
    barrier('wing wall', p(11.5,-13.1), p(11.5,-15.6));
    barrier('stage apron', p(3.88,-13.8), p(3.88,-14.85), p(3.88,-16.1));
    barrier('curtain', p(5.8,-20), p(8.33,-20));
    assert(!valid(hall, p(10.8,-20)));
    assert(!plan(hall, p(5.8,-20), hit(p(10.8,-20))));
  }
  barrier('centre apron', point(0,-13.8), point(0,-14.85), point(0,-16.1));
  for (let cm=-1280; cm<=1280; cm+=4) {
    const u=cm/100;
    const edge=Math.abs(u)>=9.64 ? -15.6 : apronEdge(u);
    assert(!valid(hall, point(u,edge)), 'Gap in continuous stage boundary at ' + u);
    assert(!plan(hall, point(u,-13.8), hit(point(u,edge-.7))), 'Clicked through stage edge at ' + u);
  }

  const {buildHouse} = await component('auditorium/assembly');
  const {pack, unpack} = await component('auditorium/packing');
  const {houseFinish} = await component('auditorium/finish');
  const faults = [];
  const {sections, bytes} = workerRoundTrip(buildHouse(), pack, unpack);
  sections.push({name: 'Vestibule', geometry: vestibule});
  const {models, triangles} = instances(sections, house, faults);
  // Allow room for detailing over the initial 23 MiB / 2.45M triangles.
  assert(bytes < 32 * 1024 ** 2, bytes + ' bytes of worker mesh data');
  assert(triangles < 3_200_000, triangles + ' submitted triangles');
  const {guardGlass, paneName} = await component('auditorium/guards');
  const glass = guardGlass();
  assert(glass.transparent && !glass.depthWrite && glass.opacity > .04 && glass.opacity <= .09,
    'Guard infill must be visibly glazed and optically clear');
  const panes = models.filter(m => m.name === paneName);
  // Six paired fronts and one set of mitred end panes on each tier.
  const ends = panes.filter(m => m.z === 0);
  assert.equal(panes.length - ends.length, 12);
  assert.equal(ends.length, 2);
  for (const level of [0,1]) for (const side of [-1,1]) for (const sign of [-1,1]) {
    const base = level * house.upper + (sign < 0 ? 1.38 : house.box);
    for (const x of [10.42,10.52,10.58]) for (const dy of [1.2,1.8,2.07]) {
      const ray = new Ray(new Vector3(x * side, base + dy, sign * 14), new Vector3(0,0,sign));
      assert(ends.some(m => m.hits(ray, .41)), 'Open mitre beside box end at ' + ray.origin.toArray());
    }
  }
  // Raycast all structure. Include panes in physical tests, clicks, bounds
  // and worker budgets. Check light transmission separately from opaque hits.
  const lightPath = (ray, far) => {
    const blocked = new Set();
    let transmission = 1;
    for (const m of models) {
      if (!m.hits(ray, far)) continue;
      if (m.name === paneName) transmission *= 1 - glass.opacity;
      else blocked.add(m.name);
    }
    if (transmission < .84) blocked.add('Overlapping glass');
    return blocked;
  };
  // A plumb door on the raked floor used to disappear into the carpet.
  // Check both walls at the actual floor, including the change of pitch
  // by the wings. The narrow lip at 90 cm must track the same curve.
  const wood = models.filter(m => m.name === 'Stalls lining');
  const sconces = models.filter(m => m.name === 'Wall sconces');
  const fittings = [...wood, ...sconces, ...models.filter(m => m.name === 'Silk cartouches')];
  assert.equal(wood.length, 2);
  assert.equal(sconces.length, 36);
  for (const m of fittings) {
    const box = m.geometry.boundingBox.clone().applyMatrix4(m.matrix);
    assert(box.max.x <= -13.52 || box.min.x >= 13.52, m.name + ' projects inside the walking line');
  }
  for (const m of sconces) {
    near(m.y - floor(hall.id, point(m.x, m.z)), 2.083, 'Sconce above aisle');
  }
  for (const sign of [-1,1]) {
    const ray = new Ray(new Vector3(), new Vector3(sign,0,0));
    for (let j = 0; j <= 864; j++) {
      const z = -24.8 + .05*j;
      const y = floor(hall.id, point(13.25*sign,z));
      for (const dy of [.012,.907,1.45,2.55]) {
        ray.origin.set(sign*13.25,y+dy,Math.fround(z));
        assert(wood.some(m => m.hits(ray, dy === .907 ? .284 : .43)),
          'Gap in aisle joinery at ' + ray.origin.toArray());
      }
    }
  }
  const chairs = models.filter(m => m.name.startsWith('Chairs / '));
  validateAuditoriumClearance({models, chairs, paneName});
  const structure = models.filter(m => !m.name.startsWith('Chairs / '));
  const part = name => sections.find(s => s.name === name).geometry;
  // Use the same dynamic mesh, cue and colliders as the single Canvas.
  // The cloth must actually close across the speaker marks and reopen
  // completely. Neither curtain position may open a route behind the wings.
  const {withCurtain,clearOfCurtain,dropV,halfDrop} = await component('auditorium/curtain');
  const {reeve} = await component('auditorium/rigging');
  const closed = withCurtain(hall,false);
  assert.equal(withCurtain(foyer,false),foyer);
  assert.equal(withCurtain(hall,true),hall);
  assert.equal(closed.layout.obstacleColliders.length,hall.layout.obstacleColliders.length+1);
  for (const u of [0, -3.4, 3.4, -5.6, 5.6]) {
    const atTrack=point(u,dropV);
    assert(valid(hall,atTrack) && !valid(closed,atTrack));
    assert(!clearOfCurtain(atTrack,hall.layout.playerRadius));
    for (const sign of [-1,1]) {
      const start=point(u,dropV+sign*.9), dest=point(u,dropV-sign*.9);
      assert(clearOfCurtain(start,hall.layout.playerRadius));
      assert(plan(hall,start,hit(dest)), 'Open track should allow passage');
      assert(!plan(closed,start,hit(dest)), 'Closed track accepted a click through the curtain');
      let pose={...start,yaw:sign*Math.PI/2,pitch:0};
      for(let frame=0;frame<30;frame++) {
        const [room,next]=advance(closed,pose,{forward:1,strafe:0,walkingSpeed:speed},.02);
        assert(room===closed && valid(closed,next) && (next.x-dropV)*sign>=hall.layout.playerRadius);
        pose=next;
      }
    }
  }
  for (const u of [-12.3,12.3]) {
    for (const room of [closed,hall]) {
      assert(!valid(room,point(u,dropV)));
      assert(!plan(room,point(u,-12.3),hit(point(u,-23.6))));
    }
  }
  const drop=part('House curtain');
  const original=drop.attributes.position.array;
  const cue=reeve(drop);
  const version=drop.attributes.position.version;
  assert.equal(drop.attributes.raised.array,original);
  for (const t of [0,.125,.25,.5,.75,.875,1,.25,0,1]) {
    cue.move(t);
    assert.equal(drop.attributes.position.version,version,'Flight should send one scalar, not another mesh');
    const {min,max}=drop.boundingBox;
    assert(min.y>=-3.451 && max.y<=house.height, 'Flight clear of floor and roof');
    assert(min.x>=-halfDrop-.01 && max.x<=halfDrop+.01, 'Flight clear of posts');
    assert(min.z>=dropV-.302 && max.z<=dropV+.302, 'Flight clear of desks and valance');
    if (t===1) assert.deepEqual(drop.attributes.position.array,original);
    if (t===0 || t===1) {
      const face=meshTree('House curtain',drop);
      for (const u of [-6,-2.3,0,2.3,6]) for (const y of [-3.36,-1.85,.67,3.48]) {
        const ray=new Ray(new Vector3(u,y,-11),new Vector3(0,0,-1));
        assert.equal(face.hits(ray,8),t===0,'Unexpected gap or obstruction on curtain line');
      }
    }
  }
  cue.release();
  assert(!drop.hasAttribute('raised'));
  assert.equal(drop.attributes.position.array,original);

  const material = houseFinish();
  const pair = new Mesh(part('Lecterns'), material);
  const chair = chairs[0].geometry;
  chair.computeBoundingBox();
  assert(chairs.every(c => c.geometry === chair), 'Chair banks must share geometry');
  const seats = houseSeats();
  assert(seats.length >= 1200 && seats.length <= 1500, seats.length + ' seats');
  assert.equal(new Set(seats.map(s => [s.u,s.y,s.v].join(','))).size, seats.length, 'Duplicate chair');
  assert.equal(chairs.length, seats.length);
  const placed = new Map(chairs.map(c => [[c.x,c.y,c.z].join(','), c]));

  // Probe all corners of both floor shoes on every elevated chair.
  const feet = new Map(), positions = chair.attributes.position;
  near(chair.boundingBox.min.y, 0, 'Chair base');
  for (let i = 0; i < positions.count; i++) {
    const p = new Vector3().fromBufferAttribute(positions, i);
    if (Math.abs(p.y) < 1e-6) feet.set(p.toArray().join(','), p);
  }
  assert(feet.size >= 8, 'Missing chair feet');
  let supports = 0;
  const furniture = seats.map(s => {
    assert(Number.isFinite(s.u + s.y + s.v + s.yaw));
    const model = placed.get([s.u,s.y,s.v].join(','));
    assert(model && model.yaw === s.yaw && model.size === 1, 'Incorrect chair placement ' + JSON.stringify(s));
    if (s.tier === 'stalls') {
      const p = point(s.u, s.v);
      assert(!valid(hall, p), 'Unblocked orchestra seat ' + JSON.stringify(s));
      near(s.y, floor(hall.id, p), 'Chair above rake');
    } else {
      const deck = s.tier === 'box' ? 'Boxes' : 'Upper circle';
      for (const foot of feet.values()) {
        const p = foot.clone().applyMatrix4(model.matrix);
        const ray = new Ray(new Vector3(p.x, p.y + .0001, p.z), new Vector3(0,-1,0));
        if (!structure.some(m => m.name === deck && m.hits(ray, .0002))) {
          faults.push(`Unsupported ${deck} chair foot at ${p.toArray()}`);
        }
        supports++;
      }
    }
    return chair.boundingBox.clone().applyMatrix4(model.matrix);
  });
  const views = seats.map(s => ({eye: new Vector3(s.u, s.y + 1.15, s.v), tier: s.tier}));
  assert.equal(seats.filter(s => s.tier === 'box').length, 144);
  assert.equal(seats.filter(s => s.tier === 'circle').length, 144);
  for (const [u,v] of [[0,20.8],[6.72,20.8],[12.3,20.8],[-6.72,18.47],[-12.3,18.47],[-5.2,20.2],[-11.9,20.2]]) {
    const p = u<0 && v>=house.boxFront ? onBox(u,v) : point(u,v);
    assert(valid(hall, p));
    views.push({eye: new Vector3(u, floor(hall.id, p, true) + hall.layout.eyeHeight, v), tier: 'standing'});
  }
  const contact = new Vector3(), blockers = new Map();
  for (const side of [-1,1]) {
    const u = side * (house.lectern + .24), v = house.lecternV - .90;
    assert(valid(hall, point(u,v)), 'Speaker mark obstructed');
    const face = new Vector3(u, floor(hall.id, point(u,v)) + 1.6, v);
    for (const {eye, tier} of views) {
      const ray = new Ray(eye, face.clone().sub(eye).normalize());
      const range = eye.distanceTo(face);
      // Keep the conservative seat envelopes and independent Three raycast
      // from the stalls, upper circle and public standing positions.
      if (tier !== 'box') {
        const obstruction = furniture.findIndex(box => ray.intersectBox(box, contact) && eye.distanceTo(contact) < range);
        assert.equal(obstruction, -1, `Seat ${obstruction} hides speaker ${side} from ${eye.toArray()}`);
        assert(!new Raycaster(eye, ray.direction, 0, range).intersectObject(pair, false).length,
          `Lectern hides speaker ${side} from ${eye.toArray()}`);
      }
      // Include the acute side-box views and each observer's own chair.
      const hiddenBy = lightPath(ray, range);
      for (const name of hiddenBy) {
        const label = `Speaker ${side} blocked by ${name} from ${tier} positions`;
        const entry = blockers.get(label) ?? {count: 0, eye};
        entry.count++;
        blockers.set(label, entry);
      }
    }
  }
  for (const [label, {count, eye}] of blockers) {
    faults.push(`${label} (${count} blocked, first at ${eye.toArray().map(v => v.toFixed(3))})`);
  }

  // Inspect the full face down to the skirting, including the former
  // central flight and the full-height screens on either side.
  const stage = models.find(m => m.name === 'Stage');
  const flanks = models.filter(m => m.name === 'Stage flanks');
  assert.equal(flanks.length, 2);
  for (let i=-130; i<=130; i++) {
    const u=i/10, wing=Math.abs(u)>=9.7;
    const edge=wing ? -15.6 : apronEdge(u);
    for (let j=1; j<=(wing ? 41 : 10); j++) {
      const ray = new Ray(new Vector3(u,house.bowl+j*.1,edge+.62),new Vector3(0,0,-1));
      const covered = wing ? flanks.some(m=>m.hits(ray,.95)) : stage.hits(ray,.72);
      assert(covered, 'Hole in apron or wing at ' + ray.origin.toArray());
    }
  }

  // Cast from a real eye through the same triangles as the visitor. A
  // synthetic hit sampled from the height function cannot catch visual
  // surfaces that the walking solver misses, e.g. raised carpet edging.
  const group = new Group();
  group.position.set(hall.worldTransform.x, 0, hall.worldTransform.z);
  group.rotation.y = hall.worldTransform.yaw + Math.PI / 2;
  group.updateMatrixWorld();
  const surfaces = structure.map(({name, geometry, matrix}) => {
    const mesh = new Mesh(geometry, name === paneName ? glass : material);
    mesh.matrixWorld.multiplyMatrices(group.matrixWorld, matrix);
    return mesh;
  });
  function above(p, height) {
    const {x,z} = place(hall, p);
    return new Vector3(x, floor(hall.id, p, true) + height, z);
  }
  let walks = 0;
  for (const [u,v,a,b] of [
    [7.6,25,2,23.7], [0,20.1,0,15.6], [0,0,0,-5], [6.72,-6,6.72,-2.4],
    [12.3,-10.2,12.3,-13.4], [-12.3,-14.2,-12.3,-10.2], [0,-11.6,0,-13.6],
    [0,-15.6,0,-16.85], [0,-16.9,0,-20.5], [-5.2,23.7,-6.24,23.7], [-7.73,23.7,-4.93,23.7],
    [-11.6,20.3,-5.2,20.3], [-5.2,22.615,-6.24,22.615], [-5.2,24.875,-6.24,24.875],
  ]) {
    const start = u<0 && v>=house.boxFront && v<house.returnV ? onBox(u,v) : point(u,v);
    const dest = start.auditoriumStorey ? onBox(a,b) : point(a,b);
    const eye = above(start, hall.layout.eyeHeight);
    const direction = above(dest, 0).setY(floor(hall.id, dest)).sub(eye).normalize();
    const ray = new Raycaster(eye, direction, .08, hall.layout.cameraFar);
    const label = `Floor click from ${u},${v} to ${a},${b}`;
    const [surface] = ray.intersectObjects(surfaces, false);
    assert(surface && distance(surface.point, hit(dest)) < .05, label);
    assert(!plan(hall, start, {...hit(dest), y: hit(dest).y + .1}), 'Accepted non-floor hit');
    const walk = plan(hall, start, surface.point);
    if (!walk) {
      faults.push(`${label} rejected at ${(surface.point.y - hit(dest).y).toFixed(4)} m above floor`);
      continue;
    }
    let pose = {...start, yaw: Math.atan2(-direction.x, -direction.z), pitch: Math.asin(direction.y)};
    for (let i = 0; i < 300; i++) {
      const input = clickStep(walk, pose, speed, 1/60);
      if (!input) break;
      const [next, moved] = advance(hall, pose, input, 1/60);
      assert(next === hall && valid(hall, moved), label);
      pose = moved;
    }
    assert(distance(pose, walk.destination) <= .012, label);
    walks++;
  }
  // Walkable points must allow a full body radius beside the solid
  // joinery. Include the low stair rails as well as eye-height objects.
  function clearance(label, u, v, y, du, dv) {
    const p = point(u,v);
    if (!valid(hall, p)) return;
    const ray = new Raycaster(above(p, y), new Vector3(dv,0,-du), 0, hall.layout.playerRadius - .001);
    const [obstacle] = ray.intersectObjects(surfaces, false);
    if (obstacle) faults.push(`${label} at ${u},${v} clears only ${obstacle.distance.toFixed(3)} m at height ${y}`);
  }
  clearance('Rear stair rail', -6.24, 25.26, .97, 0, 1);
  clearance('Rear stair rail', -6.24, 22.2, .97, 0, -1);
  for (const u of [4.32,10.91]) clearance('Foyer sconce', u, 22.05, 1.7, 0, -1);
  for (const side of [-1,1]) {
    clearance('Proscenium column', side * 9.02, -16.68, 1.7, 0, -1);
    clearance('Backdrop trim', side * 9.12, -24.5, 1.7, 0, -1);
    clearance('Wing curtain', side * 10.15, -19.3, 1.7, -side, 0);
  }
  await validateAuditoriumTiers({data, component, hall, models, surfaces, faults, lightPath});
  await validateAuditoriumReturns({data, models});
  await validateAuditoriumApproach({component, foyer, hall, house, models, valid});
  glass.dispose();
  for (const geometry of new Set(sections.map(s => s.geometry))) geometry.dispose();
  material.dispose();
  assert.equal(faults.length, 0, faults.slice(0, 12).join('\n'));
  console.log(`Grand Auditorium passed ${crossings} crossings, four round trips, ${walks} floor clicks, ` +
    `${seats.length} chairs, ${supports} foot contacts, ${2 * views.length} speaker sightlines, ` +
    `both landings and the physical map. ${bytes} packed bytes and ${triangles} triangles.`);
} finally {
  await server.close();
}
