import {BufferAttribute, BufferGeometry, Float32BufferAttribute, Vector3, type BoxGeometry} from 'three';
import {isMuseumCoherentPilotEnabled, museumOption} from '../../data/museum/museumCoherentPilot';

export const isMuseumExhibitBevelEnabled = () => isMuseumCoherentPilotEnabled()
  && (museumOption('museumEdges') ?? 'beveled') === 'beveled';

/** All frame pieces have six inset face quads, twelve edge quads, and eight
 * corner triangles. Build their topology once. A coordinate of ±1 marks an
 * outer box surface and ±.5 a bevel inset, scaled per axis when instantiated. */
function makeBevelTemplate() {
  const coordinates: number[] = [], normals: number[] = [], indices: number[] = [];
  const owner: number[] = [], first: number[] = [], second: number[] = [], third: number[] = [], blend: number[] = [];
  const face = (axis: number, sign: number) => axis * 2 + (sign > 0 ? 0 : 1);
  const polygon = (points: number[][], faces: number[], owners: number[]) => {
    const normal = new Vector3();
    for (const f of faces) normal.setComponent(Math.floor(f / 2), f % 2 ? -1 : 1);
    normal.normalize();
    const start = coordinates.length / 3;
    points.forEach((point, index) => {
      coordinates.push(...point);
      normals.push(normal.x, normal.y, normal.z);
      owner.push(owners[index]);
      first.push(faces[0]);
      second.push(faces[1] ?? faces[0]);
      third.push(faces[2] ?? faces[0]);
      blend.push(owners[index] === faces[1] ? 1 : 0, owners[index] === faces[2] ? 1 : 0);
    });
    const cross = new Vector3().fromArray(points[1]).sub(new Vector3().fromArray(points[0]))
      .cross(new Vector3().fromArray(points[2]).sub(new Vector3().fromArray(points[0])));
    for (let i = 1; i < points.length - 1; i++) indices.push(...(cross.dot(normal) > 0 ? [start, start + i, start + i + 1] : [start, start + i + 1, start + i]));
  };
  for (let axis = 0; axis < 3; axis++) for (const sign of [-1, 1]) {
    const a = (axis + 1) % 3, b = (axis + 2) % 3, f = face(axis, sign);
    polygon([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => {
      const p = [0, 0, 0]; p[axis] = sign; p[a] = u * .5; p[b] = v * .5; return p;
    }), [f], [f, f, f, f]);
  }
  for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) for (const sa of [-1, 1]) for (const sb of [-1, 1]) {
    const c = 3 - a - b, fa = face(a, sa), fb = face(b, sb);
    const point = (outer: number, end: number) => {
      const p = [0, 0, 0]; p[a] = sa * (outer === fa ? 1 : .5);
      p[b] = sb * (outer === fb ? 1 : .5); p[c] = end * .5; return p;
    };
    polygon([point(fa, -1), point(fb, -1), point(fb, 1), point(fa, 1)], [fa, fb], [fa, fb, fb, fa]);
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    const signs = [x, y, z], faces = signs.map((sign, axis) => face(axis, sign));
    polygon(signs.map((_, outer) => signs.map((sign, axis) => sign * (axis === outer ? 1 : .5))), faces, faces);
  }
  return {coordinates, normals, indices, owner, first, second, third, blend};
}

const template = makeBevelTemplate();

/** Interpolate each vertex's physical face attributes. Keep the atlas charts
 * separate, so the shader blends sampled light instead of unrelated UVs. */
export function createMuseumBeveledBoxGeometry(
  source: BoxGeometry, size: readonly [number, number, number],
  // Repeated frame shapes can reuse the same face interpolation for lighting.
  recordUvWeights?: (corner: number, w0: number, w1: number, w2: number, w3: number) => void,
): BufferGeometry {
  const half = size.map(value => value / 2), radius = Math.min(.018, Math.min(...size) * .24);
  const original = source.getAttribute('position');
  if (original.count !== 24 || radius <= 0) throw Error('Bevel requires an ordinary positive-size BoxGeometry');
  const geometry = new BufferGeometry();
  // Keep full precision through the interpolation, matching the original box.
  const positions = new Float64Array(template.coordinates.length);
  for (let i = 0; i < positions.length; i++) {
    const coordinate = template.coordinates[i];
    positions[i] = Math.sign(coordinate) * (half[i % 3] - (Math.abs(coordinate) === 1 ? 0 : radius));
  }
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(template.normals, 3));
  const weight = (j: number, a: number, b: number, u: number, v: number) =>
    (original.getComponent(j, a) > 0 ? u : 1 - u) * (original.getComponent(j, b) > 0 ? v : 1 - v);
  const sample = (name: string, faces: number[]) => {
    const attribute = source.getAttribute(name), n = attribute.itemSize;
    const field = new Float32Array(faces.length * n);
    for (let i = 0; i < faces.length; i++) {
      const axis = Math.floor(faces[i] / 2), a = (axis + 1) % 3, b = (axis + 2) % 3;
      const u = (positions[i * 3 + a] / half[a] + 1) / 2, v = (positions[i * 3 + b] / half[b] + 1) / 2;
      const corner = faces[i] * 4;
      const w0 = weight(corner, a, b, u, v), w1 = weight(corner + 1, a, b, u, v);
      const w2 = weight(corner + 2, a, b, u, v), w3 = weight(corner + 3, a, b, u, v);
      if (recordUvWeights && name === 'uv') recordUvWeights(corner, w0, w1, w2, w3);
      for (let channel = 0; channel < n; channel++) {
        field[i * n + channel] = attribute.getComponent(corner, channel) * w0
          + attribute.getComponent(corner + 1, channel) * w1
          + attribute.getComponent(corner + 2, channel) * w2
          + attribute.getComponent(corner + 3, channel) * w3;
      }
    }
    return new BufferAttribute(field, n);
  };
  for (const name of Object.keys(source.attributes)) {
    if (name !== 'position' && name !== 'normal') geometry.setAttribute(name, sample(name, name === 'museumWallUv' ? template.first : template.owner));
  }
  if (source.getAttribute('museumWallUv')) {
    geometry.setAttribute('museumWallUv2', sample('museumWallUv', template.second));
    geometry.setAttribute('museumWallUv3', sample('museumWallUv', template.third));
    geometry.setAttribute('museumBevelBlend', new Float32BufferAttribute(template.blend, 2));
  }
  geometry.setIndex(template.indices);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  geometry.userData.museumBevel = {radius, triangles: template.indices.length / 3, vertices: template.owner.length};
  return geometry;
}
