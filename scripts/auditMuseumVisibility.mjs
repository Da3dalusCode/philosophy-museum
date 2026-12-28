// CPU only. Run with node scripts/auditMuseumVisibility.mjs from the project root.
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {Box3, BoxGeometry, Frustum, InstancedMesh, Matrix4, MeshBasicMaterial, PerspectiveCamera, Scene, Vector3} from 'three';

const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {middlewareMode: true, watch: null, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true, include: []},
});
try {
  const {MUSEUM_CIRCULATION_NODES, MUSEUM_PERMANENT_STRUCTURAL_HALLS, MUSEUM_RUNTIME_NODES, MUSEUM_DIRECTED_CONNECTIONS} =
    await server.ssrLoadModule('/src/data/museum/museumBuildingRuntime.ts');
  const {museumWorldWallPlane, museumWallWorldFootprint} = await server.ssrLoadModule('/src/data/museum/museumWallGeometry.ts');
  const {auditoriumId, house, museumFloorLevel} = await server.ssrLoadModule('/src/data/museum/museumAuditorium.ts');
  const {MuseumWallOcclusion, installMuseumVisibility} = await server.ssrLoadModule('/src/components/MuseumGallery/museumVisibility.ts');
  const structure = [...MUSEUM_CIRCULATION_NODES, ...MUSEUM_PERMANENT_STRUCTURAL_HALLS.map(({definition}) => definition)];
  const walls = structure.flatMap(({worldTransform, architectureWalls}) =>
    (architectureWalls ?? []).map(wall => museumWorldWallPlane(worldTransform, wall)));
  const camera = new PerspectiveCamera(66, 1920/1002, .08, 260);
  const occlusion = new MuseumWallOcclusion();
  const frustum = new Frustum(), viewProjection = new Matrix4();
  const box = new Box3(), vertex = new Vector3();
  // Reuse the hint even after the camera and box move. A stale blocker
  // must never change a decision, including when clipped out of view.
  const hint = {world: box};
  const shots = [];
  function world({x, z}, {x: ox, z: oz, yaw}) {
    return {x: ox + Math.cos(yaw) * x + Math.sin(yaw) * z, z: oz - Math.sin(yaw) * x + Math.cos(yaw) * z};
  }
  for (const crossing of MUSEUM_DIRECTED_CONNECTIONS) {
    const node = MUSEUM_RUNTIME_NODES.find(n => n.id === crossing.sourceNodeId);
    const entrance = node.entrances.find(e => e.id === crossing.localEntranceId);
    const w = node.worldTransform, {position, inwardNormal} = entrance;
    for (const step of [.01, .4, 1.75, 4.5]) {
      const p = world({x: position.x + inwardNormal.x * step, z: position.z + inwardNormal.z * step}, w);
      shots.push({id: crossing.id, ...p, yaw: Math.atan2(inwardNormal.x, inwardNormal.z) + w.yaw});
    }
  }
  for (const node of MUSEUM_RUNTIME_NODES) {
    for (const cell of node.layout.spatialCells) {
      const {minX, maxX, minZ, maxZ} = cell.bounds;
      const p = world({x: (minX+maxX)/2, z: (minZ+maxZ)/2}, node.worldTransform);
      shots.push({id: cell.id, ...p, yaw: node.worldTransform.yaw});
    }
  }
  // Independently project the eight corners of each rejected box back onto
  // the actual wall centerline. One wall must cover all eight with room to spare.
  function covers({coordinate, normal, tangent, start, end, top, bottom}, eye, bounds) {
    const signed = coordinate - normal.x * eye.x - normal.z * eye.z;
    const along = tangent.x * eye.x + tangent.z * eye.z;
    for (let corner = 0; corner < 8; corner++) {
      const dx = ((corner & 1) ? bounds.max.x : bounds.min.x) - eye.x;
      const dy = ((corner & 2) ? bounds.max.y : bounds.min.y) - eye.y;
      const dz = ((corner & 4) ? bounds.max.z : bounds.min.z) - eye.z;
      const t = signed / (normal.x * dx + normal.z * dz);
      if (!(t > 0 && t < 1)) return false;
      const u = along + t * (tangent.x * dx + tangent.z * dz);
      const v = eye.y + t * dy;
      if (!(u > start + .0099 && u < end - .0099 && v > bottom + .0099 && v < top - .0099)) return false;
    }
    return true;
  }
  let total = 0, hidden = 0, splitHidden = 0, testedViews = 0;
  const probe = new Box3();
  let seed = 1;
  const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (const p of shots) for (const y of [1.1, 1.7, 2.35]) {
    const eye = camera.position.set(p.x, y, p.z);
    camera.rotation.set(next() - .5, p.yaw, 0, 'YXZ');
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    occlusion.update(camera, testedViews % 2 ? frustum : undefined);
    testedViews++;
    for (let i = 0; i < 130; i++) {
      const radius = i < 30 ? next() * 20 : next() * 220, angle = next() * Math.PI * 2;
      const x = eye.x + radius * Math.cos(angle), z = eye.z + radius * Math.sin(angle);
      const dx = next() ** 2 * 20, dz = next() ** 2 * 20;
      const y = next() * 5.9, dy = next() ** 2 * 4;
      box.min.set(x - dx, y - dy, z - dz); box.max.set(x + dx, y + dy, z + dz);
      total++;
      const rejected = occlusion.hides(box, hint);
      assert.equal(rejected, occlusion.hides(box), 'A prior frame changed the decision');
      if (rejected) {
        hidden++;
        if (!walls.some(wall => covers(wall, eye, box))) assert.fail(JSON.stringify({p, eye, box}));
      } else if (frustum.intersectsBox(box) && occlusion.hidesParts(box, frustum)) {
        splitHidden++;
        // Project the corners, edge and face midpoints, and the centre
        // independently. A visible gap anywhere must preserve the draw.
        for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const c of [-1, 0, 1]) {
          probe.min.set(x + a * dx, y + b * dy, z + c * dz);
          probe.max.copy(probe.min);
          if (frustum.containsPoint(probe.min) && !walls.some(wall => covers(wall, eye, probe)))
            assert.fail(JSON.stringify({p, eye, box, probe}));
        }
      }
    }
  }
  // The camera descends below the rest of the museum. At these heights
  // walls starting at zero cannot occlude the galleries beyond the room.
  const auditorium = structure.find(node => node.id === auditoriumId);
  const retaining = auditorium.architectureWalls.filter(w => w.bottom < 0);
  assert.equal(retaining.length, 3);
  for (const wall of retaining) {
    const collider = auditorium.layout.wallColliders.find(w => w.id === wall.id);
    assert(collider, wall.id + ' has no matching perimeter collider');
    assert.notEqual(collider.center.x, house.halfLength, 'Retaining wall on the shared entrance');
    assert.equal(collider.bottom ?? 0, 0);
    assert.deepEqual(wall, {...collider, bottom: house.bowl, height: house.height - house.bowl});
  }
  const exterior = structure.filter(node => node !== auditorium).flatMap(({worldTransform, architectureWalls}) =>
    (architectureWalls ?? []).map(wall => {
      const bottom = wall.bottom ?? 0;
      return new Box3().setFromPoints(museumWallWorldFootprint(worldTransform, wall).flatMap(({x, z}) =>
        [new Vector3(x, bottom, z), new Vector3(x, bottom + wall.height, z)]));
    }));
  const belowGrade = {};
  for (const [label, x, yaw] of [
    ['towardStage', 0, Math.PI/2], ['acrossStalls', 0, Math.PI], ['fromStage', house.lecternV, -Math.PI/2],
  ]) {
    const point = {x, z: 0}, p = world(point, auditorium.worldTransform);
    const floor = museumFloorLevel(auditoriumId, point, true);
    const eye = camera.position.set(p.x, floor + auditorium.layout.eyeHeight, p.z);
    assert(eye.y < 0);
    camera.rotation.set(0, yaw + auditorium.worldTransform.yaw, 0, 'YXZ');
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    occlusion.update(camera, frustum);
    const candidates = exterior.filter(bounds => frustum.intersectsBox(bounds));
    const rejected = candidates.filter(bounds => occlusion.hides(bounds));
    assert(rejected.length > 0, label + ' lost below-grade occlusion');
    for (const bounds of rejected) assert(walls.some(wall => covers(wall, eye, bounds)), label + ' false rejection');
    belowGrade[label] = {inFrustum: candidates.length, hidden: rejected.length};
  }
  // At the bottom of the rake a view towards the foyer passes under
  // the ordinary wall test. Only the complete, shut room can mask it.
  const {AuditoriumDoors} = await server.ssrLoadModule('/src/components/MuseumGallery/auditorium/doors.ts');
  const doors = new AuditoriumDoors();
  const {worldTransform: origin} = auditorium;
  assert.equal(origin.yaw, 0);
  assert.deepEqual(auditorium.entrances.map(e => e.id), ['foyer']);
  camera.position.set(origin.x, -1.7, origin.z);
  camera.rotation.set(0, -Math.PI/2, 0, 'YXZ');
  camera.updateMatrixWorld();
  const foyer = new Box3().setFromCenterAndSize(
    new Vector3(origin.x + 31, 1, origin.z - house.door), new Vector3(1, 2, 1));
  const threshold = foyer.clone();
  threshold.min.x = origin.x + house.halfLength - .1;
  const aisle = foyer.clone().translate(new Vector3(-27, -2, 0));
  function blockedFromHouse(expected) {
    occlusion.update(camera, undefined, doors);
    assert.equal(occlusion.hides(foyer, hint), expected, 'Foyer visibility with ' + doors.status + ' doors');
    assert(!occlusion.hides(threshold), 'Batch overlaps the shared doorway');
    assert(!occlusion.hides(aisle), 'Interior aisle belongs to the room');
  }
  occlusion.update(camera);
  assert(!occlusion.hides(foyer), 'Missing door signal must leave the foyer eligible');
  blockedFromHouse(true);
  doors.enter();
  doors.step(house.door, house.halfLength + 1, 1.7, .05, true, false);
  assert(doors.offset > 0 && doors.offset < .1);
  blockedFromHouse(false);
  doors.reset();
  blockedFromHouse(true);
  camera.position.set(origin.x + house.halfLength - 2, 1.7, origin.z - house.door);
  camera.updateMatrixWorld();
  occlusion.update(camera, undefined, doors);
  assert(!occlusion.hides(foyer), 'A visitor at the exit can see through the doorway as it opens');

  // Focused doorway, wall edge and near-clip tests.
  const door = [-1, 1].map(side => ({normal:{x:0,z:1},tangent:{x:1,z:0},coordinate:-5,
    start: side < 0 ? -5 : 1, end: side < 0 ? -1 : 5, bottom:0,top:5.8,thickness:.2}));
  const culler = new MuseumWallOcclusion(door);
  camera.position.set(0, 1.7, 0); camera.rotation.set(0,0,0); camera.updateMatrixWorld(); culler.update(camera);
  const doorHint = {world: box};
  const blocked = (x, y = 1.7, z = -10) => {
    box.setFromCenterAndSize(vertex.set(x, y, z), new Vector3(.2, .2, .2));
    return culler.hides(box, doorHint);
  };
  assert.equal(blocked(0), false);
  assert.equal(blocked(2), false);
  assert.equal(blocked(3), true);
  assert.equal(blocked(-3), true);
  assert.equal(blocked(3, 11), false);
  assert.equal(blocked(3, 1.7, -5), false);
  frustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  box.min.set(-4, 1, -10.1);
  box.max.set(4, 2, -9.9);
  const original = box.clone();
  const overlap = new MuseumWallOcclusion([{...door[0], end: .4}, {...door[1], start: -.4, coordinate: -6}]);
  overlap.update(camera, frustum);
  assert(!overlap.hides(box), 'Neither wall alone covers both ends');
  assert(overlap.hidesParts(box, frustum), 'The two overlapping walls cover the entire box');
  assert(!culler.hidesParts(box, frustum), 'A gap through the middle must preserve both ends');
  assert(box.equals(original), 'Splitting must not mutate the world bounds');
  assert.equal(blocked(3), true);
  camera.position.z = -4.9; camera.updateMatrixWorld(); culler.update(camera);
  assert.equal(blocked(3), false);

  // Two pieces flank a clear sightline. Their union spans the entire view.
  // Use open space beyond the building so the frustum is the only blocker.
  const scene = new Scene();
  camera.position.set(1000, 1.7, 1000);
  camera.updateMatrixWorld();
  const uninstall = installMuseumVisibility(scene, camera);
  const pair = new InstancedMesh(new BoxGeometry(), new MeshBasicMaterial(), 2);
  scene.add(pair);
  pair.position.copy(camera.position);
  function place(x) {
    pair.setMatrixAt(0, new Matrix4().makeTranslation(-20, 0, -4));
    pair.setMatrixAt(1, new Matrix4().makeTranslation(x, 0, -4));
    pair.instanceMatrix.needsUpdate = true;
    pair.computeBoundingBox();
  }
  function check(visible) {
    scene.updateMatrixWorld();
    scene.onBeforeRender(null, scene, camera);
    assert.equal(pair.visible, visible);
    scene.onAfterRender(null, scene, camera);
    assert.equal(pair.visible, true, 'Restore the entire batch for picking');
  }
  place(20);
  check(true); // Unknown batches keep the coarse visibility test.
  for (const key of ['museumPrimaryStructureInstanceIds', 'museumInstanceIds', 'museumWallResourcePilot']) {
    pair.userData = {[key]: true};
    check(false);
    pair.position.x += 20;
    check(true);
    pair.position.x -= 20;
    check(false);
    place(0);
    check(true);
    place(20);
    check(false);
    pair.castShadow = true;
    check(true);
    pair.castShadow = false;
  }
  uninstall();
  check(true);
  pair.geometry.dispose();
  pair.material.dispose();
  pair.dispose();
  assert(hidden > 0 && hidden < total);
  assert(splitHidden > 0 && splitHidden + hidden < total);
  console.log({walls: walls.length, directedCrossings: MUSEUM_DIRECTED_CONNECTIONS.length, testedViews, total, hidden, splitHidden, belowGrade});
} finally {
  await server.close();
}
