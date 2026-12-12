// Validate the actual collection meshes, their offline emitters, the selected
// per-hall packs and every artwork grid. No WebGL context or raw bake needed.
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Box3, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3} from 'three';
import react from '@vitejs/plugin-react';
import {build} from 'vite';
import {COLLECTION_EXPORTS, collectionDefinitions, collectionField, collectionOwners} from './museumLightingCollection.mjs';
import {STUDY_HALL} from './museumLightingStudy.mjs';

const entry = 'virtual:collection-audit';
const bundle = await build({
  configFile: false, logLevel: 'silent', ssr: {noExternal: true},
  plugins: [react(), {
    name: 'collection-audit', resolveId: id => id === entry ? '\0' + entry : undefined,
    load: id => id === '\0' + entry ? [
      "export * from '/src/data/museum/museumBuildingRuntime.ts';",
      "export * from '/src/data/museum/museumCoherentLightingMath.ts';",
      "export {museumCollectionLongTracks} from '/src/data/museum/museumCollectionTrackPlan.ts';",
      "export {buildGalleryTrack} from '/src/components/MuseumGallery/MuseumGalleryTrackStudy.tsx';",
      COLLECTION_EXPORTS,
    ].join('\n') : undefined,
  }],
  build: {ssr: true, write: false, minify: false, rollupOptions: {input: entry, output: {format: 'es', codeSplitting: false}}},
});
const data = await import('data:text/javascript;base64,' + Buffer.from(bundle.output[0].code).toString('base64'));
const original = data.MUSEUM_PERMANENT_STRUCTURAL_HALLS.map(h => h.definition);
const definitions = collectionDefinitions(data);
const owners = collectionOwners(definitions, data);
const root = 'src/data/museum/lighting/';
const index = sub => JSON.parse(readFileSync(root + sub + 'index.json', 'utf8'));
const collection = index('collection/'), studies = index('studies/'), stock = index('').halls;
for (const id of Object.keys(collection)) assert(owners.has(id));
const material = new MeshBasicMaterial({side: DoubleSide});
const ray = new Raycaster(), intersections = [];
const direction = new Vector3(), hit = new Vector3(), receiver = new Vector3();
function blocked(mesh, distance) {
  ray.near = 1e-6;
  ray.far = distance - 1e-6;
  intersections.length = 0;
  mesh.raycast(ray, intersections);
  return intersections.length > 0;
}

function load(id, file, budget) {
  const bin = readFileSync(root + file + '.bin');
  const raw = gunzipSync(bin);
  assert.equal(raw.length, budget.bytes);
  const start = 4 + raw.readUInt32LE();
  const hall = JSON.parse(raw.toString('utf8', 4, start));
  assert.equal(hall.id, id);
  assert.equal(hall.version, 1);
  return {hall, transfer: bin.length, bytes: raw.length, sample: (mount, x, y) =>
    raw.readUInt16LE(start + hall.media[mount].values.offset + 2 * (x + y * 9))};
}

function checkHall(definition, base) {
  const {id} = definition;
  const study = id === STUDY_HALL ? 'track' : id === 'mediterranean-beginnings-classical' ? 'track-g01' : undefined;
  const plan = definition.collectionPlan ?? (id === STUDY_HALL ? data.museumG02TrackPlan(base) : data.museumCollectionLongTracks(base));
  const file = study ? 'studies/' + study : collection[id] ? 'collection/' + id : id;
  const decoded = load(id, file, study ? studies[study] : collection[id] ?? stock[id]);
  const prior = load(id, id, stock[id]);
  if (definition.collectionPlan) assert(collection[id]);
  assert.equal(plan.circulationDownlights.length + plan.passageIlluminators.length, 0);
  const field = collectionField(data, definition, definitions);
  const before = data.createMuseumCoherentLightingField(base, original);
  assert.deepEqual(plan.ambientDiffusers, field.diffusers);
  assert.deepEqual(plan.fixtures.map(f => f.id), field.fixtures.map(f => f.id));
  const heads = plan.fixtures.map((fixture, i) => {
    const {x, y, z} = fixture.mountPosition;
    const rail = plan.rails.find(r => r.alongX
      ? Math.abs(r.z - z) < 1e-5 && Math.abs(r.x - x) <= r.length / 2
      : Math.abs(r.x - x) < 1e-5 && Math.abs(r.z - z) <= r.length / 2);
    assert(rail, `No rail for ${id} / ${fixture.id}`);
    const drop = plan.ambientDiffusers.length ? .28 : .205;
    assert(Math.abs((rail.y ?? 6.2) - y - drop) < 1e-5, `Detached from rail: ${fixture.id}`);
    const {hardware, lens} = data.buildGalleryTrack({...plan, rails: [], fixtures: [fixture]});
    const box = new Box3().setFromBufferAttribute(hardware.attributes.position);
    const center = new Vector3().fromBufferAttribute(lens.attributes.position, 0);
    const normal = new Vector3().fromBufferAttribute(lens.attributes.normal, 0);
    const source = field.fixtures[i];
    const error = center.distanceTo(source.position);
    assert(error < 1e-5 && normal.distanceTo(source.axis) < 1e-5, `Optical transform: ${fixture.id}`);
    assert(source.maximumMediaRadius <= 1.00001, `Outside beam: ${fixture.id}`);
    assert.equal(source.id, before.fixtures[i].id);
    assert.deepEqual(source.mediaIds, before.fixtures[i].mediaIds);
    lens.dispose();
    return {box, source, mesh: new Mesh(hardware, material), error, fixture};
  });
  let spacing = Infinity;
  for (const [i, head] of heads.entries()) {
    for (const part of field.boxes) {
      assert(!head.box.intersectsBox(new Box3(part.minimum, part.maximum)), `Obstructed head: ${head.fixture.id} / ${part.id}`);
    }
    for (const other of heads.slice(i + 1)) {
      assert(!head.box.intersectsBox(other.box), `Overlapping heads: ${head.fixture.id} / ${other.fixture.id}`);
      const a = head.fixture.mountPosition, b = other.fixture.mountPosition;
      spacing = Math.min(spacing, Math.hypot(a.x - b.x, a.z - b.z));
    }
  }
  let samples = 0, rays = 0, housingBlocked = 0, sceneBlocked = 0, priorShade = 0, newShade = 0;
  let sum = 0, oldSum = 0, capped = 0, oldCapped = 0, minCenter = Infinity, minBefore = Infinity;
  const scale = data.COHERENT_LIGHTING_DESIGN.encodingScale, max = data.COHERENT_LIGHTING_DESIGN.maximumIrradiance * scale;
  for (const m of field.media) {
    const i = heads.findIndex(h => h.source.mediaIds.includes(m.id));
    assert(i >= 0);
    const head = heads[i], previous = before.fixtures[i];
    for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) {
      receiver.set((x / 8 - .5) * m.width, (y / 8 - .5) * m.height, 0).applyMatrix4(m.matrix);
      const current = decoded.sample(m.id, x, y), priorValue = prior.sample(m.id, x, y);
      const expected = Math.round(data.museumCoherentIrradiance(receiver, m.normal, field) * scale);
      assert.equal(current, expected, `Unexpected illumination: ${id} / ${m.id} ${x},${y}`);
      samples++;
      sum += current;
      oldSum += priorValue;
      if (current === max) capped++;
      if (priorValue === max) oldCapped++;
      if (x === 4 && y === 4) {
        minCenter = Math.min(minCenter, current / scale);
        minBefore = Math.min(minBefore, priorValue / scale);
      }
      receiver.addScaledVector(m.normal, .008);
      let clear = 0;
      for (const source of head.source.aperture) {
        const distance = direction.subVectors(source, receiver).length();
        direction.divideScalar(distance);
        ray.set(receiver, direction);
        assert(m.normal.dot(direction) > 0);
        const blockedByHousing = blocked(head.mesh, distance);
        assert.equal(blockedByHousing, !head.source.opticalVisible(receiver, source), `Housing mismatch: ${m.id}`);
        for (const other of heads) {
          if (other === head || !ray.ray.intersectBox(other.box, hit) || receiver.distanceToSquared(hit) >= distance ** 2) continue;
          assert(!blocked(other.mesh, distance), `Another head blocks ${m.id}`);
        }
        if (blockedByHousing) housingBlocked++;
        else if (data.coherentRayOccluded(receiver, direction, distance - .02, field.occluders)) sceneBlocked++;
        else clear++;
        rays++;
      }
      if (!clear) {
        const wasLit = previous.aperture.some(source => {
          const distance = direction.subVectors(source, receiver).length();
          direction.divideScalar(distance);
          return previous.opticalVisible(receiver, source) &&
            !data.coherentRayOccluded(receiver, direction, distance - .02, before.occluders);
        });
        if (wasLit) newShade++;
        else priorShade++;
      }
    }
  }
  for (const h of heads) h.mesh.geometry.dispose();
  assert(minCenter > 0 && newShade === 0, `Newly shaded artwork: ${id}`);
  return {id, file, converted: !!definition.collectionPlan, spacing, maxCenterError: Math.max(...heads.map(h => h.error)),
    heads: heads.length, rails: plan.rails.length, mounts: field.media.length, samples, rays, housingBlocked,
    sceneBlocked, priorShade, newShade, capped, oldCapped, minCenter, minBefore, mean: sum / samples / scale,
    oldMean: oldSum / samples / scale, transferred: decoded.transfer, decoded: decoded.bytes};
}

const halls = definitions.map((d, i) => checkHall(d, original[i]));
material.dispose();
const sum = rows => Object.fromEntries(['heads', 'rails', 'mounts', 'samples', 'rays', 'housingBlocked', 'sceneBlocked',
  'priorShade', 'newShade', 'capped', 'oldCapped', 'transferred', 'decoded'].map(k => [k, rows.reduce((n, h) => n + h[k], 0)]));
const total = sum(halls), converted = sum(halls.filter(h => h.converted));
assert.equal(halls.length, 26);
assert.equal(total.heads, 603);
assert.equal(total.mounts, 619);
assert.equal(converted.heads, 309);
const report = {total, converted, maxCenterError: Math.max(...halls.map(h => h.maxCenterError)),
  closestSpacing: Math.min(...halls.map(h => h.spacing)), minCenter: Math.min(...halls.map(h => h.minCenter))};
console.log(report);
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify({...report, halls}, null, 2) + '\n');
