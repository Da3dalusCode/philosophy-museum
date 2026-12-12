// Verify the offline archive independently of the browser loader or screenshots.
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {Vector3} from 'three';
import {build} from 'vite';
import {STUDY_HALL, STUDY_EXPORTS, lightingField, studyDefinitions} from './museumLightingStudy.mjs';
import {COLLECTION_EXPORTS, collectionDefinitions, collectionField, collectionOwners} from './museumLightingCollection.mjs';

const flag = name => process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined;
const input = flag('--input'), report = flag('--report'), packed = flag('--packed');
if (!input) throw Error('Pass --input <archive.json> and optionally --packed <directory>, --report <report.json> or --hall <id>.');
const archive = JSON.parse(readFileSync(input, 'utf8'));
const study = archive.method.study;
const collection = archive.method.collection;
const hall = flag('--hall') ?? (study && Object.keys(archive.halls)[0]);
const reference = JSON.parse(readFileSync(flag('--reference') ?? 'src/data/museum/generatedCoherentLightingPilot.json', 'utf8'));
assert.equal(archive.version, 8);
assert.deepEqual(archive.boundaryWalls, {});
const entry = 'virtual:lighting-audit';
const bundle = await build({
  configFile: false, logLevel: 'silent', ssr: {noExternal: true},
  plugins: [{
    name: 'lighting-audit', resolveId: id => id === entry ? '\0' + entry : undefined,
    load: id => id === '\0' + entry ? [
      'museumBuildingRuntime', 'museumWallGeometry', 'museumCoherentLightingMath', 'museumCoherentWallAtlasLayout',
      'mediterraneanGalleryCuration', 'renaissanceGalleryCuration',
    ].map(name => `export * from '/src/data/museum/${name}.ts';`).join('\n') + (study ? STUDY_EXPORTS : collection ? COLLECTION_EXPORTS : '') : undefined,
  }],
  build: {ssr: true, write: false, minify: false, rollupOptions: {input: entry, output: {format: 'es', codeSplitting: false}}},
});
const data = await import('data:text/javascript;base64,' + Buffer.from(bundle.output[0].code).toString('base64'));
const definitions = collection ? collectionDefinitions(data) : studyDefinitions(data, study);
const owners = collection && collectionOwners(definitions, data);
if (collection) assert.deepEqual(collection, definitions.filter(d => d.collectionPlan).map(d => d.id));
const requested = definitions.filter(def => (!hall || hall === def.id) && (!owners || owners.has(def.id)));
assert(requested.length && requested.length === (hall ? 1 : owners ? owners.size : 26));
assert.deepEqual(Object.keys(archive.halls), requested.map(d => d.id));
assert.deepEqual(archive.method.design, data.COHERENT_LIGHTING_DESIGN);
const plan = data.planMuseumCoherentWallAtlas;
const ids = records => records.map(record => record.id);
const index = packed && JSON.parse(readFileSync(join(packed, 'index.json'), 'utf8'));
const alternatives = index && study && JSON.parse(readFileSync(join(packed, 'studies/index.json'), 'utf8'));
const overlays = index && collection && JSON.parse(readFileSync(join(packed, 'collection/index.json'), 'utf8'));
if (index) {
  assert.equal(index.color, archive.method.design.color);
  assert.equal(index.encodingScale, archive.method.design.encodingScale);
  if (overlays) {
    for (const id of collection) assert(overlays[id], 'Missing converted hall: ' + id);
    for (const id of Object.keys(overlays)) assert(owners.has(id), 'Unrelated overlay: ' + id);
  } else if (hall) assert(index.halls[hall]);
  else assert.deepEqual(Object.keys(index.halls), Object.keys(archive.halls));
}

function verifyPacked(id, record) {
  const key = study && study + (id === STUDY_HALL ? '' : '-g01');
  const name = study ? 'studies/' + key : overlays?.[id] ? 'collection/' + id : id;
  const file = readFileSync(join(packed, name + '.bin')), bytes = gunzipSync(file);
  const budget = index.halls[id];
  assert.equal(study ? alternatives[key].bytes : overlays?.[id]?.bytes ?? budget.bytes, bytes.length);
  const headerEnd = 4 + bytes.readUInt32LE();
  let next = 0;
  const recovered = JSON.parse(bytes.toString('utf8', 4, headerEnd), (key, value) => {
    if (!['pixels', 'values', 'irradiance'].includes(key)) return value;
    assert.equal(value.offset, next);
    assert(Number.isSafeInteger(value.length) && value.length > 0);
    next += value.length;
    assert(headerEnd + next <= bytes.length);
    return bytes.toString('base64', headerEnd + value.offset, headerEnd + next);
  });
  assert.equal(headerEnd + next, bytes.length);
  // A stock neighbor without a changed wall must match the newly computed
  // data exactly, apart from its original source manifest hash.
  if (overlays && !overlays[id]) recovered.sourceHash = record.sourceHash;
  assert.deepEqual(recovered, {version: 1, id, ...record});
  const sizeOf = atlas => atlas.width * atlas.height * 2;
  assert.equal(budget.walls, sizeOf(record.wallAtlas));
  assert.equal(budget.structures, sizeOf(record.structureAtlas));
  assert.deepEqual(budget.supplemental, Object.fromEntries(Object.entries(record.supplementalAtlases).map(([key, atlas]) => [key, sizeOf(atlas)])));
  return {transferBytes: file.length, decodedBytes: bytes.length};
}

function atlasBytes(records, atlas) {
  const layout = plan(records);
  assert.equal(layout.width, atlas.width);
  assert.equal(layout.height, atlas.height);
  const pixels = Buffer.from(atlas.pixels, 'base64');
  assert.equal(layout.bytes, pixels.length);
  // All six faces include a copied texel at each border for linear filtering.
  for (const {x, y, width, height} of layout.faces) {
    const at = (u, v) => pixels.readUInt16LE(((y + v) * layout.width + x + u) * 2);
    for (let u = 0; u < width; u++) {
      assert.equal(at(u, 0), at(u, 1));
      assert.equal(at(u, height - 1), at(u, height - 2));
    }
    for (let v = 0; v < height; v++) {
      assert.equal(at(0, v), at(1, v));
      assert.equal(at(width - 1, v), at(width - 2, v));
    }
  }
  return pixels.length;
}

function verifyOcclusion(field) {
  let seed = 42791;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  let blocked = 0, clear = 0;
  for (let i = 0; i < 1500; i++) {
    const cell = field.cells[i % field.cells.length], b = cell.renderBounds ?? cell.bounds;
    const point = new Vector3(b.minX + random() * (b.maxX - b.minX), random() * cell.ceilingHeight, b.minZ + random() * (b.maxZ - b.minZ));
    const direction = field.fixtures[i % field.fixtures.length].position.clone().sub(point);
    if (i % 4 === 0) direction.setComponent(i % 3, 0);
    if (i % 8 === 0) direction.setComponent((i + 1) % 3, 0);
    const limit = direction.length() - .02;
    direction.normalize();
    const expected = field.boxes.some(box => data.coherentRayBoxDistance(point, direction, box, limit) < limit);
    // The study's additional mesh shadows have an independent Raycaster
    // check in auditMuseumLightingStudies. This comparison is for the scene.
    const scene = field.hardware ? field.occluders.left : field.occluders;
    const actual = data.coherentRayOccluded(point, direction, limit, scene);
    assert.equal(actual, expected, `Occlusion mismatch: ${field.hallId}, ray ${i}`);
    if (expected) blocked++; else clear++;
  }
  assert(blocked && clear);
  return {blocked, clear};
}

/** Check both the geometry sent to the ray tracer and the actual packed
 * records. Removing only a frame entry would leave its invisible shadow. */
function verifyPrimaryInstallations(definition, field, record) {
  const curation = definition.id === data.MEDITERRANEAN_GALLERY_ID ? data.MEDITERRANEAN_EXHIBIT_CURATION
    : definition.id === data.RENAISSANCE_GALLERY_ID ? data.RENAISSANCE_EXHIBIT_CURATION : {};
  const stored = new Set(Object.values(record.frameParts).map(p => p.mountId));
  const occluders = new Set(field.boxes.map(box => box.id.split('|')[0]));
  let concepts = 0, suppressed = 0, curated = 0;
  for (const {id, scene} of definition.layout.exhibits) {
    const prefix = `primary-object:${definition.id}:${id}:`;
    const hasCuration = Object.hasOwn(curation, id);
    const showConcept = !hasCuration && scene.mediaMounts.length === 0;
    for (const [role, expected] of [['concept', showConcept], ['rear-accent', hasCuration], ['plaque', true]]) {
      assert.equal(stored.has(prefix + role), expected, `Unexpected receiver state: ${prefix}${role}`);
      assert.equal(occluders.has(prefix + role), expected, `Unexpected shadow caster: ${prefix}${role}`);
    }
    if (showConcept) concepts++;
    else if (hasCuration) curated++;
    else suppressed++;
  }
  return {primaryExhibits: definition.layout.exhibits.length, curated, concepts, suppressed};
}

function caveWall(record) {
  const index = record.walls.findIndex(wall => wall.id.endsWith(':north-wall:manifest-cut-N0-2'));
  const layout = plan(record.walls), face = layout.faces.find(f => f.wall === index && f.face === 4);
  assert(face);
  const pixels = Buffer.from(record.wallAtlas.pixels, 'base64');
  function at(x, y, channel) {
    return pixels[((face.y + 1 + y) * layout.width + face.x + 1 + x) * 2 + channel];
  }
  function lightAt(x, y) {
    const u = (x + 12) / 10 * face.nx, v = (1 - y / 5.8) * face.ny;
    const a = Math.floor(u), b = Math.floor(v), fx = u - a, fy = v - b;
    return ((1 - fy) * ((1 - fx) * at(a, b, 0) + fx * at(a + 1, b, 0)) +
      fy * ((1 - fx) * at(a, b + 1, 0) + fx * at(a + 1, b + 1, 0))) * 1.5 / 255;
  }
  return {nx: face.nx, ny: face.ny, bytes: layout.bytes, at, lightAt};
}

/** Compare the actual bilinear RG8 field at both upper shoulders with
 * independent 64-sample area-light queries in the same optical model. */
function compareCave(field, priorHall, candidateHall) {
  const before = caveWall(priorHall), after = caveWall(candidateHall);
  assert.equal(after.bytes, before.bytes);
  assert.equal(after.nx, before.nx * 4);
  assert.equal(after.ny, before.ny * 4);
  for (let y = 0; y <= before.ny; y++) for (let x = 0; x <= before.nx; x++) {
    assert.equal(before.at(x, y, 1), after.at(x * 4, y * 4, 1), 'Original Cave contact field changed.');
  }
  assert.deepEqual(candidateHall.media, priorHall.media, 'Original Gallery 01 artwork exposure changed.');
  const dense = {...field, fixtures: field.fixtures.map(f => ({...f,
    aperture: Array.from({length: 64}, (_, i) => {
      const r = .076 * Math.sqrt((i + .5) / 64), theta = (i + .5) * Math.PI * (3 - Math.sqrt(5));
      return f.position.clone().addScaledVector(f.right, r * Math.cos(theta)).addScaledVector(f.up, r * Math.sin(theta));
    }),
  }))};
  const normal = new Vector3(0, 0, 1), errors = [[], []];
  for (let row = 0; row <= 24; row++) for (let col = 0; col <= 40; col++) for (const sign of [-1, 1]) {
    const x = -5.425 + sign * (2.375 + col * .025), y = 3.35 + row * .025;
    const target = data.museumCoherentIrradiance(new Vector3(x, y, -27.82), normal, dense);
    errors[0].push(Math.abs(target - before.lightAt(x, y)));
    errors[1].push(Math.abs(target - after.lightAt(x, y)));
  }
  const [oldError, newError] = errors.map(list => {
    list.sort((a,b) => a - b);
    return {mean: list.reduce((sum, v) => sum + v, 0) / list.length, p95: list[Math.floor(.95 * list.length)], max: list.at(-1)};
  });
  assert(newError.mean < oldError.mean && newError.p95 < oldError.p95, 'Cave shadow accuracy did not improve.');
  return {points: errors[0].length, bytes: after.bytes, beforeGrid: [before.nx, before.ny], afterGrid: [after.nx, after.ny], oldError, newError};
}

const counts = [], globalIds = new Set();
const mediaReview = [];
let artworkSamples = 0;
let cave;
for (const definition of requested) {
  const id = definition.id, record = archive.halls[id];
  const field = collection ? collectionField(data, definition, definitions) : lightingField(data, definition, definitions, study);
  const installations = verifyPrimaryInstallations(definition, field, record);
  const ceilingIds = new Set(ids(record.ceilings));
  for (const view of definition.layout.entryViews) assert(ceilingIds.has(view.spatialCellId), `No ceiling field for ${id}/${view.spatialCellId}`);
  assert.deepEqual(ids(record.walls), ids(definition.architectureWalls));
  assert.deepEqual(ids(record.structures), ids(field.structures));
  assert.deepEqual(ids(record.supplementalParts), ids(field.supplementalParts));
  assert.deepEqual(ids(record.ceilings), ids(field.cells));
  assert.deepEqual(Object.keys(record.media), ids(field.media));
  assert.deepEqual(Object.keys(record.frameParts), ids(field.frameParts));
  assert.deepEqual(Object.keys(record.supplementalAtlases), ids(definition.layout.supplementalExhibits ?? []));
  for (const [i, wall] of definition.architectureWalls.entries()) {
    const {center, size} = data.resolveMuseumWallRenderGeometry(wall);
    const signature = [wall.id, center.x, center.z, size.width, size.depth, wall.height, wall.bottom ?? 0, wall.rotation].join('|');
    assert.equal(record.walls[i].signature, signature);
  }
  for (const [i, p] of field.structures.entries()) {
    const saved = record.structures[i];
    assert.equal(saved.exhibitId, p.exhibitId);
    assert.deepEqual(saved.size, p.size);
    assert.deepEqual(saved.matrix, p.matrix.toArray());
  }
  for (const [i, p] of field.supplementalParts.entries()) {
    const saved = record.supplementalParts[i];
    for (const key of ['exhibitId','profile','kind','shape','position','size','rotationY']) assert.deepEqual(saved[key], p[key]);
  }
  for (const p of field.frameParts) {
    const saved = record.frameParts[p.id];
    assert.deepEqual(saved.position, p.position);
    assert.deepEqual(saved.size, p.size);
    assert.equal(saved.mountId, p.mountId);
  }
  for (const grid of record.ceilings) assert.equal(Buffer.from(grid.values, 'base64').length, 2 * (grid.nx + 1) * (grid.nz + 1));
  for (const mount of field.media) {
    const key = mount.id, grid = record.media[key];
    assert(!globalIds.has(key));
    globalIds.add(key);
    const values = Buffer.from(grid.values, 'base64');
    assert.equal(values.length, 2 * (grid.nx + 1) * (grid.ny + 1));
    assert(grid.minimumIrradiance >= 0 && grid.maximumIrradiance > 0 && grid.maximumIrradiance <= archive.method.design.maximumIrradiance);
    assert.equal(grid.nx, 8); assert.equal(grid.ny, 8);
    assert.equal(grid.width, mount.width); assert.equal(grid.height, mount.height);
    // Removed or displaced occluders can affect just a corner of an image.
    // Check the complete 9×9 field, including all four perimeter edges.
    const point = new Vector3();
    let minimum = Infinity, maximum = -Infinity;
    for (let y = 0; y <= grid.ny; y++) for (let x = 0; x <= grid.nx; x++) {
      point.set((x / grid.nx - .5) * mount.width, (y / grid.ny - .5) * mount.height, 0).applyMatrix4(mount.matrix);
      const expected = data.museumCoherentIrradiance(point, mount.normal, field);
      const actual = values.readUInt16LE((y * (grid.nx + 1) + x) * 2);
      assert.equal(actual, Math.round(expected * archive.method.design.encodingScale), `Stale light at ${id}/${key} [${x},${y}]`);
      minimum = Math.min(minimum, expected);
      maximum = Math.max(maximum, expected);
      artworkSamples++;
    }
    assert.equal(grid.minimumIrradiance, minimum);
    assert.equal(grid.maximumIrradiance, maximum);
    const center = values.readUInt16LE(values.length / 2 - 1);
    const baseline = reference.halls[id]?.media?.[key];
    const prior = baseline && Buffer.from(baseline.values, 'base64').readUInt16LE(values.length / 2 - 1) / archive.method.design.encodingScale;
    mediaReview.push({id, key, center: center / archive.method.design.encodingScale, prior});
  }
  for (const part of Object.values(record.frameParts)) assert.equal(Buffer.from(part.irradiance, 'base64').length, 24 * 6);
  const originalWalls = definition.architectureWalls.map(wall => {
    const {size} = data.resolveMuseumWallRenderGeometry(wall);
    return {atlasOversample: 1, segments: [size.width, wall.height, size.depth].map(d => Math.max(1, Math.ceil(d * 8)))};
  });
  const wallBytes = atlasBytes(record.walls, record.wallAtlas);
  assert(wallBytes <= plan(originalWalls).bytes);
  const structureBytes = atlasBytes(record.structures, record.structureAtlas);
  let supplementalBytes = 0;
  for (const [key, atlas] of Object.entries(record.supplementalAtlases)) {
    supplementalBytes += atlasBytes(record.supplementalParts.filter(p => p.exhibitId === key), atlas);
  }
  if (id === 'mediterranean-beginnings-classical') cave = compareCave(field, reference.halls[id], record);
  counts.push({id, rooms: definition.layout.entryViews.length, ...installations, walls: record.walls.length, structures: record.structures.length, media: field.media.length,
    frames: field.frameParts.length, supplementalParts: field.supplementalParts.length,
    supplementals: Object.keys(record.supplementalAtlases).length, cells: field.cells.length,
    wallBytes, structureBytes, supplementalBytes, ...verifyOcclusion(field), ...(packed ? verifyPacked(id, record) : {})});
}
const total = Object.fromEntries(Object.keys(counts[0]).filter(k => k !== 'id').map(k => [k, counts.reduce((sum, r) => sum + r[k], 0)]));
if (!hall && !collection) assert.equal(total.rooms, 105);
const artwork = {
  samples: artworkSamples,
  lowestCenters: mediaReview.sort((a,b) => a.center - b.center).slice(0, 5),
  reducedCenters: mediaReview.filter(item => item.prior !== undefined && item.center < item.prior),
};
console.log({halls: counts.length, total, cave, artworkSamples, lowestCenter: artwork.lowestCenters[0], reducedCenters: artwork.reducedCenters.length});
if (report) writeFileSync(report, JSON.stringify({halls: counts, total, cave, artwork}, null, 2) + '\n');
