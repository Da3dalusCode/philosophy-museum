// Compare against the original per-part renderer with actual local lighting packs.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {BoxGeometry, BufferAttribute, Euler, Matrix4} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createServer} from 'vite';

const vite = await createServer({
  configFile: false, logLevel: 'error', appType: 'custom',
  server: {middlewareMode: true, hmr: false, ws: false, watch: null},
});
const component = name => vite.ssrLoadModule('/src/components/MuseumGallery/' + name);
const {MUSEUM_WORLD_DEFINITIONS: halls} = await vite.ssrLoadModule('/src/data/museum/museumWorldDefinitions.ts');
const {museumMediaFrameParts, museumMediaSupportLightingId, museumMediaSupportParts} =
  await vite.ssrLoadModule('/src/data/museum/museumInstallationDetailGeometry.ts');
const {applyMuseumCoherentInstallationLighting} = await component('museumCoherentLighting.ts');
const {createMuseumBeveledBoxGeometry} = await component('museumExhibitBevel.ts');
const {createMuseumBakedFrameGeometry: build} = await component('MuseumBakedFrameRails.tsx');
const {decodeMuseumLighting, indexMuseumLighting} = await component('museumLightingResource.ts');

function referenceFrame(mount, beveled) {
  const tilt = new Matrix4().makeRotationFromEuler(new Euler(...mount.rotation));
  const supports = museumMediaSupportParts(mount);
  const parts = [...supports, ...museumMediaFrameParts(mount)];
  const pieces = [];
  try {
    for (const [index, part] of parts.entries()) {
      const {position, size, rotation} = part;
      const support = index < supports.length;
      const mountId = support ? museumMediaSupportLightingId(mount.id) : mount.id;
      const original = new BoxGeometry(...size);
      let geometry;
      try {
        applyMuseumCoherentInstallationLighting(original, mountId, position, size);
        geometry = beveled ? createMuseumBeveledBoxGeometry(original, size) : original;
      } catch (error) {original.dispose(); throw error;}
      if (beveled) original.dispose();
      pieces.push(geometry);
      const transform = new Matrix4();
      if (rotation) transform.makeRotationFromEuler(new Euler(...rotation));
      transform.setPosition(...position);
      if (!support) transform.premultiply(tilt);
      geometry.applyMatrix4(transform);
      const finish = new Float32Array(geometry.getAttribute('position').count * 3);
      for (let i = 0; i < finish.length; i += 3) {
        finish[i] = part.roughness;
        finish[i + 1] = part.metalness;
        finish[i + 2] = 'back' in part && part.back ? 1 : 0;
      }
      geometry.setAttribute('museumFrameFinish', new BufferAttribute(finish, 3));
    }
    const geometry = mergeGeometries(pieces);
    if (!geometry) throw Error(`Cannot merge media frame: ${mount.id}`);
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return geometry;
  } finally {
    for (const geometry of pieces) geometry.dispose();
  }
}

function compare(mount, beveled) {
  const reference = referenceFrame(mount, beveled);
  const actual = build(mount, beveled);
  try {
    assert.deepEqual(Object.keys(actual.attributes), Object.keys(reference.attributes), mount.id);
    const bytes = array => Buffer.from(array.buffer, array.byteOffset, array.byteLength);
    for (const key of ['index', ...Object.keys(actual.attributes)]) {
      const a = key === 'index' ? actual.index : actual.attributes[key];
      const b = key === 'index' ? reference.index : reference.attributes[key];
      const label = mount.id + ' ' + key;
      assert.equal(a.itemSize, b.itemSize, label);
      assert.equal(a.normalized, b.normalized, label);
      assert.equal(a.array.constructor, b.array.constructor, label);
      assert(bytes(a.array).equals(bytes(b.array)), label + ' differs');
    }
    assert.deepEqual(actual.boundingBox, reference.boundingBox, mount.id);
    assert.deepEqual(actual.boundingSphere, reference.boundingSphere, mount.id);
  } finally {
    reference.dispose();
    actual.dispose();
  }
}

const inventory = JSON.parse(readFileSync('src/data/museum/lighting/collection/index.json', 'utf8'));
const stats = {halls: halls.length, packs: 0, frames: 0, comparisons: 0};
const mountsFor = layout => [
  ...layout.exhibits.flatMap(e => e.scene.mediaMounts),
  ...(layout.supplementalExhibits ?? []).map(e => e.mediaMount),
];
function openPack(id, folder) {
  const raw = gunzipSync(readFileSync('src/data/museum/lighting/' + folder + id + '.bin'));
  return indexMuseumLighting(decodeMuseumLighting(id, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), folder ? inventory[id] : undefined));
}

// Optional paired CPU timings. Exclude pack I/O and validation. Alternate
// builder order and dispose the same gallery's frames after every measurement.
function timeFrames() {
  const builders = {reference: referenceFrame, current: build};
  const rounds = [];
  for (let i = 0; i < 6; i++) {
    const times = {reference: 0, current: 0};
    for (const {id, layout} of halls) {
      const release = openPack(id, inventory[id] ? 'collection/' : '');
      const mounts = mountsFor(layout);
      try {
        for (const key of i % 2 ? ['reference', 'current'] : ['current', 'reference']) {
          const start = performance.now();
          const frames = mounts.map(mount => builders[key](mount, true));
          for (const mesh of frames) mesh.dispose();
          times[key] += performance.now() - start;
        }
      } finally {release();}
    }
    rounds.push(times);
  }
  console.log('Paired frame assembly and disposal times in ms', rounds);
}

try {
  assert.equal(halls.length, 26);
  for (const {id, layout} of halls) {
    const mounts = mountsFor(layout);
    stats.frames += mounts.length;
    for (const folder of inventory[id] ? ['', 'collection/'] : ['']) {
      const release = openPack(id, folder);
      try {
        stats.packs++;
        for (const mount of mounts) {
          compare(mount, true);
          compare(mount, false);
          stats.comparisons += 2;
        }
      } finally {release();}
    }
  }
  console.log('Museum frame geometry matches the reference byte for byte.', stats);
  if (process.argv.includes('--timing')) timeFrames();
} finally {
  await vite.close();
}
