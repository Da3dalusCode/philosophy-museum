import {Matrix4, Mesh, MeshBasicMaterial, Quaternion, Raycaster, TorusGeometry, Vector3} from 'three';
import type {MuseumLightingFixtureDefinition} from './museumWorldTypes';
import {MUSEUM_AIMED_RECESS, museumAimedRecess} from './museumFixtureHousing';

// Offline counterpart of the detailed fixture construction in
// ContemporaryHallArchitecture. The aperture and sleeve share the same pose.
// Convex open housings can be tested at their exit polygon; the gimbal torus
// needs triangle intersection only for rays close to its inner edge.
const gimbalMaterial = new MeshBasicMaterial();
const gimbals = [true, false].map(prototype => {
  const mesh = new Mesh(new TorusGeometry(.13, .021, prototype ? 16 : 6, prototype ? 64 : 16), gimbalMaterial);
  mesh.rotation.x = Math.PI / 2;
  mesh.updateMatrixWorld(true);
  return mesh;
});
const raycaster = new Raycaster();
const localReceiver = new Vector3(), localSource = new Vector3(), rayDirection = new Vector3();
const intersections: ReturnType<Raycaster['intersectObject']> = [];

/** Containment in the actual inscribed regular polygon, rather than its
 * slightly larger circumcircle. RingGeometry starts at +X. */
function inOpening(x: number, y: number, radius: number, segments: number, phase = 0) {
  const step = Math.PI * 2 / segments;
  const angle = Math.atan2(y, x) - phase;
  const sector = ((angle % step) + step) % step - step / 2;
  return Math.hypot(x, y) * Math.cos(sector) <= radius * Math.cos(step / 2) + 1e-9;
}

export function museumFixtureAperture(position: Vector3, right: Vector3, up: Vector3, track: boolean) {
  if (track) return [-.5, .5].flatMap(x => [-.5, .5].map(y => position.clone().addScaledVector(right, x * .076).addScaledVector(up, y * .076)));
  // Four equal-area annuli, four angular samples each. Every point lies inside
  // both the 64-sided reference lens and the retained 16-sided rollout lens.
  return Array.from({length: 16}, (_, i) => {
    const ring = Math.floor(i / 4), radius = .104 * Math.sqrt((ring + .5) / 4);
    const angle = (i % 4 + .5 * (ring % 2)) * Math.PI / 2;
    return position.clone().addScaledVector(right, radius * Math.cos(angle)).addScaledVector(up, radius * Math.sin(angle));
  });
}

export function museumFixtureOpticalVisibility(hallId: string, fixture: MuseumLightingFixtureDefinition, track: boolean) {
  const mount = fixture.mountPosition;
  const axis = new Vector3(fixture.target.x - mount.x, fixture.target.y - mount.y, fixture.target.z - mount.z).normalize();
  const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, -1, 0), axis);
  const ceilingY = mount.y + MUSEUM_AIMED_RECESS.mountInset;
  const opening = track ? mount : museumAimedRecess(fixture);
  const opticCenter = new Vector3(mount.x, track ? mount.y : ceilingY + MUSEUM_AIMED_RECESS.opticCenterInset, mount.z);
  const inverse = new Matrix4().compose(opticCenter, rotation, new Vector3(1, 1, 1)).invert();
  const prototype = hallId === 'mediterranean-beginnings-classical' || hallId === 'hellenistic-roman-ways';
  const gimbal = gimbals[prototype ? 0 : 1];
  const planes = [
    [ceilingY, MUSEUM_AIMED_RECESS.cutoutRadius, 32],
    [ceilingY - MUSEUM_AIMED_RECESS.trimInset, MUSEUM_AIMED_RECESS.trimInnerRadius, prototype ? 96 : 24],
  ];

  return (receiver: Vector3, source: Vector3): boolean => {
    localReceiver.copy(receiver).applyMatrix4(inverse);
    localSource.copy(source).applyMatrix4(inverse);
    if (track) {
      // The corrected lens is at -.345, inside the open snoot ending at -.38.
      // Body and yoke are behind it. The snoot's bottom radius is .105, and
      // CylinderGeometry starts its angular vertices at +Z, not +X.
      const t = (-.38 - localSource.y) / (localReceiver.y - localSource.y);
      return t <= 0 || t >= 1 || inOpening(
        localSource.x + t * (localReceiver.x - localSource.x),
        localSource.z + t * (localReceiver.z - localSource.z), .105, prototype ? 48 : 16, Math.PI / 2,
      );
    }
    for (const [height, radius, segments] of planes) {
      const t = (height - source.y) / (receiver.y - source.y);
      if (t > 0 && t < 1 && !inOpening(source.x + t * (receiver.x - source.x) - opening.x,
        source.z + t * (receiver.z - source.z) - opening.z, radius, segments)) return false;
    }
    // The circular sleeve is convex and encloses the entire opening and lens,
    // so a segment connecting the two clears its side wall.
    const t = (-.021 - localSource.y) / (localReceiver.y - localSource.y);
    const exitX = localSource.x + t * (localReceiver.x - localSource.x);
    const exitZ = localSource.z + t * (localReceiver.z - localSource.z);
    const clearRadius = .109 * Math.cos(Math.PI / (prototype ? 64 : 16));
    if (Math.max(Math.hypot(localSource.x, localSource.z), Math.hypot(exitX, exitZ)) < clearRadius - 1e-8) return true;
    rayDirection.subVectors(localSource, localReceiver);
    const distance = rayDirection.length();
    raycaster.set(localReceiver, rayDirection.divideScalar(distance));
    raycaster.near = 1e-6;
    raycaster.far = distance - 1e-6;
    intersections.length = 0;
    gimbal.raycast(raycaster, intersections);
    return intersections.length === 0;
  };
}
