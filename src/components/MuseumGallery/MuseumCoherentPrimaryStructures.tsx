import {configureMuseumCoherentAtlasMaterial, MUSEUM_COHERENT_EXHIBIT_RESPONSE} from './museumCoherentAtlasMaterial';
import {useEffect, useMemo} from 'react';
import {
  BoxGeometry, ClampToEdgeWrapping, Color, DataTexture, Float32BufferAttribute,
  LinearFilter, Matrix4, MeshStandardMaterial, NoColorSpace, RGFormat, UnsignedByteType,
} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {museumLightingDesign, museumLightingHall} from './museumLightingResource';
import type {MuseumHallDefinition} from '../../data/museum/museumWorldTypes';
import {planMuseumCoherentWallAtlas} from '../../data/museum/museumCoherentWallAtlasLayout';
import {decodeMuseumPackedReceiverAtlas} from './museumCoherentWallAtlas';
import {notifyMuseumPreparationChanged} from './MuseumRenderPreparation';

type StructureRecord = {
  id: string; exhibitId: string; kind: 'backing' | 'plinth';
  size: [number, number, number]; matrix: number[]; segments: [number, number, number];
  atlasOversample: number;
};
function validateRecords(definition: MuseumHallDefinition, records: readonly StructureRecord[]) {
  const expected = definition.layout.exhibits.flatMap(exhibit => (['backing', 'plinth'] as const).flatMap(kind => {
    const volume = exhibit.scene.objectBounds.find(({id}) => id.endsWith(`-${kind}`));
    if (!volume) return [];
    const matrix = new Matrix4().makeRotationY(exhibit.rotationY)
      .setPosition(exhibit.position.x, 0, exhibit.position.z)
      .multiply(new Matrix4().makeTranslation(volume.center.x, volume.center.y, volume.center.z));
    return [{exhibitId: exhibit.id, volumeId: volume.id, kind, matrix,
      size: [volume.size.width, volume.size.height, volume.size.depth]}];
  }));
  if (records.length !== expected.length) throw Error(`Stale primary receiver count: ${definition.id}`);
  for (const item of expected) {
    const matches = records.filter(record => record.exhibitId === item.exhibitId && record.kind === item.kind);
    if (matches.length !== 1 || matches[0].matrix.length !== 16
      || matches[0].matrix.some((value, index) => Math.abs(value - item.matrix.elements[index]) > 1e-6)
      || matches[0].size.some((value, index) => Math.abs(value - item.size[index]) > 1e-6)) {
      throw Error(`Stale primary receiver transform: ${definition.id}/${item.volumeId}`);
    }
  }
}

/** Same RG8 field and shader as walls, on exact original installation boxes.
 * The atlas carries dense samples without adding triangles or per-object draws. */
export function MuseumCoherentPrimaryStructures({definition, backingMaterial, plinthMaterial, shadowed}: {
  definition: MuseumHallDefinition;
  backingMaterial: MeshStandardMaterial;
  plinthMaterial: MeshStandardMaterial;
  shadowed: boolean;
}) {
  const resources = useMemo(() => {
    const hall = museumLightingHall(definition.id);
    if (!hall?.structures.length || !hall.structureAtlas) throw Error(`Missing primary receiver data: ${definition.id}`);
    const records = hall.structures;
    validateRecords(definition, records);
    const plan = planMuseumCoherentWallAtlas(records);
    const pixels = decodeMuseumPackedReceiverAtlas(hall.structureAtlas, plan, definition.id);
    const pieces = records.map((record, index) => {
      const geometry = new BoxGeometry(...record.size), sourceUv = geometry.getAttribute('uv');
      const uv = new Float32Array(sourceUv.count * 2);
      for (const face of plan.faces.filter(face => face.wall === index)) for (let vertex = 0; vertex < 4; vertex++) {
        const i = face.face * 4 + vertex;
        uv[i * 2] = (face.x + 1.5 + sourceUv.getX(i) * (face.width - 3)) / plan.width;
        uv[i * 2 + 1] = (face.y + 1.5 + (1 - sourceUv.getY(i)) * (face.height - 3)) / plan.height;
      }
      geometry.setAttribute('museumWallUv', new Float32BufferAttribute(uv, 2));
      geometry.applyMatrix4(new Matrix4().fromArray(record.matrix));
      return {kind: record.kind, geometry};
    });
    const backing = mergeGeometries(pieces.filter(piece => piece.kind === 'backing').map(piece => piece.geometry));
    const plinth = mergeGeometries(pieces.filter(piece => piece.kind === 'plinth').map(piece => piece.geometry));
    for (const piece of pieces) piece.geometry.dispose();
    if (!backing || !plinth) throw Error(`Cannot merge primary receivers: ${definition.id}`);
    for (const geometry of [backing, plinth]) {geometry.computeBoundingBox(); geometry.computeBoundingSphere();}
    const map = new DataTexture(pixels, plan.width, plan.height, RGFormat, UnsignedByteType);
    map.name = `coherent-primary-atlas:${definition.id}`; map.colorSpace = NoColorSpace;
    map.minFilter = LinearFilter; map.magFilter = LinearFilter;
    map.wrapS = ClampToEdgeWrapping; map.wrapT = ClampToEdgeWrapping;
    map.generateMipmaps = false; map.flipY = false; map.needsUpdate = true;
    const tint = new Color(museumLightingDesign.color);
    const materials = [backingMaterial, plinthMaterial].map(source => {
      const material = source.clone();
      configureMuseumCoherentAtlasMaterial(material, map, tint, plan.bytes, MUSEUM_COHERENT_EXHIBIT_RESPONSE);
      return material;
    });
    return {backing, plinth, materials, map, records};
  }, [definition, backingMaterial, plinthMaterial]);
  useEffect(() => {
    notifyMuseumPreparationChanged();
    return () => {
      resources.backing.dispose(); resources.plinth.dispose(); resources.map.dispose();
      for (const material of resources.materials) material.dispose();
    };
  }, [resources]);
  return <group dispose={null} userData={{museumPrimaryStructuresFor: definition.id, museumCoherentPrimaryReceivers: true}}>
    {(['backing', 'plinth'] as const).map((kind, index) => <mesh
      key={kind} geometry={resources[kind]} material={resources.materials[index]}
      castShadow={shadowed} receiveShadow
      userData={{
        museumStructuralId: `primary-installation-batch:${definition.id}:${kind}`,
        museumPrimaryStructureBatchKind: kind,
        museumPrimaryStructureInstanceIds: resources.records.filter(record => record.kind === kind).map(record => `${record.exhibitId}:${record.id}`),
      }}
    />)}
  </group>;
}
