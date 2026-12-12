import {denseTrackField} from './refineMuseumLighting.mjs';
import {Matrix4, Vector3} from 'three';

// Select the same head pivots and aims as the optional Gallery 02 renderer.
// Keep the authored hall definitions and every other gallery immutable.
export const STUDY_HALL = 'hellenistic-roman-ways';
export const STUDY_NAMES = ['track', 'daylight'];
export const STUDY_MODULE = 'src/data/museum/museumG02TrackPlan.ts';
export const STUDY_GEOMETRY = 'src/components/MuseumGallery/MuseumGalleryTrackStudy.tsx';
export const STUDY_EXPORTS = `export * from '/${STUDY_MODULE}'; export {buildGalleryTrack, buildLaylights} from '/${STUDY_GEOMETRY}';`;

export function studyDefinitions(data, study) {
  const definitions = data.MUSEUM_PERMANENT_STRUCTURAL_HALLS.map(h => h.definition);
  if (!study) return definitions;
  if (!STUDY_NAMES.includes(study)) throw Error(`Unknown lighting study: ${study}`);
  return definitions.map(definition => {
    if (definition.id !== STUDY_HALL) return definition;
    const {layout} = definition;
    const plan = data.museumG02TrackPlan(definition);
    return {...definition, studyPlan: plan, layout: {...layout, lighting: {
      ...layout.lighting, fixtures: plan.fixtures,
      ambientDiffusers: study === 'daylight' ? plan.laylights : plan.ambientDiffusers,
      circulationDownlights: plan.circulationDownlights, passageIlluminators: plan.passageIlluminators,
    }}};
  });
}

export function lightingField(data, definition, definitions, study) {
  const field = data.createMuseumCoherentLightingField(definition, definitions);
  if (!study || definition.id !== STUDY_HALL) return field;
  if (study === 'daylight') applyLaylights(data, field, definition.studyPlan);
  // Preserve smooth shadow edges in both studies using the existing 16-point
  // disk sampler and the physical housing's polygonal exit test.
  return denseTrackField(field);
}

const join = (left, right) => ({left, right, minimum: left.minimum.clone().min(right.minimum),
  maximum: left.maximum.clone().max(right.maximum)});

// Reuse the existing affine slab intersection in the baker. A triangle is
// the union of three flat parallelograms, each spanning the half-edges from
// one vertex. Every point has at least two barycentric coordinates <= 1/2.
// The resulting blockers match the actual indexed mesh, down to the adapter
// and the lip, without a second transcription of the head dimensions.
function hardwareTree(geometry) {
  const {position} = geometry.attributes;
  const faces = [], half = new Vector3(1, 1, 1e-8);
  for (let i = 0; i < geometry.index.count; i += 3) {
    const p = [0, 1, 2].map(k => new Vector3().fromBufferAttribute(position, geometry.index.getX(i + k)));
    const normal = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0]));
    if (normal.lengthSq() < 1e-20) continue;
    normal.normalize();
    const boxes = p.map((vertex, k) => {
      const u = p[(k + 1) % 3].clone().sub(vertex).multiplyScalar(.25);
      const v = p[(k + 2) % 3].clone().sub(vertex).multiplyScalar(.25);
      const center = vertex.clone().add(u).add(v);
      return {half, inverse: new Matrix4().makeBasis(u, v, normal).setPosition(center).invert()};
    });
    faces.push({boxes, minimum: p[0].clone().min(p[1]).min(p[2]).addScalar(-1e-6),
      maximum: p[0].clone().max(p[1]).max(p[2]).addScalar(1e-6)});
  }
  function split(nodes) {
    if (nodes.length === 1) return nodes[0];
    const min = nodes[0].minimum.clone(), max = nodes[0].maximum.clone();
    for (const node of nodes) {min.min(node.minimum); max.max(node.maximum);}
    const span = max.sub(min);
    const axis = span.x >= span.y && span.x >= span.z ? 'x' : span.y >= span.z ? 'y' : 'z';
    nodes.sort((a, b) => a.minimum[axis] + a.maximum[axis] - b.minimum[axis] - b.maximum[axis]);
    const mid = nodes.length >> 1;
    return join(split(nodes.slice(0, mid)), split(nodes.slice(mid)));
  }
  return split(faces);
}

function applyLaylights(data, field, plan) {
  const n = 6;
  const ceiling = data.G02_CEILING;
  const openings = [];
  field.diffuseSamples = field.diffusers.flatMap(({center, size}) => {
    // Both endpoints lie inside the tapered reveal iff the source is inside
    // the emitting square and the ray clears the larger square at ceiling
    // height. A thin frame at that height is therefore exact for these rays.
    const lip = 3.08 / 2, thickness = .000001;
    const boxes = [];
    for (const sign of [-1, 1]) for (const alongX of [true, false]) {
      const half = new Vector3(alongX ? lip + .01 : thickness, (center.y - ceiling) / 2, alongX ? thickness : lip + .01);
      const offset = sign * (lip + thickness);
      const inverse = new Matrix4().makeTranslation(-center.x - (alongX ? 0 : offset),
        -ceiling - half.y, -center.z - (alongX ? offset : 0));
      boxes.push({inverse, half});
    }
    openings.push({boxes, minimum: new Vector3(center.x - lip - .01, ceiling, center.z - lip - .01),
      maximum: new Vector3(center.x + lip + .01, center.y, center.z + lip + .01)});
    // Rotate the subcell offsets so an entire row never disappears behind a
    // lip at once. Equal-area weights preserve the specified radiance.
    return Array.from({length: n * n}, (_, i) => {
      const x = i % n, z = Math.floor(i / n);
      const u = (x + (z + .5) / n) / n - .5, v = (z + 1 - (x + .5) / n) / n - .5;
      return {position: new Vector3(center.x + size.width * u, center.y, center.z + size.depth * v),
        amount: data.COHERENT_LIGHTING_DESIGN.diffuserRadiance * size.width * size.depth / (n * n)};
    });
  });
  // Only the direct-light rays go through these openings. Keep original
  // contact samples and one-bounce receiver geometry identical to stock.
  const {hardware, lens} = data.buildGalleryTrack(plan);
  field.hardware = hardwareTree(hardware);
  hardware.dispose();
  lens.dispose();
  field.reveal = openings.reduce(join);
  field.occluders = join(field.occluders, join(field.reveal, field.hardware));
}
