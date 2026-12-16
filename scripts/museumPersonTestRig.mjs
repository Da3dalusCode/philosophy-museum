import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

function packed(path) {
  const bytes = readFileSync(new URL('../src/assets/museum/people/' + path + '.glb', import.meta.url));
  const end = 20 + bytes.readUInt32LE(12);
  const doc = JSON.parse(bytes.subarray(20, end));
  assert.match(doc.asset.copyright, /Permission is hereby granted/, path);
  return {bytes, end, doc};
}

// Both forms of WebP written by the local figure packer, including the
// alpha-bearing hair and glasses. Check actual embedded map dimensions.
export function readRigMaps(name) {
  const {bytes, end, doc} = packed('models/' + name);
  return doc.materials.map(material => {
    const texture = doc.textures[material.pbrMetallicRoughness.baseColorTexture.index];
    const image = doc.images[texture.extensions.EXT_texture_webp.source];
    const start = end + 8 + doc.bufferViews[image.bufferView].byteOffset;
    assert.equal(bytes.toString('ascii', start + 8, start + 12), 'WEBP');
    const kind = bytes.toString('ascii', start + 12, start + 16);
    assert(['VP8 ', 'VP8X'].includes(kind), kind);
    const width = kind === 'VP8X' ? bytes.readUIntLE(start + 24, 3) + 1 : bytes.readUInt16LE(start + 26) & 0x3fff;
    const height = kind === 'VP8X' ? bytes.readUIntLE(start + 27, 3) + 1 : bytes.readUInt16LE(start + 28) & 0x3fff;
    assert.equal(width, height, name);
    return {name: material.name, width};
  });
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export async function readRig(path) {
  const {bytes, end, doc} = packed(path);
  // Node has no image decoder. Keep the binary, skin and animation buffers
  // intact, replacing the material declarations with JSON padding.
  delete doc.materials;
  delete doc.images;
  delete doc.textures;
  for (const mesh of doc.meshes ?? []) for (const primitive of mesh.primitives) delete primitive.material;
  bytes.fill(32, 20, end);
  assert(Buffer.byteLength(JSON.stringify(doc)) <= end - 20);
  bytes.write(JSON.stringify(doc), 20);
  return loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '');
}

export function surface(scene, pattern) {
  const samples = [];
  const point = new Vector3();
  scene.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    const {skinIndex, skinWeight} = mesh.geometry.attributes;
    for (let i = 0; i < skinIndex.count; i++) {
      for (let k = 0; k < 4; k++) {
        if (skinWeight.getComponent(i,k) < .01) continue;
        if (!pattern.test(mesh.skeleton.bones[skinIndex.getComponent(i,k)].name)) continue;
        samples.push({mesh, i});
        break;
      }
    }
  });
  assert(samples.length, 'Missing skin weights for ' + pattern);
  return distance => {
    let closest = Infinity;
    for (const {mesh, i} of samples)
      closest = Math.min(closest, distance(mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld)));
    return closest;
  };
}
