import {useEffect, useMemo} from 'react';
import {BoxGeometry, BufferAttribute, BufferGeometry, Euler, Matrix3, Matrix4, MeshStandardMaterial, Vector3} from 'three';
import type {MuseumMediaMountDefinition} from '../../data/museum/museumWorldTypes';
import {museumMediaFrameParts, museumMediaSupportLightingId, museumMediaSupportParts} from '../../data/museum/museumInstallationDetailGeometry';
import {applyMuseumCoherentInstallationLighting, configureMuseumCoherentDiffuseMaterial} from './museumCoherentLighting';
import {createMuseumBeveledBoxGeometry, isMuseumExhibitBevelEnabled} from './museumExhibitBevel';

// A unit box supplies the corner signs and UVs. Actual bevel dimensions come
// from size. This template is never attached to a scene or lit.
const boxTemplate = new BoxGeometry();
// At 96 vertices per beveled shape, 64 sets of local arrays fit in 512 KiB.
// No cached shape references a lighting pack or an uploaded buffer.
const MAX_SHAPES = 64;
const shapes = new Map<string, ReturnType<typeof buildShape>>();
function buildShape(size: [number, number, number], beveled: boolean) {
  const weights: number[] = [];
  const geometry = beveled ? createMuseumBeveledBoxGeometry(boxTemplate, size, (corner, a, b, c, d) => {
    // RGB offset of the first face corner, then four unrounded weights.
    weights.push(corner * 3, a, b, c, d);
  }) : new BoxGeometry(...size);
  const {position, normal, uv} = geometry.attributes;
  const index = geometry.index!.array;
  geometry.dispose();
  return {position: position.array, normal: normal.array, uv: uv.array, index, weights: new Float64Array(weights)};
}

function frameShape(size: [number, number, number], beveled: boolean) {
  const key = `${beveled}:${size.join(',')}`;
  let shape = shapes.get(key);
  if (!shape) {
    shape = buildShape(size, beveled);
    if (shapes.size >= MAX_SHAPES) shapes.delete(shapes.keys().next().value!);
    shapes.set(key, shape);
  }
  return shape;
}

/** Assemble a single indexed mesh without allocating and merging a lit mesh
 * per part. Tilt applies to the rails and backing, but not to the supports. */
export function createMuseumBakedFrameGeometry(mount: MuseumMediaMountDefinition, beveled = isMuseumExhibitBevelEnabled()) {
  const tilt = new Matrix4().makeRotationFromEuler(new Euler(...mount.rotation));
  const supports = museumMediaSupportParts(mount);
  const parts = [...supports, ...museumMediaFrameParts(mount)];
  const first = frameShape(parts[0].size, beveled);
  const vertices = first.position.length / 3, count = vertices * parts.length;
  const position = new Float32Array(count * 3), normal = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2), light = new Float32Array(count * 3), finish = new Float32Array(count * 3);
  const indices = new Uint16Array(first.index.length * parts.length);
  const transform = new Matrix4(), normalMatrix = new Matrix3(), vertex = new Vector3();
  // The packed lighting API reads only the 24 original box corners.
  const receiver = new BoxGeometry();
  try {
    for (const [index, part] of parts.entries()) {
      const {position: offset, size, rotation} = part;
      const support = index < supports.length;
      const mountId = support ? museumMediaSupportLightingId(mount.id) : mount.id;
      applyMuseumCoherentInstallationLighting(receiver, mountId, offset, size);
      const source = receiver.getAttribute('museumIrradiance').array;
      const shape = index === 0 ? first : frameShape(size, beveled);
      const base = index * vertices;
      transform.identity();
      if (rotation) transform.makeRotationFromEuler(new Euler(...rotation));
      transform.setPosition(...offset);
      if (!support) transform.premultiply(tilt);
      normalMatrix.getNormalMatrix(transform);
      uv.set(shape.uv, base * 2);
      for (let i = 0; i < shape.index.length; i++) indices[index * shape.index.length + i] = shape.index[i] + base;
      if (!beveled) light.set(source, base * 3);
      const back = 'back' in part && part.back ? 1 : 0;
      const weights = shape.weights;
      for (let i = 0; i < vertices; i++) {
        const target = (base + i) * 3;
        vertex.fromArray(shape.position, i * 3).applyMatrix4(transform).toArray(position, target);
        vertex.fromArray(shape.normal, i * 3).applyNormalMatrix(normalMatrix).toArray(normal, target);
        finish[target] = part.roughness;
        finish[target + 1] = part.metalness;
        finish[target + 2] = back;
        if (!beveled) continue;
        const w = i * 5;
        for (let channel = 0; channel < 3; channel++) {
          const j = weights[w] + channel;
          light[target + channel] = source[j] * weights[w + 1] + source[j + 3] * weights[w + 2]
            + source[j + 6] * weights[w + 3] + source[j + 9] * weights[w + 4];
        }
      }
    }
  } finally {receiver.dispose();}
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(normal, 3));
  geometry.setAttribute('uv', new BufferAttribute(uv, 2));
  geometry.setAttribute('museumIrradiance', new BufferAttribute(light, 3));
  geometry.setAttribute('museumFrameFinish', new BufferAttribute(finish, 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

export function MuseumBakedFrame({mount, color}: {
  mount: MuseumMediaMountDefinition;
  color: string;
}) {
  const beveled = isMuseumExhibitBevelEnabled();
  const geometry = useMemo(() => createMuseumBakedFrameGeometry(mount, beveled), [mount, beveled]);
  const material = useMemo(() => {
    const result = new MeshStandardMaterial({color});
    configureMuseumCoherentDiffuseMaterial(result, true);
    return result;
  }, [color]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);
  return <mesh geometry={geometry} material={material} dispose={null}/>;
}
