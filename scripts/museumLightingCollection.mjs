import {Quaternion, Vector3} from 'three';
import {STUDY_HALL, studyDefinitions, lightingField} from './museumLightingStudy.mjs';
import {denseTrackField} from './refineMuseumLighting.mjs';

export const COLLECTION_MODULE = 'src/data/museum/museumCollectionTrackPlan.ts';
export const COLLECTION_EXPORTS = `export {museumCollectionTrackPlan} from '/${COLLECTION_MODULE}';
  export {museumG02TrackPlan} from '/src/data/museum/museumG02TrackPlan.ts';`;

// Reuse the stock optics in the long track rooms. The two original reference
// halls are served from the separate matched Gallery 02 study pair.
export function collectionDefinitions(data) {
  return studyDefinitions(data, 'track').map(definition => {
    const {layout} = definition;
    if (layout.lighting.lightingStandard?.system !== 'recessed') return definition;
    const collectionPlan = data.museumCollectionTrackPlan(definition);
    if (collectionPlan.ambientDiffusers.length || collectionPlan.circulationDownlights.length ||
        collectionPlan.passageIlluminators.length) throw Error('Unexpected aisle lighting in ' + definition.id);
    return {...definition, collectionPlan, layout: {...layout, lighting: {
      ...layout.lighting, fixtures: collectionPlan.fixtures, ambientDiffusers: [],
      circulationDownlights: [], passageIlluminators: [],
    }}};
  });
}

// A neighboring gallery may own the far face of a shared wall. Bake it if
// any of its wall receivers is in a converted room. The packer then checks
// for an actual byte change before emitting a separate neighbor file.
export function collectionOwners(definitions, data) {
  const changed = definitions.filter(d => d.collectionPlan);
  return new Set(definitions.filter(owner => owner.collectionPlan || owner.architectureWalls.some(
    wall => changed.some(receiver => data.museumCoherentWallTouchesHall(owner, wall, receiver)),
  )).map(owner => owner.id));
}

function inside(x, z, sides) {
  const step = 2 * Math.PI / sides;
  const direction = Math.atan2(z, x);
  const angle = ((direction % step) + step) % step - step / 2;
  return Math.hypot(x, z) * Math.cos(angle) <= .105 * Math.cos(step / 2) + 1e-9;
}

// The collection's +Y track assembly uses the same 48-sided open snoot in
// every gallery, with a 32-sided trim. The tapered interior is convex. A
// ray from inside the emitting disk need only clear both at their exit plane.
function apertureTest({axis, position: center}) {
  const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), axis);
  const u = new Vector3(1, 0, 0).applyQuaternion(rotation);
  const v = new Vector3(0, 0, 1).applyQuaternion(rotation);
  const delta = new Vector3();
  return (receiver, source) => {
    delta.subVectors(receiver, source);
    const t = (.380 - .345) / delta.dot(axis);
    if (t <= 0 || t >= 1) return true;
    delta.multiplyScalar(t).add(source).sub(center);
    const x = delta.dot(u), z = delta.dot(v);
    const squared = x * x + z * z;
    if (squared < .104 ** 2) return true;
    return squared <= .105 ** 2 && inside(x, z, 32) && inside(x, z, 48);
  };
}

export function collectionField(data, definition, definitions) {
  if (!definition.collectionPlan) return lightingField(data, definition, definitions, definition.id === STUDY_HALL ? 'track' : undefined);
  const field = denseTrackField(data.createMuseumCoherentLightingField(definition, definitions));
  for (const fixture of field.fixtures) fixture.opticalVisible = apertureTest(fixture);
  return field;
}
