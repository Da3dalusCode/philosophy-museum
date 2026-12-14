import {BoxGeometry} from 'three';
import {resolveMuseumWallRenderGeometry} from '../../data/museum/museumWallGeometry';
import type {MuseumWallDefinition} from '../../data/museum/museumWorldTypes';

// Same box, winding, face order and local axes as the full wall. One sample
// about every metre carries the broad light pools without a resident atlas.
export function distantWallGeometry(wall: MuseumWallDefinition) {
  const {size, center} = resolveMuseumWallRenderGeometry(wall);
  const segments = (size: number) => Math.max(1, Math.round(size / 1.15));
  const geometry = new BoxGeometry(size.width, wall.height, size.depth,
    segments(size.width), segments(wall.height), segments(size.depth));
  geometry.rotateY(wall.rotation);
  geometry.translate(center.x, (wall.bottom ?? 0) + wall.height / 2, center.z);
  return geometry;
}
