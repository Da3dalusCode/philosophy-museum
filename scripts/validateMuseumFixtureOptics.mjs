// Run from the repository root with node scripts/validateMuseumFixtureOptics.mjs.
// Exercise both render branches with the actual JSX geometry and instance matrices.
// Only the React lifecycle hooks used to construct these static props are stubbed.
import assert from 'node:assert/strict';
import react from '@vitejs/plugin-react';
import {Mesh, Raycaster, Vector3} from 'three';
import {build} from 'vite';

const entry = 'virtual:museum-fixture-audit';
const architecture = '/src/components/MuseumGallery/ContemporaryHallArchitecture.tsx';
const bundle = await build({
  configFile: false, logLevel: 'silent', ssr: {noExternal: true},
  plugins: [react(), {
    name: 'museum-fixture-audit', enforce: 'pre',
    resolveId(id, importer) {
      if (id === entry) return '\0' + entry;
      if (id === 'react' && importer?.endsWith(architecture)) return '\0fixture-hooks';
    },
    load(id) {
      if (id === '\0fixture-hooks') return `
        export * from 'react';
        export const useMemo = init => init(), useEffect = () => {}, useLayoutEffect = init => init();
      `;
      if (id === '\0' + entry) return `
        export {MUSEUM_PERMANENT_STRUCTURAL_HALLS} from '/src/data/museum/museumBuildingRuntime.ts';
        export {createMuseumCoherentLightingField} from '/src/data/museum/museumCoherentLightingMath.ts';
        export {MUSEUM_AIMED_RECESS} from '/src/data/museum/museumFixtureHousing.ts';
        export {MuseumDetailedLightingInstallation, Gallery02RecessedCeiling} from '${architecture}';
      `;
    },
    transform(source, id) {
      if (id.endsWith(architecture)) return source + '\nexport {MuseumDetailedLightingInstallation, Gallery02RecessedCeiling};';
    },
  }],
  build: {ssr: true, write: false, minify: false, rollupOptions: {input: entry, output: {format: 'es', codeSplitting: false}}},
});
const api = await import('data:text/javascript;base64,' + Buffer.from(bundle.output[0].code + '\n//# sourceURL=museum-fixture-audit.mjs').toString('base64'));
const close = (a, b, label) => assert(Math.abs(a - b) < 1e-6, `${label}: ${a} != ${b}`);
const center = mesh => new Vector3().setFromMatrixPosition(mesh.matrixWorld);

function installation({id: hallId, layout: {lighting, spatialCells: cells}}, coherent) {
  globalThis.window = {location: {search: coherent ? '?museumProof=coherent&museumLamps=original' : '?museumProof=legacy'}};
  try {
    const recessed = lighting.fixtures.some(f => f.lightingRole === 'recessed-gimbal' || f.prototypeRole === 'gallery-02-recessed-gimbal');
    const ceiling = recessed && api.Gallery02RecessedCeiling({hallId, lighting, cells}).props.children[0].props;
    if (ceiling) assert(!ceiling.geometry.hasAttribute('uv1'), 'A non-resident ceiling requested a lighting grid');
    const batches = api.MuseumDetailedLightingInstallation({hallId, lighting}).props.children
      .filter(child => child?.props?.matrices?.length).map(child => child.props);
    function meshes(name, family = 'recessed') {
      const batch = batches.find(p => p.userData.museumStructuralId === `lighting-detailed-${family}-${name}:${hallId}`);
      return batch?.matrices.map(matrix => {
        const mesh = new Mesh(batch.geometry, batch.material);
        mesh.matrixWorld.copy(matrix);
        return mesh;
      }) ?? [];
    }
    const family = recessed ? 'recessed' : 'track';
    const combined = meshes('all-lenses', family);
    const standard = meshes('standard-lenses', family), anchor = meshes('anchor-lenses', family);
    const lenses = coherent ? combined.splice(0, lighting.fixtures.length)
      : lighting.fixtures.map(fixture => ((fixture.contrastScale ?? 1) > 1 ? anchor : standard).shift());
    const downlights = coherent ? [...combined, ...(!recessed ? meshes('all-lenses') : [])] : meshes('circulation-lenses');
    downlights.push(...meshes('circulation-lenses', 'surface'));
    return {
      recessed, downlights, height: ceiling && ceiling.position[1],
      holes: ceiling && ceiling.geometry.parameters.shapes.holes, segments: ceiling && ceiling.geometry.parameters.curveSegments,
      trims: meshes('trims'), sleeves: meshes('baffles'), gimbals: meshes('gimbals'), lenses,
      batches: batches.length,
      triangles: batches.reduce((n, b) => n + b.geometry.index.count / 3 * b.matrices.length, ceiling ? ceiling.geometry.index.count / 3 : 0),
    };
  } finally {
    delete globalThis.window;
  }
}

// A ray on a radial edge can miss both adjacent Three triangles. Intersect the
// physical cutout and trim polygons directly, then raycast the actual torus.
function passesPolygon(points, height) {
  const edges = points.map((a, i) => {
    const b = points[(i + 1) % points.length];
    return {a, dx: b.x - a.x, dz: b.z - a.z};
  });
  return (from, to) => {
    const t = (height - from.y) / (to.y - from.y);
    const x = from.x + t * (to.x - from.x), z = from.z + t * (to.z - from.z);
    let positive = false, negative = false;
    for (const {a, dx, dz} of edges) {
      const cross = dx * (z - a.z) - dz * (x - a.x);
      if (cross > 1e-10) positive = true;
      if (cross < -1e-10) negative = true;
      if (positive && negative) return false;
    }
    return true;
  };
}

function visibleThroughHousing(room, i) {
  const trim = room.trims[i], gimbal = room.gimbals[i];
  const rim = Array.from({length: trim.geometry.parameters.thetaSegments}, (_, j) =>
    new Vector3().fromBufferAttribute(trim.geometry.attributes.position, j).applyMatrix4(trim.matrixWorld));
  const throughTrim = passesPolygon(rim, center(trim).y);
  const opening = room.holes[i].getPoints(room.segments).map(point => ({x: Math.fround(point.x), z: Math.fround(point.y)}));
  const throughCeiling = passesPolygon(opening, room.height);
  const ray = new Raycaster(), direction = new Vector3(), hits = [];
  return (from, to) => {
    if (!throughTrim(from, to) || !throughCeiling(from, to)) return false;
    direction.subVectors(to, from);
    ray.far = direction.length() - 1e-6;
    ray.set(from, direction.normalize());
    hits.length = 0;
    gimbal.raycast(ray, hits);
    return hits.length === 0;
  };
}

function checkHousing(room, stock, spec, fixture, i) {
  const label = spec.id, mount = spec.mountPosition;
  const oldHole = stock.holes[i].curves[0], oldTrim = stock.trims[i].geometry.parameters;
  const oldBaffle = stock.sleeves[i].geometry.parameters;
  close(oldHole.aX, mount.x, label);
  close(oldHole.aY, mount.z, label);
  close(oldHole.xRadius, .148, label);
  close(center(stock.trims[i]).x, mount.x, label);
  close(center(stock.trims[i]).z, mount.z, label);
  close(center(stock.gimbals[i]).y - stock.height, .16, label);
  close(center(stock.lenses[i]).distanceTo(center(stock.gimbals[i])), .012, label);
  assert.deepEqual([oldTrim.innerRadius, oldTrim.outerRadius, oldBaffle.radiusBottom, oldBaffle.radiusTop], [.145, .215, .112, .14], label);

  const hole = room.holes[i].curves[0], trim = room.trims[i], sleeve = room.sleeves[i];
  const lens = room.lenses[i], axis = new Vector3(0, 0, 1).transformDirection(lens.matrixWorld);
  close(hole.aX, center(trim).x, label);
  close(hole.aY, center(trim).z, label);
  close(hole.xRadius, api.MUSEUM_AIMED_RECESS.cutoutRadius, label);
  assert(trim.geometry.parameters.innerRadius < hole.xRadius && trim.geometry.parameters.outerRadius > hole.xRadius, label);
  close(center(lens).distanceTo(fixture.position), 0, label);
  close(axis.distanceTo(fixture.axis), 0, label);
  assert(trim.geometry.parameters.outerRadius < oldTrim.outerRadius, label);
  assert(lens.material.isMeshBasicMaterial && !lens.material.toneMapped, label);

  // The convex sleeve must enclose the full aperture and every optic vertex.
  // This also checks the offline model's assumption of an unobstructed sleeve.
  const origin = center(sleeve);
  const radius = new Vector3().setFromMatrixScale(sleeve.matrixWorld).x
    * sleeve.geometry.parameters.radiusBottom * Math.cos(Math.PI / sleeve.geometry.parameters.radialSegments);
  assert(Math.hypot(hole.aX - origin.x, hole.aY - origin.z) + hole.xRadius < radius, label);
  for (const mesh of [room.gimbals[i], lens]) {
    const vertices = mesh.geometry.attributes.position;
    for (let j = 0; j < vertices.count; j++) {
      const p = new Vector3().fromBufferAttribute(vertices, j).applyMatrix4(mesh.matrixWorld);
      assert(Math.hypot(p.x - origin.x, p.z - origin.z) < radius, label);
      assert(p.y - room.height >= api.MUSEUM_AIMED_RECESS.minimumConcealment && p.y - room.height < sleeve.geometry.parameters.height, label);
    }
  }
  const inverse = lens.matrixWorld.clone().invert();
  const clearRadius = lens.geometry.parameters.radius * Math.cos(Math.PI / lens.geometry.parameters.segments);
  for (const source of fixture.aperture) {
    const p = source.clone().applyMatrix4(inverse);
    assert(Math.hypot(p.x, p.y) < clearRadius && Math.abs(p.z) < 1e-6, label);
  }
}

function checkClearances(room, definition, field) {
  const {ambientDiffusers, passageIlluminators} = definition.layout.lighting;
  const boundaries = field.boxes.filter(box => box.maximum.y >= room.height - .01);
  const panels = [
    ...(ambientDiffusers ?? []),
    ...(passageIlluminators ?? []).filter(p => p.kind === 'slot').map(p => ({center: p.position, size: p.size})),
  ];
  for (const meshes of [room.trims, room.sleeves]) {
    const circles = meshes.map(mesh => {
      const geometry = mesh.geometry.parameters;
      return {
        position: center(mesh),
        radius: (geometry.outerRadius ?? geometry.radiusTop) * new Vector3().setFromMatrixScale(mesh.matrixWorld).x,
      };
    });
    for (const [i, {position: p, radius}] of circles.entries()) {
      for (const {position: q, radius: other} of circles.slice(i + 1)) {
        assert(Math.hypot(p.x - q.x, p.z - q.z) > radius + other, `${definition.id} overlapping recesses`);
      }
      for (const {center: q, size} of panels) {
        const dx = Math.max(0, Math.abs(p.x - q.x) - (size.width + .18) / 2);
        const dz = Math.max(0, Math.abs(p.z - q.z) - (size.depth + .18) / 2);
        assert(Math.hypot(dx, dz) > radius, `${definition.id} recess overlaps a diffuser`);
      }
      for (const {minimum, maximum, id} of boundaries) {
        const dx = Math.max(0, p.x - maximum.x, minimum.x - p.x);
        const dz = Math.max(0, p.z - maximum.z, minimum.z - p.z);
        assert(Math.hypot(dx, dz) > radius, `${definition.id} recess intersects ${id}`);
      }
    }
  }
}

function receivers(field) {
  const art = field.media.map(m => ({sourceId: m.sourceId, matrix: m.matrix, size: [m.width, m.height, 0]}));
  const backs = (parts, prefix) => parts.filter(p => p.kind === 'backing').map(p =>
    ({sourceId: prefix + p.exhibitId, matrix: p.matrix, size: p.size}));
  return [...art, ...backs(field.structures, 'primary:'), ...backs(field.supplementalParts, 'supplemental:')];
}

const totals = {
  recessedHalls: 0, recessedFixtures: 0, trackHalls: 0, trackHeads: 0, downlights: 0, points: 0, paths: 0,
  fixtureBatchesBefore: 0, fixtureBatchesAfter: 0,
  blockedBefore: 0, blockedAfter: 0, minimumVisible: Infinity, minimumOblique: Infinity,
};
const definitions = api.MUSEUM_PERMANENT_STRUCTURAL_HALLS.map(hall => hall.definition);
for (const definition of definitions) {
  const specs = definition.layout.lighting.fixtures;
  const stock = installation(definition, false), room = installation(definition, true);
  const combinedRoles = Number(specs.some(f => (f.contrastScale ?? 1) > 1)) + Number(room.recessed && stock.downlights.length > 0);
  assert.equal(room.batches, stock.batches - combinedRoles, definition.id);
  assert.equal(room.triangles, stock.triangles, definition.id);
  assert.equal(room.lenses.length, specs.length, definition.id);
  assert.deepEqual(room.downlights.map(m => m.matrixWorld.elements), stock.downlights.map(m => m.matrixWorld.elements), definition.id);
  totals.fixtureBatchesBefore += stock.batches;
  totals.fixtureBatchesAfter += room.batches;
  totals.downlights += room.downlights.length;
  const field = api.createMuseumCoherentLightingField(definition, definitions);
  if (!room.recessed) {
    totals.trackHalls++;
    for (const [i, fixture] of field.fixtures.entries()) {
      const lens = room.lenses[i];
      close(center(lens).distanceTo(fixture.position), 0, fixture.id);
      close(center(lens).distanceTo(center(stock.lenses[i])), .09, fixture.id);
      close(new Vector3(0, 0, 1).transformDirection(lens.matrixWorld).distanceTo(fixture.axis), 0, fixture.id);
      assert(lens.material.isMeshBasicMaterial && !lens.material.toneMapped, fixture.id);
      totals.trackHeads++;
    }
    continue;
  }
  assert.equal(room.holes.length, room.trims.length);
  assert.equal(room.gimbals.length, specs.length);
  checkClearances(room, definition, field);
  const surfaces = receivers(field);
  totals.recessedHalls++;
  for (const [i, spec] of specs.entries()) {
    const fixture = field.fixtures[i];
    assert.equal(fixture.id, spec.id);
    checkHousing(room, stock, spec, fixture, i);
    const visible = visibleThroughHousing(room, i);
    const onAxis = fixture.position.clone().addScaledVector(fixture.axis, 2);
    assert(fixture.aperture.every(sample => visible(onAxis, sample)), `${spec.id} clips the lens on its own axis`);
    // The earlier Gallery 21 visitor view looked back at the lens roughly
    // 67 degrees off-axis. Also check this angle on the other recessed heads.
    const angle = 67 * Math.PI / 180;
    const towardViewer = fixture.axis.clone().multiplyScalar(Math.cos(angle)).addScaledVector(fixture.up, -Math.sin(angle));
    const eye = fixture.position.clone().addScaledVector(towardViewer,
      (definition.layout.eyeHeight - fixture.position.y) / towardViewer.y);
    const oblique = fixture.aperture.filter(sample => visible(eye, sample)).length;
    assert(oblique >= fixture.aperture.length / 2, `${spec.id} hides its tilted lens at an oblique angle`);
    totals.minimumOblique = Math.min(totals.minimumOblique, oblique);
    const stockVisible = visibleThroughHousing(stock, i);
    const stockOffset = center(stock.lenses[i]).sub(fixture.position);
    const stockSamples = fixture.aperture.map(sample => sample.clone().add(stockOffset));
    const assigned = surfaces.filter(s => spec.sourceIds.includes(s.sourceId));
    assert(assigned.length, spec.id);
    totals.recessedFixtures++;
    for (const {sourceId, matrix, size: [w, h, d]} of assigned) {
      const normal = new Vector3(0, 0, 1).transformDirection(matrix);
      for (const u of [-.5, 0, .5]) for (const v of [-.5, 0, .5]) {
        const p = new Vector3(u * w, v * h, d / 2).applyMatrix4(matrix).addScaledVector(normal, .008);
        if (!stockSamples.some(sample => stockVisible(p, sample))) totals.blockedBefore++;
        let count = 0;
        for (const sample of fixture.aperture) {
          const clear = visible(p, sample);
          assert.equal(fixture.opticalVisible(p, sample), clear, `${sourceId} at ${p.toArray()} from ${sample.toArray()}`);
          if (clear) count++;
          totals.paths++;
        }
        if (!count) totals.blockedAfter++;
        const minimumFraction = d === 0 ? .75 : .25;
        assert(count >= fixture.aperture.length * minimumFraction, `${sourceId} loses illumination at ${p.toArray()}`);
        if (!u && !v) assert.equal(count, fixture.aperture.length, `${sourceId} center cut off`);
        totals.minimumVisible = Math.min(totals.minimumVisible, count);
        totals.points++;
      }
    }
  }
}
assert.equal(totals.recessedHalls, 13);
assert.equal(totals.recessedFixtures, 334);
assert.equal(totals.trackHalls, 13);
assert.equal(totals.trackHeads, 269);
assert.equal(totals.points, 6129);
console.log('Fixture geometry, lens batches and assigned recessed source paths passed.', totals);
