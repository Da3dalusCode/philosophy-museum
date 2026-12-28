import {
  Box3, Frustum, Matrix4, Vector3,
  type BatchedMesh, type InstancedMesh, type Mesh, type Object3D, type PerspectiveCamera, type Scene,
} from 'three';
import {
  MUSEUM_CIRCULATION_NODES,
  MUSEUM_PERMANENT_STRUCTURAL_HALLS,
} from '../../data/museum/museumBuildingRuntime';
import {isCrosscutLintel} from '../../data/museum/museumCrosscut';
import {auditoriumId, house} from '../../data/museum/museumAuditorium';
import type {AuditoriumDoors} from './auditorium/doors';
import {museumCollectionStudy} from '../../data/museum/museumCoherentPilot';
import {museumWorldWallPlane, type MuseumWorldWallPlane} from '../../data/museum/museumWallGeometry';

// Below floor level a single gallery wall rarely covers a whole exterior
// batch. The auditorium has a continuous shell and one pair of solid doors.
// Bound it in world metres, retaining the shared threshold and its trim.
const hall = MUSEUM_CIRCULATION_NODES.find(node => node.id === auditoriumId);
const origin = hall?.worldTransform;
const shell = origin && origin.yaw === 0 && hall?.entrances.length === 1 ? new Box3(
  new Vector3(origin.x - house.halfLength, house.bowl, origin.z - house.halfWidth),
  new Vector3(origin.x + house.halfLength, house.height, origin.z + house.halfWidth),
).expandByScalar(.2) : undefined;

// Use only the interiors of actual opaque boxes. Never extend a wall across
// an opening, treat a collider as a wall, or infer visibility from graph hops.
const inset = .01;
// Includes the far wall from any standing point in the 40 × 56 m entrance.
const reach = 60;
const permanentWalls = () => [
  ...MUSEUM_CIRCULATION_NODES,
  ...MUSEUM_PERMANENT_STRUCTURAL_HALLS.map(({definition}) => definition),
].flatMap(node =>
  (node.architectureWalls ?? [])
    .filter(wall => !museumCollectionStudy() || !isCrosscutLintel('physicalNodeId' in node ? node.physicalNodeId : node.id, wall))
    .map(wall => museumWorldWallPlane(node.worldTransform, wall)),
);

function createBlocker(wall: MuseumWorldWallPlane) {
  const {normal, tangent, coordinate, start, end, bottom, top} = wall;
  const point = (s: number, y: number) => new Vector3(
    normal.x * coordinate + tangent.x * s, y, normal.z * coordinate + tangent.z * s,
  );
  return {
    wall, box: new Box3().setFromPoints([point(start, bottom), point(end, top)]),
    active: false, nx: 0, nz: 0, nearest: 0, lx: 0, lz: 0, rx: 0, rz: 0, lower: 0, upper: 0,
  };
}

type Blocker = ReturnType<typeof createBlocker>;
type VisibilityBounds = {world: Box3; lastBlocker?: Blocker};

/** First reject boxes outside a sealed auditorium. For individual walls, every point
 * in the candidate box must be behind the wall and inside all four edge planes.
 * A failed proof keeps the object. This works for slanted walls, jump, slide,
 * partial-height fascia and long aligned views through multiple portals. */
export class MuseumWallOcclusion {
  private readonly eye = new Vector3();
  private enclosure?: Box3;
  private readonly blockers: Blocker[] = [];
  private readonly faces: Blocker[];
  private readonly clipCorner = new Vector3();
  private readonly halves = [new Box3(), new Box3(), new Box3(), new Box3()];

  constructor(walls = permanentWalls()) {
    this.faces = walls.map(createBlocker);
  }

  update(camera: PerspectiveCamera, frustum?: Frustum, doors?: AuditoriumDoors) {
    const eye = this.eye.setFromMatrixPosition(camera.matrixWorld);
    // Ignore any wall which the near clipping plane might cut. Take the
    // largest distance, including zoom, viewport shape and off-axis projection.
    let near = 0;
    for (let x = -1; x <= 1; x += 2) for (let y = -1; y <= 1; y += 2) {
      near = Math.max(near, this.clipCorner.set(x, y, -1).applyMatrix4(camera.projectionMatrixInverse).length());
    }
    // Restore ordinary visibility several metres before the exit sensor.
    // Read the same frame's leaf position, including during a reversal.
    const margin = near + .25;
    this.enclosure = doors?.offset === 0 && origin && shell
      && eye.x > shell.min.x + margin && eye.x < Math.min(origin.x + house.boxFront, shell.max.x - margin)
      && eye.z > shell.min.z + margin && eye.z < shell.max.z - margin
      && eye.y > shell.min.y + margin && eye.y < shell.max.y - margin ? shell : undefined;
    for (const face of this.blockers) face.active = false;
    this.blockers.length = 0;
    for (const face of this.faces) {
      const {wall} = face;
      if (wall.bottom + inset >= eye.y || wall.top - inset <= eye.y) continue;
      const {tangent, normal} = wall;
      const signed = wall.coordinate - eye.x * normal.x - eye.z * normal.z;
      const distance = Math.abs(signed);
      if (distance > reach || distance <= near + wall.thickness / 2 + inset) continue;
      const along = eye.x * tangent.x + eye.z * tangent.z;
      if (along > wall.end + reach || along < wall.start - reach) continue;
      if (frustum && !frustum.intersectsBox(face.box)) continue;
      // These five planes vary with the camera, never with the mesh. Compute
      // their coefficients just once each frame, nearest blockers first.
      const sign = signed < 0 ? -1 : 1;
      const left = wall.start + inset - along, right = wall.end - inset - along;
      face.nx = sign * normal.x;
      face.nz = sign * normal.z;
      face.nearest = distance + wall.thickness / 2 + inset;
      face.lower = (wall.bottom + inset - eye.y) / distance;
      face.upper = (wall.top - inset - eye.y) / distance;
      face.lx = tangent.x * distance - left * face.nx;
      face.lz = tangent.z * distance - left * face.nz;
      face.rx = tangent.x * distance - right * face.nx;
      face.rz = tangent.z * distance - right * face.nz;
      face.active = true;
      this.blockers.push(face);
    }
    this.blockers.sort((a, b) => a.nearest - b.nearest);
  }

  hides(box: Box3, hint?: VisibilityBounds): boolean {
    if (this.enclosure && !this.enclosure.intersectsBox(box)) return true;
    const {eye} = this;
    const x0 = box.min.x - eye.x, x1 = box.max.x - eye.x;
    const z0 = box.min.z - eye.z, z1 = box.max.z - eye.z;
    // Every wall must cover the closest point of the box. Its Manhattan
    // distance bounds the projection onto any unit wall normal. The sorted
    // list can stop beyond that distance plus a margin for roundoff.
    const limit = Math.max(0, x0, -x1) + Math.max(0, z0, -z1) + inset;
    // Try the last successful wall first, but only with this frame's
    // updated planes. A turn or a doorway crossing can invalidate it.
    const previous = hint?.lastBlocker;
    for (let i = previous?.active ? -1 : 0; i < this.blockers.length; i++) {
      const face = i < 0 && previous ? previous : this.blockers[i];
      if (i >= 0 && face.nearest > limit) break;
      const {nx, nz, lx, lz, rx, rz} = face;
      const nearest = nx * (nx < 0 ? x1 : x0) + nz * (nz < 0 ? z1 : z0);
      if (nearest <= face.nearest) continue;
      // The eye lies between the bottom and top. The nearest extent yields
      // the narrowest vertical window behind this wall.
      if (box.min.y - eye.y <= face.lower * nearest || box.max.y - eye.y >= face.upper * nearest) continue;
      if (lx * (lx < 0 ? x1 : x0) + lz * (lz < 0 ? z1 : z0) <= 0) continue;
      if (rx * (rx < 0 ? x0 : x1) + rz * (rz < 0 ? z0 : z1) < 0) {
        if (hint) hint.lastBlocker = face;
        return true;
      }
    }
    if (hint) hint.lastBlocker = undefined;
    return false;
  }

  // A long mesh can straddle the edge of the view, or lie behind several
  // different walls. Require a complete proof for BOTH halves, including
  // their common face. The split is only for visibility, never geometry.
  // Four scratch boxes bound the search to 16 leaves, with no per-frame
  // allocations. Stop as soon as one piece could be seen.
  hidesParts(box: Box3, frustum: Frustum, depth = this.halves.length): boolean {
    if (!depth) return false;
    const {min, max} = box;
    const x = max.x - min.x, y = max.y - min.y, z = max.z - min.z;
    if (Math.max(x, y, z) < 1.6) return false;
    const axis = x > z ? (x > y ? 'x' : 'y') : (z > y ? 'z' : 'y');
    const middle = (min[axis] + max[axis]) / 2;
    const part = this.halves[depth - 1].copy(box);
    part.max[axis] = middle;
    if (frustum.intersectsBox(part) && !this.hides(part) && !this.hidesParts(part, frustum, depth - 1)) return false;
    part.min[axis] = middle;
    part.max[axis] = max[axis];
    return !frustum.intersectsBox(part) || this.hides(part) || this.hidesParts(part, frustum, depth - 1);
  }
}

/** Keep scene visibility, raycasting and resource ownership independent of a
 * given view. Three runs these hooks after updating world transforms and after
 * submission. No architectural mesh is unmounted or removed from the scene. */
export function installMuseumVisibility(scene: Scene, camera: PerspectiveCamera, doors?: AuditoriumDoors) {
  const occlusion = new MuseumWallOcclusion();
  const frustum = new Frustum(), viewProjection = new Matrix4();
  const hidden: Mesh[] = [];
  const cache = new WeakMap<Mesh, VisibilityBounds & {local: Box3; matrix: Matrix4}>();
  const instanceMatrix = new Matrix4();
  const instanceBounds = new WeakMap<InstancedMesh, {
    matrix: Matrix4;
    geometry: InstancedMesh['geometry'];
    version: number;
    boxes: VisibilityBounds[];
  }>();
  const previousBefore = scene.onBeforeRender, previousAfter = scene.onAfterRender;

  // The box around a batch can span an open doorway or an entire room.
  // Check only known rigid batches. Keep the original draw and instance
  // order if even one piece could contribute to the view.
  function rigidBatch({userData}: Mesh) {
    return userData.museumPrimaryStructureInstanceIds || userData.museumInstanceIds
      || userData.museumWallResourcePilot || userData.museumLightingHallId || userData.auditoriumBank;
  }

  function allInstancesHidden(mesh: InstancedMesh) {
    const {geometry, count, matrixWorld, instanceMatrix: {version}} = mesh;
    let state = instanceBounds.get(mesh);
    if (!state || state.geometry !== geometry || state.version !== version
      || state.boxes.length !== count || !state.matrix.equals(matrixWorld)) {
      if (!geometry.boundingBox) geometry.computeBoundingBox();
      if (!geometry.boundingBox || geometry.boundingBox.isEmpty()) return false;
      const boxes: VisibilityBounds[] = [];
      for (let index = 0; index < count; index++) {
        mesh.getMatrixAt(index, instanceMatrix);
        boxes.push({world: geometry.boundingBox.clone().applyMatrix4(instanceMatrix.premultiply(matrixWorld))});
      }
      state = {matrix: matrixWorld.clone(), geometry, version, boxes};
      instanceBounds.set(mesh, state);
    }
    for (const box of state.boxes) {
      if (frustum.intersectsBox(box.world) && !occlusion.hides(box.world, box)) return false;
    }
    return true;
  }

  function inspect(object: Object3D) {
    const mesh = object as Mesh;
    // Lights, shadows, hidden installations, and explicitly uncullable objects
    // keep their normal Three behavior, even when outside the visitor camera.
    if (!mesh.isMesh || mesh.castShadow || !mesh.frustumCulled || mesh.children.length
      || mesh.morphTargetInfluences || 'isSkinnedMesh' in mesh) return;
    const shape = 'isInstancedMesh' in mesh || 'isBatchedMesh' in mesh
      ? mesh as InstancedMesh | BatchedMesh : mesh.geometry;
    if (!shape.boundingBox) shape.computeBoundingBox();
    const local = shape.boundingBox;
    if (!local || local.isEmpty()) return;
    let state = cache.get(mesh);
    if (!state) {
      state = {local: local.clone(), matrix: mesh.matrixWorld.clone(), world: local.clone().applyMatrix4(mesh.matrixWorld)};
      cache.set(mesh, state);
    } else if (!state.matrix.equals(mesh.matrixWorld) || !state.local.equals(local)) {
      state.local.copy(local);
      state.matrix.copy(mesh.matrixWorld);
      state.world.copy(local).applyMatrix4(mesh.matrixWorld);
    }
    if (!frustum.intersectsBox(state.world) || occlusion.hides(state.world, state)
      || ('isInstancedMesh' in mesh ? rigidBatch(mesh) && allInstancesHidden(mesh as InstancedMesh)
        : occlusion.hidesParts(state.world, frustum))) {
      mesh.visible = false;
      hidden.push(mesh);
    }
  }

  function restore() {
    for (const mesh of hidden) mesh.visible = true;
    hidden.length = 0;
  }

  scene.onBeforeRender = function (...args) {
    restore();
    previousBefore.apply(this, args);
    if (args[2] !== camera) return;
    frustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    occlusion.update(camera, frustum, doors);
    scene.traverseVisible(inspect);
  };
  scene.onAfterRender = function (...args) {
    restore();
    previousAfter.apply(this, args);
  };
  return () => {
    restore();
    scene.onBeforeRender = previousBefore;
    scene.onAfterRender = previousAfter;
  };
}
