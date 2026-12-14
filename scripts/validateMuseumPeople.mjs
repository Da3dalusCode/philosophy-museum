// Run on Node with native type stripping. Exercise the actual packed cast,
// motion and gait at 30 Hz, including the seams between the clips.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group, Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {MUSEUM_VISITOR_ROUTES as routes, MUSEUM_VISITOR_CAST as cast} from '../src/data/museum/museumVisitorRoutes.ts';
import {createVisitorMotion} from '../src/components/MuseumGallery/museumVisitorMotion.ts';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function readRig(path) {
  const bytes = readFileSync(new URL('../src/assets/museum/people/' + path + '.glb', import.meta.url));
  const end = 20 + bytes.readUInt32LE(12);
  const doc = JSON.parse(bytes.subarray(20, end));
  assert.match(doc.asset.copyright, /Permission is hereby granted/, path);
  // Node has no image decoder. Keep the binary, skin and animation buffers
  // intact, replacing the material declarations with JSON padding.
  delete doc.materials;
  delete doc.images;
  delete doc.textures;
  for (const mesh of doc.meshes ?? []) for (const primitive of mesh.primitives) delete primitive.material;
  bytes.fill(32, 20, end);
  assert(Buffer.byteLength(JSON.stringify(doc)) <= end - 20);
  bytes.write(JSON.stringify(doc), 20);
  return loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '');
}

function surface(scene, pattern) {
  const samples = [];
  const point = new Vector3();
  scene.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    const {skinIndex, skinWeight} = mesh.geometry.attributes;
    for (let i = 0; i < skinIndex.count; i++) {
      for (let k = 0; k < 4; k++) {
        if (skinWeight.getComponent(i,k) < .01) continue;
        if (!pattern.test(mesh.skeleton.bones[skinIndex.getComponent(i,k)].name)) continue;
        samples.push({mesh, i});
        break;
      }
    }
  });
  assert(samples.length, 'Missing skin weights for ' + pattern);
  return distance => {
    let closest = Infinity;
    for (const {mesh, i} of samples)
      closest = Math.min(closest, distance(mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld)));
    return closest;
  };
}

const male = await readRig('motion/male');
const female = await readRig('motion/female');
const reader = await readRig('motion/seated-male');
const bench = await readRig('motion/seated-female');
assert.deepEqual(routes.map(route => route.id).sort(), Object.keys(cast).sort());
const mm = metres => Math.round(metres * 1000 * 100) / 100;
const rows = [];
for (const [index, route] of routes.entries()) {
  const [name, scale, lift] = cast[route.id];
  const {scene} = await readRig('models/' + name);
  const seated = route.role === 'reader' ? reader : route.role === 'rest' ? bench : null;
  const {animations} = seated ?? (name.includes('Female') ? female : male);
  const root = new Group();
  root.add(scene);
  root.scale.setScalar(scale);
  root.position.y = lift;
  const head = scene.getObjectByName('Bip01_Head');
  const expression = new Vector3();
  const motion = createVisitorMotion({root, scene, head, expression, ground() {}}, route, animations, index);
  const shoes = surface(scene, /_(Foot|Toe)/);
  const crossing = route.crossing && surface(scene, /./);
  const hands = ['reception', 'clerk'].includes(route.role) && surface(scene, /_(Hand|Forearm|Finger)/);
  const seat = seated && surface(scene, /(Pelvis|Thigh)/);
  const eye = new Vector3(95.1, 1.7, -87.8);
  const duration = hands ? animations.find(clip => clip.name === 'work_table').duration
    : seated ? Math.max(motion.period, animations[0].duration * 1.15) : motion.period;
  let low = Infinity, high = -Infinity, palm = Infinity, gap = -Infinity;
  let steps = 0, speaks = false, blink = false;
  const previous = new Vector3();
  for (let i = 0; i <= Math.ceil(duration * 30); i++) {
    const state = motion.sample(i / 30, eye);
    motion.animate(1);
    root.updateMatrixWorld(true);
    assert(head.matrixWorld.elements.every(Number.isFinite), route.id + ' head');
    if (i) assert(root.position.distanceTo(previous) <= route.speed / 30 + .0001, route.id + ' position jump');
    previous.copy(root.position);
    if (state.step) steps++;
    speaks ||= state.talking;
    blink ||= expression.x > .5;
    const floor = shoes(v => v.y) - (route.role === 'reader' ? .016 : 0);
    // At the 1 m throat between Sunzi and Cook Ding the viewing triangles
    // diverge more steeply than 1:1. Check the actual animated vertices
    // against a stricter pair of cones, including the arm and foot swing.
    if (crossing && Math.abs(root.position.x + 8) < 1) {
      assert(crossing(v => .5 + Math.abs(v.x + 8) - Math.abs(v.z + 42)) > .12, 'Walker clips a sightline');
    }
    low = Math.min(low, floor);
    high = Math.max(high, floor);
    if (seat) {
      const top = route.role === 'reader' ? .455 : .46;
      const clearance = seat(v => Math.abs(v.z - root.position.z) < .17 ? v.y - top : Infinity);
      assert(Math.abs(clearance) < .015, route.id + ' seat contact ' + mm(clearance));
    }
    if (hands) {
      const clearance = hands(v => Math.max(route.role === 'reception' ? 92.925 - v.x : -105.05 - v.z, v.y - 1.16));
      palm = Math.min(palm, clearance);
      gap = Math.max(gap, clearance);
    }
  }
  assert.equal(steps > 0, route.speed > 0, route.id + ' footfalls');
  assert.equal(speaks, ['speaker','listener','docent'].includes(route.role), route.id + ' conversation');
  assert(blink, route.id + ' blink');
  if (hands) {
    // Switching on reduced motion sets the clock back to zero mid-greeting.
    motion.sample(0, new Vector3(127, 1.7, -84));
    motion.animate(1);
    assert(expression.toArray().every(value => value >= 0 && value <= 1),
      'Invalid facial weights after the clock resets ' + expression.toArray());
  }
  rows.push({id: route.id, seconds: +duration.toFixed(2), steps, soleLow: mm(low), soleHigh: mm(high),
    ...(hands && {handLow: mm(palm), handHigh: mm(gap)})});
}
console.table(rows);
for (const row of rows) {
  assert(row.soleLow > -12 && row.soleHigh < 12, row.id + ' shoe contact outside 12 mm');
  if (row.handLow != null) assert(row.handLow > -1 && row.handHigh < 3, row.id + ' counter contact');
}
console.log('Packed cast, contact in millimetres, route loops and facial cues passed.');
