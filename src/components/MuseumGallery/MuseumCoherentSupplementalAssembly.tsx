import {configureMuseumCoherentAtlasMaterial, MUSEUM_COHERENT_EXHIBIT_RESPONSE} from './museumCoherentAtlasMaterial';
import {useLayoutEffect, useRef} from 'react';
import {useThree} from '@react-three/fiber';
import {BoxGeometry, BufferAttribute, PlaneGeometry, ClampToEdgeWrapping, Color, DataTexture, Group, LinearFilter, Mesh, MeshStandardMaterial, NoColorSpace, RGFormat, UnsignedByteType, type BufferGeometry} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {museumLightingDesign, supplementalLighting, type PartRecord} from './museumLightingResource';
import type {MuseumSupplementalExhibitLayout} from '../../data/museum/museumWorldTypes';
import {
  MUSEUM_CANONICAL_EXHIBIT_BACKING_MATERIAL, MUSEUM_CANONICAL_EXHIBIT_PLINTH_MATERIAL,
  MUSEUM_GALLERY_02_EXHIBIT_BACKING_MATERIAL, MUSEUM_GALLERY_02_EXHIBIT_PLINTH_MATERIAL,
} from '../../data/museum/museumArchitectureMaterials';
import {RENAISSANCE_PALETTE} from '../../data/museum/renaissanceGalleryCuration';
import {museumSupplementalLightingParts} from '../../data/museum/museumSupplementalLightingGeometry';
import {isMuseumCoherentPilotEnabled} from '../../data/museum/museumCoherentPilot';
import {planMuseumCoherentWallAtlas} from '../../data/museum/museumCoherentWallAtlasLayout';
import {notifyMuseumPreparationChanged} from './MuseumRenderPreparation';
import {createMuseumBeveledBoxGeometry, isMuseumExhibitBevelEnabled} from './museumExhibitBevel';

export const hasMuseumCoherentSupplementalAssembly = (id: string) => isMuseumCoherentPilotEnabled() && supplementalLighting.has(id);

function materialFor(part: PartRecord, ink: string, accent: string) {
  // The Renaissance displays retain their authored stone, walnut frame and brass inlay.
  if (part.profile === 'renaissance') {
    if (part.kind === 'backing' || part.kind === 'rear') return {...MUSEUM_GALLERY_02_EXHIBIT_BACKING_MATERIAL};
    if (part.kind === 'plinth') return {...MUSEUM_GALLERY_02_EXHIBIT_PLINTH_MATERIAL};
    if (part.kind === 'side-trim') return {color: RENAISSANCE_PALETTE.walnut, roughness: .82, metalness: .02};
    if (part.kind === 'lower-trim') return {color: accent, roughness: .48, metalness: .34};
    if (part.kind === 'label') return {color: ink, roughness: .7, metalness: .08};
  }
  if (part.kind === 'backing' || part.kind === 'rear' && part.profile !== 'forum') return {...MUSEUM_CANONICAL_EXHIBIT_BACKING_MATERIAL};
  if (part.kind === 'plinth') return {...MUSEUM_CANONICAL_EXHIBIT_PLINTH_MATERIAL};
  const forum = part.profile === 'forum';
  if (part.kind === 'rear') return {color: '#617277', roughness: .92, metalness: 0};
  if (part.kind === 'inset') return {color: forum ? '#2a3234' : ink, roughness: forum ? .92 : .9, metalness: 0};
  if (part.kind === 'lower-trim') return {color: accent, roughness: forum ? .58 : .52, metalness: forum ? .2 : .24};
  if (part.kind === 'side-trim') return {color: forum ? '#806a4d' : accent, roughness: forum ? .62 : .58, metalness: .18};
  if (part.kind === 'column') return {color: ink, roughness: .82, metalness: 0};
  return {color: ink, roughness: part.profile === 'plato' ? .58 : forum ? .8 : .78, metalness: part.profile === 'plato' ? .12 : .04};
}

type Finish = ReturnType<typeof materialFor>;
type DisplayTemplate = {
  width: number;
  height: number;
  bytes: number;
  batches: {geometry: BufferGeometry; counts: number[]; indices: number[]; beveled: boolean}[];
};

// The 411 displays use only 14 distinct sets of parts. Cache unlit CPU
// geometry, never a scene mesh, texture, material or reference to a pack.
// Flat colors determine batching. Beveled details receive their own finish
// after cloning, so differently colored installations can share a template.
const templates = new Map<string, DisplayTemplate>();
function displayTemplate(records: PartRecord[], finishes: Finish[], bevelEnabled: boolean) {
  const isDetail = (r: PartRecord) => bevelEnabled && r.shape === 'box' && r.kind !== 'backing' && r.kind !== 'plinth';
  const signature = JSON.stringify(records.map((r, index) => [
    r.shape, r.size, r.position, r.rotationY, r.segments, r.atlasOversample, isDetail(r) ? null : finishes[index],
  ]));
  const cached = templates.get(signature);
  if (cached) return cached;
  const plan = planMuseumCoherentWallAtlas(records);
  const groups = new Map<string, {geometries: BufferGeometry[]; indices: number[]; beveled: boolean}>();
  for (const [index, record] of records.entries()) {
    let geometry: BufferGeometry = record.shape === 'plane' ? new PlaneGeometry(record.size[0], record.size[1]) : new BoxGeometry(...record.size);
    const source = geometry.getAttribute('uv'), uv = new Float32Array(source.count * 2);
    for (const face of plan.faces.filter(face => face.wall === index && (record.shape !== 'plane' || face.face === 4))) for (let j = 0; j < 4; j++) {
      const i = record.shape === 'plane' ? j : face.face * 4 + j;
      uv[i * 2] = (face.x + 1.5 + source.getX(i) * (face.width - 3)) / plan.width;
      uv[i * 2 + 1] = (face.y + 1.5 + (1 - source.getY(i)) * (face.height - 3)) / plan.height;
    }
    geometry.setAttribute('museumWallUv', new BufferAttribute(uv, 2));
    const parameters = finishes[index];
    const beveled = isDetail(record);
    if (beveled) {
      const original = geometry as BoxGeometry;
      geometry = createMuseumBeveledBoxGeometry(original, record.size); original.dispose();
    }
    geometry.rotateY(record.rotationY); geometry.translate(...record.position);
    const key = beveled ? 'details' : JSON.stringify(parameters);
    const group = groups.get(key) ?? {geometries: [], indices: [], beveled};
    group.geometries.push(geometry); group.indices.push(index); groups.set(key, group);
  }
  const batches = [...groups.values()].map(({geometries, indices, beveled}) => {
    const counts = geometries.map(piece => piece.attributes.position.count);
    const geometry = mergeGeometries(geometries); geometries.forEach(piece => piece.dispose());
    if (!geometry) throw Error(`Cannot merge supplemental parts: ${records[0].exhibitId}`);
    geometry.computeBoundingBox(); geometry.computeBoundingSphere();
    return {geometry, counts, indices, beveled};
  });
  const template = {width: plan.width, height: plan.height, bytes: plan.bytes, batches};
  if (templates.size >= 20) templates.delete(templates.keys().next().value!);
  templates.set(signature, template);
  return template;
}

function setDetailFinish(geometry: BufferGeometry, batch: DisplayTemplate['batches'][number], finishes: Finish[]) {
  const count = geometry.getAttribute('position').count;
  const colors = new Float32Array(count * 3), finish = new Float32Array(count * 2);
  let vertex = 0;
  for (const [part, index] of batch.indices.entries()) {
    const parameters = finishes[index], pigment = new Color(parameters.color);
    const limit = vertex + batch.counts[part];
    for (; vertex < limit; vertex++) {
      pigment.toArray(colors, vertex * 3);
      finish[vertex * 2] = parameters.roughness;
      finish[vertex * 2 + 1] = parameters.metalness;
    }
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  geometry.setAttribute('museumFinish', new BufferAttribute(finish, 2));
}

/** Each installation owns one RG8 atlas and its merged meshes, preserving
 * independent admission, click handling and eviction. */
export function createMuseumCoherentSupplementalResources(layout: MuseumSupplementalExhibitLayout, ink: string) {
  const {parts: records, atlas} = supplementalLighting.get(layout.id) ?? {};
  if (!records?.length || !atlas) throw Error(`Missing supplemental lighting: ${layout.id}`);
  const expected = museumSupplementalLightingParts(layout, records[0].profile);
  if (expected.length !== records.length || expected.some((part, i) => {
    const saved = records[i];
    return part.id !== saved.id || part.kind !== saved.kind || part.shape !== saved.shape || part.rotationY !== saved.rotationY
      || part.size.some((v, j) => Math.abs(v - saved.size[j]) > 1e-7) || part.position.some((v, j) => Math.abs(v - saved.position[j]) > 1e-7);
  })) throw Error(`Stale supplemental lighting geometry: ${layout.id}`);
  const finishes = records.map(record => materialFor(record, ink, layout.accent));
  const plan = displayTemplate(records, finishes, isMuseumExhibitBevelEnabled());
  if (atlas.width !== plan.width || atlas.height !== plan.height) throw Error(`Stale supplemental atlas layout: ${layout.id}`);
  const pixels = atlas.pixels;
  if (pixels.length !== plan.bytes) throw Error('Invalid supplemental byte count: ' + layout.id);
  const map = new DataTexture(pixels, plan.width, plan.height, RGFormat, UnsignedByteType);
  map.name = `coherent-supplemental-atlas:${layout.id}`; map.colorSpace = NoColorSpace;
  map.minFilter = LinearFilter; map.magFilter = LinearFilter; map.wrapS = ClampToEdgeWrapping; map.wrapT = ClampToEdgeWrapping;
  map.generateMipmaps = false; map.flipY = false; map.needsUpdate = true;
  const tint = new Color(museumLightingDesign.color);
  const meshes = plan.batches.map(batch => {
    const {indices, beveled} = batch;
    const geometry = batch.geometry.clone();
    if (beveled) setDetailFinish(geometry, batch, finishes);
    const receiverIds = indices.map(index => records[index].id);
    const material = new MeshStandardMaterial(beveled ? {vertexColors: true} : finishes[indices[0]]);
    configureMuseumCoherentAtlasMaterial(material, map, tint, plan.bytes, MUSEUM_COHERENT_EXHIBIT_RESPONSE, beveled);
    const mesh = new Mesh(geometry, material); mesh.userData.museumSupplementalReceiverIds = receiverIds; return mesh;
  });
  return {meshes, map, bytes: plan.bytes, records, dispose: () => {for (const mesh of meshes) {mesh.geometry.dispose(); mesh.material.dispose();} map.dispose();}};
}

export function MuseumCoherentSupplementalAssembly({layout, ink}: {layout: MuseumSupplementalExhibitLayout; ink: string}) {
  const root = useRef<Group>(null), invalidate = useThree(state => state.invalidate);
  useLayoutEffect(() => {
    const group = root.current;
    if (!group) return;
    const resources = createMuseumCoherentSupplementalResources(layout, ink);
    group.add(...resources.meshes); notifyMuseumPreparationChanged(); invalidate();
    return () => {group.remove(...resources.meshes); resources.dispose();};
  }, [layout, ink, invalidate]);
  return <group ref={root} dispose={null} userData={{museumCoherentSupplementalReceivers: layout.id}}/>;
}
