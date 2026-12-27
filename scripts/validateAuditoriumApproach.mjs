import assert from 'node:assert/strict';
import {Box3, Ray, Triangle, Vector3} from 'three';

// A hit on the permanent screen alone would miss a disappearing object
// between the screen and the eye. Check whole triangles, including instances
// and faces whose vertices lie on opposite sides of the doorway.
function checkEmpty(volumes, details) {
  const tri = new Triangle();
  for (const {name, geometry, matrix} of details) {
    const box = geometry.boundingBox.clone().applyMatrix4(matrix);
    if (!volumes.some(v => v.intersectsBox(box))) continue;
    const index = geometry.index.array;
    for (let i = 0; i < index.length; i += 3) {
      tri.setFromAttributeAndIndices(geometry.attributes.position, index[i], index[i+1], index[i+2]);
      tri.a.applyMatrix4(matrix);
      tri.b.applyMatrix4(matrix);
      tri.c.applyMatrix4(matrix);
      if (volumes.some(v => v.intersectsTriangle(tri))) {
        assert.fail(`${name} triangle ${i/3} enters the visible vestibule (first vertex ${tri.a.toArray()})`);
      }
    }
  }
}

export async function validateAuditoriumApproach({component, foyer, hall, house, models, valid}) {
  const {canSeeHouse,behindScreen} = await component('auditorium/foyer');
  const {advanceMuseumArcadeMotion: move, createMuseumArcadeMotionState, clampFrameDelta,
    MUSEUM_FAST_WALK_SPEED: speed, MUSEUM_SLIDE_CAMERA_DROP: drop} = await component('museumMovement');
  const {museumPointToWorld: world, museumPointFromWorld: local} = await component('museumWorldTransform');
  const {eyeHeight, bounds} = foyer.layout;
  // The live integrator applies gravity after displacement. At the longest
  // movement step the eye rises higher than a continuous ballistic arc.
  const input = {forward: 1, strafe: 0, walkingSpeed: speed, slideRequested: false, jumpRequested: true};
  const dt = clampFrameDelta(1);
  let jump = move(createMuseumArcadeMotionState(), input, dt);
  for (let i = 0; i < 100 && jump.state.verticalVelocity > 0; i++) {
    jump = move(jump.state, {...input, jumpRequested: false}, dt);
  }
  assert(jump.cameraOffset > 0 && jump.state.verticalVelocity <= 0, 'Jump failed to reach its apex');
  const eyes = [eyeHeight - drop, eyeHeight, eyeHeight + jump.cameraOffset];
  const vestibule = models.find(m => m.name === 'Vestibule');
  const details = models.filter(m => m !== vestibule);
  // Verify whole boxes against the actual opaque partition. Every ray
  // to a corner of a rejected object must hit timber before the object.
  const corner=new Vector3(), sight=new Ray();
  let maskedCorners=0;
  for(const {geometry,matrix} of details){
    const box=geometry.boundingBox.clone().applyMatrix4(matrix);
    for(const [u,v] of [[7.6,28.6],[7.6,25.9],[5.15,23.74],[4.17,23.74],[2.41,22.1],[0,21.2]]){
      if(!behindScreen(box,u,v,eyeHeight))continue;
      sight.origin.set(u,eyeHeight,v);
      for(const x of [box.min.x,box.max.x]) for(const y of [box.min.y,box.max.y]) for(const z of [box.min.z,box.max.z]){
        corner.set(x,y,z);
        sight.direction.subVectors(corner,sight.origin).normalize();
        assert(vestibule.hits(sight,corner.distanceTo(sight.origin)),'Unmasked house corner culled');
        maskedCorners++;
      }
    }
  }
  assert(maskedCorners>1000,'The solid screen never masked the house');
  console.log('Checked',maskedCorners,'occluded corners on the walk to the stalls.');
  const door = foyer.entrances.find(e => e.id === 'auditorium');
  const lintel = foyer.architectureWalls.find(w => w.openingId === foyer.id + ':' + door.id);
  const left = house.door - lintel.size.width / 2, right = house.door + lintel.size.width / 2;
  const seam = house.halfLength, outer = seam + lintel.size.depth / 2;
  const reachable = (u, v) => valid(foyer, local(foyer, world(hall, {x: v, z: -u})));

  // Section through soundLock, in metres. The opening stays narrow until
  // the inner jamb. Beyond it the sign over the door is shielded by the
  // lintel even from the lowest sliding eye. Allow for upward rays until
  // the underside of the ceiling, then stop inside the permanent lining.
  const jamb = seam - .47, sign = jamb - .06, screen = house.screen + .185;
  const signEdge = house.opening + .52, wall = 13.6, ceiling = 4.115, floor = -.005;
  const close = seam + .5;
  const high = lintel.bottom + (lintel.bottom - eyes[0]) * (jamb - sign) / (close - jamb);
  checkEmpty([
    new Box3(new Vector3(left, floor, jamb), new Vector3(right, lintel.bottom, seam)),
    new Box3(new Vector3(signEdge, floor, sign), new Vector3(wall, high, jamb)),
    new Box3(new Vector3(signEdge, floor, screen), new Vector3(wall, ceiling, sign)),
  ], details);

  const ray = new Ray(), target = new Vector3();
  let rays = 0, views = 0;
  function inspect(u, v, visible) {
    assert(reachable(u, v), `Unreachable approach at ${u}, ${v}`);
    const where = `from foyer (u=${u}, v=${v})`;
    assert.equal(canSeeHouse(u, v), visible, 'Unexpected auditorium detail ' + where);
    const before = rays;
    let seen = false;
    for (const eye of eyes) for (const x of [left+.002, left+.07, left+.4, house.door, right-.002]) {
      const entrance = x + (u - x) * (outer - jamb) / (v - jamb);
      if (entrance <= left || entrance >= right) continue;
      for (const y of [.01, .97, eyeHeight, 2.48, lintel.bottom-.002]) {
        ray.origin.set(u, eye, v);
        ray.direction.subVectors(target.set(x, y, jamb), ray.origin).normalize();
        const d = ray.direction;
        if (visible) {
          if (!vestibule.hits(ray, foyer.layout.cameraFar) && details.some(m => m.hits(ray, foyer.layout.cameraFar))) {
            seen = true;
          }
        } else {
          const far = Math.min((screen-v)/d.z, d.x > 0 ? (wall-u)/d.x : Infinity,
            d.y > 0 ? (ceiling-eye)/d.y : d.y < 0 ? (floor-eye)/d.y : Infinity);
          assert(vestibule.hits(ray, far), `Open view past the vestibule ${where} at eye ${eye} through ${x}, ${y}`);
          rays++;
        }
      }
    }
    if (visible) assert(seen, 'No exposed auditorium geometry ' + where);
    else assert(rays > before, 'No rays entered the doorway ' + where);
    views++;
  }

  // At each depth, look along the inner jamb from the most oblique
  // reachable culled position. The line must still end on the screen,
  // with room to spare for the direction sign beside the turning passage.
  const step = .05, extent = house.door + door.position.z - bounds.minZ;
  for (let i = 0; i * step <= bounds.maxX - door.position.x; i++) {
    const v = seam + i * step;
    for (let j = Math.floor((extent - left) / step); j >= 0; j--) {
      const u = left + j * step;
      const atScreen = left - (u - left) * (jamb - screen) / (v - jamb);
      const masked = v >= close && atScreen >= signEdge;
      // Once a sightline is safe, so is every less oblique one. Cast
      // against the actual lining every half metre as a separate check.
      if (masked && i % 10) break;
      if (canSeeHouse(u, v) || !reachable(u, v)) continue;
      assert(masked, `Culled view around the jamb from ${u}, ${v}`);
      inspect(u, v, false);
      break;
    }
  }
  // Negative controls protect the approach from drawing the full room.
  // Positive controls must see real house triangles, including across the shop.
  const start = local(hall, world(foyer, foyer.layout.spawn));
  inspect(-start.z, start.x, false);
  inspect(4.9, seam + .6, false);
  inspect(house.door, seam + 6, false);
  inspect(10.7, seam + 11.4, false);
  inspect(6.5, seam + .5, true);
  inspect(house.door, seam + 1.8, true);
  inspect(10.7, seam + 5.5, true);
  inspect(12.45, seam + 7.4, true);
  console.log(`Checked auditorium cutoffs across ${views} foyer views and ${rays} masked rays.`);
}
