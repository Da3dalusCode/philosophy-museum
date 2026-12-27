import assert from 'node:assert/strict';
import {Ray, Raycaster, Vector3} from 'three';

const point = (u, v, auditoriumStorey) => ({x: v, z: -u, yaw: 0, pitch: 0, auditoriumStorey});
const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
const describe = p => `level ${p.auditoriumStorey ?? 0} at (${(-p.z).toFixed(3)}, ${p.x.toFixed(3)})`;

/** Follow one visitor up both flights, to every box and back. Coordinates in
 * the test itinerary are independent of the rendering and collision plans.
 * The caller supplies its worker-round-tripped mesh trees and world meshes. */
export async function validateAuditoriumTiers({data, component, hall, models, surfaces, faults, lightPath}) {
  const {house, museumFloorLevel, boxFloor} = await data('museumAuditorium');
  const {logeStars} = await component('auditorium/upperAisles');
  const {advanceMuseumPhysicalFrame: move, museumWalkColliders} = await component('museumHallTransitions');
  const {isValidMuseumPosition, MUSEUM_STANDARD_WALK_SPEED: speed, MUSEUM_MAX_MOVEMENT_SPEED: fast,
    MUSEUM_JUMP_VELOCITY: jump, MUSEUM_JUMP_GRAVITY: gravity} = await component('museumMovement');
  const {planMuseumFloorWalk: plan, advanceMuseumFloorWalk: clickStep} = await component('museumFloorWalk');
  const {museumPointToWorld: place} = await component('museumWorldTransform');
  const {playerRadius, eyeHeight, cameraFar, bounds, spatialCells} = hall.layout;
  const valid = p => isValidMuseumPosition(p, playerRadius, bounds, museumWalkColliders(hall, p), spatialCells);
  const floor = (p, smooth = false) => museumFloorLevel(hall.id, p, smooth);
  const readyHallEntryKeys = new Set();
  const sides = [-1, 1];
  const bays = [12, 7.2, 2.4, -2.4, -7.2, -12];
  const maxEye = eyeHeight + jump ** 2 / (2 * gravity);
  const decks = models.filter(m => !m.name.startsWith('Chairs / '));
  const down = new Ray(new Vector3(), new Vector3(0,-1,0));
  const up = new Ray(new Vector3(), new Vector3(0,1,0));
  let supports = 0, boxes = 0;

  function checkBody(p) {
    const tread = floor(p), eyeBase = floor(p, true);
    assert(eyeBase <= tread + 1e-6 && tread - eyeBase <= .160001, 'Eye and tread disagree ' + describe(p));
    // Use the same 10 mm tolerance as a click on a carpeted tread.
    // At an exact tread boundary, cast in the mesh's own Float32 plane.
    down.origin.set(Math.fround(-p.z), tread + .01, Math.fround(p.x));
    if (!decks.some(m => m.hits(down, .02))) faults.push('Missing tread ' + describe(p));
    // Start above the next nosing. Include any raised eye during a jump.
    up.origin.set(-p.z, tread + .17, p.x);
    const overhead = models.find(m => m.hits(up, eyeBase + maxEye - up.origin.y));
    if (overhead) faults.push(`${overhead.name} crosses the visitor at ${describe(p)}`);
    supports++;
  }

  function advance(pose, input, rawDelta) {
    const result = move({definition: hall, pose, input, rawDelta, readyHallEntryKeys});
    assert.equal(result.kind, 'moved', 'Unexpected upper doorway ' + describe(pose));
    const p = result.pose;
    assert(valid(p), 'Invalid position ' + describe(p));
    // The steepest flight rises 5.79 m over 10.05 m.
    assert(Math.abs(floor(p, true) - floor(pose, true)) <= .58 * distance(pose, p) + 1e-6,
      'Sudden elevation change ' + describe(p));
    return p;
  }

  const start = point(7.6, 23.7);
  let visitor = start;
  function walkTo(dest) {
    const length = distance(visitor, dest);
    const steps = Math.ceil(length / .09);
    const yaw = Math.atan2(visitor.x - dest.x, visitor.z - dest.z);
    for (let i = 0; i < steps; i++) {
      visitor = advance({...visitor, yaw}, {forward: 1, strafe: 0, walkingSpeed: speed}, length / steps / speed);
      checkBody(visitor);
    }
    assert(distance(visitor, dest) < 1e-6, 'Unreachable ' + describe(dest) + ' from ' + describe(visitor));
    assert.equal(visitor.auditoriumStorey, dest.auditoriumStorey, 'Wrong deck ' + describe(dest));
  }

  // Probe the middle and four edges of a 20 cm head at both speaker
  // marks. A sliver through a chair back or a post is insufficient.
  const faces = sides.flatMap(sign => {
    const u = sign * (house.lectern + .24), v = house.lecternV - .9;
    const y = floor(point(u, v)) + 1.6;
    return [[0,0], [0,-.1], [0,.1], [-.1,0], [.1,0]].map(([dx,dy]) => new Vector3(u + dx, y + dy, v));
  });
  const sight = new Ray();
  function clearView(p) {
    const eye = sight.origin.set(-p.z, floor(p, true) + eyeHeight, p.x);
    return faces.every(face => {
      sight.direction.subVectors(face, eye).normalize();
      const far = eye.distanceTo(face);
      return lightPath(sight, far).size === 0;
    });
  }
  function viewingSpot(side, v, level) {
    for (const u of [12.08, 11.95, 12.2, 12.35, 12.5, 12.65, 12.8]) {
      for (let i = 0; i <= 36; i++) {
        const p = point(side * u, v + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .10, level);
        // Allow slight movement along the aisle on either side of the mark.
        if ([0, -.05, .05].every(dx => {
          const q = {...p, x: p.x + dx};
          return valid(q) && clearView(q);
        })) return p;
      }
    }
  }
  // The entire box front below the padded rest must be opaque. Above it
  // check the unframed protective screen, including its full height
  // relative to each individual seating plinth along the rake.
  const solid = models.filter(m => m.name === 'Loge rails');
  const guard = models.filter(m => ['Loge rails', 'Loge end guards', 'Box glazing'].includes(m.name));
  const towards = new Ray();
  let guardSamples = 0;
  function checkBox(side, v, level) {
    const deck = boxFloor(v, level - 1) + house.logeRise;
    towards.direction.set(side, 0, 0);
    for (let j = -47; j <= 47; j++) {
      const z = v + j * .05;
      const base = boxFloor(z, level - 1);
      for (let i = 0; i <= 18; i++) {
        towards.origin.set(side * 10, base + .32 + i * .05, z);
        assert(solid.some(m => m.hits(towards, .66)), 'Missing solid parapet at ' + towards.origin.toArray());
      }
      towards.origin.set(side*10, base + house.logeRise + (level-1)*house.seatRiser + 1.1, z);
      assert(guard.some(m => m.hits(towards, .66)), 'Guard too low at ' + towards.origin.toArray());
      for (let i = 0; i <= 21; i++) {
        towards.origin.set(side * 10, deck + .035 + i * .05, z);
        assert(guard.some(m => m.hits(towards, .66)), 'Exposed box front at ' + towards.origin.toArray());
        guardSamples++;
      }
    }
    if (Math.abs(v) === 12) {
      towards.direction.set(0, 0, Math.sign(v));
      for (const u of [10.64, 10.85, 11.12, 11.46]) for (const y of [.11, .53, 1.03]) {
        towards.origin.set(side * u, deck + y, v);
        assert(guard.some(m => m.hits(towards, 2.48)), 'Open end of terminal box');
        guardSamples++;
      }
    }
    const [x,z] = logeStars[level - 1][5 - bays.indexOf(v)];
    assert(Math.abs(z - v) < 2);
    for (const dx of [-.05,0,.05]) {
      const mark = point(side*x,z + dx,level);
      assert(valid(mark) && clearView(mark), 'Blocked view from inlaid star ' + describe(mark));
    }
  }

  // In addition to the centre-line check, cast to both edges, brow and
  // chin from the seated eye. Reserve a 29 cm span at the cushion nose
  // and the next 45 cm forward for the knees, clear of both faces of
  // the solid handrest, its mounts and the neighbouring box partition.
  const {houseSeats} = await data('museumAuditorium');
  for (const {u, v, y, yaw, tier} of houseSeats()) {
    if (tier !== 'box') continue;
    const eye = sight.origin.set(u, y + 1.15, v);
    for (const face of faces) {
      sight.direction.subVectors(face, eye).normalize();
      assert.equal(lightPath(sight, eye.distanceTo(face)).size, 0, 'Restricted speaker view at ' + eye.toArray());
    }
    const s = Math.sin(yaw), c = Math.cos(yaw);
    sight.direction.set(-s,0,-c);
    for (const edge of [-.145, 0, .145]) {
      sight.origin.set(u+c*edge-.344*s, y+.43, v-s*edge-.344*c);
      assert(!models.some(m=>m.hits(sight,.45)), 'Insufficient legroom at ' + sight.origin.toArray());
    }
  }

  function visitSide(side, level) {
    const aisle = side * 12.53;
    const back = level === 1 ? 20.2 : 23.23;
    walkTo(point(aisle, back, level));
    for (const v of bays) {
      checkBox(side, v, level);
      const centre = point(aisle, v, level);
      walkTo(centre);
      const spot = viewingSpot(side, v, level);
      if (!spot) {
        faults.push('No standing view of both speakers in box ' + describe(centre));
        continue;
      }
      walkTo(spot);
      assert(clearView(visitor), 'Obstructed view at ' + describe(visitor));
      walkTo(centre);
      boxes++;
    }
    walkTo(point(aisle, back, level));
  }

  walkTo(point(-12.53, 23.7, 1));
  visitSide(-1, 1);
  visitSide(1, 1);
  walkTo(point(0, 20.2, 1));
  walkTo(point(0, 24.67, 1));
  walkTo(point(12.53, 24.67, 2));
  visitSide(1, 2);
  visitSide(-1, 2);
  walkTo(point(12.53, 23.23, 2));
  walkTo(point(12.53, 24.67, 2));
  walkTo(point(0, 24.67, 1));
  walkTo(point(0, 20.2, 1));
  walkTo(point(-12.53, 20.2, 1));
  walkTo(point(-12.53, 23.7, 1));
  walkTo(start);

  function barrier(from, solid) {
    const label = 'Unprotected edge ' + describe(solid);
    assert(valid(from) && !valid(solid), label);
    assert(!plan(hall, from, {...place(hall, solid), y: floor(solid)}), label);
    const yaw = Math.atan2(from.x - solid.x, from.z - solid.z);
    let pose = {...from, yaw};
    for (let i = 0; i < 6; i++) pose = advance(pose, {forward: 1, strafe: 0, walkingSpeed: fast}, .05);
    assert(distance(from, pose) <= distance(from, solid) - playerRadius + .001, label);
  }
  for (const side of sides) {
    for (const level of [1,2]) {
      const p = (u,v) => point(u * side, v, level);
      for (const v of bays) barrier(p(12.53,v), p(10.9,v));
      barrier(p(12.53,-13), p(12.53,-14.4));
      barrier(p(12.53,16), p(11.9,16));
      barrier(p(12.53,0), p(13.6,0));
    }
    barrier(point(6 * side,20.2,1), point(6 * side,18.96,1));
    barrier(point(6 * side,23.23,2), point(6 * side,22.57,2));
    barrier(point(6 * side,23.23,2), point(6 * side,23.94,2));
  }
  for (const [u,level] of [[4,1],[8,2]]) {
    for (const v of [23.94,25.4]) barrier(point(u,24.67,level), point(u,v,level));
  }

  // Cast through the actual upper meshes, including landing inlays. A hit
  // below the walkway in the same plan position must never change floors.
  const world = (p,y) => {
    const {x,z} = place(hall,p);
    return new Vector3(x,y,z);
  };
  let clicks = 0;
  function click(from, dest) {
    const label = `Upper click ${describe(from)} to ${describe(dest)}`;
    const eye = world(from, floor(from, true) + eyeHeight);
    const target = world(dest, floor(dest));
    const direction = target.clone().sub(eye).normalize();
    const [surface] = new Raycaster(eye, direction, .08, cameraFar).intersectObjects(surfaces, false);
    assert(surface && surface.point.distanceTo(target) < .05, 'Occluded ' + label);
    const walk = plan(hall, from, surface.point);
    assert(walk, 'Rejected ' + label);
    assert(!plan(hall, from, world(dest, floor(dest) + .011)), 'Accepted raised trim ' + label);
    assert(!plan(hall, from, world(dest, floor({...dest, auditoriumStorey: undefined}))), 'Clicked through ' + label);
    let pose = {...from, yaw: Math.atan2(-direction.x, -direction.z), pitch: Math.asin(direction.y)};
    for (let i = 0; i < 180; i++) {
      const input = clickStep(walk, pose, speed, 1/60);
      if (!input) break;
      pose = advance(pose, input, 1/60);
    }
    assert(distance(pose, walk.destination) <= .012, 'Stalled ' + label);
    assert.equal(pose.auditoriumStorey, dest.auditoriumStorey, label);
    clicks++;
  }
  click(point(-1.5,20.2,1), point(2.6,20.2,1));
  click(point(5.61,24.67,1), point(7.24,24.67,2));
  click(point(7.24,24.67,2), point(5.61,24.67,1));
  click(point(7.3,23.23,2), point(4,23.23,2));
  for (const side of sides) {
    const p = (v,level) => point(side * 12.53, v, level);
    click(p(23.01,2), p(21.19,2));
    for (const level of [1,2]) {
      click(p(18.64,level), p(16.1,level));
      click(p(11.3,level), p(8.2,level));
      click(p(-8.2,level), p(-11.3,level));
    }
  }
  console.log(`Both tiers tested with ${supports} tread and headroom probes, ${clicks} floor clicks and ` +
    `${boxes} walkable two-speaker views, all 24 inlaid stars and ${guardSamples} guard probes.`);
}
