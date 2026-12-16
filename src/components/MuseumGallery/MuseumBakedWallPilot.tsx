import {lazy, useEffect, useMemo} from 'react';
import {Box3, BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, MeshStandardMaterial, Sphere, Uint8BufferAttribute, Vector3} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type PilotData from '../../data/museum/generatedWallContactPilot.json';
import {museumLightingDesign, museumLightingHall} from './museumLightingResource';
import {isMuseumCoherentPilotEnabled, museumCollectionStudy} from '../../data/museum/museumCoherentPilot';
import {MUSEUM_CANONICAL_WALL_EDGE_MATERIAL, type MuseumWallMaterialSpec} from '../../data/museum/museumArchitectureMaterials';
import {resolveMuseumWallRenderGeometry} from '../../data/museum/museumWallGeometry';
import type {MuseumSpatialCell, MuseumWallDefinition} from '../../data/museum/museumWorldTypes';
import {notifyMuseumPreparationChanged} from './MuseumRenderPreparation';
import {createMuseumCoherentWallAtlas} from './museumCoherentWallAtlas';
import distantLight from '../../data/museum/lighting/distant.json';
import {distantWallGeometry} from './museumDistantWallGeometry';
import {galleryFinish} from '../../data/museum/museumGalleryFinishes';
import {applyWallWash, setWallWash} from './museumWallWash';

type Bake = {walls: {id: string; signature: string; segments: number[]; values: string; irradiance: string}[]};

/** Partition existing triangles, never split/reposition them. Shared attributes
 * keep the baked data intact; each batch owns only its indices and bounds. */
function spatialBatches(geometry: BufferGeometry, cells: readonly MuseumSpatialCell[]) {
  if (!geometry.index || !cells.length) throw Error('Wall spatial batches need indexed geometry and cells');
  const positions = geometry.getAttribute('position'), index = geometry.index;
  const batches = cells.map(cell => ({cell, indices: [] as number[]}));
  for (let i = 0; i < index.count; i += 3) {
    const triangle = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    const x = triangle.reduce((sum, vertex) => sum + positions.getX(vertex), 0) / 3;
    const z = triangle.reduce((sum, vertex) => sum + positions.getZ(vertex), 0) / 3;
    let nearest = batches[0], distance = Infinity, centerDistance = Infinity;
    for (const batch of batches) {
      const bounds = batch.cell.renderBounds ?? batch.cell.bounds;
      const dx = Math.max(bounds.minX - x, 0, x - bounds.maxX), dz = Math.max(bounds.minZ - z, 0, z - bounds.maxZ);
      const candidate = dx * dx + dz * dz;
      const toCenter = (x - (bounds.minX + bounds.maxX) / 2) ** 2 + (z - (bounds.minZ + bounds.maxZ) / 2) ** 2;
      if (candidate < distance || (candidate === distance && toCenter < centerDistance)) {
        nearest = batch; distance = candidate; centerDistance = toCenter;
      }
    }
    nearest.indices.push(...triangle);
  }
  return batches.filter(batch => batch.indices.length).map(({cell, indices}) => {
    const batch = new BufferGeometry();
    for (const [name, attribute] of Object.entries(geometry.attributes)) batch.setAttribute(name, attribute);
    batch.setIndex(indices);
    // The attributes are shared with other batches, so derive bounds only from
    // this batch's referenced vertices instead of the complete attribute array.
    const box = new Box3(), point = new Vector3();
    for (const vertex of indices) box.expandByPoint(point.fromBufferAttribute(positions, vertex));
    batch.boundingBox = box;
    batch.boundingSphere = box.getBoundingSphere(new Sphere());
    return {cellId: cell.id, geometry: batch};
  });
}

/** Offline visibility colors on the exact wall boxes, merged by material. */
type WallPilotProps = {
  hallId: string;
  walls: readonly MuseumWallDefinition[];
  cells: readonly MuseumSpatialCell[];
  wallMaterial: MuseumWallMaterialSpec;
  stabilizeTrim: boolean;
};

function VertexMuseumBakedWallPilot({hallId, walls, cells, wallMaterial, stabilizeTrim, baked}: WallPilotProps & {baked: typeof PilotData}) {
  const resources = useMemo(() => {
    const data: Record<string, Bake> = baked.halls;
    const body = [], trim = [];
    for (const wall of walls) {
      const record = data[hallId]?.walls.find(({id}) => id === wall.id);
      const {center, size, longAxis} = resolveMuseumWallRenderGeometry(wall);
      const bottom = wall.bottom ?? 0;
      const signature = [wall.id, center.x, center.z, size.width, size.depth, wall.height, bottom, wall.rotation].join('|');
      if (!record || record.signature !== signature) throw Error(`Stale wall contact bake: ${hallId}/${wall.id}`);
      const [sx, sy, sz] = record.segments;
      const geometry = new BoxGeometry(size.width, wall.height, size.depth, sx, sy, sz);
      const gray = atob(record.values), colors = new Float32Array(gray.length * 3);
      const packed = Uint8Array.from(atob(record.irradiance), character => character.charCodeAt(0));
      const irradianceData = new DataView(packed.buffer), irradiance = new Float32Array(gray.length * 3);
      if (gray.length !== geometry.attributes.position.count) throw Error('Wall contact vertex count mismatch');
      if (packed.length !== gray.length * 6) throw Error('Wall irradiance vertex count mismatch');
      for (let i = 0; i < gray.length; i++) {
        const y = geometry.attributes.position.getY(i) / wall.height + .5;
        // Retain the prior Gallery 21 pilot's exact authored vertical cue.
        const priorGradient = hallId === 'phenomenology-existence-embodiment' && bottom === 0
          ? 1 - .30 * Math.exp(-y * 22) - .13 * Math.exp(-(1 - y) * 13) : 1;
        colors.fill(gray.charCodeAt(i) / 255 * priorGradient, i * 3, i * 3 + 3);
        for (let channel = 0; channel < 3; channel++) irradiance[i * 3 + channel] = irradianceData.getUint16(i * 6 + channel * 2, true) / baked.method.design.encodingScale;
      }
      geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
      geometry.setAttribute('museumIrradiance', new Float32BufferAttribute(irradiance, 3));
      geometry.rotateY(wall.rotation);
      geometry.translate(center.x, bottom + wall.height / 2, center.z);
      body.push(geometry);
      if (bottom === 0) {
        const edge = new BoxGeometry(size.width + (longAxis === 'depth' ? .025 : 0), .15, size.depth + (longAxis === 'width' ? .025 : 0));
        edge.rotateY(wall.rotation); edge.translate(center.x, .075, center.z);
        trim.push(edge);
      }
    }
    const bodyGeometry = mergeGeometries(body), trimGeometry = mergeGeometries(trim);
    for (const geometry of [...body, ...trim]) geometry.dispose();
    if (!bodyGeometry || !trimGeometry) throw Error('Cannot merge wall contact geometry');
    const bodyBatches = spatialBatches(bodyGeometry, cells), trimBatches = spatialBatches(trimGeometry, cells);
    bodyGeometry.dispose(); trimGeometry.dispose();
    const bodyMaterial = new MeshStandardMaterial({...wallMaterial, vertexColors: true});
    // Three r184: feed precomputed wall irradiance into the standard Lambert
    // diffuse accumulation. Existing direct/specular lighting is unchanged.
    // This is authored static diffuse fill, not a calibrated GI solution.
    bodyMaterial.customProgramCacheKey = () => 'museum-wall-irradiance-r184-v1';
    bodyMaterial.onBeforeCompile = shader => {
      if (!shader.fragmentShader.includes('#include <lights_fragment_end>')) throw Error('Museum wall irradiance shader requires review for this Three version');
      shader.vertexShader = 'attribute vec3 museumIrradiance;\nvarying vec3 vMuseumIrradiance;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMuseumIrradiance = museumIrradiance;');
      shader.fragmentShader = 'varying vec3 vMuseumIrradiance;\n' + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', 'irradiance += vMuseumIrradiance;\n#include <lights_fragment_end>');
    };
    const trimMaterial = new MeshStandardMaterial({...MUSEUM_CANONICAL_WALL_EDGE_MATERIAL,
      polygonOffset: stabilizeTrim, polygonOffsetFactor: -1, polygonOffsetUnits: -1});
    return {bodyBatches, trimBatches, bodyMaterial, trimMaterial};
  }, [hallId, walls, cells, wallMaterial, stabilizeTrim, baked]);
  useEffect(() => {
    notifyMuseumPreparationChanged();
    return () => {
      for (const batch of [...resources.bodyBatches, ...resources.trimBatches]) batch.geometry.dispose();
      resources.bodyMaterial.dispose(); resources.trimMaterial.dispose();
    };
  }, [resources]);
  return <group userData={{museumBakedWallPilot: hallId, wallIds: walls.map(({id}) => id)}}>
    {resources.bodyBatches.map(batch => <mesh key={`body:${batch.cellId}`} geometry={batch.geometry} material={resources.bodyMaterial} receiveShadow userData={{museumBakedSpatialCell: batch.cellId}}/>)}
    {resources.trimBatches.map(batch => <mesh key={`trim:${batch.cellId}`} geometry={batch.geometry} material={resources.trimMaterial} userData={{museumBakedSpatialCell: batch.cellId}}/>)}
  </group>;
}

// The historic three-hall comparison is the only route needing this
// large vertex table. Ordinary visits already have a per-hall atlas.
const LegacyWalls = lazy(async () => {
  const {default: baked} = await import('../../data/museum/generatedWallContactPilot.json');
  return {default: (props: WallPilotProps) => <VertexMuseumBakedWallPilot {...props} baked={baked}/>};
});

function wallTrimGeometry(walls: readonly MuseumWallDefinition[]) {
  const trim = walls.filter(wall => !(wall.bottom ?? 0)).map(wall => {
    const {center, size, longAxis} = resolveMuseumWallRenderGeometry(wall);
    const edge = new BoxGeometry(size.width + (longAxis === 'depth' ? .025 : 0), .15, size.depth + (longAxis === 'width' ? .025 : 0));
    edge.rotateY(wall.rotation);
    edge.translate(center.x, .075, center.z);
    return edge;
  });
  const geometry = trim.length ? mergeGeometries(trim) : null;
  for (const piece of trim) piece.dispose();
  if (trim.length && !geometry) throw Error('Cannot merge compact wall trim');
  return geometry;
}

// Keep the same pools of light visible through multiple doorways even before
// a gallery requests its full lighting pack. The vertex field stores the
// contact-weighted ambient and fixture response, with no additional textures.
const distantWallFinish = (hallId: string) => ({
  customProgramCacheKey: () => 'museum-distant-wall-v1',
  onBeforeCompile: (shader: Parameters<MeshStandardMaterial['onBeforeCompile']>[0]) => {
    shader.uniforms.museumDistantTint = {value: new Color(galleryFinish(hallId).lamp).multiplyScalar(1.5 * 1.14)};
    shader.vertexShader = 'attribute vec2 museumField; varying vec2 vMuseumField;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMuseumField = museumField;');
    shader.fragmentShader = 'uniform vec3 museumDistantTint; varying vec2 vMuseumField;\n' +
      shader.fragmentShader.replace('#include <lights_fragment_end>', `
        reflectedLight.directDiffuse *= vMuseumField.x;
        irradiance = irradiance * vMuseumField.x + vMuseumField.y * museumDistantTint;
        #include <lights_fragment_end>
      `);
    applyWallWash(shader);
  },
});

export function MuseumDistantWalls({hallId, walls, wallMaterial}: Pick<WallPilotProps, 'hallId' | 'walls' | 'wallMaterial'>) {
  const resources = useMemo(() => {
    const pieces = walls.map(distantWallGeometry);
    for (const piece of pieces) setWallWash(piece, hallId);
    const body = mergeGeometries(pieces);
    for (const piece of pieces) piece.dispose();
    const field = distantLight[hallId as keyof typeof distantLight];
    const samples = Uint8Array.from(atob(field.walls), c => c.charCodeAt(0));
    if (!body || samples.length !== body.getAttribute('position').count * 2) throw Error('Stale distant wall field: ' + hallId);
    body.deleteAttribute('uv');
    body.setAttribute('museumField', new Uint8BufferAttribute(samples, 2, true));
    return {body, trim: wallTrimGeometry(walls), finish: distantWallFinish(hallId)};
  }, [hallId, walls]);
  useEffect(() => () => {
    resources.body.dispose();
    resources.trim?.dispose();
  }, [resources]);
  return <group userData={{museumWallRepresentation: 'distant-field', wallIds: walls.map(({id}) => id)}}>
    <mesh geometry={resources.body} receiveShadow>
      <meshStandardMaterial {...wallMaterial} {...resources.finish}/>
    </mesh>
    {resources.trim && <mesh geometry={resources.trim}>
      <meshStandardMaterial {...MUSEUM_CANONICAL_WALL_EDGE_MATERIAL} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1}/>
    </mesh>}
  </group>;
}

function CoherentAtlasWalls({hallId, walls, cells, wallMaterial, stabilizeTrim}: WallPilotProps) {
  const resources = useMemo(() => {
    const coverage = museumLightingHall(hallId);
    if (!coverage?.wallAtlas) throw Error(`Missing coherent wall atlas data: ${hallId}`);
    const lamp = museumCollectionStudy() ? galleryFinish(hallId).lamp : museumLightingDesign.color;
    const {geometry, material: bodyMaterial, map} = createMuseumCoherentWallAtlas(walls, coverage.walls, coverage.wallAtlas, hallId, wallMaterial, lamp);
    const bodyBatches = spatialBatches(geometry, cells);
    geometry.dispose();
    const trimGeometry = wallTrimGeometry(walls);
    const trimBatches = trimGeometry ? spatialBatches(trimGeometry, cells) : [];
    trimGeometry?.dispose();
    const trimMaterial = new MeshStandardMaterial({...MUSEUM_CANONICAL_WALL_EDGE_MATERIAL, polygonOffset: stabilizeTrim, polygonOffsetFactor: -1, polygonOffsetUnits: -1});
    return {bodyBatches, trimBatches, bodyMaterial, trimMaterial, map};
  }, [hallId, walls, cells, wallMaterial, stabilizeTrim]);
  useEffect(() => {
    notifyMuseumPreparationChanged();
    return () => {
      for (const batch of [...resources.bodyBatches, ...resources.trimBatches]) batch.geometry.dispose();
      resources.bodyMaterial.map?.dispose(); resources.bodyMaterial.dispose(); resources.trimMaterial.dispose(); resources.map.dispose();
    };
  }, [resources]);
  return <group userData={{museumBakedWallPilot: hallId, museumWallRepresentation: 'spatial-atlas', wallIds: walls.map(({id}) => id)}}>
    {resources.bodyBatches.map(batch => <mesh key={`body:${batch.cellId}`} geometry={batch.geometry} material={resources.bodyMaterial} receiveShadow userData={{museumBakedSpatialCell: batch.cellId}}/>)}
    {resources.trimBatches.map(batch => <mesh key={`trim:${batch.cellId}`} geometry={batch.geometry} material={resources.trimMaterial} userData={{museumBakedSpatialCell: batch.cellId}}/>)}
  </group>;
}

export default function MuseumBakedWallPilot(props: WallPilotProps) {
  return isMuseumCoherentPilotEnabled() ? <CoherentAtlasWalls {...props}/> : <LegacyWalls {...props}/>;
}
