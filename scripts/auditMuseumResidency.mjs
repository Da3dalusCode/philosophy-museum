// CPU-only. Run with no flags for the public Museum or --ordinary for the previous renderer.
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {createServer} from 'vite';

const coherent = !process.argv.includes('--ordinary');
const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {middlewareMode: true, watch: null, hmr: false, ws: false},
});
try {
  // The production estimate reads the query once when its module loads.
  globalThis.window = {location: {search: coherent ? '' : '?museumProof=legacy'}};
  const data = name => server.ssrLoadModule('/src/data/museum/' + name + '.ts');
  const component = name => server.ssrLoadModule('/src/components/MuseumGallery/' + name);
  const {MUSEUM_BUILDING_MANIFEST: manifest} = await data('museumBuildingManifest');
  const {MUSEUM_PERMANENT_STRUCTURAL_HALLS: structures} = await data('museumBuildingRuntime');
  const {museumCoherentWallTouchesHall: touches} = await data('museumCoherentLightingMath');
  const coverage = {};
  for (const {definition: visitor} of structures) {
    const owners = structures.filter(({definition: owner}) =>
      owner !== visitor && owner.architectureWalls.some(wall => touches(owner, wall, visitor)));
    if (owners.length) coverage[visitor.id] = owners.map(hall => hall.hallId);
  }
  const path = 'src/data/museum/lighting/sharedWalls.json';
  if (process.argv.includes('--write-walls')) writeFileSync(path, JSON.stringify(coverage, null, 2) + '\n');
  assert.deepEqual(JSON.parse(readFileSync(path, 'utf8')), coverage, 'Stale shared wall dependencies');
  const {MUSEUM_RUNTIME_NODES: nodes, getMuseumNodeConnections: connections,
    getMuseumConnectionTargetHallId: target, getMuseumRuntimeNode} = await data('museumBuildingRuntime');
  const {estimateMuseumHallTextureResidency: estimate, museumPersistentTextureBytes: persistent,
    MUSEUM_DECODED_TEXTURE_ADMISSION_BYTES: admission, MUSEUM_DECODED_TEXTURE_BUDGET_BYTES: budget,
    museumKioskScreenTexturesResident: screenResident} = await data('museumTextureBudget');
  const {MUSEUM_WORLD_REGISTRY: registry, getMuseumHallRegistration: registration} = await component('museumWorldRegistry.ts');
  const {resolveMuseumHallResidencyPlan} = await component('museumResidency.ts');
  const {museumHallContentIsActive} = await component('museumRuntime.ts');
  const {planMuseumContentRetention, MUSEUM_MAX_RETAINED_CONTENT_HALLS} = await component('MuseumContentRetention.tsx');

  const halls = registry.map(r => r.definition.id);
  const entrance = getMuseumRuntimeNode(manifest.mainEntrance.nodeId);
  const first = manifest.nodes.find(n => n.publicGalleryNumber === 1);
  const visited = new Set();
  let peak = 0, cases = 0;
  function check(node, owner, recent, history) {
    visited.add(node.id);
    const entries = new Map(connections(node.id).filter(target).map(c => [target(c), c.targetEntranceId]));
    const active = id => museumHallContentIsActive({physicalNodeId: node.id, logicalActiveHallId: owner, hallId: id});
    for (const approachedHallId of [undefined, ...entries.keys()]) {
      const plan = resolveMuseumHallResidencyPlan({
        activeNodeId: node.id, logicalActiveHallId: owner, activeHallId: node.publicHallId,
        approachedHallId, approachedEntranceId: entries.get(approachedHallId), recentHallId: recent,
      });
      const admitted = plan.hallIds;
      if (node.publicHallId) assert(admitted.includes(owner));
      if (approachedHallId) assert(admitted.includes(approachedHallId));
      const retention = coherent && planMuseumContentRetention(
        history.map(registration), admitted.map(registration), admitted.find(active), entries, node.id,
      );
      const retained = retention ? retention.registrations.map(r => r.definition.id) : [];
      const mounted = new Set([...admitted, ...retained]);
      assert(mounted.size <= manifest.residencyPolicy.maxResidentHallContents);
      assert(retained.length <= MUSEUM_MAX_RETAINED_CONTENT_HALLS);
      // Reconstruct the actual LoadedHall tree. A retained-only hall keeps its
      // images and labels, but only ordinary admissions own detailed surfaces.
      let ordinary = persistent(node.id), total = ordinary;
      for (const id of mounted) {
        const base = estimate(id, active(id) ? 'active' : 'entry-resident', entries.get(id) ?? null);
        const content = retained.includes(id) ? estimate(id, 'active') : base;
        if (admitted.includes(id)) {
          ordinary += base.totalBytes;
          total += base.surfacePilotBytes + base.architectureBytes;
        }
        total += content.sceneBytes + content.generatedBytes;
      }
      assert.equal(plan.decodedTextureBytes, ordinary, node.id);
      if (retention) assert.equal(retention.cost.totalDecodedTextureBytes, total, node.id);
      const optional = admitted.some(id => id !== node.publicHallId && id !== approachedHallId);
      assert(total <= budget && (!(optional || coherent) || total <= admission), node.id);
      peak = Math.max(peak, total);
      cases++;
    }
  }

  check(entrance, first.publicHallId, undefined, []);
  for (const hall of nodes.filter(n => n.publicHallId)) {
    const owner = hall.publicHallId;
    // Crosscuts can span several connectors before another public hall takes ownership.
    const reachable = new Set([hall]);
    for (const node of reachable) for (const c of connections(node.id)) {
      if (!target(c)) reachable.add(getMuseumRuntimeNode(c.targetNodeId));
    }
    for (const recent of [undefined, ...halls]) {
      if (recent === owner) continue;
      const history = recent ? [recent, owner] : [owner];
      check(hall, owner, recent, history);
      // Fast travel can change the recent ID independently of the older retained subtree.
      if (coherent) for (const older of halls) {
        if (older !== recent && older !== owner) check(hall, owner, recent, [older, owner]);
      }
      for (const node of reachable) if (node !== hall) check(node, owner, coherent ? owner : recent, history);
    }
  }
  assert.equal(visited.size, nodes.length);
  for (const {id} of nodes) assert.equal(screenResident(id), !coherent || id === entrance.id || id === first.id);
  console.log(`${coherent ? 'Default' : 'Legacy'} Museum passed ${cases} residency cases across ${visited.size} nodes, peak ${(peak / 2 ** 20).toFixed(3)} MiB.`);
} finally {
  delete globalThis.window;
  await server.close();
}
