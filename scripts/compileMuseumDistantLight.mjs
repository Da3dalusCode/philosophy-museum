// Rebuild after packing gallery lighting. With no arguments, verify the
// checked-in distant field against the actual production wall and ceiling data.
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createServer} from 'vite';

const root = 'src/data/museum/lighting/';
const output = root + 'distant.json';
const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {middlewareMode: true, watch: null, hmr: false, ws: false},
});

// Filter the two atlas channels over the patch represented by each vertex.
// The four UV corners for this face come from the production material layout.
function sampleFace(geometry, face, atlas, offset, samples) {
  const uv = geometry.getAttribute('uv'), positions = geometry.getAttribute('position');
  const wallUV = atlas.geometry.getAttribute('museumWallUv');
  const fill = atlas.geometry.getAttribute('museumRoomFill').getX(offset);
  const u0 = wallUV.getX(offset), u1 = wallUV.getX(offset + 3);
  const v0 = wallUV.getY(offset), v1 = wallUV.getY(offset + 3);
  const {width, height, data} = atlas.map.image;
  const {start, count} = geometry.groups[face];
  const first = geometry.index.getX(start), last = geometry.index.getX(start + count - 2);
  const du = uv.getX(first + 1) - uv.getX(first);
  const dv = 1 - uv.getY(geometry.index.getX(start + 1));
  assert(du > 0 && dv > 0 && u1 > u0 && v1 > v0);
  // A Three box layout change must not silently flip or transpose the bake.
  const source = atlas.geometry.getAttribute('position');
  for (const [corner, vertex] of [[offset, first], [offset + 3, last]]) {
    assert.equal(source.getX(corner), positions.getX(vertex));
    assert.equal(source.getY(corner), positions.getY(vertex));
    assert.equal(source.getZ(corner), positions.getZ(vertex));
  }
  const clamp = n => Math.max(0, Math.min(1, n));
  for (let index = first; index <= last; index++) {
    let contact = 0, irradiance = 0;
    for (let y = -1.5; y <= 1.5; y++) for (let x = -1.5; x <= 1.5; x++) {
      const u = clamp(uv.getX(index) + x * du / 4);
      const v = clamp(1 - uv.getY(index) + y * dv / 4);
      const col = Math.floor((u0 + (u1 - u0) * u) * width);
      const row = Math.floor((v0 + (v1 - v0) * v) * height);
      const byte = (col + width * row) * 2;
      contact += data[byte + 1];
      irradiance += data[byte] * data[byte + 1] / 255;
    }
    // Integrate the same room fill and overhead falloff as the atlas shader.
    const h = clamp((positions.getY(index) - 2.4) / 3.8);
    const inside = fill < .86;
    const ambient = inside ? fill - .13 * h * h * (3 - 2 * h) : fill;
    samples.push(Math.round(ambient * contact / 16), Math.round(irradiance / 16 * (inside ? 1 : 1 / 1.14)));
  }
}

try {
  globalThis.window = {location: {search: ''}};
  const data = name => server.ssrLoadModule('/src/data/museum/' + name + '.ts');
  const component = name => server.ssrLoadModule('/src/components/MuseumGallery/' + name + '.ts');
  const {MUSEUM_PERMANENT_STRUCTURAL_HALLS: halls} = await data('museumBuildingRuntime');
  const {isCrosscutLintel} = await data('museumCrosscut');
  const {MUSEUM_CANONICAL_CEILING_MATERIAL, resolveMuseumWallMaterial} = await data('museumArchitectureMaterials');
  const {museumCollectionLongTracks, museumCollectionTrackPlan} = await data('museumCollectionTrackPlan');
  const {museumG02TrackPlan} = await data('museumG02TrackPlan');
  const {createMuseumCoherentWallAtlas} = await component('museumCoherentWallAtlas');
  const {createMuseumCoherentCeilingResources} = await component('museumCoherentLighting');
  const {distantWallGeometry} = await component('museumDistantWallGeometry');
  const {decodeMuseumLighting, indexMuseumLighting, museumLightingDesign} = await component('museumLightingResource');
  const {gallery02StudyPack, gallery02LampStudy} = await component('gallery02LampStudy');
  const collection = JSON.parse(readFileSync(root + 'collection/index.json'));
  const studies = JSON.parse(readFileSync(root + 'studies/index.json'));
  const rooms = {};
  for (const {hallId: id, definition} of halls) {
    const {architectureWalls: walls, layout: {lighting}} = definition;
    const study = gallery02StudyPack(id);
    const path = collection[id] ? 'collection/' + id : study ? 'studies/' + study : id;
    const bytes = gunzipSync(readFileSync(root + path + '.bin'));
    const hall = decodeMuseumLighting(id, bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
      collection[id] ?? studies[study] ?? museumLightingDesign.halls[id]);
    const release = indexMuseumLighting(hall);
    const atlas = createMuseumCoherentWallAtlas(walls, hall.walls, hall.wallAtlas, id,
      resolveMuseumWallMaterial(id), museumLightingDesign.color);
    const visible = walls.filter(wall => !isCrosscutLintel(definition.physicalNodeId, wall));
    assert.equal(atlas.geometry.getAttribute('position').count, visible.length * 24);
    const samples = [];
    for (const [index, wall] of visible.entries()) {
      const box = distantWallGeometry(wall);
      const start = samples.length;
      for (let face = 0; face < 6; face++) sampleFace(box, face, atlas, index * 24 + face * 4, samples);
      assert.equal(samples.length - start, 2 * box.getAttribute('position').count);
      box.dispose();
    }
    assert(samples.every(n => Number.isInteger(n) && n >= 0 && n <= 255));
    const plan = gallery02LampStudy(id) ? museumG02TrackPlan(definition)
      : lighting.lightingStandard?.system === 'recessed' ? museumCollectionTrackPlan(definition) : museumCollectionLongTracks(definition);
    const ceiling = createMuseumCoherentCeilingResources(id, MUSEUM_CANONICAL_CEILING_MATERIAL,
      {...lighting, fixtures: plan.fixtures, ambientDiffusers: plan.ambientDiffusers}, walls);
    const {data: pixels, width, height} = ceiling.map.image;
    const sums = [0, 0, 0];
    for (let i = 0; i < pixels.length; i += 4) for (let c = 0; c < 3; c++) sums[c] += pixels[i + c];
    rooms[id] = {
      ceiling: sums.map(sum => Math.round(sum / ((width - 2) * (height - 2)))),
      walls: Buffer.from(samples).toString('base64'),
    };
    ceiling.dispose();
    atlas.geometry.dispose();
    atlas.material.map.dispose();
    atlas.material.dispose();
    atlas.map.dispose();
    release();
  }
  const json = JSON.stringify(rooms, null, 2) + '\n';
  if (process.argv.includes('--write')) writeFileSync(output, json);
  assert(readFileSync(output, 'utf8').replaceAll('\r\n', '\n') === json, 'Distant field is stale. Run node scripts/compileMuseumDistantLight.mjs --write');
  console.log('Distant lighting matches', halls.length, 'physical galleries,', json.length, 'bytes before compression.');
} finally {
  await server.close();
}
