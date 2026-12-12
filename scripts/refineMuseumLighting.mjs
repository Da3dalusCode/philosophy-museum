import {BoxGeometry, Vector3} from 'three';

// The renderer linearly filters a packed RG8 field. Resolve an edge over the
// footprint of that texel offline, without filtering across unrelated faces.
export const MUSEUM_RECEIVER_SAMPLING = {
  edgeThreshold: .08, footprint: .28, columnDensity: 4, columnApertureSamples: 16,
};

function boxFaces([x, y, z]) {
  let offset = 0;
  return [[z,y],[z,y],[x,z],[x,z],[x,y],[x,y]].map(([nx, ny]) => {
    const face = {offset, nx, ny};
    offset += (nx + 1) * (ny + 1);
    return face;
  });
}

/** Preserve the original center sample away from strong edges. Integrate
 * direct light only; contact, frame irradiance and artwork remain independent. */
export function integrateReceiverEdges(geometry, segments, direct, encodingScale, sample) {
  const {position, normal} = geometry.attributes;
  const threshold = MUSEUM_RECEIVER_SAMPLING.edgeThreshold * encodingScale;
  const step = MUSEUM_RECEIVER_SAMPLING.footprint;
  const before = Buffer.from(direct);
  const at = i => before.readUInt16LE(i * 2);
  let count = 0;
  for (const {offset, nx, ny} of boxFaces(segments)) {
    // Leave corners, thin rails and bevel borders on their actual solid.
    if (nx < 4 || ny < 4) continue;
    const stride = nx + 1;
    const origin = new Vector3().fromBufferAttribute(position, offset);
    const u = new Vector3().fromBufferAttribute(position, offset + nx).sub(origin).multiplyScalar(step / nx);
    const v = new Vector3().fromBufferAttribute(position, offset + ny * stride).sub(origin).multiplyScalar(step / ny);
    const n = new Vector3().fromBufferAttribute(normal, offset);
    const center = new Vector3(), point = new Vector3();
    for (let y = 1; y < ny; y++) for (let x = 1; x < nx; x++) {
      const i = offset + y * stride + x, c = at(i);
      if (Math.abs(c - at(i - 1)) < threshold && Math.abs(c - at(i + 1)) < threshold &&
          Math.abs(c - at(i - stride)) < threshold && Math.abs(c - at(i + stride)) < threshold) continue;
      center.fromBufferAttribute(position, i);
      let value = 0;
      for (const du of [-1, 1]) for (const dv of [-1, 1]) {
        point.copy(center).addScaledVector(u, du).addScaledVector(v, dv);
        value += sample(point, n);
      }
      direct.writeUInt16LE(Math.round(value * encodingScale / 4), i * 2);
      count++;
    }
  }
  return count;
}

/** A freestanding column casts a high-contrast silhouette onto the nearby
 * wall behind it. Increase only the long and vertical grid axes when the
 * actual atlas planner can accommodate them inside the current allocation. */
export function chooseColumnReceivers(walls, field, resolve, segmentCounts, plan) {
  const receivers = new Map();
  const columns = field.supplementalParts.filter(p => p.kind === 'column' && p.box);
  if (!columns.length) return receivers;
  const records = walls.map(wall => ({segments: segmentCounts(wall), atlasOversample: 1}));
  const budget = plan(records).bytes;
  for (const [index, wall] of walls.entries()) {
    const {center, size} = resolve(wall);
    const c = Math.cos(wall.rotation), s = Math.sin(wall.rotation);
    if (!columns.some(({box}) => {
      const x = box.matrix.elements[12] - center.x, z = box.matrix.elements[14] - center.z;
      return Math.abs(x * c - z * s) <= size.width / 2 + 1.5 && Math.abs(x * s + z * c) <= size.depth / 2 + 1.5;
    })) continue;
    const [x,y,z] = records[index].segments;
    for (let factor = MUSEUM_RECEIVER_SAMPLING.columnDensity; factor > 1; factor /= 2) {
      const segments = x >= z ? [x * factor, y * factor, z] : [x, y * factor, z * factor];
      const trial = records.with(index, {segments, atlasOversample: 1});
      if (plan(trial).bytes > budget) continue;
      records[index] = trial[index];
      receivers.set(wall.id, segments);
      break;
    }
  }
  return receivers;
}

export function denseTrackField(field) {
  return {...field, fixtures: field.fixtures.map(fixture => {
    if (fixture.aperture.length !== 4) return fixture;
    const length = MUSEUM_RECEIVER_SAMPLING.columnApertureSamples;
    const aperture = Array.from({length}, (_, i) => {
      const radius = .076 * Math.sqrt((i + .5) / length);
      const angle = i * Math.PI * (3 - Math.sqrt(5));
      return fixture.position.clone().addScaledVector(fixture.right, radius * Math.cos(angle))
        .addScaledVector(fixture.up, radius * Math.sin(angle));
    });
    return {...fixture, aperture};
  })};
}

/** Interpolate the old green channel exactly as the GPU would. Re-evaluate
 * illumination at the new receiver positions, including the old grid nodes. */
export function refineColumnReceiver(record, wall, center, size, segments, scale, sample) {
  const geometry = new BoxGeometry(size.width, wall.height, size.depth, ...segments);
  geometry.rotateY(wall.rotation);
  geometry.translate(center.x, (wall.bottom ?? 0) + wall.height / 2, center.z);
  const {position, normal} = geometry.attributes;
  const original = Buffer.from(record.values, 'base64'), values = Buffer.alloc(position.count);
  const direct = Buffer.alloc(position.count * 2);
  const prior = boxFaces(record.segments);
  const point = new Vector3(), direction = new Vector3();
  for (const [face, {offset, nx, ny}] of boxFaces(segments).entries()) {
    const old = prior[face], stride = old.nx + 1;
    for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) {
      const i = offset + y * (nx + 1) + x;
      const u = x * old.nx / nx, v = y * old.ny / ny;
      const ix = Math.min(old.nx - 1, Math.floor(u)), iy = Math.min(old.ny - 1, Math.floor(v));
      const j = old.offset + iy * stride + ix, fx = u - ix, fy = v - iy;
      values[i] = Math.round((original[j] * (1 - fx) + original[j + 1] * fx) * (1 - fy)
        + (original[j + stride] * (1 - fx) + original[j + stride + 1] * fx) * fy);
      const value = sample(point.fromBufferAttribute(position, i), direction.fromBufferAttribute(normal, i));
      direct.writeUInt16LE(Math.round(value * scale), i * 2);
    }
  }
  const integrated = integrateReceiverEdges(geometry, segments, direct, scale, sample);
  geometry.dispose();
  return {integrated, record: {...record, segments, values: values.toString('base64'), irradiance: direct.toString('base64')}};
}
