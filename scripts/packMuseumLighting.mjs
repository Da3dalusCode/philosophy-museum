// Ship one small static file per gallery. Atlas bytes are already RG8 and
// irradiance samples are little-endian uint16; neither belongs in JavaScript.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {gzipSync, gunzipSync} from 'node:zlib';
import {strict as assert} from 'node:assert';
import {STUDY_HALL, STUDY_NAMES} from './museumLightingStudy.mjs';

function readBake(source) {
  if (!source) throw Error('Expected a version 8 Museum lighting bake path');
  const bake = JSON.parse(readFileSync(source, 'utf8'));
  assert.equal(bake.version, 8);
  assert.equal(Object.keys(bake.boundaryWalls ?? {}).length, 0, 'Each wall must belong to its physical owner');
  return bake;
}

function packHall(id, hall) {
  assert.match(id, /^[a-z0-9-]+$/);
  const buffers = [];
  let offset = 0;
  const metadata = JSON.stringify({version: 1, id, ...hall}, (key, value) => {
    if (!['pixels', 'values', 'irradiance'].includes(key) || typeof value !== 'string') return value;
    const bytes = Buffer.from(value, 'base64');
    assert.equal(bytes.toString('base64'), value);
    buffers.push(bytes);
    offset += bytes.length;
    return {offset: offset - bytes.length, length: bytes.length};
  });
  const header = Buffer.from(metadata);
  const size = Buffer.alloc(4);
  size.writeUInt32LE(header.length);
  const data = Buffer.concat([size, header, ...buffers]);
  const packed = gzipSync(data, {level: 9});
  assert(gunzipSync(packed).equals(data));
  const atlasBytes = atlas => {
    const bytes = atlas.width * atlas.height * 2;
    assert.equal(bytes, Buffer.byteLength(atlas.pixels, 'base64'));
    return bytes;
  };
  const entry = {
    bytes: data.length,
    walls: atlasBytes(hall.wallAtlas),
    structures: atlasBytes(hall.structureAtlas),
    supplemental: Object.fromEntries(Object.entries(hall.supplementalAtlases ?? {}).map(([key, atlas]) => [key, atlasBytes(atlas)])),
  };
  return {entry, packed};
}

const root = 'src/data/museum/lighting';
const [source, ...rest] = process.argv.slice(2);
const writeIndex = (output, index) => writeFileSync(resolve(output, 'index.json'), JSON.stringify(index, null, 2) + '\n');
if (source === '--collection') {
  const bake = readBake(rest[0]);
  const output = resolve(root, 'collection');
  const stock = JSON.parse(readFileSync(resolve(root, 'index.json'), 'utf8'));
  assert.equal(bake.method.design.color, stock.color);
  assert.equal(bake.method.design.encodingScale, stock.encodingScale);
  assert.equal(bake.method.collection?.length, 12, 'Expected the complete rollout of twelve converted galleries.');
  for (const id of bake.method.collection) assert(bake.halls[id], 'Incomplete collection: ' + id);
  const alternatives = [];
  for (const [id, hall] of Object.entries(bake.halls)) {
    assert(![STUDY_HALL, 'mediterranean-beginnings-classical'].includes(id));
    const {entry, packed} = packHall(id, hall);
    assert.deepEqual(entry, {...stock.halls[id], bytes: entry.bytes});
    if (!bake.method.collection.includes(id)) {
      // Only the red channel of a foreign owner's wall atlas may change.
      // Keep every untouched hall on its original URL, even if the source
      // hash changed because an adjacent gallery switched fixture families.
      const raw = gunzipSync(readFileSync(resolve(root, id + '.bin')));
      const candidate = gunzipSync(packed);
      const start = 4 + raw.readUInt32LE();
      const old = JSON.parse(raw.toString('utf8', 4, start));
      assert.equal(start, 4 + candidate.readUInt32LE());
      assert.deepEqual({...JSON.parse(candidate.toString('utf8', 4, start)), sourceHash: old.sourceHash}, old);
      const at = start + old.wallAtlas.pixels.offset;
      const end = at + old.wallAtlas.pixels.length;
      assert(raw.subarray(start, at).equals(candidate.subarray(start, at)));
      assert(raw.subarray(end).equals(candidate.subarray(end)));
      for (let i = at + 1; i < end; i += 2) assert.equal(raw[i], candidate[i], 'Foreign wall contact changed: ' + id);
      if (raw.subarray(at, end).equals(candidate.subarray(at, end))) continue;
    }
    alternatives.push({id, bytes: entry.bytes, packed});
  }
  mkdirSync(output, {recursive: true});
  for (const {id, packed} of alternatives) writeFileSync(resolve(output, id + '.bin'), packed);
  const index = Object.fromEntries(alternatives.map(({id, bytes}) => [id, {bytes}]));
  writeIndex(output, index);
  console.log({index, transferred: alternatives.reduce((sum, a) => sum + a.packed.length, 0)});
} else if (source === '--studies') {
  // --studies <track.json> <daylight.json> <adjacent-track.json> <adjacent-daylight.json>
  // Gallery 01 owns five wall records with Gallery 02-facing surfaces.
  // Validate all alternatives before replacing any. Never touch the
  // default index or its packs when generating a selectable lighting study.
  const output = resolve(root, 'studies');
  const stock = JSON.parse(readFileSync(resolve(root, 'index.json'), 'utf8'));
  const alternatives = rest.map(file => {
    const bake = readBake(file);
    const [id] = Object.keys(bake.halls);
    assert.deepEqual(Object.keys(bake.halls), [id]);
    assert([STUDY_HALL, 'mediterranean-beginnings-classical'].includes(id));
    assert.equal(bake.method.design.color, stock.color);
    assert.equal(bake.method.design.encodingScale, stock.encodingScale);
    const {entry, packed} = packHall(id, bake.halls[id]);
    assert.deepEqual(entry, {...stock.halls[id], bytes: entry.bytes});
    return {name: bake.method.study + (id === STUDY_HALL ? '' : '-g01'), bytes: entry.bytes, packed};
  });
  assert.deepEqual(alternatives.map(a => a.name), [...STUDY_NAMES, ...STUDY_NAMES.map(s => s + '-g01')]);
  mkdirSync(output, {recursive: true});
  for (const {name, packed} of alternatives) writeFileSync(resolve(output, name + '.bin'), packed);
  const index = Object.fromEntries(alternatives.map(({name, bytes}) => [name, {bytes}]));
  writeIndex(output, index);
  console.log(index);
} else {
  const bake = readBake(source);
  assert(!bake.method.study && !bake.method.collection, 'Use --studies or --collection for alternate lighting packs.');
  const output = resolve(rest[0] ?? root);
  const {color, encodingScale} = bake.method.design;
  const index = {color, encodingScale, halls: {}};
  mkdirSync(output, {recursive: true});
  let decoded = 0, transferred = 0;
  for (const [id, hall] of Object.entries(bake.halls)) {
    const {entry, packed} = packHall(id, hall);
    writeFileSync(resolve(output, id + '.bin'), packed);
    index.halls[id] = entry;
    decoded += entry.bytes;
    transferred += packed.length;
  }
  writeIndex(output, index);
  console.log({halls: Object.keys(index.halls).length, decoded, transferred});
}
