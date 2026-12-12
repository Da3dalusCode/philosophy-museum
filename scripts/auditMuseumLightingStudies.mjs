// Ray-test the physical Gallery 02 track heads and splayed laylight wells
// against the offline optics. Uses the production mesh builders without a GL
// context, including their actual segment counts, orientation and offsets.
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Box3, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3} from 'three';
import react from '@vitejs/plugin-react';
import {build} from 'vite';
import {STUDY_HALL, STUDY_NAMES, lightingField, studyDefinitions} from './museumLightingStudy.mjs';

const entry = 'virtual:museum-study-rays';
const bundle = await build({
  configFile: false, logLevel: 'silent', ssr: {noExternal: true},
  plugins: [react(), {
    name: 'study-rays', resolveId: id => id === entry ? '\0' + entry : undefined,
    load: id => id === '\0' + entry ? [
      "export * from '/src/data/museum/museumBuildingRuntime.ts';",
      "export * from '/src/data/museum/museumCoherentLightingMath.ts';",
      "export * from '/src/data/museum/museumG02TrackPlan.ts';",
      "export {buildGalleryTrack, buildLaylights} from '/src/components/MuseumGallery/MuseumGalleryTrackStudy.tsx';",
    ].join('\n') : undefined,
  }],
  build: {ssr: true, write: false, minify: false, rollupOptions: {input: entry, output: {format: 'es', codeSplitting: false}}},
});
const data = await import('data:text/javascript;base64,' + Buffer.from(bundle.output[0].code).toString('base64'));
const base = studyDefinitions(data).find(h => h.id === STUDY_HALL);
const plan = data.museumG02TrackPlan(base);
const definitions = studyDefinitions(data, 'daylight');
const field = lightingField(data, definitions.find(h => h.id === STUDY_HALL), definitions, 'daylight');
const material = new MeshBasicMaterial({side: DoubleSide});
const caster = new Raycaster();
const hits = [];
function blockedByMesh(point, direction, limit, mesh) {
  caster.set(point, direction);
  caster.near = 1e-6;
  caster.far = limit - 1e-6;
  hits.length = 0;
  mesh.raycast(caster, hits);
  return hits.length !== 0;
}

let minSpacing = Infinity;
const heads = plan.fixtures.map(fixture => {
  const {x, z} = fixture.mountPosition;
  assert(plan.rails.some(r => r.alongX ? r.z === z && Math.abs(r.x - x) < r.length / 2
    : r.x === x && Math.abs(r.z - z) < r.length / 2), `No rail for ${fixture.id}`);
  const {hardware, lens} = data.buildGalleryTrack({...plan, rails: [], fixtures: [fixture]});
  const mesh = new Mesh(hardware, material);
  const bounds = new Box3().setFromBufferAttribute(hardware.attributes.position);
  const center = new Vector3().fromBufferAttribute(lens.attributes.position, 0);
  const normal = new Vector3().fromBufferAttribute(lens.attributes.normal, 0);
  lens.dispose();
  return {fixture, mesh, bounds, center, normal};
});
for (const [i, head] of heads.entries()) {
  for (const part of field.boxes) {
    assert(!head.bounds.intersectsBox(new Box3(part.minimum, part.maximum)),
      `Head intersects a scene solid: ${head.fixture.id}, ${part.id}`);
  }
  for (const other of heads.slice(i + 1)) {
    assert(!head.bounds.intersectsBox(other.bounds), `Overlapping heads: ${head.fixture.id}, ${other.fixture.id}`);
    const a = head.fixture.mountPosition, b = other.fixture.mountPosition;
    minSpacing = Math.min(minSpacing, Math.hypot(a.x - b.x, a.z - b.z));
  }
}
const wells = new Mesh(data.buildLaylights(plan), material);
// The builder merges all rail strips first, followed by the individual heads.
// Partition those triangles without rebuilding the rails from dimensions.
const assembly = data.buildGalleryTrack(plan);
const rails = new Mesh(assembly.hardware, material);
const headIndices = heads.reduce((sum, head) => sum + head.mesh.geometry.index.count, 0);
rails.geometry.setDrawRange(0, rails.geometry.index.count - headIndices);
assert(rails.geometry.drawRange.count > 0);
const direction = new Vector3(), point = new Vector3();
const intersection = new Vector3();
function hitsHead(point, direction, limit, exclude) {
  caster.set(point, direction);
  return heads.some(head => head !== exclude && caster.ray.intersectBox(head.bounds, intersection) &&
    point.distanceToSquared(intersection) < limit * limit && blockedByMesh(point, direction, limit, head.mesh));
}
let directRays = 0, lensBlocked = 0, sceneBlocked = 0, minDirect = Infinity, maxCenterError = 0;
let revealRays = 0, revealBlocked = 0, laylightHeadOverlap = 0, railOverlap = 0;
for (const fixture of field.fixtures) {
  const head = heads.find(h => h.fixture.id === fixture.id);
  assert(head);
  assert(fixture.maximumMediaRadius <= 1.00001);
  const centerError = head.center.distanceTo(fixture.position);
  maxCenterError = Math.max(maxCenterError, centerError);
  assert(centerError < .00001 && head.normal.distanceTo(fixture.axis) < .00001);
  for (const media of field.media.filter(m => fixture.mediaIds.includes(m.id))) {
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      point.set((x / 8 - .5) * media.width, (y / 8 - .5) * media.height, 0)
        .applyMatrix4(media.matrix).addScaledVector(media.normal, .008);
      let clear = 0;
      for (const source of fixture.aperture) {
        const distance = direction.subVectors(source, point).length();
        direction.divideScalar(distance);
        const blocked = blockedByMesh(point, direction, distance, head.mesh);
        assert.equal(blocked, !fixture.opticalVisible(point, source), `Aperture mismatch for ${media.id}`);
        assert(!hitsHead(point, direction, distance, head), `A second head obstructs ${media.id}`);
        assert(media.normal.dot(direction) > 0);
        directRays++;
        if (blocked) lensBlocked++;
        else if (data.coherentRayOccluded(point, direction, distance - .02, field.occluders)) sceneBlocked++;
        else clear++;
      }
      minDirect = Math.min(minDirect, clear);
      for (const {position} of field.diffuseSamples) {
        const distance = direction.subVectors(position, point).length();
        direction.divideScalar(distance);
        const blocked = blockedByMesh(point, direction, distance, wells);
        assert.equal(blocked, data.coherentRayOccluded(point, direction, distance - .02, field.reveal), `Laylight mismatch for ${media.id}`);
        revealRays++;
        if (blocked) revealBlocked++;
        else {
          const head = hitsHead(point, direction, distance);
          const rail = !head && blockedByMesh(point, direction, distance, rails);
          if (head) laylightHeadOverlap++;
          if (rail) railOverlap++;
          assert.equal(data.coherentRayOccluded(point, direction, distance - .02, field.hardware),
            head || rail, `Track obstacle mismatch for ${media.id}, ${x}/${y}`);
        }
      }
    }
  }
}
assert(minDirect > 0 && revealBlocked && revealBlocked < revealRays);
for (const {mesh} of heads) mesh.geometry.dispose();
wells.geometry.dispose();
rails.geometry.dispose();
assembly.lens.dispose();
material.dispose();

function exposure(name) {
  const bytes = gunzipSync(readFileSync('src/data/museum/lighting/' + name + '.bin'));
  const start = 4 + bytes.readUInt32LE();
  const hall = JSON.parse(bytes.toString('utf8', 4, start));
  assert.equal(hall.id, STUDY_HALL);
  const all = [], centers = [];
  for (const {id} of field.media) {
    const {offset, length} = hall.media[id].values;
    assert.equal(length, 162);
    for (let i = 0; i < length; i += 2) {
      const v = bytes.readUInt16LE(start + offset + i) / data.COHERENT_LIGHTING_DESIGN.encodingScale;
      if (i === 80) centers.push(v);
      all.push(v);
    }
  }
  function describe(values) {
    values.sort((a, b) => a - b);
    return {count: values.length, mean: values.reduce((a, b) => a + b, 0) / values.length, min: values[0],
      median: values[Math.floor(values.length / 2)], max: values.at(-1),
      capped: values.filter(v => v === data.COHERENT_LIGHTING_DESIGN.maximumIrradiance).length};
  }
  return {centers: describe(centers), samples: describe(all)};
}
const summary = {heads: heads.length, minSpacing, maxCenterError, directRays, lensBlocked, sceneBlocked,
  minDirect, revealRays, revealBlocked, laylightHeadOverlap, railOverlap, exposure: {stock: exposure(STUDY_HALL),
    ...Object.fromEntries(STUDY_NAMES.map(name => [name, exposure('studies/' + name)]))}};
const text = JSON.stringify(summary, null, 2);
console.log(text);
if (process.argv[2]) writeFileSync(process.argv[2], text + '\n');
