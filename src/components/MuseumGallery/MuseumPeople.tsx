import {useFrame, useThree, type RootState} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import {Box3, Frustum, Group, MathUtils, Matrix4, Mesh, PerspectiveCamera, Texture, Vector3} from 'three';
import {MUSEUM_VISITOR_CAST as cast, MUSEUM_VISITOR_ROUTES, museumProcessionReaders, museumVisitReaders, type MuseumVisitorRoute} from '../../data/museum/museumVisitorRoutes';
import {museumEscortDetail, museumEscortParty, museumPeopleVisit, museumProcessionParty, type MuseumPersonDetail} from '../../data/museum/museumPeopleBudget';
import {MuseumWallOcclusion} from './museumVisibility';
import {useAtriumMotion} from './museumAtriumMotion';
import type {useMuseumPeopleAudio, MuseumAudibleVisitor} from './museumPeopleAudio';
import {createVisitorMotion} from './museumVisitorMotion';
import {createEscortMotion} from './museumEscortMotion';
import type {MuseumDocentFrame} from './museumDocentFrame';
import {loadMuseumMotion, loadMuseumPerson} from './museumPersonModel';

// Bounds also drive prefetch. The curved passage stays inside its control
// polygon's padded box, including both walkers' arms and the stride.
const longVisitParty=[...museumProcessionParty,...['skeptics-speaker','skeptics-listener'].map(id=>MUSEUM_VISITOR_ROUTES.find(r=>r.id===id)!)];
const paths = new Map(MUSEUM_VISITOR_ROUTES.map(route => {
  const path = new Box3();
  for (const stop of route.stops) path.expandByPoint(new Vector3(stop.x, 1, stop.z));
  for (const stop of museumProcessionReaders.get(route)?.stops ?? []) path.expandByPoint(new Vector3(stop.x, 1, stop.z));
  for (const stop of museumVisitReaders.get(route)?.stops ?? []) path.expandByPoint(new Vector3(stop.x, 1, stop.z));
  for (const [x,z] of route.crossing?.via ?? []) path.expandByPoint(new Vector3(x, 1, z));
  path.expandByVector(new Vector3(.66, 1.05, .66));
  return [route, path];
}));

async function prepare(route: MuseumVisitorRoute, clips: ReturnType<typeof loadMuseumMotion>) {
  const [name, scale, lift, coat] = cast[route.id];
  const [animations, model] = await Promise.all([
    clips, loadMuseumPerson(name, route.nodeId.startsWith('place:'), route.role, route.id==='skeptics-speaker' ? '#455975' : coat),
  ]);
  model.root.name = 'Museum visitor · ' + route.id;
  model.root.userData.museumVisitor = route.id;
  model.root.scale.setScalar(scale);
  model.root.position.y = lift;
  model.root.visible = false;
  const motion = createVisitorMotion(model, route, animations, MUSEUM_VISITOR_ROUTES.indexOf(route),
    museumProcessionReaders.get(route),museumVisitReaders.get(route));
  const slot = longVisitParty.indexOf(route);
  return {model, motion, route, slot, escortMotion: undefined as ReturnType<typeof createEscortMotion> | undefined,
    path: paths.get(route)!, distance: Infinity, resident: false, detail: 'far' as MuseumPersonDetail, nextPose: 0};
}
type Person = Awaited<ReturnType<typeof prepare>>;

// Link the visible guide's materials in parallel and spread texture uploads
// over several frames. Drawing her cold can stall the entire first walk.
async function prepareGuideRendering(person: Person, {gl, camera, scene}: RootState, needed: () => boolean) {
  if (!gl.extensions.has('KHR_parallel_shader_compile')) return;
  const list = new Group();
  const textures = new Set<Texture>();
  person.model.scene.traverseVisible(object => {
    if (!(object instanceof Mesh)) return;
    list.children.push(object); // temporary draw list, preserve the rig's parentage
    for (const value of Object.values(object.material)) {
      if (value instanceof Texture) textures.add(value);
    }
  });
  async function upload() {
    let count = 0;
    for (const texture of textures) {
      if (count++ % 4 === 0) {
        await new Promise(requestAnimationFrame);
        if (!needed()) return;
      }
      gl.initTexture(texture);
    }
  }
  await Promise.all([gl.compileAsync(list, camera, scene), upload()]);
}

function release(person: Person) {
  if (person.detail !== 'far') person.model.detail('far');
  if (person.resident) person.model.rest();
  person.detail = 'far';
  person.resident = false;
  person.nextPose = 0;
}

function collection(group: Group, get: () => RootState) {
  const {invalidate} = get();
  const people = new Map<string, Person>();
  const resting = new Map<string, Person>();
  const motions = new Map<string, ReturnType<typeof loadMuseumMotion>>();
  const pending = new Set<string>();
  const failed = new Set<string>();
  let active = '';
  let tour: MuseumDocentFrame | undefined;
  let party = museumEscortParty;
  let openingParty = party;
  let routes: MuseumVisitorRoute[] = [];
  let next: number | undefined;
  let eye: Vector3 | undefined;
  const lastCheck = new Vector3();
  let waiting = false;

  function ready() {
    // A missing optional character must not strand a visitor before the
    // first line of the tour. Allow a later visit to retry the download.
    if (tour) tour.ready = openingParty.every(r => people.has(r.id) || failed.has(r.id));
  }

  function start(route: MuseumVisitorRoute) {
    pending.add(route.id);
    const rig = cast[route.id][0].includes('Female') ? 'female' : 'male';
    const take = route.role === 'rest' || route.role === 'reader' ? 'seated-' + rig : rig;
    const clips = motions.get(take) ?? loadMuseumMotion(take);
    motions.set(take, clips);
    void prepare(route, clips).then(async person => {
      if (!tour && person.model.guide && routes.includes(route)) {
        // A driver that cannot prepare ahead can still draw her normally.
        await prepareGuideRendering(person, get(), () => routes.includes(route)).catch(error => {
          console.warn('Preparing the guide on first draw', error);
        });
      }
      if (!routes.includes(route)) {
        person.model.dispose();
        pending.delete(route.id);
        return;
      }
      people.set(route.id, person);
      group.add(person.model.root);
      ready();
      invalidate();
    }).catch(error => {
      failed.add(route.id);
      if (motions.get(take) === clips) motions.delete(take);
      ready();
      invalidate();
      console.warn('Museum visitor unavailable', route.id, error);
    });
  }
  function loadNext() {
    // A chapter may begin far from the original lobby paths. Give the
    // other four guests priority without decoding all seven at once.
    const member = tour && party.find(r=>!pending.has(r.id));
    if (member) {
      start(member);
      next = window.setTimeout(loadNext,55);
      return;
    }
    // A sprint covers 9 m/s. Leave at least 11 m before the first trace of
    // a figure and give the nearest routes priority on a reverse approach.
    let route: MuseumVisitorRoute | undefined;
    let nearest = Infinity;
    waiting = false;
    for (const candidate of routes) {
      if (pending.has(candidate.id)) continue;
      const distance = eye ? paths.get(candidate)!.distanceToPoint(eye) : 0;
      if (distance > 50) {
        waiting = true;
        continue;
      }
      if (distance >= nearest) continue;
      nearest = distance;
      route = candidate;
    }
    if (!route) {
      if (waiting && eye) lastCheck.copy(eye);
      return;
    }
    waiting = false;
    start(route);
    next = window.setTimeout(loadNext, route.nodeId === active ? 70 : 120);
  }
  return {
    people,
    approach(position: Vector3) {
      eye = position;
      // With a still camera there is no polling and no demand for frames.
      if (waiting && lastCheck.distanceToSquared(position) > .25) loadNext();
    },
    visit(node: string, escort?: MuseumDocentFrame, escortOnly?: boolean) {
      const entering = !active;
      active = node;
      tour = escort;
      const visit = museumPeopleVisit(node);
      const procession = escort?.actors.length === museumProcessionParty.length && visit.procession.length > 0;
      party = procession ? museumProcessionParty : museumEscortParty;
      routes = escort ? (escortOnly ? party : procession ? visit.procession : visit.touring) : visit.routes;
      if(escort?.actors.length===longVisitParty.length){
        party=longVisitParty;
        const castNames=new Set(longVisitParty.map(r=>cast[r.id][0]));
        routes=[...longVisitParty,...(escortOnly?[]:visit.procession.filter(r=>!castNames.has(cast[r.id][0])))];
     }
     clearTimeout(next);
      // At reception the bench is in the shot too. Load everyone in view
      // together, leaving distant gallery visitors on the staggered queue.
      const reception = tour && node.startsWith('place:');
      const seated = reception && routes.find(route => route.id === 'bench');
      openingParty = seated ? [...party,seated] : party;
      waiting = false;
      for (const id of failed) pending.delete(id);
      failed.clear();
      // Retain a bounded set of bound rigs for a quick about-face. Detached
      // people release their maps and bone textures before the next upload.
      for (const [id, person] of people) {
        if (routes.includes(person.route)) continue;
        people.delete(id);
        person.model.root.removeFromParent();
        release(person);
        resting.set(id, person);
      }
      for (const [id, person] of resting) {
        if (routes.includes(person.route)) {
          resting.delete(id);
          people.set(id, person);
          group.add(person.model.root);
        } else if (!active || resting.size > 19) {
          resting.delete(id);
          person.model.dispose();
          pending.delete(id);
        }
      }
      // Prepare the whole opening sightline before the shop and side rooms.
      const welcome = entering && routes[0]?.role === 'reception';
      if (welcome && !pending.size) {
        for (const route of routes) {
          if (route.nodeId === node && (route.role === 'reception' || route.id.startsWith('dome-')
            || museumProcessionParty.includes(route) || route.id === 'bench')) start(route);
        }
      }
      if (tour) {
        for (const member of reception ? openingParty : museumEscortParty) {
          if (!pending.has(member.id)) start(member);
        }
        ready();
      }
      const gathering = tour && party.some(r=>!pending.has(r.id));
      if (routes.length) next = window.setTimeout(loadNext, gathering ? 55 : welcome ? 85 : entering ? 0 : 350);
    },
  };
}

export function MuseumPeople({node, running, sound, reduced, compact, audio, escort, escortOnly}: {
  node: string; running: boolean; sound: boolean; reduced: boolean; compact: boolean;
  audio: Pick<ReturnType<typeof useMuseumPeopleAudio>, 'frame'>;
  escort?: MuseumDocentFrame;
  escortOnly?: boolean;
}) {
  const clock = useAtriumMotion();
  const get = useThree(s => s.get);
  const group = useMemo(() => new Group(), []);
  const company = useMemo(() => collection(group, get), [group, get]);
  useLayoutEffect(() => () => company.visit(''), [company]);
  useLayoutEffect(() => company.visit(node,escort,escortOnly), [company, node, escort, escortOnly]);
  const view = useMemo(() => ({
    frustum: new Frustum(), occlusion: new MuseumWallOcclusion(), box: new Box3(), projection: new Matrix4(),
    audible: [] as MuseumAudibleVisitor[], nearby: [] as Person[],
  }), []);
  useFrame(({camera}) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const {frustum, occlusion, box, projection, audible, nearby} = view;
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    occlusion.update(camera, frustum);
    const eye = camera.position;
    company.approach(eye);
    audible.length = nearby.length = 0;
    const time = reduced ? 0 : clock.time.value;
    const guide = escort ? undefined : company.people.get('guide');
    const procession = escort?.actors.length === museumProcessionParty.length || escort?.actors.length===longVisitParty.length;
    const alongside = procession && (escort?.tourId==='first' || escort?.tourId==='giants') ? 'visit' : procession;
    const leader = guide && guide.path.distanceToPoint(eye) < 40 ? guide.motion.sample(time, eye) : undefined;
    let retired = false;
    for (const person of company.people.values()) {
      const {model, motion, route, slot} = person;
      const member = escort && slot >= 0 ? escort.actors[slot] : undefined;
      if (slot >= 0) model.light.value = !member || node.startsWith('place:');
      const range = member ? Math.hypot(eye.x-member.x,eye.z-member.z) : person.path.distanceToPoint(eye);
      // Retire distant entrance textures gradually while crossing Gallery
      // 01. This avoids a 17-person disposal burst at the Gallery 02 door.
      if (range > 40 || (!member && (!sound || range > 22) && !frustum.intersectsBox(person.path))) {
        model.root.visible = false;
        person.nextPose = 0;
        if (range > 40 && person.resident && !retired) {
          release(person);
          retired = true;
        }
        continue;
      }
      const companyMotion = member ? (person.escortMotion ??= createEscortMotion(model,motion.player,slot)) : undefined;
      const escortState = escort && member && companyMotion
        ? companyMotion.sample(member,escort.time,reduced,escort.holding,time) : undefined;
      const state = escortState ? escortState
        : person === guide && leader ? leader : motion.sample(time, eye, leader,alongside);
      const {x, z} = state;
      const distance = person.distance = Math.hypot(x - eye.x, z - eye.z);
      if (sound && distance < 22) {
        audible.push(state);
        // Footfalls and conversational turns continue out of sight.
        if (!member && running && !reduced) clock.request(120);
      }
      const extent = member?.gesture ? .89 : .66;
      box.min.set(x - extent, 0, z - extent);
      box.max.set(x + extent, member ? 2.15 : 2.05, z + extent);
      model.root.visible = distance > .44 && distance < 39
        && frustum.intersectsBox(box) && !occlusion.hides(box);
      if (!model.root.visible) {
        person.nextPose = 0;
        // A walker can enter an otherwise still view without any camera input.
        if (!member && running && !reduced && route.speed && distance < 42 &&
            frustum.intersectsBox(person.path) && !occlusion.hides(person.path)) clock.request(240);
        continue;
      }
      person.resident = true;
      if (!member && route.role !== 'reception' && distance < 16) nearby.push(person);
      // A held tour no longer schedules camera frames. Let the room finish
      // each visible guest's step, then sample at the quiet listening rate.
      if (escortState && escort?.holding && running && !reduced)
        clock.request(escortState.settling ? 20 : compact ? 65 : 48);
      if (!member && running && !reduced) {
        const animated = state.moving || route.role !== 'visitor';
        clock.request(distance > 20 ? 110 : compact ? 60 : animated && distance < 12 ? 29 : 48);
      }
      // Sample positions and sound at the input frame rate. A distant reader
      // can hold a pose for several frames while the camera moves past.
      if (member || distance < 9 || !running || reduced || time >= person.nextPose) {
        // Keep the guide solid during close conversations. Fade only at the camera.
        const solidAt = model.guide ? .64 : .94;
        (companyMotion ?? motion).animate(MathUtils.smoothstep(distance,.44,solidAt) * (1 - MathUtils.smoothstep(distance,32,39)), reduced);
        person.nextPose = time + (distance > 20 ? state.moving ? .045 : .095 : state.moving ? .025 : .038);
      }
    }
    if (sound) audio.frame(camera, audible);
    nearby.sort((a,b) => (a.distance - Number(a.detail === 'near')) - (b.distance - Number(b.detail === 'near')));
    const {limit} = museumPeopleVisit(node);
    nearby.length = Math.min(nearby.length, escort ? Math.max(0,limit-2) : limit);
    for (const person of company.people.values()) {
      const {route, model, slot} = person;
      const detail = escort && slot >= 0 && slot < escort.actors.length
        ? escort?.actors.length===longVisitParty.length ? 'near' : museumEscortDetail(slot,limit,procession)
        : nearby.includes(person) || (route.role === 'reception' && route.nodeId === node) ? 'near' : 'far';
      if (person.detail !== detail) {
        person.detail = detail;
        model.detail(detail);
      }
    }
  });
  return <primitive object={group}/>;
}
