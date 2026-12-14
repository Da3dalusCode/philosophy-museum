import {MUSEUM_BUILDING_MANIFEST as building} from './museumBuildingManifest';
import {decodedTextureBytes} from './museumTexturePolicy';
import {MUSEUM_VISITOR_ROUTES} from './museumVisitorRoutes';

export const distantPersonSize = {face: 64, body: 52, hair: 32};
const square = (width: number) => decodedTextureBytes({width, height: width, mipmaps: true});
const visitor = square(320) + square(288) + square(160);
const receptionist = square(448) + square(640) + square(384);
// Two 80-joint skins at most per person, each a 20 × 20 RGBA32F texture.
// Blinks, speech and smiles are vertex attributes. No morph texture arrays.
const distant = square(distantPersonSize.face) + square(distantPersonSize.body) + square(distantPersonSize.hair) + 2 * 20 * 20 * 16;

function neighbors(node: string) {
  return building.connections.flatMap(({a,b}) => a.nodeId === node ? [b.nodeId] : b.nodeId === node ? [a.nodeId] : []);
}

// A doorway can open directly into a gallery or across a short connector.
// Compute the load list and the texture estimate from exactly the same set.
const visits = new Map(building.nodes.map(({id, publicGalleryNumber: number, bounds}) => {
  const adjacent = neighbors(id);
  const areas = new Set([id, ...adjacent, ...adjacent.filter(n => n.startsWith('crossing:') || n.startsWith('turn:')).flatMap(neighbors)]);
  const routes = [...areas].flatMap(area => MUSEUM_VISITOR_ROUTES.filter(route =>
    route.nodeId === area && route.stops.some(({x,z}) =>
      Math.hypot(Math.max(bounds.minX - x, x - bounds.maxX, 0), Math.max(bounds.minZ - z, z - bounds.maxZ, 0)) < 40)));
  const entrance = id === 'place:grand-entrance-orientation';
  const limit = number === 21 ? 1 : entrance ? 3 : 2;
  const bytes = routes.length * distant + Math.min(routes.length, limit) * visitor + (entrance ? receptionist : 0);
  return [id, {routes, limit, bytes}];
}));

export function museumPeopleVisit(node: string) {
  return visits.get(node) ?? {routes: [], limit: 0, bytes: 0};
}

export function museumPeopleTextureBytes(node?: string) {
  return node ? museumPeopleVisit(node).bytes : 0;
}
