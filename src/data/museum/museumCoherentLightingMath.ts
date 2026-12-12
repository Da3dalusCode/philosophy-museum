import {Euler, Matrix4, Vector3} from 'three';
import type {MuseumHallDefinition, MuseumMediaMountDefinition, MuseumPoint, MuseumWallDefinition} from './museumWorldTypes';
import {resolveMuseumWallRenderGeometry} from './museumWallGeometry';
import {MUSEUM_SCENE_IMAGE_PLANE_Z} from './museumMediaPolicy';
import {MUSEUM_FORUM_SUPPLEMENTAL_VISUAL_SCALE} from './museumCoherentPilot';
import {MEDITERRANEAN_EXHIBIT_CURATION, MEDITERRANEAN_GALLERY_ID} from './mediterraneanGalleryCuration';
import {RENAISSANCE_EXHIBIT_CURATION, RENAISSANCE_GALLERY_ID} from './renaissanceGalleryCuration';
// Offline-only module: reuse the renderer's pure sizing contract, not a second
// approximation of plaque dimensions. This import has no browser side effects.
import {resolvePrimaryPlaqueConfiguration} from '../../components/MuseumGallery/primaryPlaqueContract';
import {museumSupplementalLightingParts, museumSupplementalLightingProfile} from './museumSupplementalLightingGeometry';
import {museumFixtureAperture, museumFixtureOpticalVisibility} from './museumFixtureOpticalVisibility';
import {MUSEUM_AIMED_RECESS} from './museumFixtureHousing';
import {
  museumMediaFrameParts,
  museumMediaSupportLightingId,
  museumMediaSupportParts,
  museumMediterraneanBackAccentLightingId,
  museumMediterraneanFinishedBackGeometry,
  museumRenaissanceBackAccentLightingId,
  museumRenaissanceFinishedBackGeometry,
} from './museumInstallationDetailGeometry';

/** Authored relative output, not measured fixture photometry. Geometry and
 * coverage are derived from the exact installations, including mount tilt. */
export const COHERENT_LIGHTING_DESIGN = {
  targetIrradiance: .58, diffuserRadiance: 1.8, maximumIrradiance: 1.5,
  mediaExposureMinimum: .92, mediaExposureMaximum: 1.06,
  penumbraInnerRadius: .35, penumbraOuterRadius: 1.35, color: '#ffd6a0', encodingScale: 8192,
  fixtureApertureSamples: 4, recessedFixtureApertureSamples: 16, receiverSamplesPerMeter: 8,
  floorBounceReflectance: .12, wallBounceReflectance: .68, ceilingBounceSamples: 16,
} as const;
export type CoherentMedia = {id: string; sourceId: string; width: number; height: number; matrix: Matrix4; normal: Vector3; corners: Vector3[]};
export type CoherentFixture = {id: string; sourceIds: readonly string[]; position: Vector3; axis: Vector3; right: Vector3; up: Vector3; halfU: number; halfV: number; output: number; mediaIds: string[]; maximumMediaRadius: number; aperture: Vector3[]; opticalVisible: (receiver: Vector3, source: Vector3) => boolean};
export type CoherentBox = {id: string; matrix: Matrix4; inverse: Matrix4; half: Vector3; minimum: Vector3; maximum: Vector3; reflectance: number};
export type CoherentStructure = {id: string; exhibitId: string; kind: 'backing' | 'plinth'; size: [number, number, number]; matrix: Matrix4; box: CoherentBox};
export type CoherentFramePart = {id: string; mountId: string; position: [number, number, number]; size: [number, number, number]; matrix: Matrix4; box: CoherentBox};
export type CoherentLightingField = ReturnType<typeof createMuseumCoherentLightingField>;

const cornersOfBox = (matrix: Matrix4, half: Vector3) => [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => new Vector3(x * half.x, y * half.y, z * half.z).applyMatrix4(matrix))));
const solidBox = (id: string, size: readonly number[], matrix: Matrix4, reflectance: number): CoherentBox => {
  const half = new Vector3(size[0] / 2, size[1] / 2, size[2] / 2), corners = cornersOfBox(matrix, half);
  const minimum = new Vector3(Infinity, Infinity, Infinity), maximum = new Vector3(-Infinity, -Infinity, -Infinity);
  corners.forEach(corner => {minimum.min(corner); maximum.max(corner);});
  return {id, matrix, inverse: matrix.clone().invert(), half, minimum, maximum, reflectance};
};

const framePart = (mountId: string, position: CoherentFramePart['position'], size: CoherentFramePart['size'], matrix: Matrix4, reflectance: number): CoherentFramePart => {
  const id = `${mountId}|${position.join(',')}|${size.join(',')}`;
  return {id, mountId, position, size, matrix, box: solidBox(id, size, matrix, reflectance)};
};

export const museumCoherentHallMatrix = (definition: MuseumHallDefinition) => new Matrix4()
  .makeRotationY(definition.worldTransform.yaw)
  .setPosition(definition.worldTransform.x, 0, definition.worldTransform.z);

export function museumCoherentReceiverCell(point: Vector3, normal: Vector3, definition: MuseumHallDefinition) {
  const p = point.clone().addScaledVector(normal, .008);
  return definition.layout.spatialCells.find(cell => {
    const b = cell.renderBounds ?? cell.bounds;
    return p.x >= b.minX - 1e-6 && p.x <= b.maxX + 1e-6 && p.z >= b.minZ - 1e-6 && p.z <= b.maxZ + 1e-6 && p.y >= -1e-6 && p.y <= cell.ceilingHeight + 1e-6;
  });
}

/** Canonical walls use orthogonal hall transforms. Intersect actual receiver
 * faces with room cells, not owner IDs or screenshots. No geometry is cut. */
export function museumCoherentWallTouchesHall(owner: MuseumHallDefinition, wall: MuseumWallDefinition, receiver: MuseumHallDefinition) {
  const {center, size} = resolveMuseumWallRenderGeometry(wall);
  const relative = museumCoherentHallMatrix(receiver).invert().multiply(museumCoherentHallMatrix(owner));
  const matrix = relative.multiply(new Matrix4().makeRotationY(wall.rotation).setPosition(center.x, (wall.bottom ?? 0) + wall.height / 2, center.z));
  const half = [size.width / 2, wall.height / 2, size.depth / 2];
  for (let axis = 0; axis < 3; axis++) for (const sign of [-1, 1]) {
    const normal = new Vector3().setComponent(axis, sign).transformDirection(matrix);
    const fixed = Math.abs(normal.x) > .99 ? 0 : Math.abs(normal.y) > .99 ? 1 : 2;
    if (Math.abs(normal.getComponent(fixed)) < 1 - 1e-6) throw Error(`Nonorthogonal wall coverage requires polygon clipping: ${wall.id}`);
    const corners = [-1, 1].flatMap(a => [-1, 1].map(b => {
      const p = new Vector3(); p.setComponent(axis, sign * half[axis]); p.setComponent((axis + 1) % 3, a * half[(axis + 1) % 3]); p.setComponent((axis + 2) % 3, b * half[(axis + 2) % 3]);
      return p.applyMatrix4(matrix).addScaledVector(normal, .008);
    }));
    const minimum = new Vector3(Infinity, Infinity, Infinity), maximum = new Vector3(-Infinity, -Infinity, -Infinity);
    corners.forEach(corner => {minimum.min(corner); maximum.max(corner);});
    for (const cell of receiver.layout.spatialCells) {
      const bounds = cell.renderBounds ?? cell.bounds, low = [bounds.minX, 0, bounds.minZ], high = [bounds.maxX, cell.ceilingHeight, bounds.maxZ];
      const overlap = [0, 1, 2].every(i => i === fixed
        ? minimum.getComponent(i) >= low[i] - 1e-6 && maximum.getComponent(i) <= high[i] + 1e-6
        : Math.min(maximum.getComponent(i), high[i]) - Math.max(minimum.getComponent(i), low[i]) > 1e-5);
      if (overlap) return true;
    }
  }
  return false;
}

const mediaFromMount = (sourceId: string, position: MuseumPoint, rotationY: number, mount: MuseumMediaMountDefinition, frameParts: CoherentFramePart[], scale = 1): CoherentMedia => {
  const installation = new Matrix4().makeRotationY(rotationY).setPosition(position.x, 0, position.z).multiply(new Matrix4().makeScale(scale, scale, scale));
  const supportMatrix = installation.multiply(new Matrix4().makeTranslation(...mount.position));
  const mountMatrix = supportMatrix.clone().multiply(new Matrix4().makeRotationFromEuler(new Euler(...mount.rotation)));
  const matrix = mountMatrix.clone().multiply(new Matrix4().makeTranslation(0, 0, MUSEUM_SCENE_IMAGE_PLANE_Z));
  // Exact five solids rendered by MuseumSceneMedia, including mount XYZ tilt.
  for (const {position: partPosition, size} of museumMediaFrameParts(mount)) {
    const partMatrix = mountMatrix.clone().multiply(new Matrix4().makeTranslation(...partPosition));
    frameParts.push(framePart(mount.id, partPosition, size, partMatrix, .08));
  }
  for (const {position: partPosition, size, rotation = [0, 0, 0]} of museumMediaSupportParts(mount)) {
    const partMatrix = supportMatrix.clone().multiply(new Matrix4().makeRotationFromEuler(new Euler(...rotation)).setPosition(...partPosition));
    frameParts.push(framePart(museumMediaSupportLightingId(mount.id), partPosition, size, partMatrix, .08));
  }
  // Same minimum .1 m / 5% convention as museumLightingRollout. It includes
  // the .065 m frame rails and the .09 m backing extension without lighting
  // unrelated floor/ceiling surfaces as part of a rectangular source catalog.
  const x = mount.width / 2 + Math.max(.1, mount.width * .05), y = mount.height / 2 + Math.max(.1, mount.height * .05);
  return {id: mount.id, sourceId, width: mount.width, height: mount.height, matrix,
    normal: new Vector3(0, 0, 1).transformDirection(matrix),
    corners: [[-x, -y], [-x, y], [x, -y], [x, y]].map(([u, v]) => new Vector3(u, v, 0).applyMatrix4(matrix))};
};

export function createMuseumCoherentLightingField(definition: MuseumHallDefinition, architectureDefinitions: readonly MuseumHallDefinition[] = [definition]) {
  const layout = definition.layout;
  const frameParts: CoherentFramePart[] = [];
  const media = [
    ...layout.exhibits.flatMap(exhibit => exhibit.scene.mediaMounts.map(mount => mediaFromMount(`primary:${exhibit.id}`, exhibit.position, exhibit.rotationY, mount, frameParts))),
    ...(layout.supplementalExhibits ?? []).map(exhibit => mediaFromMount(`supplemental:${exhibit.id}`, exhibit.position, exhibit.rotationY, exhibit.mediaMount, frameParts, definition.id === 'core-questions-forum' ? MUSEUM_FORUM_SUPPLEMENTAL_VISUAL_SCALE : 1)),
  ];
  const structures: CoherentStructure[] = layout.exhibits.flatMap(exhibit => {
    const installation = new Matrix4().makeRotationY(exhibit.rotationY).setPosition(exhibit.position.x, 0, exhibit.position.z);
    return (['backing', 'plinth'] as const).flatMap(kind => {
      const volume = exhibit.scene.objectBounds.find(({id}) => id.endsWith(`-${kind}`));
      if (!volume) return [];
      const size: [number, number, number] = [volume.size.width, volume.size.height, volume.size.depth];
      const matrix = installation.clone().multiply(new Matrix4().makeTranslation(volume.center.x, volume.center.y, volume.center.z));
      return [{id: volume.id, exhibitId: exhibit.id, kind, size, matrix, box: solidBox(volume.id, size, matrix, kind === 'backing' ? .60 : .18)}];
    });
  });
  const backAccentBySource = new Map<string, CoherentFramePart>();
  for (const exhibit of layout.exhibits) {
    const installation = new Matrix4().makeRotationY(exhibit.rotationY).setPosition(exhibit.position.x, 0, exhibit.position.z);
    const addPart = (kind: 'concept' | 'plaque', position: CoherentFramePart['position'], size: CoherentFramePart['size']) => {
      const mountId = `primary-object:${definition.id}:${exhibit.id}:${kind}`;
      const matrix = installation.clone().multiply(new Matrix4().makeTranslation(...position));
      frameParts.push(framePart(mountId, position, size, matrix, kind === 'concept' ? .14 : .04));
    };
    // These exact curation branches render finished backs instead of concepts.
    const mediterranean = definition.id === MEDITERRANEAN_GALLERY_ID
      ? MEDITERRANEAN_EXHIBIT_CURATION[exhibit.id as keyof typeof MEDITERRANEAN_EXHIBIT_CURATION]
      : undefined;
    const curated = mediterranean || (definition.id === RENAISSANCE_GALLERY_ID
      ? RENAISSANCE_EXHIBIT_CURATION[exhibit.id as keyof typeof RENAISSANCE_EXHIBIT_CURATION]
      : undefined);
    // Match CanonicalMuseumExhibits. A generic concept solid only appears
    // without artwork. A hidden block must not cast a shadow onto the display.
    if (!curated && exhibit.scene.mediaMounts.length === 0) {
      const concept = exhibit.scene.objectBounds.find(({id}) => id.endsWith('-concept'));
      if (concept) addPart('concept', [concept.center.x, concept.center.y, concept.center.z], [concept.size.width, concept.size.height, concept.size.depth]);
    }
    const backing = exhibit.scene.objectBounds.find(({id}) => id.endsWith('-backing'));
    if (!backing) throw Error(`No rendered plaque backing: ${definition.id}/${exhibit.id}`);
    if (curated) {
      const geometry = mediterranean ? museumMediterraneanFinishedBackGeometry : museumRenaissanceFinishedBackGeometry;
      const accentId = mediterranean ? museumMediterraneanBackAccentLightingId : museumRenaissanceBackAccentLightingId;
      const {position, rotationY, accent} = geometry(backing);
      const matrix = installation.clone().multiply(new Matrix4().makeRotationY(rotationY).setPosition(...position))
        .multiply(new Matrix4().makeTranslation(...accent.position));
      const part = framePart(accentId(definition.id, exhibit.id), accent.position, accent.size, matrix, .14);
      frameParts.push(part);
      backAccentBySource.set(`primary:${exhibit.id}`, part);
    }
    const plaque = resolvePrimaryPlaqueConfiguration(definition, exhibit);
    const centerY = exhibit.scene.mediaMounts.length ? backing.center.y + backing.size.height / 2 - .28 : backing.center.y;
    addPart('plaque', [0, centerY, backing.center.z + backing.size.depth / 2 + .012 - .035], [plaque.physicalWidth + .12, plaque.physicalHeight + .1, .07]);
  }
  const inverseHall = museumCoherentHallMatrix(definition).invert();
  const supplementalParts = (layout.supplementalExhibits ?? []).flatMap(exhibit => {
    const profile = museumSupplementalLightingProfile(definition.id, exhibit.id);
    if (!profile) return [];
    const scale = definition.id === 'core-questions-forum' ? MUSEUM_FORUM_SUPPLEMENTAL_VISUAL_SCALE : 1;
    const installation = new Matrix4().makeRotationY(exhibit.rotationY).setPosition(exhibit.position.x, 0, exhibit.position.z).multiply(new Matrix4().makeScale(scale, scale, scale));
    return museumSupplementalLightingParts(exhibit, profile).map(part => {
      const matrix = installation.clone().multiply(new Matrix4().makeRotationY(part.rotationY).setPosition(...part.position));
      return {...part, exhibitId: exhibit.id, profile, matrix, box: part.shape === 'box' ? solidBox(part.id, part.size, matrix, part.kind === 'backing' ? .6 : .14) : undefined};
    });
  });
  const boxes = architectureDefinitions.flatMap(owner => {
    const relative = inverseHall.clone().multiply(museumCoherentHallMatrix(owner));
    return owner.architectureWalls.map((wall: MuseumWallDefinition): CoherentBox => {
      const {center, size} = resolveMuseumWallRenderGeometry(wall);
      const matrix = relative.clone().multiply(new Matrix4().makeRotationY(wall.rotation).setPosition(center.x, (wall.bottom ?? 0) + wall.height / 2, center.z));
      return solidBox(wall.id, [size.width, wall.height, size.depth], matrix, COHERENT_LIGHTING_DESIGN.wallBounceReflectance);
    }).filter(box => layout.spatialCells.some(cell => {
      const b = cell.renderBounds ?? cell.bounds;
      // Include the full contact-ray radius beyond the room boundary. Direct
      // source/receiver segments are inside these bounds as well.
      return box.maximum.x >= b.minX - 1.4 && box.minimum.x <= b.maxX + 1.4 && box.maximum.z >= b.minZ - 1.4 && box.minimum.z <= b.maxZ + 1.4 && box.maximum.y >= -1.4 && box.minimum.y <= cell.ceilingHeight + 1.4;
    }));
  });
  boxes.push(...structures.map(part => part.box), ...frameParts.map(part => part.box));
  boxes.push(...supplementalParts.flatMap(part => part.box ? [part.box] : []));
  const fixtures = (layout.lighting.fixtures ?? []).map((fixture): CoherentFixture => {
    const mounts = media.filter(mount => fixture.sourceIds.includes(mount.sourceId));
    if (!mounts.length) throw Error(`No actual media for ${definition.id}/${fixture.id}: ${fixture.sourceIds.join(',')}`);
    const position = new Vector3(fixture.mountPosition.x, fixture.mountPosition.y, fixture.mountPosition.z);
    const axis = new Vector3(fixture.target.x, fixture.target.y, fixture.target.z).sub(position).normalize();
    const track = (fixture.lightingRole ?? fixture.prototypeRole ?? fixture.kind).includes('track');
    if (track) position.addScaledVector(axis, .345);
    else position.y += MUSEUM_AIMED_RECESS.mountInset + MUSEUM_AIMED_RECESS.opticCenterInset;
    if (!track) position.addScaledVector(axis, -.012);
    const right = new Vector3().crossVectors(axis, new Vector3(0, 1, 0)).normalize();
    const up = new Vector3().crossVectors(right, axis).normalize();
    const backingCorners = structures.filter(part => part.kind === 'backing' && fixture.sourceIds.includes(`primary:${part.exhibitId}`)).flatMap(part => cornersOfBox(part.matrix, part.box.half));
    const accentCorners = fixture.sourceIds.flatMap(sourceId => {
      const part = backAccentBySource.get(sourceId);
      return part ? cornersOfBox(part.matrix, part.box.half) : [];
    });
    const supplementalCorners = supplementalParts.filter(part => part.kind !== 'plinth' && part.box && fixture.sourceIds.includes(`supplemental:${part.exhibitId}`)).flatMap(part => cornersOfBox(part.matrix, part.box!.half));
    // Frame the complete backing/media assembly. Plinths and floor-reaching
    // supports receive natural spill without widening the beam to the floor.
    const projected = [...mounts.flatMap(mount => mount.corners), ...backingCorners, ...accentCorners, ...supplementalCorners].map(corner => {
      const ray = corner.clone().sub(position), depth = ray.dot(axis);
      if (depth <= 0) throw Error(`Installation behind the physical fixture aim: ${fixture.id}`);
      return [ray.dot(right) / depth, ray.dot(up) / depth];
    });
    const halfU = Math.max(.01, ...projected.map(([u]) => Math.abs(u))) * Math.SQRT2;
    const halfV = Math.max(.01, ...projected.map(([, v]) => Math.abs(v))) * Math.SQRT2;
    const targetDistance = new Vector3(fixture.target.x, fixture.target.y, fixture.target.z).distanceTo(position);
    const receiverCosine = Math.max(.25, ...mounts.map(mount => mount.normal.dot(axis.clone().negate())));
    return {id: fixture.id, sourceIds: fixture.sourceIds, position, axis, right, up, halfU, halfV,
      output: COHERENT_LIGHTING_DESIGN.targetIrradiance * targetDistance ** 2 / receiverCosine * Math.min(1.3, fixture.contrastScale ?? 1),
      mediaIds: mounts.map(mount => mount.id), maximumMediaRadius: Math.max(...projected.map(([u, v]) => Math.hypot(u / halfU, v / halfV))),
      aperture: museumFixtureAperture(position, right, up, track),
      opticalVisible: museumFixtureOpticalVisibility(definition.id, fixture, track)};
  });
  const diffusers = layout.lighting.ambientDiffusers ?? [];
  const diffuseSamples = diffusers.flatMap(diffuser => [-1 / 3, 0, 1 / 3].flatMap(x => [-1 / 3, 0, 1 / 3].map(z => ({
    position: new Vector3(diffuser.center.x + x * diffuser.size.width, diffuser.center.y - .03, diffuser.center.z + z * diffuser.size.depth),
    amount: COHERENT_LIGHTING_DESIGN.diffuserRadiance * diffuser.size.width * diffuser.size.depth / 9,
  }))));
  return {hallId: definition.id, media, fixtures, boxes, occluders: buildOccluderTree(boxes), structures, supplementalParts, frameParts, cells: layout.spatialCells, diffusers, diffuseSamples};
}

/** Returns distance and outward normal for the exact rotated solid wall box. */
export function coherentRayBox(origin: Vector3, direction: Vector3, box: CoherentBox, limit: number) {
  const inverse = box.inverse.elements;
  const p = [inverse[0] * origin.x + inverse[4] * origin.y + inverse[8] * origin.z + inverse[12], inverse[1] * origin.x + inverse[5] * origin.y + inverse[9] * origin.z + inverse[13], inverse[2] * origin.x + inverse[6] * origin.y + inverse[10] * origin.z + inverse[14]];
  const d = [inverse[0] * direction.x + inverse[4] * direction.y + inverse[8] * direction.z, inverse[1] * direction.x + inverse[5] * direction.y + inverse[9] * direction.z, inverse[2] * direction.x + inverse[6] * direction.y + inverse[10] * direction.z];
  const size = [box.half.x, box.half.y, box.half.z];
  let near = 0, far = limit, face = -1, sign = 1;
  for (let axis = 0; axis < 3; axis++) {
    if (Math.abs(d[axis]) < 1e-9) {if (Math.abs(p[axis]) > size[axis]) return null;}
    else {
      let a = (-size[axis] - p[axis]) / d[axis], b = (size[axis] - p[axis]) / d[axis];
      const nextSign = d[axis] > 0 ? -1 : 1;
      if (a > b) [a, b] = [b, a];
      if (a > near) {near = a; face = axis; sign = nextSign;}
      far = Math.min(far, b); if (near > far) return null;
    }
  }
  const normal = new Vector3(face === 0 ? sign : 0, face === 1 ? sign : 0, face === 2 ? sign : 0).transformDirection(box.matrix);
  return {distance: near, normal};
}

/** Allocation-free distance query for the offline direct/AO sampling loops. */
export function coherentRayBoxDistance(origin: Vector3, direction: Vector3, box: CoherentBox, limit: number): number {
  const m = box.inverse.elements;
  let near = 0, far = limit;
  for (let axis = 0; axis < 3; axis++) {
    const p = m[axis] * origin.x + m[axis + 4] * origin.y + m[axis + 8] * origin.z + m[axis + 12];
    const d = m[axis] * direction.x + m[axis + 4] * direction.y + m[axis + 8] * direction.z;
    const extent = axis === 0 ? box.half.x : axis === 1 ? box.half.y : box.half.z;
    if (Math.abs(d) < 1e-9) {if (Math.abs(p) > extent) return Infinity;}
    else {
      let a = (-extent - p) / d, b = (extent - p) / d;
      if (a > b) [a, b] = [b, a];
      near = Math.max(near, a); far = Math.min(far, b); if (near > far) return Infinity;
    }
  }
  return near;
}

/** Offline broad phase. Keep the exact oriented-box test at the leaves.
 * Never use expanded node bounds as actual blockers. */
type OccluderNode = {minimum: Vector3; maximum: Vector3} & (
  {boxes: readonly CoherentBox[]} | {left: OccluderNode; right: OccluderNode}
);

function buildOccluderTree(boxes: readonly CoherentBox[]): OccluderNode {
  const minimum = new Vector3(Infinity, Infinity, Infinity), maximum = new Vector3(-Infinity, -Infinity, -Infinity);
  for (const box of boxes) {minimum.min(box.minimum); maximum.max(box.maximum);}
  minimum.addScalar(-1e-6); maximum.addScalar(1e-6);
  if (boxes.length <= 4) return {minimum, maximum, boxes};
  const span = maximum.clone().sub(minimum);
  const axis = span.x >= span.y && span.x >= span.z ? 'x' : span.y >= span.z ? 'y' : 'z';
  const sorted = [...boxes].sort((a, b) => a.minimum[axis] + a.maximum[axis] - b.minimum[axis] - b.maximum[axis]);
  const center = sorted.length >> 1;
  return {minimum, maximum, left: buildOccluderTree(sorted.slice(0, center)), right: buildOccluderTree(sorted.slice(center))};
}

export function coherentRayOccluded(o: Vector3, d: Vector3, limit: number, node: OccluderNode): boolean {
  const {minimum: low, maximum: high} = node;
  let near = 0, far = limit;
  // The expanded bounds include rays that graze an edge or are parallel to it.
  if (d.x === 0) {if (o.x < low.x || o.x > high.x) return false;}
  else {
    const a = (low.x - o.x) / d.x, b = (high.x - o.x) / d.x;
    near = Math.max(near, Math.min(a, b)); far = Math.min(far, Math.max(a, b));
    if (near > far) return false;
  }
  if (d.z === 0) {if (o.z < low.z || o.z > high.z) return false;}
  else {
    const a = (low.z - o.z) / d.z, b = (high.z - o.z) / d.z;
    near = Math.max(near, Math.min(a, b)); far = Math.min(far, Math.max(a, b));
    if (near > far) return false;
  }
  if (d.y === 0) {if (o.y < low.y || o.y > high.y) return false;}
  else {
    const a = (low.y - o.y) / d.y, b = (high.y - o.y) / d.y;
    if (Math.max(near, Math.min(a, b)) > Math.min(far, Math.max(a, b))) return false;
  }
  if ('boxes' in node) {
    for (const box of node.boxes) if (coherentRayBoxDistance(o, d, box, limit) < limit) return true;
    return false;
  }
  return coherentRayOccluded(o, d, limit, node.left) || coherentRayOccluded(o, d, limit, node.right);
}

const smooth = (value: number) => {const t = Math.min(1, Math.max(0, value)); return t * t * (3 - 2 * t);};
export function museumCoherentIrradiance(point: Vector3, normal: Vector3, field: CoherentLightingField) {
  const origin = point.clone().addScaledVector(normal, .008);
  const visible = (direction: Vector3, distance: number) => !coherentRayOccluded(origin, direction, distance - .02, field.occluders);
  const delta = new Vector3();
  let result = 0;
  for (const fixture of field.fixtures) {
    const depth = delta.subVectors(origin, fixture.position).dot(fixture.axis);
    if (depth <= 0) continue;
    const radius = Math.hypot(delta.dot(fixture.right) / depth / fixture.halfU, delta.dot(fixture.up) / depth / fixture.halfV);
    const beam = 1 - smooth((radius - COHERENT_LIGHTING_DESIGN.penumbraInnerRadius) / (COHERENT_LIGHTING_DESIGN.penumbraOuterRadius - COHERENT_LIGHTING_DESIGN.penumbraInnerRadius));
    if (!beam) continue;
    for (const source of fixture.aperture) {
      const direction = delta.subVectors(source, origin), distance = direction.length(); direction.divideScalar(distance);
      const cosine = Math.max(0, normal.dot(direction));
      if (cosine && fixture.opticalVisible(origin, source) && visible(direction, distance)) result += fixture.output * beam * cosine / Math.max(1, distance ** 2) / fixture.aperture.length;
    }
  }
  for (const source of field.diffuseSamples) {
      delta.subVectors(source.position, origin);
      const distance = delta.length(), direction = delta.divideScalar(distance);
      const cosine = Math.max(0, normal.dot(direction)) * Math.max(0, direction.y);
      if (cosine && visible(direction, distance)) result += source.amount * cosine / Math.max(1, distance ** 2);
  }
  return Math.min(COHERENT_LIGHTING_DESIGN.maximumIrradiance, result);
}

/** One diffuse bounce onto downward-facing ceiling: sample real floor/wall
 * receivers, never invent upward emission from a recessed luminaire. */
export function museumCoherentCeilingBounce(point: Vector3, field: CoherentLightingField) {
  const count = COHERENT_LIGHTING_DESIGN.ceilingBounceSamples;
  let total = 0;
  for (let i = 0; i < count; i++) {
    const r = Math.sqrt((i + .5) / count), angle = i * Math.PI * (3 - Math.sqrt(5));
    const direction = new Vector3(r * Math.cos(angle), -Math.sqrt(1 - r * r), r * Math.sin(angle));
    let distance = point.y / -direction.y, normal = new Vector3(0, 1, 0), reflectance: number = COHERENT_LIGHTING_DESIGN.floorBounceReflectance;
    const floorPoint = point.clone().addScaledVector(direction, distance);
    if (!field.cells.some(cell => {const b = cell.renderBounds ?? cell.bounds; return floorPoint.x >= b.minX && floorPoint.x <= b.maxX && floorPoint.z >= b.minZ && floorPoint.z <= b.maxZ;})) distance = 30;
    for (const box of field.boxes) {
      const hit = coherentRayBox(point, direction, box, distance);
      if (hit && hit.distance > .01 && hit.distance < distance) {distance = hit.distance; normal = hit.normal; reflectance = box.reflectance;}
    }
    if (distance < 30) total += museumCoherentIrradiance(point.clone().addScaledVector(direction, distance), normal, field) * reflectance;
  }
  return total / count;
}
