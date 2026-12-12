import {build} from 'vite';
import {BoxGeometry, Color, Vector3} from 'three';
import {createHash} from 'node:crypto';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve as resolvePath} from 'node:path';
import {setImmediate as yieldToJobs} from 'node:timers/promises';
import {Worker, parentPort, workerData} from 'node:worker_threads';
import {museumAtlasReceiverMetadata, packMuseumReceiverAtlas, packMuseumSupplementalAtlases} from './packMuseumSupplementalAtlases.mjs';
import {MUSEUM_RECEIVER_SAMPLING, chooseColumnReceivers, denseTrackField, integrateReceiverEdges, refineColumnReceiver} from './refineMuseumLighting.mjs';
import {STUDY_HALL, STUDY_MODULE, STUDY_GEOMETRY, STUDY_EXPORTS, lightingField, studyDefinitions} from './museumLightingStudy.mjs';
import {COLLECTION_MODULE, COLLECTION_EXPORTS, collectionDefinitions, collectionField, collectionOwners} from './museumLightingCollection.mjs';

// Deterministic finite-aperture and short-range visibility, baked offline.
// --museum --out <json> --evidence <folder> builds every hall. --hall <id>
// narrows the output for inspection, with all adjacent receivers still active.
// Add --collection to bake the converted halls and potential shared-wall
// owners. Then run packMuseumLighting.mjs --collection <json> followed by
// auditMuseumBakedLighting.mjs --input <json> --packed src/data/museum/lighting
// and auditMuseumLightingCollection.mjs for the actual 26-hall selection.
const option = name => {
  const i = process.argv.indexOf(name);
  if (i < 0) return;
  const value = process.argv[i + 1];
  if (!value || value.startsWith('--')) throw Error(`${name} requires a value`);
  return value;
};
const museum = process.argv.includes('--museum');
const coherent = museum || process.argv.includes('--coherent');
const pilot = coherent ? 'src/data/museum/generatedCoherentLightingPilot.json' : 'src/data/museum/generatedWallContactPilot.json';
const target = option('--out') ?? (museum ? undefined : pilot);
const evidence = option('--evidence') ?? (museum ? undefined : coherent ? 'artifacts/lighting-receivers-2026-10-31' : 'artifacts/combined-proof-2026-10-30');
const study = option('--study');
if (study && !museum) throw Error('--study requires --museum.');
const collection = process.argv.includes('--collection');
if (collection && (!museum || study)) throw Error('Use --museum --collection independently of --study.');
const hallFilter = option('--hall') ?? (study && STUDY_HALL);
const jobs = Number(option('--jobs') ?? 1);
if (!Number.isInteger(jobs) || jobs < 1 || jobs > 8 || (jobs > 1 && (!museum || hallFilter))) {
  throw Error('--jobs accepts 1–8 offline jobs for the full Museum bake.');
}
if (!target || !evidence || (museum && resolvePath(target) === resolvePath(pilot))) throw Error('Specify separate --out and --evidence destinations for a full Museum bake.');
if (hallFilter && !museum) throw Error('--hall requires --museum.');
const selected = new Set(['mediterranean-beginnings-classical', 'hellenistic-roman-ways', 'phenomenology-existence-embodiment', ...(coherent ? ['core-questions-forum'] : [])]);
const entry = 'virtual:wall-contact-bake';
const bundle = workerData ? undefined : await build({configFile: false, logLevel: 'silent', ssr: {noExternal: true},
  plugins: [{name: 'wall-contact-data', resolveId: id => id === entry ? '\0' + entry : undefined,
    load: id => id === '\0' + entry ? `export * from '/src/data/museum/museumBuildingRuntime.ts'; export * from '/src/data/museum/museumWallGeometry.ts'; ${study ? STUDY_EXPORTS : collection ? COLLECTION_EXPORTS : ''} ${coherent ? "export * from '/src/data/museum/museumCoherentLightingMath.ts'; export {planMuseumCoherentWallAtlas, sampleMuseumWallTriangle} from '/src/components/MuseumGallery/museumCoherentWallAtlas.ts';" : ''}` : undefined}],
  build: {ssr: true, write: false, minify: false, rollupOptions: {input: entry, output: {format: 'es', codeSplitting: false}}}});
const source = workerData?.source ?? 'data:text/javascript;base64,' + Buffer.from(bundle.output[0].code).toString('base64');
const mod = await import(source);
const definitions = collection ? collectionDefinitions(mod) : studyDefinitions(mod, study);
const owners = collection && collectionOwners(definitions, mod);
const include = id => (!hallFilter || id === hallFilter) && (!owners || owners.has(id));
const halls = mod.MUSEUM_PERMANENT_STRUCTURAL_HALLS.map((hall, i) => ({...hall, definition: definitions[i]}));
const resolve = mod.resolveMuseumWallRenderGeometry;
const samples = 48, radius = 1.4, strength = .45;
// Authored proof inputs, not recovered photometry or calibrated lux. Fixture
// locations, aim and available beam limits remain canonical. These relative
// outputs supply a wall-only static diffuse term; they are not a GI solution.
const design = {fixtureReferenceIrradiance: .85, referenceDistance: 4,
  fallbackFullFieldDegrees: 65, innerConeFraction: .7, diffuserRadiance: 1.8,
  maximumIrradiance: 1, color: '#ffd6a0', encodingScale: 8192};
const warm = new Color(design.color);
const signature = wall => {
  const {center, size} = resolve(wall);
  return [wall.id, center.x, center.z, size.width, size.depth, wall.height, wall.bottom ?? 0, wall.rotation].join('|');
};
const segmentCounts = (wall, hallId) => {
  const {size} = resolve(wall);
  if (coherent) return [size.width, wall.height, size.depth].map(value => Math.max(1, Math.ceil(value * mod.COHERENT_LIGHTING_DESIGN.receiverSamplesPerMeter)));
  return [Math.max(1, Math.ceil(size.width / .9)), hallId === 'phenomenology-existence-embodiment' && !(wall.bottom ?? 0) ? 16 : Math.max(1, Math.ceil(wall.height / .4)), Math.max(1, Math.ceil(size.depth / .9))];
};
const directions = Array.from({length: samples}, (_, i) => {
  const r = Math.sqrt((i + .5) / samples), a = i * Math.PI * (3 - Math.sqrt(5));
  return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)];
});
function rayBox(p, d, box, limit = radius) {
  const dx = p.x - box.x, dz = p.z - box.z;
  const origin = [dx * box.cos - dz * box.sin, p.y - box.y, dx * box.sin + dz * box.cos];
  const dir = [d.x * box.cos - d.z * box.sin, d.y, d.x * box.sin + d.z * box.cos];
  let near = 0, far = limit;
  for (let axis = 0; axis < 3; axis++) {
    const extent = box.half[axis];
    if (Math.abs(dir[axis]) < 1e-9) { if (Math.abs(origin[axis]) > extent) return Infinity; }
    else {
      let a = (-extent - origin[axis]) / dir[axis], b = (extent - origin[axis]) / dir[axis];
      if (a > b) [a, b] = [b, a];
      near = Math.max(near, a); far = Math.min(far, b);
      if (near > far) return Infinity;
    }
  }
  return near;
}
// The same planar orientations occur on thousands of nodes. Construct each
// cosine-weighted hemisphere once. Ray tests never modify these vectors.
const hemispheres = new Map();
function contactDirections(normal) {
  const key = [normal.x, normal.y, normal.z].join('|');
  if (hemispheres.has(key)) return hemispheres.get(key);
  const tangent = new Vector3().crossVectors(normal, Math.abs(normal.y) > .9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0)).normalize();
  const bitangent = new Vector3().crossVectors(normal, tangent);
  const rays = directions.map(([u, v, w]) => tangent.clone().multiplyScalar(u).addScaledVector(bitangent, v).addScaledVector(normal, w));
  hemispheres.set(key, rays);
  return rays;
}

// Cache a conservative shortlist per cubic metre. Retain the exact AABB
// distance test below and the final oriented-box query on every candidate.
const neighborhoods = new WeakMap();
function contactCandidates(origin, boxes) {
  let grid = neighborhoods.get(boxes);
  if (!grid) {grid = new Map(); neighborhoods.set(boxes, grid);}
  const x = Math.floor(origin.x), y = Math.floor(origin.y), z = Math.floor(origin.z);
  const key = [x, y, z].join('|');
  if (!grid.has(key)) {
    grid.set(key, boxes.filter(({minimum: low, maximum: high}) =>
      low.x <= x + 1 + radius && high.x >= x - radius && low.y <= y + 1 + radius &&
      high.y >= y - radius && low.z <= z + 1 + radius && high.z >= z - radius));
  }
  return grid.get(key);
}

function visibility(p, normal, boxes, cells) {
  const origin = p.clone().addScaledVector(normal, .004);
  const nearby = coherent ? contactCandidates(origin, boxes).filter(box => {
    const dx = Math.max(box.minimum.x - origin.x, 0, origin.x - box.maximum.x);
    const dy = Math.max(box.minimum.y - origin.y, 0, origin.y - box.maximum.y);
    const dz = Math.max(box.minimum.z - origin.z, 0, origin.z - box.maximum.z);
    return dx * dx + dy * dy + dz * dz <= radius * radius;
  }) : boxes;
  let blocked = 0;
  for (const d of contactDirections(normal)) {
    let distance = radius;
    for (const box of nearby) distance = Math.min(distance, coherent ? mod.coherentRayBoxDistance(origin, d, box, radius) : rayBox(origin, d, box));
    if (Math.abs(d.y) > 1e-9) for (const cell of cells) {
      const bounds = cell.renderBounds ?? cell.bounds;
      const t = ((d.y < 0 ? 0 : cell.ceilingHeight) - origin.y) / d.y;
      if (t < 0 || t >= distance) continue;
      const x = origin.x + d.x * t, z = origin.z + d.z * t;
      if (x >= bounds.minX && x <= bounds.maxX && z >= bounds.minZ && z <= bounds.maxZ) distance = t;
    }
    blocked += (1 - distance / radius) ** 2;
  }
  return Math.max(.75, 1 - strength * blocked / samples);
}
const smooth = value => {const t = Math.max(0, Math.min(1, value)); return t * t * (3 - 2 * t);};
function irradianceAt(p, normal, boxes, lighting) {
  const origin = p.clone().addScaledVector(normal, .006);
  const incident = (position, amount, sourceDirection, outer, inner) => {
    const delta = position.clone().sub(origin), distance = delta.length(), direction = delta.divideScalar(distance);
    const receiverCosine = Math.max(0, normal.dot(direction));
    if (!receiverCosine || distance < .01) return 0;
    const emissionCosine = sourceDirection.dot(direction.clone().negate());
    const beam = outer === undefined ? Math.max(0, emissionCosine) : smooth((emissionCosine - outer) / (inner - outer));
    if (!beam || boxes.some(box => rayBox(origin, direction, box, distance - .015) < distance - .015)) return 0;
    return amount * receiverCosine * beam / Math.max(1, distance * distance);
  };
  let result = 0;
  for (const fixture of lighting.fixtures ?? []) {
    const position = new Vector3(fixture.mountPosition.x, fixture.mountPosition.y, fixture.mountPosition.z);
    const aim = new Vector3(fixture.target.x, fixture.target.y, fixture.target.z).sub(position).normalize();
    const half = (fixture.beam?.selectedMinimumFullFieldAngleDegrees ?? design.fallbackFullFieldDegrees) * Math.PI / 360;
    result += incident(position, design.fixtureReferenceIrradiance * design.referenceDistance ** 2 * (fixture.contrastScale ?? 1), aim, Math.cos(half), Math.cos(half * design.innerConeFraction));
  }
  for (const diffuser of lighting.ambientDiffusers ?? []) {
    const area = diffuser.size.width * diffuser.size.depth;
    for (const x of [-1 / 3, 0, 1 / 3]) for (const z of [-1 / 3, 0, 1 / 3]) {
      result += incident(new Vector3(diffuser.center.x + x * diffuser.size.width, diffuser.center.y - .03, diffuser.center.z + z * diffuser.size.depth), design.diffuserRadiance * area / 9, new Vector3(0, -1, 0));
    }
  }
  return Math.min(design.maximumIrradiance, result);
}
const activeDesign = coherent ? mod.COHERENT_LIGHTING_DESIGN : design;
const output = {version: coherent ? 8 : 2, method: {samples, radius, strength, maximumAttenuation: .25, design: activeDesign,
  scope: coherent ? 'finite-aperture fixture direct diffuse; architectural, primary backing/plinth, rendered concept/plaque-border, media frame/support and selected supplemental assembly occluders and receivers; one-bounce ceiling; authored relative photometry, not calibrated GI; floor appearance data unchanged' : 'wall contact visibility plus authored fixture-derived diffuse irradiance; no exhibits, indirect bounce or calibrated GI'}, halls: {}};
if (museum) output.method.receiverSampling = MUSEUM_RECEIVER_SAMPLING;
if (study) output.method.study = study;
if (collection) output.method.collection = definitions.filter(d => d.collectionPlan).map(d => d.id);
function lightingInputsHash() {
  const hash = createHash('sha256').update(JSON.stringify(output.method));
  for (const path of [
    'src/data/museum/museumFixtureHousing.ts', 'src/data/museum/museumFixtureOpticalVisibility.ts',
    'src/data/museum/museumCoherentLightingMath.ts', 'scripts/refineMuseumLighting.mjs',
    ...(study ? [STUDY_MODULE, STUDY_GEOMETRY, 'scripts/museumLightingStudy.mjs'] : []),
    ...(collection ? [COLLECTION_MODULE, 'scripts/museumLightingCollection.mjs'] : []),
  ]) hash.update(readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
  return hash.digest('hex');
}
const inputsHash = museum ? lightingInputsHash() : undefined;
const scaling = [];
const coverage = [];
const allMediaIds = new Set();
const started = performance.now();
if (museum) for (const {id} of definitions) selected.add(id);
if (hallFilter && (!selected.has(hallFilter) || !include(hallFilter))) throw Error(`Unknown hall: ${hallFilter}`);
const receiverDefinitions = coherent ? definitions.filter(definition => selected.has(definition.id)) : [];
const receiverFields = new Map(receiverDefinitions.map(definition => [definition.id,
  collection ? collectionField(mod, definition, definitions) : lightingField(mod, definition, definitions, study)]));
const wallCoverage = new Map();
if (coherent) for (const owner of definitions) {
  wallCoverage.set(owner.id, new Map(owner.architectureWalls.map(wall => [wall.id,
    receiverDefinitions.filter(receiver => mod.museumCoherentWallTouchesHall(owner, wall, receiver)).map(receiver => receiver.id),
  ])));
}
const boundaryInventory = [];
if (coherent) output.boundaryWalls = {};
// Optional parallelism runs exclusively in this Node command. Every job sees
// all of the same physical halls, even when a wall faces a different gallery.
// Start the large installations first. A job that completes a small hall can
// take the next one immediately, avoiding a long tail on one fixed partition.
const queue = jobs > 1 ? [...halls].sort((a, b) =>
  receiverFields.get(b.hallId).media.length - receiverFields.get(a.hallId).media.length) : halls;
const cursor = workerData?.cursor ?? new Int32Array(new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT));
const workers = parentPort ? [] : Array.from({length: jobs - 1}, () =>
  new Worker(new URL(import.meta.url), {workerData: {source, cursor}, argv: process.argv.slice(2)}));
const additionalJobs = workers.map(worker => new Promise((resolve, reject) => {
  let result;
  worker.once('error', reject);
  worker.once('message', data => {result = data;});
  worker.once('exit', code => {
    if (code === 0 && result) resolve(result);
    else reject(Error(`Offline bake job exited without a complete result (code ${code})`));
  });
}));
const pending = Promise.all(additionalJobs);
await Promise.all(workers.map(worker => new Promise((resolve, reject) => {
  worker.once('online', resolve);
  worker.once('error', reject);
})));
for (;;) {
  const hall = queue[Atomics.add(cursor, 0, 1)];
  if (!hall) break;
  if (!include(hall.hallId)) continue;
  const walls = hall.definition.architectureWalls, cells = hall.definition.layout.spatialCells, lighting = hall.definition.layout.lighting;
  const field = coherent ? receiverFields.get(hall.hallId) ?? mod.createMuseumCoherentLightingField(hall.definition) : null;
  const sourceHash = createHash('sha256').update(JSON.stringify({walls, cells, lighting, design: activeDesign, inputsHash,
    ...(field ? {media: field.media.map(({id, matrix, width, height}) => ({id, matrix: matrix.toArray(), width, height})),
      occluders: field.boxes.map(({id, matrix, half, reflectance}) => ({id, matrix: matrix.toArray(), half: half.toArray(), reflectance})),
      receiverLighting: receiverDefinitions.map(definition => ({id: definition.id, transform: definition.worldTransform, cells: definition.layout.spatialCells, lighting: definition.layout.lighting}))} : {})})).digest('hex');
  if (field) {
    if (museum) {
      const ids = new Set(field.supplementalParts.map(part => part.exhibitId));
      for (const exhibit of hall.definition.layout.supplementalExhibits ?? []) {
        if (!ids.has(exhibit.id)) throw Error(`No supplemental receivers for ${hall.hallId}/${exhibit.id}`);
      }
    }
    for (const media of field.media) {
      if (allMediaIds.has(media.id)) throw Error(`Media IDs are not unique: ${media.id}`);
      allMediaIds.add(media.id);
      if (!field.fixtures.some(fixture => fixture.mediaIds.includes(media.id))) throw Error(`Unlit media without fixture membership: ${hall.hallId}/${media.id}`);
    }
    for (const fixture of field.fixtures) if (fixture.maximumMediaRadius > 1.00001) throw Error(`Coverage failed: ${fixture.id}`);
    coverage.push({hallId: hall.hallId, mediaCount: field.media.length, fixtureCount: field.fixtures.length, structureCount: field.structures.length, framePartCount: field.frameParts.length, mediaFramePartCount: field.media.length * 5, primaryObjectPartCount: field.frameParts.filter(part => part.mountId.startsWith('primary-object:')).length, occluderCount: field.boxes.length,
      supplementalInstallationCount: new Set(field.supplementalParts.map(part => part.exhibitId)).size,
      supplementalReceiverCount: field.supplementalParts.length,
      fixtures: field.fixtures.map(fixture => ({id: fixture.id, mediaIds: fixture.mediaIds, position: fixture.position.toArray(), axis: fixture.axis.toArray(), halfU: fixture.halfU, halfV: fixture.halfV, maximumExpandedCornerRadius: fixture.maximumMediaRadius, apertureSamples: fixture.aperture.length})),
      media: field.media.map(m => ({id: m.id, width: m.width, height: m.height, position: new Vector3().setFromMatrixPosition(m.matrix).toArray(), scale: new Vector3().setFromMatrixScale(m.matrix).toArray()}))});
  }
  const boxes = walls.map(wall => {
    const {center, size} = resolve(wall);
    return {x: center.x, y: (wall.bottom ?? 0) + wall.height / 2, z: center.z, cos: Math.cos(wall.rotation), sin: Math.sin(wall.rotation), half: [size.width / 2, wall.height / 2, size.depth / 2]};
  });
  const result = {sourceHash, walls: []};
  const boundaryResult = {sourceHash: coherent && !selected.has(hall.hallId) ? createHash('sha256').update(JSON.stringify({owner: hall.definition.worldTransform, walls,
    receivers: receiverDefinitions.map(definition => ({id: definition.id, transform: definition.worldTransform, lighting: definition.layout.lighting,
      cells: definition.layout.spatialCells, boxes: receiverFields.get(definition.id).boxes.map(box => ({id: box.id, matrix: box.matrix.toArray(), half: box.half.toArray()}))})), design: activeDesign})).digest('hex') : '', walls: []};
  const mappings = receiverDefinitions.map(definition => ({definition, field: receiverFields.get(definition.id),
    matrix: mod.museumCoherentHallMatrix(definition).invert().multiply(mod.museumCoherentHallMatrix(hall.definition))}));
  mappings.sort((a, b) => Number(b.definition.id === hall.hallId) - Number(a.definition.id === hall.hallId));
  const occluders = field?.boxes ?? boxes;
  const columns = museum ? chooseColumnReceivers(walls, field, resolve, segmentCounts, mod.planMuseumCoherentWallAtlas) : new Map();
  let wallEdges = 0, assemblyEdges = 0;
  const sampleGeometry = (geometry, contact = true, channels = coherent ? 1 : 3) => {
    const positions = geometry.attributes.position, normals = geometry.attributes.normal;
    const color = contact ? new Uint8Array(positions.count) : undefined, irradiance = Buffer.alloc(positions.count * channels * 2);
    for (let i = 0; i < positions.count; i++) {
      const position = new Vector3().fromBufferAttribute(positions, i), normal = new Vector3().fromBufferAttribute(normals, i);
      if (color) color[i] = Math.max(192, Math.round(255 * visibility(position, normal, occluders, cells)));
      const value = coherent ? mod.museumCoherentIrradiance(position, normal, field) : irradianceAt(position, normal, boxes, lighting);
      for (const [channel, tint] of (channels === 1 ? [1] : [warm.r, warm.g, warm.b]).entries()) irradiance.writeUInt16LE(Math.round(value * tint * activeDesign.encodingScale), i * channels * 2 + channel * 2);
    }
    if (museum && contact && channels === 1) {
      const {widthSegments, heightSegments, depthSegments} = geometry.parameters;
      assemblyEdges += integrateReceiverEdges(geometry, [widthSegments, heightSegments, depthSegments], irradiance,
        activeDesign.encodingScale, (p, n) => mod.museumCoherentIrradiance(p, n, field));
    }
    return {...(color ? {values: Buffer.from(color).toString('base64')} : {}), irradiance: irradiance.toString('base64')};
  };
  const sampleWallGeometry = (geometry, wall, receiverIds, segments) => {
    const positions = geometry.attributes.position, normals = geometry.attributes.normal;
    const color = new Uint8Array(positions.count).fill(255), irradiance = Buffer.alloc(positions.count * 2);
    const possible = mappings.filter(mapping => receiverIds.includes(mapping.definition.id));
    for (let i = 0; i < positions.count; i++) {
      const ownerPoint = new Vector3().fromBufferAttribute(positions, i), ownerNormal = new Vector3().fromBufferAttribute(normals, i);
      for (const mapping of possible) {
        const point = ownerPoint.clone().applyMatrix4(mapping.matrix), normal = ownerNormal.clone().transformDirection(mapping.matrix);
        const cell = mod.museumCoherentReceiverCell(point, normal, mapping.definition);
        if (!cell) continue;
        const contact = visibility(point, normal, mapping.field.boxes, mapping.field.cells);
        // The G21 wall material already applies its authored physical-height
        // cue. A foreign owner needs the same cue only on its G21-facing part.
        const height = point.y / cell.ceilingHeight;
        const prior = mapping.definition.id === 'phenomenology-existence-embodiment' && hall.hallId !== mapping.definition.id && !(wall.bottom ?? 0)
          ? 1 - .30 * Math.exp(-height * 22) - .13 * Math.exp(-(1 - height) * 13) : 1;
        color[i] = Math.round(Math.max(192, Math.round(255 * contact)) * prior);
        irradiance.writeUInt16LE(Math.round(mod.museumCoherentIrradiance(point, normal, mapping.field) * activeDesign.encodingScale), i * 2);
        break;
      }
    }
    const record = {values: Buffer.from(color).toString('base64'), irradiance: irradiance.toString('base64'), segments};
    if (!museum || !possible.length) return record;
    const refined = columns.get(wall.id);
    const fields = refined ? possible.map(mapping => ({...mapping, field: denseTrackField(mapping.field)})) : possible;
    const sample = (p, n) => {
      for (const {definition, matrix, field: receiver} of fields) {
        const point = p.clone().applyMatrix4(matrix), normal = n.clone().transformDirection(matrix);
        if (mod.museumCoherentReceiverCell(point, normal, definition)) return mod.museumCoherentIrradiance(point, normal, receiver);
      }
      return 0;
    };
    if (refined) {
      const {center, size} = resolve(wall);
      const result = refineColumnReceiver(record, wall, center, size, refined, activeDesign.encodingScale, sample);
      wallEdges += result.integrated;
      return result.record;
    }
    wallEdges += integrateReceiverEdges(geometry, segments, irradiance, activeDesign.encodingScale, sample);
    return {...record, irradiance: irradiance.toString('base64')};
  };
  let vertices = 0, triangles = 0, geometryBytes = 0, trimVertices = 0;
  for (const wall of walls) {
    const {center, size} = resolve(wall), segments = segmentCounts(wall, hall.hallId);
    const geometry = new BoxGeometry(size.width, wall.height, size.depth, ...segments);
    geometry.rotateY(wall.rotation); geometry.translate(center.x, (wall.bottom ?? 0) + wall.height / 2, center.z);
    // Project the final sampling lattice, including any refined wall. The
    // browser receives an atlas on the original 12 triangles, never this mesh.
    const [sx, sy, sz] = columns.get(wall.id) ?? segments;
    const count = 2 * ((sx + 1) * (sy + 1) + (sx + 1) * (sz + 1) + (sy + 1) * (sz + 1));
    const faces = 4 * (sx * sy + sx * sz + sy * sz);
    vertices += count; triangles += faces;
    geometryBytes += count * 56 + faces * 3 * (count > 65535 ? 4 : 2);
    if ((wall.bottom ?? 0) === 0) trimVertices += 24;
    const receiverIds = coherent ? wallCoverage.get(hall.hallId).get(wall.id) : [];
    if (selected.has(hall.hallId) || receiverIds.length) {
      const record = {id: wall.id, signature: signature(wall), segments, ...(coherent ? {atlasOversample: 1, irradianceChannels: 1} : {}),
        ...(coherent ? sampleWallGeometry(geometry, wall, receiverIds, segments) : sampleGeometry(geometry))};
      if (selected.has(hall.hallId)) result.walls.push(record);
      else boundaryResult.walls.push(record);
      if (coherent && receiverIds.some(id => id !== hall.hallId)) boundaryInventory.push({ownerHallId: hall.hallId, wallId: wall.id, receiverHallIds: receiverIds,
        selectedOwner: selected.has(hall.hallId), segments: record.segments, atlasOversample: 1});
    }
    geometry.dispose();
  }
  geometryBytes += trimVertices * 32 + trimVertices / 24 * 36 * 2;
  let mediaGridBytes = 0, ceilingGridBytes = 0, structureGridVertices = 0;
  if (coherent) {
    const wallOwner = selected.has(hall.hallId) ? result : boundaryResult;
    if (wallOwner.walls.length) {
      const floorCueWallIds = hall.hallId === 'phenomenology-existence-embodiment'
        ? new Set(walls.filter(wall => !(wall.bottom ?? 0)).map(wall => wall.id)) : undefined;
      wallOwner.wallAtlas = packMuseumReceiverAtlas(wallOwner.walls, 8192, mod.planMuseumCoherentWallAtlas, mod.sampleMuseumWallTriangle, floorCueWallIds);
      wallOwner.walls = museumAtlasReceiverMetadata(wallOwner.walls);
    }
    const structurePlans = field.structures.map(structure => ({...structure,
      segments: structure.size.map(value => Math.max(1, Math.ceil(value * activeDesign.receiverSamplesPerMeter)))}));
    structureGridVertices = structurePlans.reduce((sum, {segments: [x, y, z]}) => sum + 2 * ((x + 1) * (y + 1) + (x + 1) * (z + 1) + (y + 1) * (z + 1)), 0);
    if (selected.has(hall.hallId)) {
      const structureSamples = structurePlans.map(({id, exhibitId, kind, size, matrix, segments}) => {
        const geometry = new BoxGeometry(...size, ...segments); geometry.applyMatrix4(matrix);
        const record = {id, exhibitId, kind, size, matrix: matrix.toArray(), segments, atlasOversample: 1, irradianceChannels: 1, ...sampleGeometry(geometry)};
        geometry.dispose(); return record;
      });
      result.structures = museumAtlasReceiverMetadata(structureSamples);
      result.structureAtlas = packMuseumReceiverAtlas(structureSamples, activeDesign.encodingScale, mod.planMuseumCoherentWallAtlas, mod.sampleMuseumWallTriangle);
      result.frameParts = Object.fromEntries(field.frameParts.map(({id, mountId, position, size, matrix}) => {
        const geometry = new BoxGeometry(...size); geometry.applyMatrix4(matrix);
        const record = {mountId, position, size, ...sampleGeometry(geometry, false, 3)};
        geometry.dispose(); return [id, record];
      }));
      const supplementalSamples = field.supplementalParts.map(({id, exhibitId, profile, kind, shape, position, size, rotationY, matrix}) => {
        // Plane receivers use the front-face samples of a zero-depth box;
        // the browser still renders the exact original four-vertex plane.
        const segments = size.map(value => Math.max(1, Math.ceil(value * activeDesign.receiverSamplesPerMeter)));
        const geometry = new BoxGeometry(...size, ...segments); geometry.applyMatrix4(matrix);
        const record = {id, exhibitId, profile, kind, shape, position, size, rotationY, segments, atlasOversample: 1, ...sampleGeometry(geometry)};
        geometry.dispose(); return record;
      });
      Object.assign(result, packMuseumSupplementalAtlases(supplementalSamples, activeDesign.encodingScale, mod.planMuseumCoherentWallAtlas, mod.sampleMuseumWallTriangle));
    }
    const ceilings = cells.map(cell => {
      const bounds = cell.renderBounds ?? cell.bounds;
      return {id: cell.id, bounds, y: cell.ceilingHeight, nx: Math.max(1, Math.ceil((bounds.maxX - bounds.minX) / 2)), nz: Math.max(1, Math.ceil((bounds.maxZ - bounds.minZ) / 2))};
    });
    mediaGridBytes = field.media.length * 9 * 9 * 2;
    ceilingGridBytes = ceilings.reduce((sum, grid) => sum + (grid.nx + 1) * (grid.nz + 1) * 2, 0);
    if (selected.has(hall.hallId)) {
      result.media = Object.fromEntries(field.media.map(media => {
        const buffer = Buffer.alloc(9 * 9 * 2), samples = [];
        for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) {
          const point = new Vector3((x / 8 - .5) * media.width, (y / 8 - .5) * media.height, 0).applyMatrix4(media.matrix);
          const value = mod.museumCoherentIrradiance(point, media.normal, field); samples.push(value);
          buffer.writeUInt16LE(Math.round(value * activeDesign.encodingScale), (y * 9 + x) * 2);
        }
        return [media.id, {width: media.width, height: media.height, nx: 8, ny: 8, values: buffer.toString('base64'), minimumIrradiance: Math.min(...samples), maximumIrradiance: Math.max(...samples)}];
      }));
      result.ceilings = ceilings.map(grid => {
        const buffer = Buffer.alloc((grid.nx + 1) * (grid.nz + 1) * 2);
        for (let z = 0; z <= grid.nz; z++) for (let x = 0; x <= grid.nx; x++) {
          const point = new Vector3(grid.bounds.minX + x / grid.nx * (grid.bounds.maxX - grid.bounds.minX), grid.y - .012, grid.bounds.minZ + z / grid.nz * (grid.bounds.maxZ - grid.bounds.minZ));
          buffer.writeUInt16LE(Math.round(mod.museumCoherentCeilingBounce(point, field) * activeDesign.encodingScale), (z * (grid.nx + 1) + x) * 2);
        }
        return {...grid, values: buffer.toString('base64')};
      });
    }
  }
  scaling.push({hallId: hall.hallId, walls: walls.length, ordinaryUnsegmentedTriangles: walls.length * 12 + trimVertices / 24 * 12, vertices: vertices + trimVertices, triangles: triangles + trimVertices / 24 * 12, geometryBytes, colorBytes: vertices * 24, ...(coherent ? {
    mediaGridBytes, ceilingGridBytes, structureCount: field.structures.length, structureGridVertices, structureGridBytes: structureGridVertices * 3,
    structureRuntimeTriangles: field.structures.length * 12, framePartCount: field.frameParts.length, mediaFramePartCount: field.media.length * 5, primaryObjectPartCount: field.frameParts.filter(part => part.mountId.startsWith('primary-object:')).length, frameGridBytes: field.frameParts.length * 24 * 6,
    supplementalInstallationCount: new Set(field.supplementalParts.map(part => part.exhibitId)).size,
    supplementalReceiverCount: field.supplementalParts.length,
    supplementalRuntimeTriangles: field.supplementalParts.reduce((sum, part) => sum + (part.shape === 'plane' ? 2 : 12), 0),
    atlasGridSamples: vertices + structureGridVertices, atlasUnpackedRg8Bytes: (vertices + structureGridVertices) * 2,
    gridGeometryIsOfflineOnly: true, ...(museum ? {wallEdges, assemblyEdges, refinedColumns: Object.fromEntries(columns)} : {}),
  } : {}), baked: selected.has(hall.hallId)});
  if (selected.has(hall.hallId)) output.halls[hall.hallId] = result;
  if (coherent && boundaryResult.walls.length) output.boundaryWalls[hall.hallId] = boundaryResult;
  if (coherent && selected.has(hall.hallId)) console.log(`${hall.hallId}: ${vertices} wall samples, ${structureGridVertices} structure samples; ${((performance.now() - started) / 1000).toFixed(1)}s`);
  if (workers.length) await yieldToJobs();
}
if (parentPort) {
  parentPort.postMessage({halls: output.halls, coverage, scaling, boundaryInventory});
} else {
  for (const job of await pending) {
    Object.assign(output.halls, job.halls);
    coverage.push(...job.coverage);
    scaling.push(...job.scaling);
    boundaryInventory.push(...job.boundaryInventory);
    for (const result of Object.values(job.halls)) for (const id of Object.keys(result.media)) {
      if (allMediaIds.has(id)) throw Error(`Media IDs are not unique: ${id}`);
      allMediaIds.add(id);
    }
  }
  if (museum) {
    const order = new Map(halls.map((hall, i) => [hall.hallId, i]));
    const sortedIds = halls.map(h => h.hallId).filter(include);
    for (const id of sortedIds) if (!output.halls[id]) throw Error(`Missing bake: ${id}`);
    output.halls = Object.fromEntries(sortedIds.map(id => [id, output.halls[id]]));
    coverage.sort((a, b) => order.get(a.hallId) - order.get(b.hallId));
    scaling.sort((a, b) => order.get(a.hallId) - order.get(b.hallId));
    boundaryInventory.sort((a, b) => order.get(a.ownerHallId) - order.get(b.ownerHallId));
  }
  saveBake();
}

function saveBake() {
  const text = JSON.stringify(output);
  if (process.argv.includes('--check')) {
    if (readFileSync(target, 'utf8') !== text + '\n') throw Error('Bake data is stale; repeat this bake without --check.');
    console.log('Wall contact bake is reproducible and current.');
    return;
  }
  mkdirSync(dirname(target), {recursive: true});
  mkdirSync(evidence, {recursive: true});
  writeFileSync(target, text + '\n');
  const report = (name, value) => writeFileSync(join(evidence, name), JSON.stringify(value, null, 2) + '\n');
  if (coherent) {
    report('installation-coverage.json', {
      allMediaIdsUnique: true, allExpandedCornersWithinBeam: true,
      limitation: 'Fixture membership and cone fit require separate rendered receiver checks and matched visual inspection.',
      sourceTransformConvention: 'installation yaw/translation, forum supplemental scale, mount XYZ Euler for frames/images, unrotated mount group for supports',
      halls: coverage,
    });
    report('wall-receiver-coverage.json', {
      method: 'Orthogonal box-face intersection with room cells and original wall ownership. Outside-facing samples retain contact=1 and irradiance=0.',
      selectedHallIds: Object.keys(output.halls), foreignOwners: Object.keys(output.boundaryWalls), walls: boundaryInventory,
    });
  }
  const totals = Object.fromEntries(['vertices', 'triangles', 'geometryBytes', 'colorBytes'].map(key =>
    [key, scaling.reduce((sum, hall) => sum + hall[key], 0)]));
  report('wall-bake-scaling.json', {method: output.method, seconds: (performance.now() - started) / 1000,
    fileBytes: Buffer.byteLength(text) + 1, halls: scaling, totals});
  console.log({halls: Object.keys(output.halls), bytes: Buffer.byteLength(text), seconds: (performance.now() - started) / 1000});
}
