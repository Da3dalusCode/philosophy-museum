import assert from 'node:assert/strict';
import {Line3, Triangle, Vector3} from 'three';
import {createServer} from 'vite';
import {visitorPassage} from '../src/components/MuseumGallery/museumVisitorMotion.ts';

const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {watch: null, middlewareMode: true, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true, include: []},
});
const data = name => server.ssrLoadModule('/src/data/museum/' + name + '.ts');
const component = name => server.ssrLoadModule('/src/components/MuseumGallery/' + name + '.ts');
const flat = ({x, z}) => new Vector3(x, 0, z);
const segments = points => points.slice(1).map((point, i) => new Line3(flat(points[i]), flat(point)));
function path(route) {
  if (!route.crossing) return segments([...route.stops, route.stops[0]]);
  const curve = visitorPassage(route);
  return segments(curve.getSpacedPoints(Math.ceil(curve.getLength() / step)));
}
const boundsBox = ({minX, maxX, minZ, maxZ}) => ({
  center: {x: (maxX + minX) / 2, z: (maxZ + minZ) / 2},
  size: {width: maxX - minX, depth: maxZ - minZ}, rotation: 0,
});

// Protect the entire face, including the edges of wide paintings, in plan view.
function sightline({position, rotationY, collider, viewpoint}, eye = viewpoint) {
  const edge = side => flat(position).addScaledVector(
    new Vector3(Math.cos(rotationY), 0, -Math.sin(rotationY)), side * collider.size.width / 2,
  );
  return new Triangle(flat(eye), edge(-1), edge(1));
}

// Sampled distances to fixed points, lines and triangles can overstate the
// minimum by at most half a step. Reserve that much in every clearance test.
const step = .04;
const minimum = {};
const near = new Vector3();
function check(id, point, kind, shapes, clearance) {
  for (const shape of shapes) {
    if (shape instanceof Line3) shape.closestPointToPoint(point, true, near);
    else shape.closestPointToPoint(point, near);
    const distance = point.distanceTo(near) - step / 2;
    minimum[kind] = Math.min(minimum[kind] ?? Infinity, distance);
    assert(distance >= clearance, `${id} obstructs ${kind} at ${point.x}, ${point.z}`);
  }
}

try {
  // Load the normal visitor layout. Offline legacy mode puts the desk elsewhere.
  globalThis.window = {location: {search: ''}};
  const {MUSEUM_VISITOR_ROUTES: routes, MUSEUM_VISITOR_CAST: cast, museumProcessionReaders} = await data('museumVisitorRoutes');
  const {MUSEUM_ATRIUM: atrium} = await data('museumEntranceAtrium');
  const {museumPeopleVisit} = await data('museumPeopleBudget');
  const {MUSEUM_RUNTIME_NODES: nodes} = await data('museumBuildingRuntime');
  const {MUSEUM_BUILDING_MANIFEST: building} = await data('museumBuildingManifest');
  const {MUSEUM_ROUTE_INLAY: inlay} = await data('museumRouteInlay');
  const {GALLERY_01_DOORWAY_CLEARANCES, GALLERY_01_TRANSVERSE_PILOT} = await data('gallery01Placement');
  const {museumPointFromWorld} = await component('museumWorldTransform');
  const {circleIntersectsCollider, isValidMuseumPosition} = await component('museumMovement');
  const walk = [...inlay.main.segments, ...inlay.crosscut.segments].map(({from, to}) => new Line3(flat(from), flat(to)));
  const occupied = nodes.filter(n => n.kind === 'entrance' || n.publicGalleryNumber || n.id === 'crossing:band-02');
  assert.equal(occupied.length, 28);
  assert.equal(new Set(routes.map(r => r.id)).size, routes.length);
  assert.deepEqual(new Set(routes.map(r => r.nodeId)), new Set(occupied.map(n => n.id)));
  assert.equal(routes.filter(r => r.role === 'reception').length, 1);
  assert.equal(routes.filter(r => r.role === 'clerk').length, 1);
  assert.equal(routes.filter(r => r.role === 'guest').length, 3);
  assert.equal(routes.filter(r => r.crossing).length, 1);
  const paths = new Map([...routes,...museumProcessionReaders.values()].map(r => [r, path(r)]));
  let samples = 0, displays = 0, entries = 0, legs = 0;
  for (const node of occupied) {
    const {layout, publicGalleryNumber: number} = node;
    const local = p => flat(museumPointFromWorld(node, p));
    const people = routes.filter(r => r.nodeId === node.id || r.crossing?.west === node.id || r.crossing?.east === node.id);
    assert(people.every(r => museumPeopleVisit(node.id).routes.includes(r)), 'Missing local cast for ' + node.id);
    assert.equal(people.length, new Set(people.map(r => cast[r.id][0])).size, 'Duplicate model in ' + node.id);
    if (node.kind === 'entrance') assert.equal(people.length, 17);
    if (number) assert(people.length >= 2, 'Unoccupied gallery ' + number);
    const exhibits = [...layout.exhibits, ...layout.supplementalExhibits ?? []];
    const views = exhibits.map(exhibit => sightline(exhibit));
    // The billiard balls are small from the aisle. Protect the diagonal
    // approach as well as the final viewing position beside the table.
    const table = exhibits.find(e => e.id === 'hume-causation-billiard-table');
    if (table) {
      views.push(sightline(table, {x:0,z:18.25}),sightline(table, {x:-4.21,z:22.99}));
    }
    const arrivals = (layout.entryViews ?? []).flatMap(({pose, expectedVisibleExhibitIds}) =>
      expectedVisibleExhibitIds.map(id => sightline(exhibits.find(e => e.id === id), pose)));
    const guide = (layout.guidedWalkLegs ?? []).flatMap(({waypoints}) => segments(waypoints));
    const circulation = segments(layout.primaryCirculation?.points ?? []);
    const landings = building.nodes.find(n => n.id === node.id).doorwaySlots.map(s => boundsBox(s.landingBounds));
    if (number === 1) landings.push(...GALLERY_01_DOORWAY_CLEARANCES.map(c => boundsBox(c.bounds)));
    const blockers = [...layout.wallColliders, ...layout.obstacleColliders, ...landings];
    const kiosk = layout.furnishings.find(f => f.kind === 'visitor-map-kiosk');
    if (kiosk) views.push(sightline({position: kiosk.center, rotationY: kiosk.rotation, collider: kiosk, viewpoint: kiosk.approachPose}));
    if (node.kind === 'entrance') arrivals.push(sightline({
      position: {x: -19.8, z: atrium.auditoriumZ}, rotationY: Math.PI / 2,
      collider: {size: {width: 3.67}}, viewpoint: layout.spawn,
    }));
    displays += exhibits.length;
    entries += arrivals.length;
    legs += layout.guidedWalkLegs?.length ?? 0;

    const alongside = people.map(r=>museumProcessionReaders.get(r) ?? r);
    const alternatives = alongside.filter(r=>!people.includes(r));
    for (const route of [...people,...alternatives]) {
      const neighbors = alternatives.includes(route) ? alongside : people;
      const {id, stops, speed, role} = route;
      const seatId = role === 'rest' ? 'entrance-orientation-bench-0' : role === 'reader' ? 'bookshop-chair-0' : null;
      const owningNode = ({x}) => {
        if (!route.crossing) return route.nodeId;
        const {west,east,doorX} = route.crossing;
        return x < -doorX ? west : x > doorX ? east : route.nodeId;
      };
      if (seatId) {
        const seat = blockers.find(c => c.id === seatId);
        assert(seat && stops.length === 1);
        const center = local(stops[0]);
        assert(Math.hypot(seat.center.x - center.x, seat.center.z - center.z) <= .065);
        assert.equal(stops[0].look[0], stops[0].x);
        assert.equal(Math.sign(stops[0].look[2] - stops[0].z), role === 'reader' ? 1 : -1);
      }
      if (role === 'clerk') {
        const counter = blockers.find(c => c.id === 'bookshop-counter');
        const staff = local(stops[0]);
        assert.equal(stops.length, 1);
        assert(Math.abs(staff.x - counter.center.x) < .001);
        assert(Math.abs(counter.center.z - counter.size.depth / 2 - staff.z - .415) < .001);
      }
      if (route.crossing) {
        assert.deepEqual(stops.map(owningNode), [route.crossing.west, route.crossing.east]);
        assert(speed >= 1);
      }
      assert(stops.length && (stops.length === 1 ? speed === 0 : speed > 0), id);
      if (role === 'reception') {
        const desk = layout.furnishings.find(f => f.kind === 'reception-desk');
        const staff = local(stops[0]);
        assert.equal(stops.length, 1);
        assert(Math.abs(staff.z - desk.center.z) < .001);
        assert(Math.abs(desk.center.x - desk.size.depth / 2 - staff.x - .415) < .001);
      }
      if (role === 'speaker' || role === 'listener') {
        const partner = neighbors.find(p => p.role === (role === 'speaker' ? 'listener' : 'speaker'));
        assert.equal(partner.offset, route.offset);
        assert.equal(stops[0].dwell, partner.stops[0].dwell);
        assert.deepEqual(stops[0].glance, partner.stops[0].glance);
        assert.deepEqual([stops[0].look[0], stops[0].look[2]], [partner.stops[0].x, partner.stops[0].z]);
      }
      for (const stop of stops) {
        assert(stop.dwell > 0 && [...stop.look, ...(stop.glance ?? [])].every(Number.isFinite), id);
        if (!number || owningNode(stop) !== node.id) continue;
        const target = role === 'visitor' ? stop.look : stop.glance;
        const to = local({x: target[0], z: target[2]});
        const display = exhibits.find(e => {
          const media = e.mediaMount ?? e.scene.mediaMounts[0];
          if (!media) return false;
          const [x, y, z] = media.position;
          const mount = new Vector3(x, y, z).applyAxisAngle(new Vector3(0, 1, 0), e.rotationY).add(flat(e.position));
          return mount.distanceTo(new Vector3(to.x, target[1], to.z)) < .02;
        });
        assert(display, id + ' has no artwork at its gaze target');
        const ray = new Line3(local(stop), to);
        const normal = new Vector3(Math.sin(display.rotationY), 0, Math.cos(display.rotationY));
        assert(normal.dot(ray.start.clone().sub(ray.end).normalize()) > .35, id + ' sees the back or edge of the display');
        const obstacles = [...layout.wallColliders, ...layout.obstacleColliders.filter(c => c.id !== display.collider.id)];
        for (let d = 0; d < ray.distance(); d += step) {
          const eye = ray.at(d / ray.distance(), near);
          assert(!obstacles.some(c => circleIntersectsCollider(eye, step, c)), id + ' has an obstructed view');
        }
      }

      // Compare entire paths, even when starting offsets or walk speeds differ.
      const others = neighbors.filter(p => p !== route).flatMap(p => paths.get(p));
      const radius = role === 'reception' || role === 'clerk' ? .39 : .55;
      const fixed = seatId ? blockers.filter(c => c.id !== seatId) : blockers;
      const journey = paths.get(route);
      for (const segment of journey) {
        const n = Math.ceil(segment.distance() / step);
        for (let i = 0; i <= n; i++) {
          const world = segment.at(i / (n || 1), new Vector3());
          const point = local(world);
          if (owningNode(world) !== node.id) continue;
          // Only the walking leg through a doorway uses a landing or crosses
          // the inlay. Both stops still clear it, and the walker must fit
          // through the physical walls on both sides of each threshold.
          const passing = route.crossing && !(segment === journey[0] && i === 0) && !(segment === journey.at(-1) && i === n);
          if (passing) {
            const {bounds} = building.nodes.find(n => n.id === node.id);
            assert(world.x >= bounds.minX && world.x <= bounds.maxX && world.z >= bounds.minZ && world.z <= bounds.maxZ);
            assert(![...layout.wallColliders, ...layout.obstacleColliders].some(c => circleIntersectsCollider(point, radius + step / 2, c)),
              id + ' obstructed passage at ' + [world.x, world.z]);
          } else {
            assert(isValidMuseumPosition(point, radius + step / 2, layout.bounds, fixed, layout.spatialCells), id + ' intersects the building at ' + [world.x, world.z]);
            check(id, world, 'inlay', walk, number === 1 ? GALLERY_01_TRANSVERSE_PILOT.protectedRouteHalfWidth + radius : 1.8);
            check(id, point, 'circulation', circulation, (layout.primaryCirculation?.clearanceRadius ?? 0) + radius);
          }
          check(id, point, 'guided paths', guide, radius + layout.playerRadius);
          check(id, world, 'other visitors', others, 1.1);
          // The opposing Sunzi and Cook Ding view triangles leave a 1 m gap.
          // Reserve 45 cm per side for the moving body there. Full stopping
          // clearance still applies everywhere anyone turns or looks at art.
          const gap = passing && number === 6 && Math.abs(world.x + 8) < 1;
          check(id, point, gap ? 'baffle passage' : 'exhibit and map views', views, gap ? .45 : radius);
          check(id, point, 'entry views', arrivals, radius);
          samples++;
        }
      }
    }
  }
  console.log('Museum visitor routes passed.', {people: routes.length, samples, displays, entries, legs,
    minimumMetres: Object.fromEntries(Object.entries(minimum).map(([key, value]) => [key, Math.floor(value * 100) / 100]))});
} finally {
  delete globalThis.window;
  await server.close();
}
