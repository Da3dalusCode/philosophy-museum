import {
  BoxGeometry, BufferGeometry, Color, DynamicDrawUsage, Euler, Float32BufferAttribute,
  Matrix4, PlaneGeometry, Uint16BufferAttribute, Vector3,
} from 'three';
import {columns, ids, overrides, side} from '../../data/museum/distantArt.json';
import {MUSEUM_FORUM_SUPPLEMENTAL_VISUAL_SCALE} from '../../data/museum/museumCoherentPilot';
import {MUSEUM_SCENE_IMAGE_PLANE_Z, museumPrintArea} from '../../data/museum/museumMediaPolicy';
import {museumSupplementalLightingParts, museumSupplementalLightingProfile} from '../../data/museum/museumSupplementalLightingGeometry';
import type {MuseumHallDefinition, MuseumMediaMountDefinition, MuseumSupplementalExhibitLayout} from '../../data/museum/museumWorldTypes';
import {resolvePrimaryPlaqueConfiguration} from './primaryPlaqueContract';

const tile = Math.floor(side / columns);
const packed = new Map<string, number[]>(Object.entries(overrides));
const slots = new Map(ids.map((id, index) => [id, index]));
const white = [1 - .5 / side, .5 / side, 0, 0];
const box = new BoxGeometry(), plane = new PlaneGeometry();

// Inset to the texel centres so a bilinear sample never touches another tile.
export function distantArtUv(assetId: string) {
  const index = slots.get(assetId);
  if (index === undefined) return undefined;
  const [x, y, w, h] = packed.get(assetId) ?? [(index % columns) * tile, Math.floor(index / columns) * tile, tile, tile];
  return [(x + .5) / side, 1 - (y + h - .5) / side, (w - 1) / side, (h - 1) / side];
}

type XYZ = [number, number, number];
type Section = {key: string; start: number; end: number};

/** One low-detail draw per hall. Keep the same occupied wall area, artwork,
 * tilt and silhouette. Detailed labels and interactions live only on the
 * actual displays. Primary plinths and backing boards already exist. */
export function createDistantArtBatch(definition: MuseumHallDefinition) {
  const positions: number[] = [], colors: number[] = [], uvs: number[] = [], indices: number[] = [];
  const sections: Section[] = [];
  const point = new Vector3(), color = new Color();
  const transform = new Matrix4();
  const lightLabel = definition.id === 'mediterranean-beginnings-classical';
  const labelColor = lightLabel ? '#d7c8ad' : '#39352d';

  function add(matrix: Matrix4, offset: XYZ, size: XYZ, tint: string, rect = white) {
    const template = size[2] ? box : plane;
    const {position, uv, normal} = template.attributes;
    const base = positions.length / 3;
    color.set(tint);
    for (let i = 0; i < position.count; i++) {
      point.set(position.getX(i) * size[0] + offset[0], position.getY(i) * size[1] + offset[1],
        position.getZ(i) * size[2] + offset[2]).applyMatrix4(matrix);
      positions.push(point.x, point.y, point.z);
      const shade = normal.getZ(i) > 0 ? 1 : normal.getY(i) > 0 ? 1.2 : .58;
      colors.push(color.r * shade, color.g * shade, color.b * shade);
      uvs.push(rect[0] + uv.getX(i) * rect[2], rect[1] + uv.getY(i) * rect[3]);
    }
    for (const index of template.index!.array) indices.push(base + index);
  }

  function media(mount: MuseumMediaMountDefinition, label?: MuseumSupplementalExhibitLayout['label']) {
    const matrix = new Matrix4().makeRotationFromEuler(new Euler(...mount.rotation)).setPosition(...mount.position);
    matrix.premultiply(transform);
    add(matrix, [0, 0, -.015], [mount.width + .18, mount.height + .18, .11], '#412f21');
    const rect = distantArtUv(mount.assetId);
    const print = museumPrintArea(mount, label);
    if (rect) add(matrix, [0, print.offsetY, MUSEUM_SCENE_IMAGE_PLANE_Z], [print.width, print.height, 0], '#eeeeee', rect);
  }

  for (const exhibit of definition.layout.exhibits) {
    const start = indices.length;
    transform.makeRotationY(exhibit.rotationY).setPosition(exhibit.position.x, 0, exhibit.position.z);
    const {mediaMounts, objectBounds} = exhibit.scene;
    const backing = objectBounds.find(part => part.id.endsWith('-backing'))!;
    const y = backing.center.y + (mediaMounts.length ? backing.size.height / 2 - .28 : 0);
    const plaque = resolvePrimaryPlaqueConfiguration(definition, exhibit);
    add(transform, [0, y, backing.center.z + backing.size.depth / 2 + .017],
      [plaque.physicalWidth, plaque.physicalHeight, 0], labelColor);
    for (const mount of mediaMounts) media(mount);
    sections.push({key: 'primary:' + exhibit.id, start, end: indices.length});
  }

  for (const display of definition.layout.supplementalExhibits ?? []) {
    const start = indices.length;
    const profile = museumSupplementalLightingProfile(definition.id, display.id)!;
    transform.makeRotationY(display.rotationY).setPosition(display.position.x, 0, display.position.z);
    if (profile === 'forum') transform.scale(point.setScalar(MUSEUM_FORUM_SUPPLEMENTAL_VISUAL_SCALE));
    for (const part of museumSupplementalLightingParts(display, profile)) {
      if (part.kind === 'plinth' || part.kind === 'backing' || part.kind === 'column') {
        add(transform, part.position, part.size, part.kind === 'plinth' ? '#b29c7b' : '#a69984');
      } else if (part.kind === 'inset' || part.kind === 'label') {
        const [x, y, z] = part.position, [w, h, d] = part.size;
        add(transform, [x, y, z + d / 2], [w, h, 0], part.kind === 'label' ? labelColor : '#252423');
      }
    }
    media(display.mediaMount, display.label);
    sections.push({key: 'supplemental:' + display.assetId, start, end: indices.length});
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  const original = new Uint16Array(indices);
  const index = new Uint16BufferAttribute(original, 1).setUsage(DynamicDrawUsage);
  geometry.setIndex(index);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  // Repack only indices, once per changing hall per frame. No new geometry or
  // material gets allocated as the visitor backs up or crosses the doorway.
  function sync(detailed: ReadonlySet<string>) {
    let count = 0;
    for (const section of sections) {
      if (detailed.has(section.key)) continue;
      index.array.set(original.subarray(section.start, section.end), count);
      count += section.end - section.start;
    }
    geometry.setDrawRange(0, count);
    if (count) index.needsUpdate = true;
    return count > 0;
  }
  return {geometry, sync};
}
