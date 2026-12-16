import assert from 'node:assert/strict';
import {createServer} from 'vite';

const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {watch: null, middlewareMode: true, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true, include: []},
});
const component = name => server.ssrLoadModule('/src/components/MuseumGallery/' + name + '.ts');

try {
  globalThis.window = {location: {search: ''}};
  const {MUSEUM_RUNTIME_NODES: nodes} = await server.ssrLoadModule('/src/data/museum/museumBuildingRuntime.ts');
  const {planMuseumFloorWalk: plan, advanceMuseumFloorWalk: step} = await component('museumFloorWalk');
  const {museumPointToWorld} = await component('museumWorldTransform');
  const {advanceMuseumPhysicalFrame, museumConnectionCrossed} = await component('museumHallTransitions');
  const {
    isValidMuseumPosition, advanceMuseumArcadeMotion, createMuseumArcadeMotionState, clampFrameDelta,
    MUSEUM_FAST_WALK_SPEED: fast, MUSEUM_STANDARD_WALK_SPEED: standard,
  } = await component('museumMovement');
  const hit = (node, point, y = 0) => ({...museumPointToWorld(node, point), y});
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const valid = ({layout}, point) => isValidMuseumPosition(point, layout.playerRadius, layout.bounds,
    [...layout.wallColliders, ...layout.obstacleColliders], layout.spatialCells);
  const readyHallEntryKeys = new Set();
  let walks = 0, fixtures = 0, crossings = 0;

  // Start from an actual pose in every runtime node, use the production
  // movement solver, and vary the view independently of the target bearing.
  function verifyWalk(definition, start, destination, height) {
    const walk = plan(definition, start, hit(definition, destination, height));
    if (!walk) return false;
    const label = definition.id + ' towards ' + JSON.stringify(destination);
    let pose = {...start, yaw: Math.PI * .35, pitch: -.32};
    let arcade = createMuseumArcadeMotionState();
    const deltas = [0, .008, .016, .023, .016, .012, .07];
    let previousDistance = distance(start, destination);
    for (let frame = 0; frame < 400; frame++) {
      const rawDelta = deltas[frame % deltas.length];
      const speed = frame >= 12 && frame < 24 ? fast : standard;
      const input = step(walk, pose, speed, rawDelta);
      if (!input) break;
      assert(input.walkingSpeed >= 0 && input.walkingSpeed <= speed, label);
      const motion = advanceMuseumArcadeMotion(arcade, {...input, jumpRequested: false, slideRequested: false}, rawDelta);
      arcade = motion.state;
      const result = advanceMuseumPhysicalFrame({definition, pose, input: motion, rawDelta, readyHallEntryKeys});
      assert.equal(result.kind, 'moved', label);
      const next = result.pose;
      assert.equal(next.yaw, pose.yaw, label);
      assert.equal(next.pitch, pose.pitch, label);
      assert(valid(definition, next), label);
      const remaining = distance(next, destination);
      assert(remaining <= previousDistance + 1e-7, label);
      assert(distance(next, pose) <= speed * clampFrameDelta(rawDelta) + 1e-7, label);
      previousDistance = remaining;
      pose = next;
    }
    assert(previousDistance <= .012, label);
    walks++;
    return true;
  }

  for (const node of nodes) {
    const start = node.layout.spawn;
    assert(valid(node, start), node.id);
    const before = walks;
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      const point = {x: start.x + 3 * Math.cos(angle), z: start.z + 3 * Math.sin(angle)};
      verifyWalk(node, start, point, i % 2 ? .005 : 0);
    }
    assert(walks > before, 'No floor available near ' + node.id);
    for (const collider of node.layout.obstacleColliders) {
      assert(!plan(node, start, hit(node, collider.center)), node.id + ' through ' + collider.id);
      fixtures++;
    }
    for (const {position, inwardNormal: normal} of node.entrances) {
      const side = offset => ({x: position.x + normal.x * offset, z: position.z + normal.z * offset});
      if (!museumConnectionCrossed(node, side(.4), side(-.1)) || !valid(node, side(.4)) || !valid(node, side(-.1))) continue;
      assert(!plan(node, side(.4), hit(node, side(-.1))), node.id + ' crossing');
      crossings++;
    }
  }
  assert(crossings > 0 && fixtures > 0);

  const entrance = nodes.find(node => node.kind === 'entrance');
  const start = entrance.layout.spawn;
  const floor = hit(entrance, {x: start.x - 5, z: start.z});
  assert(!plan(entrance, start, hit(entrance, start)));
  for (const y of [-1, .1, 1.7, 5, Infinity, NaN]) assert(!plan(entrance, start, {...floor, y}));
  assert(!plan(entrance, start, {...floor, x: NaN}));
  assert(!plan(entrance, start, {...floor, z: Infinity}));
  assert(!plan(entrance, start, {...floor, x: 1e6}));
  // Both endpoints are valid yet the desk makes this route impassable.
  const desk = entrance.layout.obstacleColliders.find(collider => collider.kind === 'reception-desk');
  const near = {...desk.center, x: desk.center.x + 2};
  const far = {...desk.center, x: desk.center.x - 2};
  assert(valid(entrance, near) && valid(entrance, far));
  assert(!plan(entrance, near, hit(entrance, far)));
  // If the player cannot make progress, do not keep requesting frames forever.
  const stalled = plan(entrance, start, floor);
  assert(stalled);
  for (let i = 0; i < 4; i++) assert(step(stalled, start, standard, .05));
  assert(!step(stalled, start, standard, .05));

  console.log(`Checked ${walks} walks across ${nodes.length} nodes, ${fixtures} fixtures and ${crossings} doorway crossings.`);
} finally {
  await server.close();
}
