// Exercise the production decoder and Three geometry directly from the checked-in packs.
// No offline bake, browser, or generated reference screenshots are required.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import react from '@vitejs/plugin-react';
import {build} from 'vite';

const entry = 'virtual:installation-audit';
const bundle = await build({
  configFile: false, logLevel: 'silent', ssr: {noExternal: true},
  plugins: [react(), {
    name: 'installation-audit', resolveId: id => id === entry ? '\0' + entry : undefined,
    load: id => id === '\0' + entry ? [
      "export {museumPrintArea} from '/src/data/museum/museumMediaPolicy.ts';",
      "export {MUSEUM_WORLD_DEFINITIONS} from '/src/data/museum/museumWorldDefinitions.ts';",
      "export {museumSupplementalLightingProfile} from '/src/data/museum/museumSupplementalLightingGeometry.ts';",
      "export {museumMediaSupportParts, museumMediaFrameParts} from '/src/data/museum/museumInstallationDetailGeometry.ts';",
      "export * from '/src/components/MuseumGallery/museumLightingResource.ts';",
      "export {applyMuseumCoherentMediaLighting} from '/src/components/MuseumGallery/museumCoherentLighting.ts';",
      "export {createMuseumBakedFrameGeometry} from '/src/components/MuseumGallery/MuseumBakedFrameRails.tsx';",
      "export {createMuseumCoherentSupplementalResources, hasMuseumCoherentSupplementalAssembly} from '/src/components/MuseumGallery/MuseumCoherentSupplementalAssembly.tsx';",
      "export {createMuseumPreparationMaterial} from '/src/components/MuseumGallery/MuseumRenderPreparation.tsx';",
      "export {PlaneGeometry, ShaderLib} from 'three';",
    ].join('\n') : undefined,
  }],
  build: {ssr: true, write: false, minify: false, rollupOptions: {input: entry, output: {format: 'es', codeSplitting: false}}},
});
const api = await import('data:text/javascript;base64,' + Buffer.from(bundle.output[0].code).toString('base64'));
const halls = api.MUSEUM_WORLD_DEFINITIONS;
assert.equal(halls.length, 26);
assert.deepEqual(Object.keys(api.museumLightingDesign.halls).sort(), halls.map(h => h.id).sort());
const totals = {halls: halls.length, displays: 0, pieces: 0, meshes: 0, atlasBytes: 0, frames: 0};

function checkFrame(mount, label) {
  const parts = [...api.museumMediaSupportParts(mount), ...api.museumMediaFrameParts(mount)];
  const frame = api.createMuseumBakedFrameGeometry(mount, true);
  const {position, museumFrameFinish: finish, museumIrradiance: light} = frame.attributes;
  assert.equal(position.count, parts.length * 96, mount.id);
  assert.equal(light.count, position.count);
  assert(light.array.every(v => v >= 0 && Number.isFinite(v)));
  assert.equal(finish.count, position.count);
  for (const [i, part] of parts.entries()) {
    for (let j = i * 96; j < i * 96 + 96; j++) {
      assert.equal(finish.getX(j), Math.fround(part.roughness));
      assert.equal(finish.getY(j), Math.fround(part.metalness));
      assert.equal(finish.getZ(j), part.back ? 1 : 0);
    }
  }
  frame.dispose();
  const print = api.museumPrintArea(mount, label);
  const plane = new api.PlaneGeometry(print.width, print.height, 8, 8);
  for (const physical of [true, false]) {
    assert(api.applyMuseumCoherentMediaLighting(plane, mount.id, physical), mount.id);
    const attribute = plane.getAttribute(physical ? 'museumIrradiance' : 'color');
    assert(attribute.array.every(v => v >= 0 && Number.isFinite(v)));
  }
  plane.dispose();
  totals.frames++;
}

function shader(material) {
  const {vertexShader, fragmentShader} = api.ShaderLib.standard;
  const program = {vertexShader, fragmentShader, uniforms: {}};
  material.onBeforeCompile(program);
  return program;
}

function checkDisplay(hallId, display) {
  const {id} = display;
  assert(api.hasMuseumCoherentSupplementalAssembly(id), id);
  const resources = api.createMuseumCoherentSupplementalResources(display, '#365776');
  const {records, meshes, map, bytes} = resources;
  assert(records.every(r => r.profile === api.museumSupplementalLightingProfile(hallId, id)));
  assert.equal(map.image.data, api.supplementalLighting.get(id).atlas.pixels);
  assert.equal(bytes, api.museumLightingDesign.halls[hallId].supplemental[id]);
  assert.deepEqual(meshes.flatMap(m => m.userData.museumSupplementalReceiverIds).sort(), records.map(r => r.id).sort());
  assert.equal(meshes.filter(m => m.material.vertexColors).length, 1, id);
  for (const {geometry, material} of meshes) {
    const {position, color, museumFinish, museumWallUv} = geometry.attributes;
    assert.equal(museumWallUv.count, position.count);
    assert(museumWallUv.array.every(v => v > 0 && v < 1));
    for (const attribute of [color, museumFinish]) {
      assert.equal(Boolean(attribute), material.vertexColors);
      if (attribute) assert(attribute.count === position.count && attribute.array.every(Number.isFinite));
    }
    const prepared = api.createMuseumPreparationMaterial(material);
    const live = shader(material), proxy = shader(prepared);
    assert.equal(prepared.customProgramCacheKey(), material.customProgramCacheKey());
    assert.equal(proxy.vertexShader, live.vertexShader);
    assert.equal(proxy.fragmentShader, live.fragmentShader);
    assert.equal(live.uniforms.museumWallAtlas.value, map);
    assert.equal(proxy.uniforms.museumWallAtlas.value.image, null, 'Preparation retained a live atlas');
    prepared.dispose();
  }
  // Reuse a shape with different ink. A cache hit must preserve independent
  // geometry, per-display color, atlas ownership and disposal.
  const alternate = api.createMuseumCoherentSupplementalResources(display, '#bd7846');
  assert.notEqual(alternate.map, map);
  assert.equal(alternate.meshes.length, meshes.length);
  for (const [index, mesh] of meshes.entries()) {
    const other = alternate.meshes[index];
    assert.notEqual(other.material, mesh.material);
    assert.notEqual(other.geometry, mesh.geometry);
    for (const name of ['position', 'normal', 'museumWallUv']) {
      assert.notEqual(other.geometry.attributes[name].array, mesh.geometry.attributes[name].array);
      assert.deepEqual(other.geometry.attributes[name].array, mesh.geometry.attributes[name].array);
    }
  }
  const detail = list => list.find(m => m.material.vertexColors).geometry.attributes.color.array;
  if (records.some(r => r.kind === 'label')) assert.notDeepEqual(detail(alternate.meshes), detail(meshes), id);
  alternate.dispose();
  const owned = [map, ...meshes.flatMap(m => [m.geometry, m.material])];
  const pending = new Set(owned);
  for (const resource of owned) resource.addEventListener('dispose', () => assert(pending.delete(resource)));
  resources.dispose();
  assert.equal(pending.size, 0, id);
  totals.displays++;
  totals.pieces += records.length;
  totals.meshes += meshes.length;
  totals.atlasBytes += bytes;
}

// Admit all halls together to expose duplicate receiver IDs, then release one at a time.
globalThis.window = {location: {search: '?museumProof=coherent&museumEdges=beveled'}};
const releases = new Map();
let frameParts = 0;
for (const {id} of halls) {
  const raw = gunzipSync(readFileSync('src/data/museum/lighting/' + id + '.bin'));
  const hall = api.decodeMuseumLighting(id, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
  releases.set(id, api.indexMuseumLighting(hall));
  assert.equal(api.museumLightingHall(id), hall);
  frameParts += Object.keys(hall.frameParts).length;
}
assert.equal(api.frameLighting.size, frameParts);
for (const {id, layout} of halls) {
  for (const exhibit of layout.exhibits) {
    const prefix = `primary-object:${id}:${exhibit.id}:`;
    assert(api.installationLighting.has(prefix + 'plaque'), `Missing plaque lighting for ${exhibit.id}`);
    if (exhibit.scene.mediaMounts.length) {
      assert(!api.installationLighting.has(prefix + 'concept'), `Hidden block still indexed for ${exhibit.id}`);
    }
    for (const mount of exhibit.scene.mediaMounts) checkFrame(mount);
  }
  for (const display of layout.supplementalExhibits) {
    checkDisplay(id, display);
    checkFrame(display.mediaMount, display.label);
  }
}
assert.equal(api.supplementalLighting.size, totals.displays);
assert.equal(api.mediaLighting.size, totals.frames);
for (const [id, release] of releases) {
  release();
  assert.equal(api.museumLightingHall(id), undefined);
}
for (const index of [api.supplementalLighting, api.mediaLighting, api.frameLighting, api.installationLighting]) {
  assert.equal(index.size, 0, 'Unloaded lighting retained receiver entries');
}
delete globalThis.window;
console.log('Museum installation lighting verified', totals);
