import {auditoriumId} from './museumAuditorium';
import {MUSEUM_BUILDING_MANIFEST as building} from './museumBuildingManifest';
import {decodedTextureBytes} from './museumTexturePolicy';
import {MUSEUM_VISITOR_CAST as cast, MUSEUM_VISITOR_ROUTES as routes, museumProcessionReaders} from './museumVisitorRoutes';

const distantPersonSize = {face: 64, body: 52, hair: 32};
// The trio share a single allocation in Gallery 21. Elsewhere the guide
// gets one slot and the listeners share the second, even on the longer
// walk. Keep the speaking faces in focus through camera turns.
export type MuseumPersonDetail = 'near' | 'far' | 'group' | 'pair' | 'speaker' | 'listener';
export function museumEscortDetail(slot: number, limit: number, procession = false): MuseumPersonDetail {
  if (procession && slot) return slot <= 2 ? 'speaker' : 'listener';
  return limit < 2 ? 'group' : slot === 0 ? 'near' : 'pair';
}

const maps = {
  far: {...distantPersonSize, glasses: 16},
  farDocent: {...distantPersonSize, body: 48, glasses: 16},
  pair: {face: 224, body: 208, hair: 112, glasses: 0},
  group: {face: 144, body: 144, hair: 80, glasses: 0},
  groupDocent: {face: 288, body: 160, hair: 96, glasses: 48},
  speaker: {face: 160, body: 144, hair: 88, glasses: 0},
  listener: {face: 120, body: 104, hair: 64, glasses: 0},
};

export function museumPersonMapSize(detail: Exclude<MuseumPersonDetail, 'near'>, docent: boolean, material: string) {
  const size = docent ? (detail === 'far' ? maps.farDocent : maps.groupDocent) : maps[detail];
  return material.endsWith('_head') ? size.face : material.endsWith('_body') ? size.body
    : material.endsWith('_glasses') ? size.glasses : size.hair;
}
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
export const museumEscortParty = ['guide', 'tour-left', 'tour-center'].map(id => routes.find(r => r.id === id)!);
// Visitors already waiting at the sign, exploring the model and reading the
// orientation boards can put down their guides and walk together. Reuse the
// same loaded people and their skeletons when the visitor joins the group.
export const museumProcessionParty = [...museumEscortParty,
  ...['tour-right', 'introduction', 'maquette', 'arrival'].map(id => routes.find(r => r.id === id)!)];
export const museumLongVisitParty = [...museumProcessionParty,
  ...['skeptics-speaker', 'skeptics-listener'].map(id => routes.find(r => r.id === id)!)];
const partyModels = new Set(museumEscortParty.map(r => cast[r.id][0]));
const processionModels = new Set(museumProcessionParty.map(r => cast[r.id][0]));
const longVisitModels = new Set(museumLongVisitParty.map(r => cast[r.id][0]));
const visits = new Map(building.nodes.map(({id, publicGalleryNumber: number, bounds, transform, doorwaySlots}) => {
  const adjacent = neighbors(id);
  const areas = new Set([id, ...adjacent, ...adjacent.filter(n => n.startsWith('crossing:') || n.startsWith('turn:')).flatMap(neighbors)]);
  const local = [...areas].flatMap(area => routes.filter(route =>
    route.nodeId === area && route.stops.some(({x,z}) =>
      Math.hypot(Math.max(bounds.minX - x, x - bounds.maxX, 0), Math.max(bounds.minZ - z, z - bounds.maxZ, 0)) < 40)));
  const entrance = id === 'place:grand-entrance-orientation';
  const limit = number === 21 ? 1 : entrance ? 3 : 2;
  // Give the party the room, keeping people visible through other doors.
  // Remove doubles and the walker whose route enters the same gallery.
  const distantRoutes = local.filter(r => r.nodeId !== id && r.crossing?.west !== id && r.crossing?.east !== id &&
    !partyModels.has(cast[r.id][0]));
  const touring = [...museumEscortParty, ...distantRoutes.slice(0, Math.max(0, local.length - museumEscortParty.length))];
  // The larger party only travels from reception to Gallery 04. Keep
  // reception staffed, and let the procession use the adjoining doorways.
  const onWalk = entrance || (number && number <= 4) || id === 'crossing:band-01';
  const bystanders = local.filter(r => !processionModels.has(cast[r.id][0]) &&
    (r.nodeId.startsWith('place:') || museumProcessionReaders.has(r)));
  const procession = onWalk ? [...museumProcessionParty,
    ...bystanders.slice(0, Math.max(0, local.length - museumProcessionParty.length))] : [];
  // A long tour can pause while the visitor steps into the auditorium.
  // Keep the entrance cast in range of its door, without adding a tour stop.
  const detour = id === auditoriumId ? [...museumLongVisitParty, ...bystanders.filter(r =>
    !longVisitModels.has(cast[r.id][0]) && r.stops.some(({x,z}) =>
      Math.hypot(x - transform.x - doorwaySlots[0].position.x, z - transform.z - doorwaySlots[0].position.z) < 40))] : [];
  const count = Math.max(local.length, touring.length, procession.length, detour.length);
  // Reserve the auditorium's worst case, even with spectators off.
  const rehearsal = id === auditoriumId ? 2 * visitor
    + 3 * (square(maps.listener.face) + square(maps.listener.body) + square(maps.listener.hair))
    + 5 * 3 * 20 * 20 * 16 : 0;
  const bytes = count * distant + Math.min(count, limit) * visitor + (entrance ? receptionist : 0) + rehearsal;
  return [id, {routes: local, touring, procession, detour, limit, bytes}];
}));

export function museumPeopleVisit(node: string) {
  return visits.get(node) ?? {routes: [], touring: [], procession: [], detour: [], limit: 0, bytes: 0};
}

export function museumPeopleCompany(node: string, actors?: number, escortOnly = false) {
  const {routes, touring, procession, detour} = museumPeopleVisit(node);
  if (actors === undefined) return {party: museumEscortParty, routes};
  if (actors === museumLongVisitParty.length) {
    const party = museumLongVisitParty;
    return {party, routes: escortOnly ? party : detour.length ? detour
      : [...party, ...procession.filter(r => !longVisitModels.has(cast[r.id][0]))]};
  }
  const onWalk = actors === museumProcessionParty.length && procession.length > 0;
  const party = onWalk ? museumProcessionParty : museumEscortParty;
  return {party, routes: escortOnly ? party : onWalk ? procession : touring};
}

export function museumPeopleTextureBytes(node?: string) {
  return node ? museumPeopleVisit(node).bytes : 0;
}
