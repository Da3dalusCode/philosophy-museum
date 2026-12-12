import {isCrosscutSlot} from './museumCrosscut';
import {museumHallHasPermanentSignFaces} from './museumStructuralResidency';
import {getMuseumManifestHallNode} from './museumBuildingManifest';
import {MEDITERRANEAN_ROOM_SIGN_COPY} from './mediterraneanGalleryCuration';
import {getMuseumPublicGalleryNumber, MUSEUM_PUBLIC_ROUTE_HALL_IDS} from './museumPublicRoute';
import {MUSEUM_PLANNED_HALL_TITLES} from './museumCanonicalProgram';
import {decodedTextureBytes, MUSEUM_TEXTURE_SPECS, museumTextureDimensionsForPlane} from './museumTexturePolicy';
import type {MuseumHallDefinition, MuseumPoint3, MuseumSpatialCell} from './museumWorldTypes';

export type GalleryLegend = {
  title: string;
  gallery?: number;
  travel: boolean;
};

export type GalleryBoard = {
  id: string;
  center: MuseumPoint3;
  yaw: number;
  width: number;
  height: number;
  ceiling?: number;
  crosscutSlot?: string;
  front: GalleryLegend;
  rear?: GalleryLegend;
};

export const BOARD_DEPTH = .052;
const WALL_HALF = .18;
export const BOARD_FACE_OFFSET = WALL_HALF + BOARD_DEPTH / 2 + .002;
const heading = {width: 3.84, height: .74};
const destination = (number: number): GalleryLegend => {
  const id = MUSEUM_PUBLIC_ROUTE_HALL_IDS[number - 1];
  return id
    ? {gallery: number, title: MUSEUM_PLANNED_HALL_TITLES[id], travel: true}
    : {title: number === 0 ? 'Main Entrance' : 'Return and Exit', travel: true};
};

/** Derive physical faces separately from the historical interpretation records.
 * Every heading faces the reader and names what lies beyond the opening. */
export function gallerySignPlan(hall: MuseumHallDefinition) {
  const {layout, id} = hall;
  const node = getMuseumManifestHallNode(id)!;
  const gallery = getMuseumPublicGalleryNumber(id);
  const signs = layout.signs ?? [];
  const boards: GalleryBoard[] = [];
  const suspended = signs.find(s => s.suspendedFromY !== undefined);
  if (suspended) boards.push({
    id: suspended.id, center: suspended.position, yaw: suspended.rotationY,
    width: suspended.width, height: suspended.height, ceiling: suspended.suspendedFromY,
    front: {gallery, title: suspended.title, travel: false}, rear: destination(gallery - 1),
  });

  if (node.templateId === 'crossroads-4') {
    // Bays open onto two aisles. Keep each heading over its own collection.
    for (const sign of signs) {
      if (sign.id.endsWith(':entrance-sign')) continue;
      const {position, rotationY: yaw} = sign;
      const nx = Math.sin(yaw), nz = Math.cos(yaw);
      const wall = layout.wallColliders.find(w =>
        Math.abs(position.x - w.center.x) <= w.size.width / 2 + .12
        && Math.abs(position.z - w.center.z) <= w.size.depth / 2 + .12);
      const center = {...position, y: id === 'core-questions-forum' ? position.y : 5.30};
      // Some outside walls belong to the adjoining gallery. They share the
      // same half-thickness, but the short Forum partition is off the grid.
      if (Math.abs(nx) > .5) center.x = (wall?.center.x ?? (nx > 0 ? layout.bounds.minX : layout.bounds.maxX)) + nx * BOARD_FACE_OFFSET;
      else center.z = (wall?.center.z ?? (nz > 0 ? layout.bounds.minZ : layout.bounds.maxZ)) + nz * BOARD_FACE_OFFSET;
      boards.push({
        id: sign.id, center, yaw, width: Math.min(4, sign.width), height: sign.height,
        front: {gallery, title: sign.title, travel: false},
      });
    }
  } else {
    const rooms = new Map(layout.spatialCells.map(cell => [cell.id, cell]));
    const label = (cell: MuseumSpatialCell): GalleryLegend => {
      const sign = signs.find(s => s.id === cell.id + ':room-sign');
      const title = cell.id === 'med-orientation-nature'
        ? MEDITERRANEAN_ROOM_SIGN_COPY[cell.id].title
        : sign && sign.title !== layout.title ? sign.title : cell.title;
      return {gallery, title, travel: false};
    };
    for (const cut of layout.spatialConnections) {
      const {minX, maxX, minZ, maxZ} = cut.openingBounds;
      const x = (minX + maxX) / 2, z = (minZ + maxZ) / 2;
      const [low, high] = [rooms.get(cut.fromCellId)!, rooms.get(cut.toCellId)!]
        .sort((a, b) => a.bounds.minZ - b.bounds.minZ);
      const lintel = hall.architectureOnlyWalls?.find(w =>
        w.bottom && Math.abs(w.center.z - z) < .01 && Math.abs(w.center.x - x) < .01);
      const center = {x, y: 4.23, z};
      if (lintel) {
        for (const side of [1, -1]) boards.push({
          ...heading, id: cut.id + ':' + side, center: {...center, z: z + side * BOARD_FACE_OFFSET},
          yaw: side === 1 ? 0 : Math.PI, front: label(side === 1 ? low : high),
        });
      } else {
        boards.push({
          ...heading, id: cut.id, center, yaw: 0, ceiling: Math.min(low.ceilingHeight, high.ceilingHeight),
          front: label(low), rear: label(high),
        });
      }
    }
  }

  // Doors shared with another hall only get a panel on our side. The other
  // hall owns the opposite direction. Arrival poses can face a side exhibit.
  const route = node.routePortals!;
  for (const portal of hall.resolvedTemplate.portalInterfaces) {
    if (!portal.active) continue;
    const {manifestSlotId: slot, inwardNormal: n, position} = portal;
    if (suspended && slot === route.entry) continue;
    const front = slot === route.entry ? destination(gallery - 1)
      : slot === route.exit ? destination(gallery + 1)
      : {title: slot === route.crosscutNorth ? 'North crosscut' : 'South crosscut', travel: true};
    const suspendedAtForum = isCrosscutSlot(node.id, slot);
    boards.push({
      ...heading, id: id + ':portal:' + slot, yaw: Math.atan2(n.x, n.z), front,
      center: {x: position.x + n.x * BOARD_FACE_OFFSET, y: 4.03, z: position.z + n.z * BOARD_FACE_OFFSET},
      ...(suspendedAtForum ? {
        crosscutSlot: slot, ceiling: layout.spatialCells[0].ceilingHeight,
        width: 4.24, height: .86, rear: destination(gallery),
      } : {}),
    });
  }
  return boards;
}

// Reserve room for two small, legible prints through the neighboring doors.
// This comes from the two permanent sheets, never from exhibit admission.
export const DISTANT_SIGN_BYTES = 320 * 1024;
export function adjacentGallerySigns(activeId: string, id: MuseumHallDefinition['id']) {
  const active = MUSEUM_PUBLIC_ROUTE_HALL_IDS.findIndex(h => h === activeId);
  return active >= 0 && Math.abs(active - MUSEUM_PUBLIC_ROUTE_HALL_IDS.indexOf(id)) === 1;
}

/** All faces share one mipmapped sheet within the original sign allowance. */
export function gallerySignAllowance({id, layout}: MuseumHallDefinition) {
  const width = id === 'mediterranean-beginnings-classical' ? 600 : MUSEUM_TEXTURE_SPECS.contemporarySignWidth;
  const bytes = (layout.signs ?? []).reduce((total, sign) => total + decodedTextureBytes(
    museumTextureDimensionsForPlane(sign.width, sign.height, {
      width, height: Math.round(width * sign.height / sign.width), mipmaps: true,
    }),
  ), 0);
  return museumHallHasPermanentSignFaces(id) ? Math.floor(bytes * .82) : bytes;
}
