// Run on Node with native type stripping. Exercise the actual packed cast,
// motion and gait at 30 Hz, including the seams between the clips.
import assert from 'node:assert/strict';
import {Group, Vector3} from 'three';
import {readRig, surface} from './museumPersonTestRig.mjs';
import {MUSEUM_VISITOR_ROUTES as routes, MUSEUM_VISITOR_CAST as cast, museumProcessionReaders} from '../src/data/museum/museumVisitorRoutes.ts';
import {createVisitorMotion} from '../src/components/MuseumGallery/museumVisitorMotion.ts';

const male = await readRig('motion/male');
const female = await readRig('motion/female');
const reader = await readRig('motion/seated-male');
const bench = await readRig('motion/seated-female');
assert.deepEqual(routes.map(route => route.id).sort(), Object.keys(cast).sort());
const mm = metres => Math.round(metres * 1000 * 100) / 100;
const rows = [];
let readerCount = 0, readerError = 0;
const alternatives = [...museumProcessionReaders.values()].filter(r=>!routes.includes(r));
for (const route of [...routes,...alternatives]) {
  const index = routes.findIndex(r=>r.id === route.id);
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
  if (route.role === 'visitor' && route.nodeId.startsWith('hall:') && route.stops.length === 2) {
    // Out-and-back walks have equal travel times in each direction. At
    // the middle of each dwell the reader should be looking at the label.
    for (const [i,stop] of route.stops.entries()) {
      const middle = (i * motion.period + route.stops[0].dwell) / 2;
      const t = middle - route.offset;
      motion.sample(t - Math.floor(t / motion.period)*motion.period,eye);
      motion.animate(1);
      root.updateMatrixWorld(true);
      for (const side of ['L','R']) {
        const pupil = scene.getObjectByName('Bip01_'+side+'Eye');
        assert(pupil.parent === head, name+' eye parent');
        const toward = new Vector3().fromArray(stop.glance ?? stop.look).sub(pupil.getWorldPosition(new Vector3()));
        const gaze = new Vector3(1,0,0).transformDirection(pupil.matrixWorld);
        const error = gaze.angleTo(toward)*180/Math.PI;
        assert(error < 9,route.id+' missed label '+i+' by '+error);
        readerError = Math.max(readerError,error);
      }
      readerCount++;
    }
  }
  if (hands) {
    // Switching on reduced motion sets the clock back to zero mid-greeting.
    motion.sample(0, new Vector3(127, 1.7, -84));
    motion.animate(1);
    assert(expression.toArray().every(value => value >= 0 && value <= 1),
      'Invalid facial weights after the clock resets ' + expression.toArray());
  }
  rows.push({id: route.id + (alternatives.includes(route) ? ' · beside tour' : ''), seconds: +duration.toFixed(2), steps, soleLow: mm(low), soleHigh: mm(high),
    ...(hands && {handLow: mm(palm), handHigh: mm(gap)})});
}
console.table(rows);
for (const row of rows) {
  assert(row.soleLow > -12 && row.soleHigh < 12, row.id + ' shoe contact outside 12 mm');
  if (row.handLow != null) assert(row.handLow > -1 && row.handHigh < 3, row.id + ' counter contact');
}
console.log('Packed cast, contact in millimetres, route loops and facial cues passed.',{readerCount,readerError});
