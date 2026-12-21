// Exercise Anna's visible rig as well as the hidden driver checked by the cast tests.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Group, Texture, Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createServer} from 'vite';
import {readRig} from './museumPersonTestRig.mjs';
import {MUSEUM_VISITOR_ROUTES as routes, MUSEUM_VISITOR_CAST as cast} from '../src/data/museum/museumVisitorRoutes.ts';
import {createVisitorMotion} from '../src/components/MuseumGallery/museumVisitorMotion.ts';

const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {watch: null, middlewareMode: true, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true, include: []},
});
const component = name => server.ssrLoadModule('/src/components/MuseumGallery/' + name);
try {
  const {fitGuide} = await component('guide/guide.js');
  const route = routes.find(r => r.id === 'guide');
  const [name, scale, lift] = cast[route.id];
  const {scene} = await readRig('models/' + name);
  const {animations} = await readRig('motion/female');
  const root = new Group(), expression = new Vector3();
  root.scale.setScalar(scale);
  root.position.y = lift;
  root.add(scene);
  scene.traverse(mesh => { if (mesh.isSkinnedMesh) mesh.visible = false; });

  // Keep the actual skeleton and facial targets. Skip browser-only image decoding.
  const loader = new GLTFLoader().register(() => ({name: 'GeometryOnly', loadTexture: async () => new Texture()}));
  const bytes = await readFile(new URL('../src/assets/museum/guide/guide.glb', import.meta.url));
  const {scene: avatar} = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  // Compaction must keep the original shape for every expression on every layer.
  const driven = /^(viseme_(aa|E|I|O|U|FF)|jawOpen|browInnerUp|(mouthSmile|mouthDimple|browOuterUp|cheekSquint|eyeBlink|eyeSquint)(Left|Right))$/;
  const shapes = new Map();
  avatar.traverse(mesh => {
    if (!mesh.morphTargetDictionary) return;
    const channels = Object.entries(mesh.morphTargetDictionary).filter(([name]) => driven.test(name));
    shapes.set(mesh, channels.map(([name, i]) => [name, mesh.geometry.morphAttributes.position[i]]));
  });
  const guide = fitGuide(scene, avatar, expression, {value: 1});
  for (const [mesh, channels] of shapes) {
    assert.equal(mesh.morphTargetInfluences.length, channels.length, mesh.name);
    for (const [name, shape] of channels) {
      const index = mesh.morphTargetDictionary[name];
      assert.equal(mesh.geometry.morphAttributes.position[index], shape, mesh.name + ' ' + name);
    }
  }
  const model = {root, scene, head: scene.getObjectByName('Bip01_Head'), expression, guide, ground() {}};
  const ambient = createVisitorMotion(model, route, animations, routes.indexOf(route));
  const eye = new Vector3(107, 1.7, -69);
  const face = avatar.getObjectByName('Head_Mesh');
  assert.equal(face.morphTargetInfluences.length, 20);
  // Measure relative to Anna, so sliding across the room in a fixed pose fails.
  const local = name => avatar.worldToLocal(avatar.getObjectByName(name).getWorldPosition(new Vector3()));
  function pose(time, reduced = false) {
    ambient.sample(time, eye);
    ambient.animate(1, reduced);
    root.updateMatrixWorld(true);
    return {hand: local('LeftHand'), foot: local('LeftFoot'), jaw: face.morphTargetInfluences[face.morphTargetDictionary.jawOpen]};
  }
  const opening = pose(0);
  assert(Math.abs(opening.hand.x) < .35, 'Anna starts with her arms spread');
  assert(opening.hand.distanceTo(pose(4).hand) > .01, 'Frozen at the meeting point');
  const departure = route.stops[0].dwell - route.offset;
  assert(opening.hand.distanceTo(pose(departure - .9).hand) > .04, 'Frozen while turning');
  assert(pose(departure + .5).foot.distanceTo(pose(departure + 1.5).foot) > .15, 'Sliding instead of stepping');
  for (let frame = 0; frame <= Math.ceil(ambient.period * 30); frame++) {
    const {hand, jaw} = pose(frame / 30);
    assert(jaw >= 0 && jaw <= 1, 'Invalid jaw opening at frame ' + frame);
    assert(hand.distanceTo(local('RightHand')) < .85, 'Arms spread at frame ' + frame);
  }
  const still = pose(0, true);
  assert.equal(still.jaw, 0, 'Speaking with reduced motion');
  assert(still.hand.distanceTo(opening.hand) < .001, 'Clock reset lost the standing pose');

  // Leave a held tour at reception. Resume the same character's ambient motion.
  const {longVisits: [tour]} = await server.ssrLoadModule('/src/data/museum/museumLongVisits.ts');
  const {tourNode} = await component('museumDocentRoute.ts');
  const {createDocentMotion} = await component('museumDocentMotion.ts');
  const {createEscortMotion} = await component('museumEscortMotion.ts');
  const session = createDocentMotion(tour, tourNode(tour, 0));
  session.rest(0, 1, session.view(0, 16/9, 1), tour.longVisit.recordings['first-00']);
  const escort = createEscortMotion(model, ambient.player, 0);
  for (let i = 0; i <= 20; i++) {
    escort.sample(session.frame.actors[0], 1, false, i > 0, 1 + i/30);
    escort.animate(1);
  }
  const portrait = avatar.getObjectByName('Portrait A').userData;
  for (const mesh of shapes.keys()) assert.ok(mesh.morphTargetInfluences.every(Number.isFinite), mesh.name);
  assert.equal(portrait.recording, 'first-00');
  assert.equal(scene.userData.waiting, 1);
  const back = pose(0);
  assert.equal(portrait.recording, undefined);
  assert.equal(scene.userData.waiting, 0);
  assert(back.hand.distanceTo(opening.hand) < .001 && back.jaw === opening.jaw, 'Stale tour pose after returning');
  guide.dispose();
  console.log('Anna passed meeting point, turn, stride, reduced motion and return from tour checks.');
} finally {
  await server.close();
}
