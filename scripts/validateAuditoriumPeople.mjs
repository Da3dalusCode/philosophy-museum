import assert from 'node:assert/strict';
import {Box3, PerspectiveCamera, Vector3} from 'three';
import {createServer} from 'vite';

const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {watch: null, middlewareMode: true, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true, include: []},
});
const data = name => server.ssrLoadModule('/src/data/museum/' + name + '.ts');
const component = name => server.ssrLoadModule('/src/components/MuseumGallery/' + name + '.ts');

// Run the production mixer without opening a device, fetching clips or starting timers.
async function audioHarness(createMix) {
  const loaded = Promise.withResolvers();
  const strikes = [];
  const parameter = () => ({value: 0, setTargetAtTime() {}});
  const node = () => ({
    gain: parameter(), frequency: parameter(), Q: parameter(), pan: parameter(),
    delayTime: parameter(), playbackRate: parameter(), connect: target => target,
    start(when) {
      if (this.loop) loaded.resolve();
      if (this.buffer.url?.includes('shoes')) strikes.push(when);
    },
  });
  const context = {
    currentTime: 1, sampleRate: 8000, state: 'running',
    createGain: node, createStereoPanner: node, createBiquadFilter: node,
    createDelay: node, createBufferSource: node,
    createBuffer: (_, n) => ({getChannelData: () => new Float32Array(n)}),
    decodeAudioData: async buffer => buffer,
  };
  const fetch = globalThis.fetch;
  try {
    globalThis.fetch = async url => ({ok: true, arrayBuffer: async () => ({url, duration: 10})});
    const mix = createMix(context);
    await loaded.promise;
    return {mix, context, strikes};
  } finally {
    globalThis.fetch = fetch;
  }
}

try {
  globalThis.window = {location: {search: ''}, clearTimeout() {}, setTimeout: () => 0};
  const {MUSEUM_BUILDING_MANIFEST: building} = await data('museumBuildingManifest');
  const {getMuseumRuntimeNode} = await data('museumBuildingRuntime');
  const {auditoriumId, museumFloorLevel} = await data('museumAuditorium');
  const {museumPeopleVisit: visit, museumPeopleCompany: company,
    museumLongVisitParty, museumProcessionParty, museumEscortParty} = await data('museumPeopleBudget');
  const {MUSEUM_VISITOR_CAST: cast} = await data('museumVisitorRoutes');
  const {longVisits} = await data('museumLongVisits');
  const {createDocentMotion} = await component('museumDocentMotion');
  const {canKeepTourSession, tourIncludes} = await component('museumDocentRoute');
  const {MuseumWallOcclusion} = await component('museumVisibility');
  const {resolveMuseumHallResidencyPlan} = await component('museumResidency');
  const {museumPointToWorld} = await component('museumWorldTransform');
  const {museumWalkColliders} = await component('museumHallTransitions');
  const {isValidMuseumPosition, MUSEUM_STANDARD_WALK_SPEED: walk, MUSEUM_FAST_WALK_SPEED: fast,
    MUSEUM_SLIDE_CAMERA_DROP: drop} = await component('museumMovement');
  const hall = getMuseumRuntimeNode(auditoriumId), foyer = getMuseumRuntimeNode(building.mainEntrance.nodeId);
  const {playerRadius, bounds, spatialCells, eyeHeight} = hall.layout;
  const camera = new PerspectiveCamera(60, 16/9, .08, 60);
  const occlusion = new MuseumWallOcclusion();
  // The detour changes no other room, self-guided walk or shorter escort.
  const models = new Set(museumLongVisitParty.map(r => cast[r.id][0]));
  for (const {id} of building.nodes) {
    const {routes, touring, procession} = visit(id);
    assert.equal(company(id).routes, routes);
    assert.equal(company(id, 3).routes, touring);
    assert.equal(company(id, 3, true).routes, museumEscortParty);
    assert.equal(company(id, 7).routes, procession.length ? procession : touring);
    assert.equal(company(id, 7, true).routes, procession.length ? museumProcessionParty : museumEscortParty);
    if (id !== hall.id) assert.deepEqual(company(id, 9).routes,
      [...museumLongVisitParty, ...procession.filter(r => !models.has(cast[r.id][0]))], id);
  }
  const entry = museumPointToWorld(hall, hall.entrances[0].position);
  camera.position.set(entry.x - 1, eyeHeight, entry.z);
  camera.updateMatrixWorld();
  occlusion.update(camera);
  assert.equal(visit(hall.id).procession.length, 0, 'Auditorium became a procession stop');
  assert.deepEqual(longVisits.map(t => t.id).sort(), ['first', 'giants']);
  for (const tour of longVisits) {
    assert(canKeepTourSession(tour, hall) && !tourIncludes(tour, hall), tour.id);
    const count = createDocentMotion(tour, foyer).frame.actors.length;
    const before = company(foyer.id, count), inside = company(hall.id, count);
    assert.equal(count, 9);
    assert.equal(inside.party.length, count);
    assert.deepEqual(company(hall.id, count, true).routes, before.party, 'Quiet visit gained bystanders');
    assert.equal(new Set(inside.routes.map(r => cast[r.id][0])).size, inside.routes.length, 'Duplicate actor');
    const clerk = before.routes.find(r => r.id === 'clerk');
    const {x, z} = clerk.stops[0];
    assert(!occlusion.hides(new Box3(new Vector3(x-.66, 0, z-.66), new Vector3(x+.66, 2.05, z+.66))));
    assert(inside.routes.includes(clerk), tour.id + ' lost the clerk through an open door');
    for (const r of before.routes) {
      if (r.nodeId === foyer.id && r.stops.some(p => Math.hypot(p.x-entry.x, p.z-entry.z) < 39)) {
        assert(inside.routes.includes(r), tour.id + ' lost ' + r.id + ' at the doorway');
      }
    }
    assert.deepEqual(company(foyer.id, count), before, tour.id + ' changed on return');
    assert(inside.routes.length <= visit(hall.id).routes.length + 1);
  }
  const plan = resolveMuseumHallResidencyPlan({activeNodeId: hall.id, recentHallId: longVisits[0].hallId});
  assert(plan.decodedTextureBytes <= plan.decodedTextureBudgetBytes);
  assert.deepEqual(plan.skippedForTextureBudget, []);

  const {createMuseumPeopleMix} = await component('museumPeopleAudio');
  const {mix, context, strikes} = await audioHarness(createMuseumPeopleMix);
  // Follow 3.6 m of clear floor at each height. Compare the actual scheduled
  // shoe strikes with an identical walk on level stone.
  function steps([label, x, z, dx, dz, auditoriumStorey], speed = walk, offset = 0, active = true) {
    const start = context.currentTime + 1;
    const frames = Math.round(3.6 / (speed * .016));
    strikes.length = 0;
    mix.play(false);
    if (active) mix.play(true);
    for (let i = 0; i <= frames; i++) {
      context.currentTime = start + i * .016;
      const d = i * speed * .016;
      const pose = {x: x + d*dx, z: z + d*dz, auditoriumStorey};
      assert(isValidMuseumPosition(pose, playerRadius, bounds, museumWalkColliders(hall, pose), spatialCells),
        label + ' crossed a collider at frame ' + i);
      const world = museumPointToWorld(hall, pose);
      camera.position.set(world.x, eyeHeight + museumFloorLevel(hall.id, pose, true) + offset, world.z);
      mix.frame(camera, [], hall.id, pose);
    }
    return strikes.map(when => Math.round((when - start) * 1000));
  }
  const level = ['vestibule', 23.7, -7.6, 0, 1];
  const walks = [
    ['stalls', 0, 0, -1, 0], ['stage', -19.5, 0, -1, 0], ['box stairs', 23.7, 2, 0, 1],
    ['box', 20.2, 2, 0, 1, 1], ['circle stairs', 24.7, -2, 0, -1, 1], ['circle', 23.23, -7.3, 0, 1, 2],
  ];
  for (const speed of [walk, fast]) {
    const cadence = steps(level, speed);
    assert.equal(cadence.length, 2, 'Level walk lost footsteps');
    for (const path of walks) assert.deepEqual(steps(path, speed), cadence, path[0] + ' cadence');
  }
  assert.deepEqual(steps(walks[0], walk, .5), [], 'Jump sounded on the rake');
  assert.deepEqual(steps(walks[3], walk, -drop), [], 'Slide sounded in the box');
  assert.deepEqual(steps(walks[5], walk, 0, false), [], 'Paused walk sounded in the circle');
  assert.deepEqual(steps(['blocked', 20.2, 2, 0, 0, 1]), [], 'Stationary player sounded');
  // Legacy three-argument callers still walk on the original flat floor.
  camera.position.set(entry.x + .5, eyeHeight, entry.z);
  for (let i = 0; i <= 40; i++) {
    camera.position.x += walk * .016;
    context.currentTime += .016;
    mix.frame(camera, [], foyer.id);
  }
  assert.equal(strikes.length, 2, 'Foyer cadence changed');
  mix.dispose();
  console.log('Auditorium people passed both tour detours and seven walks at both speeds.');
} finally {
  delete globalThis.window;
  await server.close();
}
