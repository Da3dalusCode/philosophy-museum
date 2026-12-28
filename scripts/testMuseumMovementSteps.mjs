import assert from 'node:assert/strict';
import {createServer} from 'vite';

const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {watch: null, middlewareMode: true, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true},
});
const component = name => server.ssrLoadModule('/src/components/MuseumGallery/' + name + '.ts');
const near = (a, b) => assert(Math.abs(a - b) < 1e-7, `${a} ≠ ${b}`);

try {
  globalThis.window = {location: {search: ''}};
  const {MUSEUM_RUNTIME_NODES: nodes, getMuseumNodeConnections, getMuseumRuntimeNode} =
    await server.ssrLoadModule('/src/data/museum/museumBuildingRuntime.ts');
  const {advanceMuseumPlayerFrame, circleIntersectsCollider, createMuseumArcadeMotionState, MUSEUM_STANDARD_WALK_SPEED: walk,
    MUSEUM_FAST_WALK_SPEED: fast} = await component('museumMovement');
  const {createMuseumInputState, museumHallEntryReadinessKey} = await component('museumRuntime');
  const {advanceMuseumPhysicalFrame} = await component('museumHallTransitions');
  const {advanceMuseumFloorWalk, planMuseumFloorWalk} = await component('museumFloorWalk');
  const {museumPointToWorld} = await component('museumWorldTransform');
  const entrance = nodes.find(node => node.kind === 'entrance');
  const start = {...entrance.layout.spawn, yaw: Math.PI / 2};

  function frame(pose, rawDelta, keys, options = {}) {
    let result;
    const input = Object.assign(options.input ?? createMuseumInputState(), keys);
    const {definition = entrance, readyHallEntryKeys = new Set()} = options;
    const motion = advanceMuseumPlayerFrame({
      previous: createMuseumArcadeMotionState(), input, pose, zoom: 1, continuing: true,
      floorStep: () => undefined, rawDelta, ...options,
      move(step, delta) {
        assert(!result || result.kind === 'moved', 'Advanced past a doorway in the old room');
        assert(delta >= 0 && delta <= .05);
        result = advanceMuseumPhysicalFrame({definition, pose, input: step, rawDelta: delta, readyHallEntryKeys});
        pose.x = result.pose.x;
        pose.z = result.pose.z;
        return result.kind === 'moved';
      },
    });
    return {result, motion, input};
  }

  // Keep the same input object, motion and continuation flag as the live rig.
  function drive(pose) {
    const input = {...createMuseumInputState(), forward: 1, walkingSpeed: fast};
    let previous = createMuseumArcadeMotionState(), continuing = false;
    return (delta, keys = {}) => {
      const {motion} = frame(pose, delta, keys, {input, previous, continuing});
      previous = motion.state;
      continuing = Boolean(motion.forward || motion.strafe || motion.active || input.turn);
      return motion;
    };
  }

  for (const fps of [120, 60, 30, 20, 15, 10, 8, 5, 4]) {
    for (const walkingSpeed of [walk, fast]) {
      const pose = {...start};
      const input = {...createMuseumInputState(), forward: 1, walkingSpeed};
      for (let i = 0; i < fps; i++) frame(pose, 1 / fps, {}, {input});
      near(start.x - pose.x, walkingSpeed);
      near(pose.z, start.z);
    }
  }

  // The lobby sprint missed a stop after a 983 ms stall. On the return to
  // the kiosk two stalls were separated by one short frame. Also test a pair
  // with no intervening frame to sample a key release.
  const canStop = distance => {
    // A stop 19 cm ahead must still be within the 1.2 m arrival radius.
    assert(distance > 0 && Math.abs(distance - .19) < 1.2, `Moved ${distance} m in one frame`);
  };
  for (const fps of [30, 60, 120]) {
    for (const gaps of [[.9827], [.4928, .0086, .4911], [.5, .5]]) {
      const p = {...start}, step = drive(p);
      for (let i = 0; i < 4; i++) step(1 / fps);
      near(start.x - p.x, 4 * fast / fps);
      for (const gap of gaps) {
        const from = p.x;
        step(gap);
        canStop(from - p.x);
      }
      const end = p.x;
      step(1 / fps);
      near(end - p.x, fast / fps);
      step(.5, {forward: 0});
      near(end - p.x, fast / fps);
      step(10, {forward: 1});
      near(end - p.x, fast / fps + fast * .05);
    }
  }

  // Both steady and uneven low frame rates should sustain a full sprint.
  for (const cadence of [[.25], [.05, .2]]) {
    const p = {...start}, step = drive(p);
    for (let i = 0; i < 4; i++) step(cadence[i % cadence.length]);
    const cruise = p.x;
    for (let i = 0; i < 4; i++) for (const dt of cadence) step(dt);
    near(cruise - p.x, fast);
    step(.5, {forward: 0});
    step(10, {forward: -1});
    const restart = p.x;
    step(.5);
    canStop(p.x - restart);
  }

  const interrupted = {...start}, arcadeStep = drive(interrupted);
  arcadeStep(1 / 60);
  const lowered = arcadeStep(.4928, {slideRequested: true, lookX: 100});
  assert.equal(lowered.state.mode, 'sliding');
  arcadeStep(.0086);
  const cancelled = arcadeStep(.4911, {forward: 0, jumpRequested: true});
  assert.equal(cancelled.state.mode, 'jumping');
  assert(cancelled.state.momentumRemaining > 0);
  for (let i = 0; i < 60; i++) arcadeStep(1 / 60);
  assert.equal(arcadeStep(1 / 60).state.mode, 'grounded');
  near(interrupted.yaw, start.yaw - .235);

  const pose = {...start};
  const {input, motion} = frame(pose, .2, {forward: 1, turn: 1, lookX: 200, lookY: -100, jumpRequested: true}, {zoom: 2});
  near(pose.yaw, start.yaw - (.2 * 1.85 + .47) / 2);
  near(pose.pitch, start.pitch + .21 / 2);
  assert(!input.jumpRequested && !input.lookX && !input.lookY);
  // Four normal frames should trace the same turn and jump as one slow one.
  const reference = {...start};
  let previous = createMuseumArcadeMotionState();
  for (let i = 0; i < 4; i++) {
    const keys = i ? {} : {lookX: 200, lookY: -100, jumpRequested: true};
    previous = frame(reference, .05, {forward: 1, turn: 1, ...keys}, {previous, zoom: 2}).motion.state;
  }
  assert.deepEqual(motion.state, previous);
  assert.deepEqual(pose, reference);
  // Pressing slide during the last moments of a slide must not queue another.
  const sliding = {...start};
  let slide = frame(sliding, .2, {forward: 1, slideRequested: true});
  for (let i = 0; i < 2; i++) slide = frame(sliding, .2, {}, {previous: slide.motion.state});
  near(slide.motion.state.slideElapsed, .6);
  slide = frame(sliding, .2, {forward: 1, slideRequested: true}, {previous: slide.motion.state});
  assert.equal(slide.motion.state.mode, 'grounded');
  assert(!slide.input.slideRequested);
  for (const [elapsed, continuing, expected] of [[10, false, .05], [10, true, .25], [NaN, true, 0], [-1, true, 0]]) {
    const p = {...start};
    frame(p, elapsed, {forward: 1}, {continuing});
    near(start.x - p.x, walk * expected);
  }

  const destination = {x: start.x - 4.73, z: start.z + .8};
  const floor = planMuseumFloorWalk(entrance, start, {...museumPointToWorld(entrance, destination), y: 0});
  assert(floor);
  const walking = {...start};
  for (let i = 0; i < 12; i++) {
    frame(walking, .2, {}, {floorStep: dt => advanceMuseumFloorWalk(floor, walking, fast, dt)});
    assert(walking.x >= destination.x - 1e-7);
  }
  assert(Math.hypot(walking.x - destination.x, walking.z - destination.z) <= .012);

  // Real reception fixture and all live doorway planes in both directions.
  const desk = entrance.layout.obstacleColliders.find(collider => collider.kind === 'reception-desk');
  const visitor = {...start, x: desk.center.x + 2, z: desk.center.z};
  for (let i = 0; i < 4; i++) frame(visitor, .2, {walkingSpeed: fast, forward: 1});
  assert(visitor.x > desk.center.x && visitor.x < desk.center.x + 2);
  assert(!circleIntersectsCollider(visitor, entrance.layout.playerRadius, desk));
  let crossings = 0, gates = 0;
  for (const source of nodes) for (const link of getMuseumNodeConnections(source.id)) {
    const target = getMuseumRuntimeNode(link.targetNodeId);
    const {position, inwardNormal: n} = source.entrances.find(e => e.id === link.localEntranceId);
    const from = {x: position.x + .4 * n.x, z: position.z + .4 * n.z, yaw: Math.atan2(n.x, n.z), pitch: 0};
    const readyHallEntryKeys = new Set();
    if (target.publicHallId) {
      const blocked = frame(from, .2, {forward: 1}, {definition: source}).result;
      assert.equal(blocked.reason, 'unready', link.id);
      assert((from.x - position.x) * n.x + (from.z - position.z) * n.z > 0);
      readyHallEntryKeys.add(museumHallEntryReadinessKey(target.publicHallId, link.targetEntranceId));
      gates++;
    }
    const {result} = frame(from, .2, {forward: 1}, {definition: source, readyHallEntryKeys});
    assert.equal(result.kind, 'transition', link.id);
    assert.equal(result.transition.connection.id, link.id);
    const before = museumPointToWorld(source, from);
    const after = museumPointToWorld(target, result.transition.arrival);
    near(before.x, after.x);
    near(before.z, after.z);
    crossings++;
  }
  assert(crossings && gates);
  console.log(`Movement passed from 4 to 120 fps, including stalls, turn, jump, slide, idle, floor walk, desk, ${crossings} crossings and ${gates} readiness stops.`);
} finally {
  await server.close();
}
