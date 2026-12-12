// CPU-only geometry check for the optional collection installation.
// The separate Gallery 02 study has its own mesh and optical audit.
import assert from 'node:assert/strict';
import {Box3, Ray, Vector3} from 'three';
import {build} from 'vite';

const entry = 'virtual:collection-tracks';
const bundle = await build({
  configFile: false, logLevel: 'silent', ssr: {noExternal: true},
  plugins: [{
    name: 'collection-tracks',
    resolveId: id => id === entry ? '\0' + entry : undefined,
    load: id => id === '\0' + entry ? `
      export {MUSEUM_PERMANENT_STRUCTURAL_HALLS} from '/src/data/museum/museumBuildingRuntime.ts';
      export {museumCollectionTrackPlan, museumCollectionLongTracks} from '/src/data/museum/museumCollectionTrackPlan.ts';
    ` : undefined,
  }],
  build: {ssr: true, write: false, minify: false, rollupOptions: {input: entry, output: {format: 'es', codeSplitting: false}}},
});
const api = await import('data:text/javascript;base64,' + Buffer.from(bundle.output[0].code).toString('base64'));

const epsilon = 1e-6;
const close = (a, b, id) => assert(Math.abs(a - b) < epsilon, `${id}: ${a} differs from ${b}`);
const point = p => new Vector3(p.x, p.y, p.z);
const box = (x, y, z, w, h, d) => new Box3().setFromCenterAndSize(new Vector3(x, y, z), new Vector3(w, h, d));
const plateBox = r => box(r.x, r.y - .0215, r.z, r.alongX ? r.length : .089, .043, r.alongX ? .089 : r.length);
const wallBox = w => box(w.center.x, (w.bottom ?? 0) + w.height / 2, w.center.z, w.size.width, w.height, w.size.depth);
// Enclose both the original diffuser trim and the narrower study glass.
const glassBox = ({center: p, size: s}) => box(p.x, p.y - .01, p.z, s.width + .18, .065, s.depth + .18);

function checkJoints(plates, hubs, rooms, long, id) {
  let joints = 0;
  for (const [i, a] of plates.entries()) for (const b of plates.slice(i + 1)) {
    const x = Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x);
    const z = Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z);
    assert(x < epsilon || z < epsilon, `${id} crossing or coplanar rails`);
    if (Math.min(x, z) > -epsilon) {
      close(Math.max(x, z), .089, id + ' partial rail joint');
      joints++;
    }
  }
  // Each paired U and each rectangle has four butt joints per room.
  // The four aisle rails in a crossroads hall are free-standing.
  assert.equal(joints, rooms * 4, id + ' disconnected rail');
  assert.equal(plates.length, rooms * (long ? 6 : 4) + (hubs ? 4 : 0), id);
}

let converted = 0, unchanged = 0, longHalls = 0, compactHalls = 0, crossroads = 0, rails = 0;
let minSpacing = Infinity, minHeadClearance = Infinity, maxAim = 0;
for (const {definition} of api.MUSEUM_PERMANENT_STRUCTURAL_HALLS) {
  const {id, layout} = definition;
  const {lighting, spatialCells: cells} = layout;
  if (lighting.prototypeId === 'gallery-02-option-a') continue;
  const before = JSON.stringify(lighting);
  const long = lighting.tracks.length > 0;
  const hub = lighting.roomPlans?.[0]?.profile === 'hub';
  const plan = long ? api.museumCollectionLongTracks(definition) : api.museumCollectionTrackPlan(definition);
  assert.equal(JSON.stringify(lighting), before, id + ' modified the original plan');
  assert.deepEqual(plan.ambientDiffusers, long ? lighting.ambientDiffusers : [], id);
  assert.deepEqual([...plan.laylights, ...plan.circulationDownlights, ...plan.passageIlluminators], [], id);
  if (long) longHalls++;
  else if (hub) crossroads++;
  else compactHalls++;
  const plates = plan.rails.map(plateBox);
  rails += plates.length;
  checkJoints(plates, hub, cells.length, long, id);
  const structure = [...layout.wallColliders.map(wallBox), ...plan.ambientDiffusers.map(glassBox)];
  for (const plate of plates) {
    assert(!structure.some(b => b.intersectsBox(plate)), id + ' rail intersects a partition or diffuser');
  }
  assert.equal(plan.fixtures.length, lighting.fixtures.length, id);
  const heads = plan.fixtures.map((f, i) => {
    const original = lighting.fixtures[i];
    assert.equal(f.id, original.id);
    assert.deepEqual(f.sourceIds, original.sourceIds);
    assert.deepEqual(f.target, original.target);
    assert.equal(f.kind, 'track-head', f.id);
    if (long) {
      assert.deepEqual(f, original, f.id);
      unchanged++;
    } else {
      assert.equal(f.lightingRole, 'track-head');
      converted++;
    }
    const y = cells.find(c => c.id === f.spatialCellId).ceilingHeight;
    const pivot = point(f.mountPosition);
    close(pivot.y, y - (long ? .28 : .205), f.id);
    const carrying = plan.rails.filter(r => Math.abs(r.y - y) < epsilon && (r.alongX
      ? Math.abs(pivot.z - r.z) < epsilon && Math.abs(pivot.x - r.x) <= r.length / 2
      : Math.abs(pivot.x - r.x) < epsilon && Math.abs(pivot.z - r.z) <= r.length / 2));
    assert.equal(carrying.length, 1, f.id + ' needs exactly one supporting rail');
    const target = point(f.target);
    const axis = target.clone().sub(pivot).normalize();
    const angle = Math.acos(-axis.y) * 180 / Math.PI;
    assert(angle <= 50 + epsilon, f.id + ' exceeds the aiming envelope');
    maxAim = Math.max(maxAim, angle);
    const along = offset => pivot.clone().addScaledVector(axis, offset);
    // A conservative capsule around the cap and snoot, enlarged to cover
    // the widest 113 mm radius throughout, including the adjustment seam.
    const shell = new Box3().setFromPoints([along(-.017), along(.38)]).expandByScalar(.113);
    assert(![...structure, ...plates].some(b => b.intersectsBox(shell)), f.id + ' housing interference');
    minHeadClearance = Math.min(minHeadClearance, y - .043 - shell.max.y);
    return {pivot, shell, id: f.id, target, ray: new Ray(along(.345), axis)};
  });
  for (const head of heads) {
    const blockers = [...structure, ...plates];
    for (const other of heads) {
      if (head === other) continue;
      assert(!head.shell.intersectsBox(other.shell), `${head.id} intersects ${other.id}`);
      minSpacing = Math.min(minSpacing, head.pivot.distanceTo(other.pivot));
      blockers.push(other.shell);
    }
    const reach = head.ray.origin.distanceTo(head.target);
    for (const blocker of blockers) {
      const hit = head.ray.intersectBox(blocker, new Vector3());
      assert(!hit || head.ray.origin.distanceTo(hit) >= reach - epsilon, head.id + ' blocked before target');
    }
  }
}
assert.deepEqual({longHalls, compactHalls, crossroads, converted, unchanged},
  {longHalls: 13, compactHalls: 6, crossroads: 6, converted: 309, unchanged: 269});
console.log('Collection track plans, support, clearances and target sightlines passed.', {
  longHalls, compactHalls, crossroads, converted, unchanged, rails, minSpacing, minHeadClearance, maxAim,
});
