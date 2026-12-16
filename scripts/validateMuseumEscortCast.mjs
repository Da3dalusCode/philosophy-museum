// Run with native TypeScript stripping. No browser, image decode or audio.
import assert from 'node:assert/strict';
import {Group, Line3, Quaternion, Vector3} from 'three';
import {createServer} from 'vite';
import {readRig, readRigMaps, surface} from './museumPersonTestRig.mjs';
import {createVisitorMotion} from '../src/components/MuseumGallery/museumVisitorMotion.ts';
import {MUSEUM_VISITOR_CAST as cast} from '../src/data/museum/museumVisitorRoutes.ts';

const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {watch: null, middlewareMode: true, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true, include: []},
});
const data = name => server.ssrLoadModule('/src/data/museum/' + name + '.ts');
const component = name => server.ssrLoadModule('/src/components/MuseumGallery/' + name + '.ts');
const degrees = radians => radians * 180 / Math.PI;
const temp = new Quaternion();

try {
  globalThis.window = {location: {search: ''}};
  const {museumWitnessTour} = await data('museumWitnessTour');
  const {tourIncludes,tourRecordingKey,tourNode} = await component('museumDocentRoute');
  const {museumPointFromWorld} = await component('museumWorldTransform');
  const {isValidMuseumPosition} = await component('museumMovement');
  const {museumDocentTours} = await data('museumDocentTours');
  const {museumDocentScript, museumDocentQuestions} = await data('museumDocentScript');
  const {getMuseumRuntimeHallNode,MUSEUM_RUNTIME_NODES} = await data('museumBuildingRuntime');
  const {museumPeopleVisit, museumProcessionParty, museumEscortDetail, museumPersonMapSize} = await data('museumPeopleBudget');
  const {museumProcessionReaders} = await data('museumVisitorRoutes');
  const {decodedTextureBytes} = await data('museumTexturePolicy');
  const {createDocentMotion, speakerAt} = await component('museumDocentMotion');
  const {createEscortMotion} = await component('museumEscortMotion');
  const {badgeCentre} = await component('museumDocentBadge');
  const square = width => decodedTextureBytes({width, height: width, mipmaps: true});
  const near = square(320) + square(288) + square(160);
  const far = square(64) + square(52) + square(32);
  const company = [];
  for (const [slot, route] of museumProcessionParty.entries()) {
    const [name, scale, lift] = cast[route.id];
    const {scene} = await readRig('models/' + name);
    const {animations} = await readRig(name.includes('Female') ? 'motion/female' : 'motion/male');
    const root = new Group();
    root.add(scene);
    root.scale.setScalar(scale);
    root.position.y = lift;
    const joint = id => scene.getObjectByName('Bip01_' + id);
    const head = joint('Head'), expression = new Vector3();
    const model = {root, scene, head, expression, ground() {}};
    const ambient = createVisitorMotion(model, route, animations, slot);
    const motion = createEscortMotion(model, ambient.player, slot);
    const maps = readRigMaps(name);
    const bytes = detail => maps.reduce((total, map) => {
      const width = detail === 'near' ? map.width : museumPersonMapSize(detail, !slot, map.name);
      assert(width > 0 && width <= map.width, name + ' ' + map.name + ' ' + detail);
      return total + square(width);
    }, 0);
    assert(bytes('near') <= near && bytes('far') <= far, name + ' ordinary residency');
    const skins = new Set();
    scene.traverse(mesh => { if (mesh.isSkinnedMesh) skins.add(mesh.skeleton); });
    assert(skins.size <= 2 && [...skins].every(skin => skin.bones.length <= 100), name + ' bone textures');
    const toes = ['L_Toe0','R_Toe0'].map(id => ({bone:joint(id), last:new Vector3()}));
    company.push({name, slot, bytes, joint, root, head, expression, ambient, motion, toes, drift:[],
      shoes: surface(scene, /_(Foot|Toe)/), previous: new Quaternion(), low: Infinity, high: -Infinity, steps: 0, opening: 0});
  }

  assert.equal(company.length,7);
  const [guide] = company;
  const fingers = surface(guide.root, /R_Finger/);
  const aim = (joint, target, axis = new Vector3(1,0,0)) => degrees(axis.applyQuaternion(
    joint.getWorldQuaternion(temp)).angleTo(target.clone().sub(joint.getWorldPosition(new Vector3()))));
  let clock = 0, frames = 0, stops = 0, handError = 0, headError = 0, eyeError = 0, headStep = 0;
  const sides = new Set(), tiers = new Map();
  let badgeDistance, jaw = 0;
  // The ordinary visitors are on independent clocks. Leave room for
  // every possible phase of their visit, even after a long pause.
  const flat = ({x,z}) => new Vector3(x,0,z);
  const aisles = [...museumProcessionReaders.values()].map(({stops}) => {
    assert(stops.length===1 || stops.length===2);
    return new Line3(flat(stops[0]),flat(stops.at(-1)));
  });
  const p = new Vector3(), q = new Vector3();
  let minReader = Infinity;
  function checkReaders({x,z}) {
    p.set(x,0,z);
    for (const path of aisles) minReader = Math.min(minReader,path.closestPointToPoint(p,true,q).distanceTo(p));
  }

  // Check the short visits separately. A longer, easier route must not
  // dilute an existing footwork or gait regression.
  function rollCall(actors) {
    for (const a of actors) {
      a.drift.sort((x,y) => x-y);
      a.median = a.drift[Math.floor(a.drift.length/2)];
      a.p95 = a.drift[Math.floor(a.drift.length*.95)];
      assert(a.drift.length > 500 && a.median < .002 && a.p95 < .019,
        a.name + ' stance drift in metres per frame ' + a.median + ', ' + a.p95);
      assert(a.low > -.012 && a.high < .012, a.name + ' ground contact ' + a.low + ' to ' + a.high);
      assert(a.steps > 0, a.name + ' footsteps');
      assert.equal(a.opening > .25,a.slot < (actors.length===3 ? 1 : 3),a.name+' speech');
      a.ambient.sample(3,new Vector3());
      a.ambient.animate(1);
      assert(a.head.getWorldQuaternion(temp).toArray().every(Number.isFinite), 'Return to meeting point');
    }
    const mm = x => +(x*1000).toFixed(2);
    console.table(actors.map(({name,low,high,steps,median,p95,opening}) =>
      ({name,lowMM:mm(low),highMM:mm(high),medianDriftMM:mm(median),p95DriftMM:mm(p95),steps,opening})));
  }
  for (const tour of [...museumDocentTours,museumWitnessTour]) {
    if (tour.continuous) {
      rollCall(company.slice(0,3));
      for (const actor of company) {
        actor.steps = actor.opening = 0;
        actor.drift.length = 0;
        actor.low = Infinity;
        actor.high = -Infinity;
      }
    }
    const actors = tour.continuous ? company : company.slice(0,3);

    const node = getMuseumRuntimeHallNode(tour.hallId);
    if (tour.continuous) {
      for (const room of MUSEUM_RUNTIME_NODES) {
        const {routes, procession, limit} = museumPeopleVisit(room.id);
        if (!tourIncludes(tour,room)) {
          assert.equal(procession.length,0,room.id);
          continue;
        }
        assert(procession.length <= routes.length,room.id+' more models on tour');
        for (const a of actors) assert.equal(procession.filter(r => cast[r.id][0] === a.name).length,1,a.name);
        const allocation = actors.reduce((sum,a) => sum + a.bytes(museumEscortDetail(a.slot,limit,true)),0);
        const local = procession.slice(7);
        assert(local.every(r => !r.crossing && (r.nodeId.startsWith('place:') || museumProcessionReaders.has(r))),room.id);
        if (room.publicHallId) assert(local.some(r=>r.nodeId===room.id),'No other visitors in '+room.id);
        assert(allocation <= near*2,room.id+' procession maps');
        tiers.set('procession',allocation);
      }
    } else {
      const {routes, touring, limit} = museumPeopleVisit(node.id);
      assert(touring.length <= routes.length, 'Tour added extra people in ' + tour.id);
      assert(touring.slice(3).every(r => r.nodeId !== node.id && r.crossing?.west !== node.id && r.crossing?.east !== node.id),
        'Visitor in touring room ' + tour.id);
      for (const actor of actors) assert.equal(touring.filter(r => cast[r.id][0] === actor.name).length, 1, actor.name);
      const allocation = actors.reduce((sum,a) => sum + a.bytes(museumEscortDetail(a.slot,limit)),0);
      assert(allocation <= near * Math.min(limit,2), tour.id + ' visitor maps');
      tiers.set(limit, allocation);
    }
    const sim = createDocentMotion(tour,node);
    assert.equal(sim.frame.actors.length,actors.length);

    const pose = (checkTurn = true, reduced = false) => {
      clock += 1/30;
      frames++;
      for (const a of actors) {
        const actor = sim.frame.actors[a.slot];
        if (tour.continuous) checkReaders(actor);
        const state = a.motion.sample(actor,clock,reduced);
        assert(!state.talking, 'Ambient murmur during narration');
        if (state.step) a.steps++;
        a.motion.animate(1);
        a.root.updateMatrixWorld(true);
        const floor = a.shoes(p => p.y);
        a.low = Math.min(a.low,floor);
        a.high = Math.max(a.high,floor);
        // A shoe can scrape along the floor while staying at exactly the
        // right height. Measure the steadier forefoot in consecutive frames.
        let drift = Infinity;
        const toe = new Vector3();
        for (const {bone,last} of a.toes) {
          toe.setFromMatrixPosition(bone.matrixWorld);
          if (checkTurn && actor.speed >= 1 && last.y < .014 && toe.y < .014) {
            drift = Math.min(drift,Math.hypot(toe.x-last.x,toe.z-last.z));
          }
          last.copy(toe);
        }
        if (Number.isFinite(drift)) a.drift.push(drift);
        a.head.getWorldQuaternion(temp);
        if (checkTurn) {
          const change = degrees(a.previous.angleTo(temp));
          headStep = Math.max(headStep,change);
        }
        a.previous.copy(temp);
        assert(a.expression.toArray().every(weight => weight >= 0 && weight <= 1));
        if (!actor.speaking || reduced || (a.slot && !tour.continuous)) assert.equal(a.expression.z,0);
        if (actor.speaking && actor.mouth>.4 && !reduced) assert(a.expression.z>.25,a.name+' silent');
        a.opening = Math.max(a.opening,a.expression.z);
        jaw = Math.max(jaw,a.expression.z);
      }
    };
    if (tour.continuous) {
      const intro = museumDocentScript[tourRecordingKey(tour,0)];
      for (let i=0;i<=Math.ceil(intro.duration*30);i++) {
        const t=i/30;
        sim.rest(0,t,sim.view(0,16/9,t),intro);
        pose(i>0);
        if (i===225) {
          const hand=actors[6].joint('R_Hand').getWorldPosition(new Vector3());
          assert(hand.y > 1.57, 'Latecomer did not raise her hand');
          assert(Math.abs(sim.frame.actors[0].focus[0]-sim.frame.actors[6].x)<.05,'Guide missed the wave');
        }
      }
    }
    for (const [index, leg] of sim.legs.entries()) {
      const {id,indicate} = tour.stops[index];
      const line = museumDocentScript[tourRecordingKey(tour,index+1)];
      for (let i = 0; i <= Math.ceil(leg.duration*30); i++) {
        const eye = sim.walk(index+1,Math.min(i/30,leg.duration),16/9,1);
        if (tour.continuous) checkReaders(eye);
        pose(i > 0);
      }
      assert(indicate.length, id + ' has no gesture');
      const cues = new Set(indicate.map(([start,end]) => Math.round(15*(start+end))));
      const last = Math.ceil(30*Math.max(tour.continuous ? line.duration : 5,...indicate.map(([,end]) => end)));
      for (let i = 0; i <= last; i++) {
        const t = i / 30;
        const eye = sim.view(index+1,16/9,t);
        if (tour.continuous) checkReaders(eye);
        sim.rest(index+1,t,eye,line);
        pose();
        if (tour.continuous && t < line.duration) {
          const speaking = sim.frame.actors.findIndex(a => a.speaking);
          assert.equal(speaking,speakerAt(line,t),id+' wrong speaker');
          assert.equal(sim.frame.actors.filter(a=>a.speaking).length,1,id+' overlapping speakers');
          if (id === 'jainism' && (t === 24 || t === 58)) {
            const [,jon,kit] = sim.frame.actors;
            assert(t === 24 ? jon.z > kit.z : jon.z < kit.z,'Missing trade of places');
            if (t === 24) assert(Math.abs(kit.focus[2]-jon.z)<.05,'Missed glance across the bronze');
          }
        }
        if (!cues.delete(i)) continue;
        const actor = sim.frame.actors[0];
        assert.equal(actor.gesture,1,id);
        const target = new Vector3(...actor.subject);
        const left = aim(guide.joint('L_Hand'),target), right = aim(guide.joint('R_Hand'),target);
        sides.add(left < right ? 'L' : 'R');
        handError = Math.max(handError,Math.min(left,right));
        headError = Math.max(headError,aim(guide.head,target,new Vector3(.156,.988,0)));
        eyeError = Math.max(eyeError,aim(guide.joint('LEye'),target),aim(guide.joint('REye'),target));
      }
      assert.equal(cues.size,0);
      stops++;
      if (id === 'sartre-bad-faith') {
        sim.rest(index+1,19,sim.view(index+1,16/9,19),line);
        pose(false);
        const badge = guide.joint('Spine2').localToWorld(new Vector3(...badgeCentre));
        badgeDistance = fingers(p => p.distanceTo(badge));
      }
      if (tour.continuous) {
        // The same people must leave from the places they just occupied,
        // including the reversal of Jon and Kit after the bronze.
        if (index+1<tour.stops.length) {
          const end=sim.frame.actors.map(a=>[a.x,a.z]);
          sim.walk(index+2,0,16/9,1);
          assert.deepEqual(sim.frame.actors.map(a=>[a.x,a.z]),end,id+' jump at departure');
        }
        continue;
      }
      sim.rest(index+1,2,sim.view(index+1,16/9,2),line,true);
      pose(false,true);
    }
  }

  rollCall(company);
  // Pausing for a question mid-crossing must leave their feet planted.
  const sim = createDocentMotion(museumWitnessTour,getMuseumRuntimeHallNode(museumWitnessTour.hallId));
  const index = museumWitnessTour.stops.findIndex(s=>s.id==='jainism')+1;
  const key = tourRecordingKey(museumWitnessTour,index);
  const position = () => sim.frame.actors.map(a=>[a.x,a.z,a.yaw]);
  const view = sim.view(index,16/9,47);
  sim.rest(index,47,view,museumDocentScript[key]);
  sim.frame.seconds = 47;
  const before = position();
  sim.rest(index,4,view,museumDocentQuestions[key].answer,false,true);
  assert.deepEqual(position(),before);
  sim.rest(index,21,view,museumDocentScript[key],true);
  const still = position();
  sim.rest(index,56,view,museumDocentScript[key],true);
  assert.deepEqual(position(),still,'Movement when reduced');
  assert(sim.frame.actors.every(a=>!a.speaking && !a.turn && !a.speed),'Animation when reduced');

  // Request Next throughout each arrival or exchange. Check that nobody
  // jumps into place, cuts through a case or crosses another person's path.
  const group = sim.frame.actors;
  const distance = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  for (const [stop,from,to] of [[0,0,8.5],[index,43.6,50.9]]) {
    const room = tourNode(museumWitnessTour,stop);
    const {bounds,wallColliders,obstacleColliders,spatialCells} = room.layout;
    const obstacles = [...wallColliders,...obstacleColliders];
    const speech = museumDocentScript[tourRecordingKey(museumWitnessTour,stop)];
    for (let i=Math.round(from*10);i<=Math.round(to*10);i++) {
      sim.rest(stop,i/10,sim.view(stop,16/9,i/10),speech);
      const previous = group.map(({x,z})=>({x,z}));
      for (let k=0;k<=300;k++) {
        const camera = sim.walk(stop+1,k/30,16/9,1);
        for (const [j,a] of group.entries()) {
          const local = museumPointFromWorld(room,a);
          assert(isValidMuseumPosition(local,.38,bounds,obstacles,spatialCells),'Obstructed skip');
          assert(distance(a,previous[j])<1.67/30,'Abrupt step after Next');
          assert(distance(a,camera)>1,'Skip through viewer');
          for (let l=0;l<j;l++) assert(distance(a,group[l])>.85,'Skip through party');
          previous[j].x = a.x;
          previous[j].z = a.z;
        }
      }
    }
  }
  console.log({frames, stops, tiers, sides, handError, headError, eyeError, headStep, badgeDistance, jaw, minReader});
  assert(minReader>1.1,'Party obstructs an independent visitor');
  assert.equal(sides.size,2,'Never indicated a work on the other side');
  assert(handError < 9 && headError < 17 && eyeError < 13, 'Missed the work');
  assert(headStep < 16, 'Abrupt turn of the head at 30 Hz');
  assert(badgeDistance > .015 && badgeDistance < .055, 'Hand misplaced at badge');
  assert(jaw > .25, 'Narration envelope missing from the face');
  console.log('Tour cast passed contact, gesture, gaze, narration and residency checks.');
} finally {
  delete globalThis.window;
  await server.close();
}
