import {auditoriumId} from '../../data/museum/museumAuditorium';
import type {MutableRefObject} from 'react';
import type {DocentSession} from './museumDocentSession';
import type {
  MuseumExhibitRef,
  MuseumDirectedConnection,
  MuseumInteractionTarget,
  MuseumPhysicalNodeId,
  MuseumPoint3,
  MuseumPose,
  MuseumRuntimeNodeDefinition,
  MuseumSupplementalExhibitRef,
} from '../../data/museum/museumWorldTypes';
import {MUSEUM_TEXTURE_SPECS} from '../../data/museum/museumTexturePolicy';
import type {MuseumHallId, MuseumPublicHallId} from '../../data/museumCatalog';
import type {MuseumHallRegistration} from './museumWorldRegistry';
import {resolveMuseumWalkingSpeed} from './museumMovement';
import {
  getMuseumConnectionTargetHallId,
  getMuseumNodeConnections,
} from '../../data/museum/museumBuildingRuntime';
import {MUSEUM_BUILDING_MANIFEST} from '../../data/museum/museumBuildingManifest';
import {isMuseumCoherentPilotEnabled} from '../../data/museum/museumCoherentPilot';

export type MuseumInputState = {
  forward: number;
  strafe: number;
  walkingSpeed: number;
  jumpRequested: boolean;
  slideRequested: boolean;
  lookX: number;
  lookY: number;
  /** Held keyboard turn, from left (−1) to right (+1). */
  turn?: number;
  /** Smoothed seconds per movement frame for the current uninterrupted walk. */
  movementInterval?: number;
  /** The pending or active world-space floor hit. Walking still uses the normal collision rig. */
  floorDestination?: MuseumPoint3;
  /** Momentary optical magnification, independent of pose and focus. */
  magnify?: boolean;
  requestFrame?: () => void;
};

export type MuseumSceneGesture = (point?: MuseumPoint3) => void;

export type MuseumControlMode = 'idle' | 'locked' | 'drag-look' | 'suspended' | 'paused';

export type MuseumHallLoadStatus = 'idle' | 'loading' | 'ready' | 'failed';

export type MuseumHallApproach = {
  hallId: MuseumPublicHallId;
  entranceId: string;
};

/**
 * Keeps the last public hall as the full-content owner while the visitor is in
 * ordinary connectors. The Grand Entrance is the one exception: its route
 * remains Gallery 01 for public-URL compatibility, but Gallery 01 must stay in
 * entry-resident mode until the visitor actually crosses its threshold.
 */
export const museumHallContentIsActive = ({
  physicalNodeId,
  logicalActiveHallId,
  hallId,
}: {
  physicalNodeId: MuseumPhysicalNodeId;
  logicalActiveHallId: MuseumHallId;
  hallId: MuseumPublicHallId;
}): boolean =>
  physicalNodeId !== MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId
  && physicalNodeId !== auditoriumId
  && logicalActiveHallId === hallId;

// Prioritize a six-metre approach, including while backing through a
// doorway. Farther out, spend the same single admission on the likely exit.
// Prefer actual travel over look direction. A small lead for the current
// choice keeps a sideways glance in a crosscut from thrashing the assets.
export const resolveMuseumHallApproachAtPose = (
  definition: MuseumRuntimeNodeDefinition,
  pose: MuseumPose,
  previous?: MuseumHallApproach,
  movement?: {x: number; z: number},
): MuseumHallApproach | undefined => {
  let approachedHall: MuseumHallApproach | undefined;
  let approachedDistance = Number.POSITIVE_INFINITY;
  let predicted: MuseumHallApproach | undefined;
  let sidestep: MuseumHallApproach | undefined;
  let best = -Infinity;
  const predict = isMuseumCoherentPilotEnabled();
  const speed = movement ? Math.hypot(movement.x, movement.z) : 0;
  const moving = movement && speed > .0001;
  const lookX = -Math.sin(pose.yaw), lookZ = -Math.cos(pose.yaw);
  const travelX = moving ? movement.x / speed : lookX;
  const travelZ = moving ? movement.z / speed : lookZ;
  for (const candidate of getMuseumNodeConnections(definition.id)) {
    const entrance = definition.entrances.find(({id}) => id === candidate.localEntranceId);
    const targetHallId = getMuseumConnectionTargetHallId(candidate);
    if (!entrance || !targetHallId) continue;
    // Only one Grand Entrance exit leads to a gallery. Prepare that doorway during
    // the welcome screen, including the first use of its shader programs.
    if (predict && definition.id === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId) {
      return {hallId: targetHallId, entranceId: candidate.targetEntranceId};
    }
    const dx = entrance.position.x - pose.x, dz = entrance.position.z - pose.z;
    const distance = Math.hypot(dx, dz);
    const normal = entrance.inwardNormal;
    const towardDoor = -(travelX * normal.x + travelZ * normal.z);
    const near = distance <= MUSEUM_BUILDING_MANIFEST.residencyPolicy.approachDistance;
    const keep = previous?.hallId === targetHallId && previous.entranceId === candidate.targetEntranceId;
    // The central aisle passes within five metres of both side doors.
    // Never let walking parallel to them displace the gallery straight
    // ahead. Always prepare the actual threshold, even during a sharp turn.
    const passing = moving || (!keep && (!near || previous));
    if (predict && distance > 2 && passing && towardDoor < .15) {
      // Keep the pictures in a doorway we are already watching during
      // a sidestep. An actual approach to any other exit still wins.
      if (keep && towardDoor > -.15 && distance <= 10 && dx * lookX + dz * lookZ >= distance * .8) {
        sidestep = previous;
      }
      continue;
    }
    if (near && distance < approachedDistance) {
      approachedDistance = distance;
      approachedHall = {hallId: targetHallId, entranceId: candidate.targetEntranceId};
    }
    if (!predict || approachedHall || distance > 25) continue;
    const facing = (dx * lookX + dz * lookZ) / distance;
    const travel = (dx * travelX + dz * travelZ) / distance;
    const alignment = Math.max(facing * .8, travel);
    // Looking down the Forum axis should not start a side gallery just
    // because its door sits diagonally across the room.
    if (!keep && (distance > 21 || (distance > 10 && alignment < .8) || alignment < -.2)) continue;
    const score = alignment * 7 - distance + (keep ? 4 : 0);
    if (score > best) {
      best = score;
      predicted = {hallId: targetHallId, entranceId: candidate.targetEntranceId};
    }
  }
  return approachedHall ?? predicted ?? sidestep;
};

const MUSEUM_HALL_READINESS_SEPARATOR = '::museum-entry::';

export const museumHallEntryReadinessKey = (
  hallId: MuseumPublicHallId,
  entranceId?: string,
): string => `${hallId}${MUSEUM_HALL_READINESS_SEPARATOR}${entranceId ?? 'active'}`;

export const museumHallResidentRenderKey = (hallId: MuseumPublicHallId): string =>
  `${hallId}${MUSEUM_HALL_READINESS_SEPARATOR}resident`;

/** Readiness signals emitted by one mounted hall-content subtree. */
export const resolveMuseumHallRenderedReadinessKeys = (
  hallId: MuseumPublicHallId,
  active: boolean,
  entryEntranceId?: string,
): readonly string[] => {
  const keys = active
    ? [museumHallEntryReadinessKey(hallId)]
    : [];
  if (entryEntranceId) keys.push(museumHallEntryReadinessKey(hallId, entryEntranceId));
  if (!keys.length) keys.push(museumHallResidentRenderKey(hallId));
  return keys;
};

export const museumHallReadinessKeyBelongsTo = (
  key: string,
  hallId: MuseumPublicHallId,
): boolean => key.startsWith(`${hallId}${MUSEUM_HALL_READINESS_SEPARATOR}`);

export const MUSEUM_READINESS_PRESENTATIONS = {
  idle: {
    title: 'Gallery ahead',
    subtitle: 'Approach to prepare · the crosscut and through-route remain open',
    accent: '#66878a',
  },
  loading: {
    title: 'Preparing gallery',
    subtitle: 'Please wait at the threshold · other Museum routes remain open',
    accent: '#b58a51',
  },
  failed: {
    title: 'Preparation failed',
    subtitle: 'Use Retry on screen · other Museum routes remain open',
    accent: '#b35f47',
  },
} as const satisfies Record<Exclude<MuseumHallLoadStatus, 'ready'>, {
  title: string;
  subtitle: string;
  accent: string;
}>;

export const MUSEUM_READINESS_GATE_CONFIG = {
  threshold: {
    minimumWidth: .8,
    horizontalInset: .18,
    height: .036,
    depth: .11,
    centerY: .018,
    centerZ: .07,
  },
  plaque: {
    minimumWidth: 1.45,
    maximumWidth: 1.9,
    clearWidthFraction: .42,
    edgeInset: .18,
    centerY: 1.42,
    backingPadding: .08,
    backingDepth: .055,
    backingCenterZ: .042,
    planeCenterZ: .073,
  },
  stanchion: {
    minimumOffset: .4,
    edgeInset: .16,
    centerZ: .07,
    postCenterY: .52,
    postHeight: 1.04,
    postTopRadius: .045,
    postBottomRadius: .06,
    markerCenterY: 1.07,
    markerRadius: .075,
  },
} as const;

export type MuseumReadinessGateGeometry = {
  acrossX: boolean;
  clearWidth: number;
  rotation: number;
  thresholdWidth: number;
  plaqueWidth: number;
  plaqueHeight: number;
  plaqueX: number;
  stanchionOffset: number;
};

export const resolveMuseumReadinessGateGeometry = (
  entrance: MuseumRuntimeNodeDefinition['entrances'][number],
): MuseumReadinessGateGeometry => {
  const acrossX = Math.abs(entrance.inwardNormal.z) > .5;
  const clearWidth = acrossX ? entrance.transitionBounds.size.width : entrance.transitionBounds.size.depth;
  const thresholdWidth = Math.max(
    MUSEUM_READINESS_GATE_CONFIG.threshold.minimumWidth,
    clearWidth - MUSEUM_READINESS_GATE_CONFIG.threshold.horizontalInset,
  );
  const plaqueWidth = Math.min(
    MUSEUM_READINESS_GATE_CONFIG.plaque.maximumWidth,
    Math.max(
      MUSEUM_READINESS_GATE_CONFIG.plaque.minimumWidth,
      clearWidth * MUSEUM_READINESS_GATE_CONFIG.plaque.clearWidthFraction,
    ),
  );
  const plaqueHeight = plaqueWidth
    * MUSEUM_TEXTURE_SPECS.readinessSign.height
    / MUSEUM_TEXTURE_SPECS.readinessSign.width;
  return {
    acrossX,
    clearWidth,
    thresholdWidth,
    plaqueWidth,
    plaqueHeight,
    plaqueX: -clearWidth / 2 + plaqueWidth / 2 + MUSEUM_READINESS_GATE_CONFIG.plaque.edgeInset,
    stanchionOffset: Math.max(
      MUSEUM_READINESS_GATE_CONFIG.stanchion.minimumOffset,
      clearWidth / 2 - MUSEUM_READINESS_GATE_CONFIG.stanchion.edgeInset,
    ),
    rotation: acrossX
      ? (entrance.inwardNormal.z > 0 ? 0 : Math.PI)
      : (entrance.inwardNormal.x > 0 ? Math.PI / 2 : -Math.PI / 2),
  };
};

export const resolveMuseumReadinessGateStatus = (
  status: MuseumHallLoadStatus | undefined,
  ready: boolean,
): Exclude<MuseumHallLoadStatus, 'ready'> | undefined => {
  if (ready) return undefined;
  return status === 'loading' || status === 'failed' ? status : 'idle';
};

/** One deterministic authored destination shared by every Reset origin. */
export const resolveMuseumOrientationReset = ({
  sourceHallId,
  targetHallId,
  targetNodeId,
  targetPose,
}: {
  sourceHallId: MuseumPublicHallId;
  targetHallId: MuseumPublicHallId;
  targetNodeId: MuseumPhysicalNodeId;
  targetPose: MuseumPose;
}) => ({
  activeHallId: targetHallId,
  activeNodeId: targetNodeId,
  pose: {...targetPose},
  clearedHallIds: [...new Set<MuseumPublicHallId>([sourceHallId, targetHallId])],
});

export type MuseumNodeTransition = {
  connection: MuseumDirectedConnection;
  targetNode: MuseumRuntimeNodeDefinition;
  crossingPose: MuseumPose;
  arrival: MuseumPose;
};

export type MuseumNodeTransitionBlockReason = 'unready' | 'invalid-target';

export type MuseumAtmosphere = 'visitors' | 'sound' | 'empty';
export type MuseumQuality = 'auto' | 'low' | 'high';

export type MuseumSceneRuntimeProps = {
  docent?: DocentSession;
  atmosphere: MuseumAtmosphere;
  quality: MuseumQuality;
  visitedGalleryNumbers: readonly number[];
  definition: MuseumRuntimeNodeDefinition;
  activeHallId: MuseumHallId;
  registrations: readonly MuseumHallRegistration[];
  approachedHall?: MuseumHallApproach;
  readyHallEntryKeys: readonly string[];
  hallEntryLoadStatus: Readonly<Partial<Record<string, MuseumHallLoadStatus>>>;
  hallContentEpochs: Partial<Record<MuseumPublicHallId, number>>;
  active: boolean;
  blocked: boolean;
  poseRevision: number;
  reducedMotion: boolean;
  inputRef: MutableRefObject<MuseumInputState>;
  poseRef: MutableRefObject<MuseumPose>;
  onCanvasReady: (canvas: HTMLCanvasElement) => void;
  onNearbyInteractionChange: (target: MuseumInteractionTarget | undefined) => void;
  onSelectExhibit: (exhibit: MuseumExhibitRef) => void;
  onSelectSupplementalExhibit: (exhibit: MuseumSupplementalExhibitRef) => void;
  onSelectVisitorMap: () => void;
  onSelectEntranceStop: (gallery?: number, station?: 'listening' | 'auditorium') => void;
  onFocusGallery: (gallery?: number) => void;
  onNodeTransition: (transition: MuseumNodeTransition) => boolean;
  onNodeTransitionBlocked: (
    connection: MuseumDirectedConnection,
    reason: MuseumNodeTransitionBlockReason,
  ) => void;
  onApproachHall: (approach: MuseumHallApproach | undefined) => void;
  onHallContentReady: (hallId: MuseumPublicHallId, readinessKey: string) => void;
  onHallContentUnavailable: (hallId: MuseumPublicHallId, readinessKey: string) => void;
  onHallContentError: (hallId: MuseumPublicHallId, error: unknown) => void;
  onSceneGesture: MuseumSceneGesture;
  onSceneError: (error: unknown) => void;
};

export const createMuseumInputState = (): MuseumInputState => ({
  forward: 0,
  strafe: 0,
  walkingSpeed: resolveMuseumWalkingSpeed('standard'),
  jumpRequested: false,
  slideRequested: false,
  lookX: 0,
  lookY: 0,
});

export const hasMuseumBrowserModifier = (event: Pick<KeyboardEvent, 'altKey' | 'ctrlKey' | 'metaKey'>): boolean =>
  event.altKey || event.ctrlKey || event.metaKey;
