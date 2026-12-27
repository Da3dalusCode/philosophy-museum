import {visitorMapInteractionAtPose} from '../../data/museum/museumVisitorMap';
import {facingGoldenTree, MUSEUM_TREE_VISIT} from '../../data/museum/museumTreeGeometry';
import {MUSEUM_ATRIUM} from '../../data/museum/museumEntranceAtrium';
import {facingGreekCase, greekHall} from '../../data/museum/museumGreekCases';
import {MUSEUM_BOOKSHOP_FURNISHINGS} from '../../data/museum/museumBookshop';
import {MUSEUM_ORIENTATION_MODEL, MUSEUM_ORIENTATION_SIGN} from '../../data/museum/museumOrientationCourt';
import {MUSEUM_GRAND_ENTRANCE_FRONT_DESK} from '../../data/museum/museumGrandEntranceFurnishings';
import {
  berkeleyCase, camusRelief, camusViewingDepth, dreamRelief, facingBronzeCase, humeTable, musicBoxX, musicBoxZ,
  MUSEUM_BRONZE_VISIT, MUSEUM_NYAYA_VISIT, facingRidgeCase,
  MUSEUM_BERKELEY_VISIT, MUSEUM_CAMUS_VISIT,
  MUSEUM_HUME_VISIT, MUSEUM_HUSSERL_VISIT,
  rawlsRelief, rawlsViewingDepth, MUSEUM_RAWLS_VISIT,
} from '../../data/museum/museumInstrumentGeometry';
import {museumCollectionStudy} from '../../data/museum/museumCoherentPilot';
import type {
  MuseumEntranceStop,
  MuseumFurnishingDefinition,
  MuseumInteractionTarget,
  MuseumPose,
  MuseumRuntimeNodeDefinition,
  MuseumSupplementalExhibitLayout,
} from '../../data/museum/museumWorldTypes';
import {nearestInteractableItem} from './museumMovement';

const AUTHORED_VIEWPOINT_MATCH_EPSILON = 1e-7;

const entranceStops = new Map<string, MuseumEntranceStop>([
  ...MUSEUM_BOOKSHOP_FURNISHINGS.map(f => [f.id, 'bookshop'] as const),
  [MUSEUM_ORIENTATION_MODEL.id, 'model'],
  [MUSEUM_ORIENTATION_SIGN.id, 'tour'],
  [MUSEUM_GRAND_ENTRANCE_FRONT_DESK.id, 'reception'],
]);

// Measure from the closest edge, so the map and book table work from
// either end as well as head on. Don't offer a stop behind the player.
function entranceScore(pose: MuseumPose, item: MuseumFurnishingDefinition, stop: MuseumEntranceStop) {
  const dx = pose.x - item.center.x, dz = pose.z - item.center.z;
  // Guests stand in front of the meeting sign. Invite someone looking
  // directly at the group before they have to walk through the circle.
  const reach = stop === 'tour' ? 7.25 : 2.25;
  if (Math.abs(dx) > reach + item.size.width / 2 + item.size.depth / 2 ||
    Math.abs(dz) > reach + item.size.width / 2 + item.size.depth / 2) return Infinity;
  const s = Math.sin(item.rotation), c = Math.cos(item.rotation);
  const x = c * dx - s * dz, z = s * dx + c * dz;
  if (stop === 'reception' && z < item.size.depth / 2) return Infinity;
  const edgeX = Math.sign(x) * Math.max(0, Math.abs(x) - item.size.width / 2);
  const edgeZ = Math.sign(z) * Math.max(0, Math.abs(z) - item.size.depth / 2);
  const distance = Math.hypot(edgeX, edgeZ);
  if (distance > reach || distance === 0) return Infinity;
  const yaw = pose.yaw - item.rotation;
  // A long range can be in front of you while its centre is behind you.
  const facing = (edgeX * Math.sin(yaw) + edgeZ * Math.cos(yaw)) / distance;
  const centre = (dx * Math.sin(pose.yaw) + dz * Math.cos(pose.yaw)) / Math.hypot(dx, dz);
  const alignment = Math.max(facing, centre);
  if (distance > 2.25 && (z > 0 || alignment < .84)) return Infinity;
  return alignment > .52 ? distance + 2 * (1 - alignment) : Infinity;
}

const isEligibleAuthoredViewpointTarget = (
  pose: MuseumPose,
  layout: MuseumSupplementalExhibitLayout,
): boolean => layout.authoredViewpointTarget === true
  && Math.hypot(pose.x - layout.viewpoint.x, pose.z - layout.viewpoint.z)
    <= AUTHORED_VIEWPOINT_MATCH_EPSILON
  && nearestInteractableItem(pose, [layout]) === layout;

// A visitor can be closer to Laozi while still studying the right side
// of the fins. Resolve the actual object within its bay and only while
// facing it. The wider instruments also have their own visitor positions
// beyond the ordinary wall-plaque radius on a portrait display.
function facingInstrument(definition: MuseumRuntimeNodeDefinition, pose: MuseumPose) {
  const hall = definition.publicHallId;
  const chinese = hall === 'classical-chinese-traditions';
  const rawls = hall === MUSEUM_RAWLS_VISIT.hallId;
  const optics = hall === MUSEUM_BERKELEY_VISIT.hallId && pose.z < 0;
  const billiards = hall === MUSEUM_HUME_VISIT.hallId && !optics;
  if (!chinese && !rawls && !billiards && !optics && hall !== MUSEUM_CAMUS_VISIT.hallId) return;
  const camus = hall === MUSEUM_CAMUS_VISIT.hallId && pose.z > 0;
  const id = rawls ? MUSEUM_RAWLS_VISIT.id : camus ? MUSEUM_CAMUS_VISIT.id :
    chinese ? 'china-zhuangzi-butterfly-dream' : optics ? MUSEUM_BERKELEY_VISIT.id :
      billiards ? MUSEUM_HUME_VISIT.id : MUSEUM_HUSSERL_VISIT.id;
  const anchor = definition.layout.supplementalExhibits?.find(e => e.id === id);
  if (!anchor || !museumCollectionStudy()) return;
  const facing = camus || rawls ? -1 : 1;
  const offset = rawls ? rawlsRelief : camus ? camusRelief : chinese ? dreamRelief :
    optics ? berkeleyCase : billiards ? {x: 0, z: humeTable.z} : {x: musicBoxX, z: musicBoxZ};
  const x = pose.x - anchor.position.x - facing*offset.x;
  const z = pose.z - anchor.position.z - facing*offset.z;
  if (facing*z < .3 || (chinese && x < -1.05)) return;
  if (billiards || optics || id === MUSEUM_HUSSERL_VISIT.id) {
    const radius = Math.abs(x) < 1.2 ? (billiards ? 8.7 : optics ? 6.8 : 5.35) : anchor.interactionRadius;
    if (Math.hypot(x,z) <= radius && Math.cos(pose.yaw - Math.atan2(x,z)) > .86) return anchor;
    return;
  }
  const radius = facing < 0 && Math.abs(x) < 1.45 ?
    (rawls ? rawlsViewingDepth : camusViewingDepth)+.05 : anchor.interactionRadius;
  if (Math.hypot(x,z) > radius) return;
  if (Math.cos(pose.pitch) * Math.cos(pose.yaw - Math.atan2(x,z)) > .94) return anchor;
}

/** The single production precedence contract for nearby Museum interactions. */
export const resolveMuseumInteractionTargetAtPose = (
  definition: MuseumRuntimeNodeDefinition,
  pose: MuseumPose,
): MuseumInteractionTarget | undefined => {
  const hallId = definition.publicHallId;
  const arrival = pose.arrival;
  if (hallId && arrival && Math.hypot(pose.x-arrival.x, pose.z-arrival.z) < .38 &&
    Math.cos(pose.yaw-arrival.yaw) > .91) {
    const exhibit = definition.layout.exhibits.find(e => e.id === arrival.id);
    if (exhibit) return {kind: 'exhibit', hallId, exhibitId: exhibit.id};
    const work = definition.layout.supplementalExhibits?.find(e => e.id === arrival.id);
    if (work) return {kind: 'supplemental-exhibit', hallId, supplementalExhibitId: work.id};
  }
  const visitorMap = visitorMapInteractionAtPose(definition.id, pose);
  if (visitorMap) return visitorMap;
  if (hallId === MUSEUM_BRONZE_VISIT.hallId && museumCollectionStudy() && facingBronzeCase(pose)) {
    return {kind:'exhibit',hallId,exhibitId:MUSEUM_BRONZE_VISIT.id};
  }
  if (hallId === MUSEUM_NYAYA_VISIT.hallId && museumCollectionStudy() && facingRidgeCase(pose)) {
    return {kind:'supplemental-exhibit',hallId,supplementalExhibitId:MUSEUM_NYAYA_VISIT.id};
  }
  if (hallId===MUSEUM_TREE_VISIT.hallId && museumCollectionStudy() && facingGoldenTree(pose)) {
    return {kind:'supplemental-exhibit',hallId,supplementalExhibitId:MUSEUM_TREE_VISIT.id};
  }
  if (hallId === greekHall && museumCollectionStudy()) {
    const installation = facingGreekCase(pose);
    if (installation) return installation.id === 'zeno-elea'
      ? {kind:'exhibit',hallId,exhibitId:installation.id}
      : {kind:'supplemental-exhibit',hallId,supplementalExhibitId:installation.id};
  }
  if (definition.kind === 'entrance' && museumCollectionStudy()) {
    const {screenZ, screenWidth, screenReach, listeningZ} = MUSEUM_ATRIUM;
    const dx = pose.x + 19.66;
    const forward = Math.sin(pose.yaw);
    if (dx > 0 && forward > 0 && Math.abs(pose.pitch)<1.4) {
      // Intersect the visitor's sightline with the wall, not a circle
      // around the portal. The two stations are on opposite sides.
      const range = dx/forward;
      const hit = pose.z - range*Math.cos(pose.yaw);
      const eye = definition.layout.eyeHeight + range*Math.tan(pose.pitch);
      if (range < screenReach && Math.abs(hit-screenZ) <= screenWidth/2+.14
          && Math.abs(eye-MUSEUM_ATRIUM.screenY) < MUSEUM_ATRIUM.screenHeight/2+.5) {
        return {kind:'entrance-stop',nodeId:definition.id,stop:'auditorium',furnishingId:'auditorium-screen'};
      }
      if (range < 5.5 && Math.abs(eye-MUSEUM_ATRIUM.listeningY)<1.15 &&
          (Math.abs(hit-listeningZ) < .78 || (Math.abs(pose.z-listeningZ)<1.4 &&
            Math.cos(pose.yaw-Math.atan2(dx,pose.z-listeningZ))>.81))) {
        return {kind:'entrance-stop',nodeId:definition.id,stop:'listening',furnishingId:'auditorium-listening'};
      }
    }
    let best = Infinity, target: MuseumInteractionTarget | undefined;
    for (const item of definition.layout.furnishings) {
      const stop = entranceStops.get(item.id);
      if (!stop) continue;
      const score = entranceScore(pose, item, stop);
      if (score < best) {
        best = score;
        target = {kind: 'entrance-stop', nodeId: definition.id, stop, furnishingId: item.id};
      }
    }
    return target;
  }

  const primary = nearestInteractableItem(pose, definition.layout.exhibits);
  const supplementalLayouts = definition.layout.supplementalExhibits ?? [];
  const supplemental = nearestInteractableItem(pose, supplementalLayouts);
  const authoredViewpointTarget = supplementalLayouts.find((layout) =>
    isEligibleAuthoredViewpointTarget(pose, layout)) ?? facingInstrument(definition, pose);
  if (hallId && authoredViewpointTarget) {
    return {
      kind: 'supplemental-exhibit',
      hallId,
      supplementalExhibitId: authoredViewpointTarget.id,
    };
  }

  const primaryDistance = primary
    ? Math.hypot(pose.x - primary.position.x, pose.z - primary.position.z)
    : Number.POSITIVE_INFINITY;
  const supplementalDistance = supplemental
    ? Math.hypot(pose.x - supplemental.position.x, pose.z - supplemental.position.z)
    : Number.POSITIVE_INFINITY;

  return hallId && supplemental && supplementalDistance < primaryDistance
    ? {kind: 'supplemental-exhibit', hallId, supplementalExhibitId: supplemental.id}
    : hallId && primary
      ? {kind: 'exhibit', hallId, exhibitId: primary.id}
      : undefined;
};
