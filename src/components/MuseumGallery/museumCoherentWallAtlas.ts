import {isCrosscutLintel} from '../../data/museum/museumCrosscut';
import {gallery02Focused, museumCollectionStudy} from './gallery02LampStudy';
import {MUSEUM_BUILDING_MANIFEST} from '../../data/museum/museumBuildingManifest';
import {MUSEUM_LIGHTING_ROLLOUT_RULES} from '../../data/museum/museumLightingRollout';
import {makeMuseumPlasterTexture} from './museumMineralSurface';
import {configureMuseumCoherentAtlasMaterial} from './museumCoherentAtlasMaterial';
import {setWallWash} from './museumWallWash';
import {BoxGeometry, ClampToEdgeWrapping, Color, DataTexture, Float32BufferAttribute, LinearFilter, MeshStandardMaterial, NoColorSpace, RGFormat, UnsignedByteType} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {MuseumWallDefinition} from '../../data/museum/museumWorldTypes';
import type {MuseumWallMaterialSpec} from '../../data/museum/museumArchitectureMaterials';
import {resolveMuseumWallRenderGeometry} from '../../data/museum/museumWallGeometry';
import {planMuseumCoherentWallAtlas, type MuseumWallAtlasFacePlan as FacePlan} from '../../data/museum/museumCoherentWallAtlasLayout';
export {planMuseumCoherentWallAtlas} from '../../data/museum/museumCoherentWallAtlasLayout';

export type MuseumAtlasWallRecord = {id: string; signature: string; segments: number[]; atlasOversample?: number};
export type MuseumPackedReceiverAtlas = {width: number; height: number; pixels: Uint8Array};

export function decodeMuseumPackedReceiverAtlas(
  atlas: MuseumPackedReceiverAtlas,
  plan: {width: number; height: number; bytes: number},
  ownerId: string,
): Uint8Array {
  if (atlas.width !== plan.width || atlas.height !== plan.height) throw Error(`Stale receiver atlas dimensions: ${ownerId}`);
  if (atlas.pixels.byteLength !== plan.bytes) throw Error('Invalid receiver byte count: ' + ownerId);
  return atlas.pixels;
}

/** Exact barycentric interpolation used by the previous BoxGeometry triangles. */
export function sampleMuseumWallTriangle(values: Float32Array, face: FacePlan, u: number, v: number, channel: number) {
  const x = Math.min(face.nx - 1e-7, Math.max(0, u * face.nx)), y = Math.min(face.ny - 1e-7, Math.max(0, v * face.ny));
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const a = face.vertexOffset + ix + (face.nx + 1) * iy, b = a + face.nx + 1, d = a + 1, c = b + 1;
  const at = (index: number) => values[index * 2 + channel];
  return fx + fy <= 1 ? at(a) * (1 - fx - fy) + at(d) * fx + at(b) * fy
    : at(c) * (fx + fy - 1) + at(b) * (1 - fx) + at(d) * (1 - fy);
}

export function createMuseumCoherentWallAtlas(
  walls: readonly MuseumWallDefinition[],
  records: readonly MuseumAtlasWallRecord[],
  atlas: MuseumPackedReceiverAtlas,
  hallId: string,
  wallMaterial: MuseumWallMaterialSpec,
  lightColor: string,
) {
  if (walls.length !== records.length) throw Error(`Stale wall atlas receiver count: ${hallId}`);
  const recordIndex = new Map(records.map((record, index) => [record.id, index]));
  // Select ambient response from the front of each physical face. A
  // shared wall can have a bright hall on one side and a quiet bay on the other.
  const rooms = gallery02Focused() ? MUSEUM_BUILDING_MANIFEST.nodes.filter(n => n.publicHallId) : [];
  const transform = rooms.find(n => n.publicHallId === hallId)?.transform;
  const collection = museumCollectionStudy();
  const ordered = walls.map(wall => {
    const index = recordIndex.get(wall.id);
    const {center, size} = resolveMuseumWallRenderGeometry(wall);
    const signature = [wall.id, center.x, center.z, size.width, size.depth, wall.height, wall.bottom ?? 0, wall.rotation].join('|');
    if (index === undefined || records[index].signature !== signature) throw Error(`Stale wall atlas source: ${hallId}/${wall.id}`);
    return {wall, index, center, size};
  });
  const plan = planMuseumCoherentWallAtlas(records);
  const pixels = decodeMuseumPackedReceiverAtlas(atlas, plan, hallId);
  // Validate the complete packed inventory above. Retain its original face
  // indices and omit the same two Forum headers as the unlit fallback.
  const visible = collection && hallId === 'core-questions-forum'
    ? ordered.filter(({wall}) => !isCrosscutLintel(MUSEUM_BUILDING_MANIFEST.forumNodeId, wall))
    : ordered;
  const geometries = visible.map(({wall, index, center, size}) => {
    const geometry = new BoxGeometry(size.width, wall.height, size.depth), sourceUv = geometry.getAttribute('uv');
    const uv = new Float32Array(sourceUv.count * 2);
    for (const face of plan.faces.filter(face => face.wall === index)) for (let vertex = 0; vertex < 4; vertex++) {
      const i = face.face * 4 + vertex;
      uv[i * 2] = (face.x + 1.5 + sourceUv.getX(i) * (face.width - 3)) / plan.width;
      uv[i * 2 + 1] = (face.y + 1.5 + (1 - sourceUv.getY(i)) * (face.height - 3)) / plan.height;
    }
    geometry.setAttribute('museumWallUv', new Float32BufferAttribute(uv, 2));
    geometry.rotateY(wall.rotation); geometry.translate(center.x, (wall.bottom ?? 0) + wall.height / 2, center.z);
    setWallWash(geometry, hallId);
    // UV0 belongs to the finish. Keep the packed irradiance coordinates
    // independent so long walls never stretch a single grain across a room.
    const positions = geometry.getAttribute('position'), normals = geometry.getAttribute('normal');
    for (let i = 0; i < positions.count; i++) {
      const u = Math.abs(normals.getX(i)) > .5 ? positions.getZ(i) : positions.getX(i);
      const v = Math.abs(normals.getY(i)) > .5 ? positions.getZ(i) : positions.getY(i);
      sourceUv.setXY(i, u / 2.8, v / 2.8);
    }
    if (transform) {
      const fill = new Float32Array(positions.count);
      const c = Math.cos(transform.yaw), s = Math.sin(transform.yaw);
      for (let i = 0; i < positions.count; i += 4) {
        const x = (positions.getX(i) + positions.getX(i + 3)) / 2 + normals.getX(i) * .01;
        const z = (positions.getZ(i) + positions.getZ(i + 3)) / 2 + normals.getZ(i) * .01;
        const wx = transform.x + x * c + z * s, wz = transform.z + z * c - x * s;
        const room = rooms.find(({bounds: b}) => wx >= b.minX && wx <= b.maxX && wz >= b.minZ && wz <= b.maxZ);
        const id = room?.publicHallId;
        const broad = id && (room.publicGalleryNumber === 1 || MUSEUM_LIGHTING_ROLLOUT_RULES.get(id)?.system === 'track');
        fill.fill(room?.publicGalleryNumber === 2 ? .51 : collection && id ? (broad ? .71 : .55) : 1, i, i + 4);
      }
      geometry.setAttribute('museumRoomFill', new Float32BufferAttribute(fill, 1));
    }
    return geometry;
  });
  const geometry = mergeGeometries(geometries);
  for (const piece of geometries) piece.dispose();
  if (!geometry) throw Error('Cannot merge compact wall geometry');
  const map = new DataTexture(pixels, plan.width, plan.height, RGFormat, UnsignedByteType);
  map.name = `coherent-wall-atlas:${hallId}`; map.colorSpace = NoColorSpace;
  map.minFilter = LinearFilter; map.magFilter = LinearFilter; map.wrapS = ClampToEdgeWrapping; map.wrapT = ClampToEdgeWrapping;
  map.generateMipmaps = false; map.flipY = false; map.needsUpdate = true;
  const material = new MeshStandardMaterial({...wallMaterial, map: makeMuseumPlasterTexture()});
  material.color.multiplyScalar(255 / 233);
  const tint = new Color(lightColor);
  // Explicit resource reference for inventory/ownership. Keep Texture out of
  // userData because Material.clone JSON-copies that field during preparation.
  configureMuseumCoherentAtlasMaterial(material, map, tint, plan.bytes);
  return {geometry, material, map, plan};
}
