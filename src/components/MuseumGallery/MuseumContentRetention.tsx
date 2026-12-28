import {createContext, useContext, useLayoutEffect, useMemo, useState, type ReactNode} from 'react';
import type {ThreeElements} from '@react-three/fiber';
import {MUSEUM_BUILDING_MANIFEST} from '../../data/museum/museumBuildingManifest';
import {
  estimateMuseumHallTextureResidency,
  MUSEUM_DECODED_TEXTURE_ADMISSION_BYTES,
  MUSEUM_DECODED_TEXTURE_BUDGET_BYTES,
  museumPersistentTextureBytes,
  museumUnusedGateBytes,
  planMuseumDoorwayDetail,
} from '../../data/museum/museumTextureBudget';
import type {MuseumPublicHallId} from '../../data/museumCatalog';
import type {MuseumHallRegistration} from './museumWorldRegistry';
import type {MuseumHallDefinition, MuseumPoint} from '../../data/museum/museumWorldTypes';
import type {MuseumAssetId} from '../../data/museum/museumAssetTypes';
import {MuseumMediaReadiness, type MuseumPendingMedia} from './museumMediaReadiness';
import {useMuseumDetailVisibility} from './MuseumDistantArt';

export const MUSEUM_MAX_RETAINED_CONTENT_HALLS = 2;

/** Oldest first. Only genuinely active content can become a retained hall.
 * Charge every mounted doorway before spending any headroom on a revisit. */
export function planMuseumContentRetention(
  previous: readonly MuseumHallRegistration[],
  admitted: readonly MuseumHallRegistration[],
  activeHallId: MuseumPublicHallId | undefined,
  entryByHall: ReadonlyMap<MuseumPublicHallId, string>,
  activeNodeId: string,
  approachedHallId?: MuseumPublicHallId,
  requestedStudyBytes = 0,
) {
  const current = new Map(admitted.map(registration => [registration.definition.id, registration]));
  const mounted = new Map(admitted.map(({definition: {id}}) => [id, estimateMuseumHallTextureResidency(
    id, id === activeHallId ? 'active' : 'entry-resident', entryByHall.get(id) ?? null,
  )]));
  const admittedBytes = [...mounted.values()].reduce((sum, hall) => sum + hall.totalBytes,
    museumPersistentTextureBytes(activeNodeId));
  const active = activeHallId ? current.get(activeHallId) : undefined;
  const recent = previous.filter(item => item.definition.id !== activeHallId);
  if (active) recent.push(active);

  const registrations: MuseumHallRegistration[] = [];
  const halls = [];
  let additionalContentTextureBytes = 0;
  let mountedCount = mounted.size;
  for (const registration of recent.reverse()) {
    const id = registration.definition.id;
    const ordinary = mounted.get(id);
    if (approachedHallId && !ordinary && id !== approachedHallId) continue;
    // A fast trip can leave an older retained tree unrelated to the current
    // recent hall. Count the union of live subtrees, including hidden ones.
    if (!ordinary && mountedCount >= MUSEUM_BUILDING_MANIFEST.residencyPolicy.maxResidentHallContents) continue;
    const full = estimateMuseumHallTextureResidency(id, 'active');
    // A non-admitted subtree owns only images, labels and installation maps.
    // Its physical shell has already released the detailed floor and walls.
    const content = full.sceneBytes + full.generatedBytes;
    const extra = Math.max(0, content - (ordinary ? ordinary.sceneBytes + ordinary.generatedBytes : 0));
    if (id !== activeHallId && admittedBytes + additionalContentTextureBytes + extra > MUSEUM_DECODED_TEXTURE_ADMISSION_BYTES) continue;
    if (!ordinary) mountedCount++;
    additionalContentTextureBytes += extra;
    registrations.unshift(current.get(id) ?? registration);
    halls.unshift({hallId: id, retainedContentTextureBytes: content, additionalContentTextureBytes: extra});
    if (registrations.length >= MUSEUM_MAX_RETAINED_CONTENT_HALLS) break;
  }
  const target = approachedHallId && current.get(approachedHallId);
  const door = approachedHallId && entryByHall.get(approachedHallId);
  const used = admittedBytes + additionalContentTextureBytes;
  // A deliberate close look can use optional distant detail, never the
  // guaranteed doorway set or a retained hall. Keep the 4 MiB reserve intact.
  const studyBytes = Math.min(requestedStudyBytes, Math.max(0, MUSEUM_DECODED_TEXTURE_ADMISSION_BYTES - used));
  const unusedGateBytes = museumUnusedGateBytes(activeNodeId);
  const detail = target && door && activeHallId !== approachedHallId && !registrations.includes(target)
    ? planMuseumDoorwayDetail(target.definition, door, MUSEUM_DECODED_TEXTURE_ADMISSION_BYTES - used - studyBytes, unusedGateBytes)
    : undefined;
  return {
    detail,
    registrations,
    cost: {
      mode: 'bounded-hall-retention',
      maximumRetainedFullHalls: MUSEUM_MAX_RETAINED_CONTENT_HALLS,
      halls,
      retainedContentTextureBytes: halls.reduce((sum, hall) => sum + hall.retainedContentTextureBytes, 0),
      additionalContentTextureBytes,
      admittedBytes,
      unusedGateBytes,
      doorwayDetailBytes: detail?.bytes ?? 0,
      studyBytes,
      totalDecodedTextureBytes: used - unusedGateBytes + studyBytes + (detail?.bytes ?? 0),
      ordinaryAdmissionBytes: MUSEUM_DECODED_TEXTURE_ADMISSION_BYTES,
      ordinaryPolicyBudgetBytes: MUSEUM_DECODED_TEXTURE_BUDGET_BYTES,
      limitations: 'Modeled scene textures only. Excludes renderer targets, driver allocations and transient decode overlap.',
    },
  };
}

const HallRetentionContext = createContext(false);

export function MuseumHallRetentionProvider({retainFull, children}: {
  retainFull: boolean;
  children: ReactNode;
}) {
  return <HallRetentionContext.Provider value={retainFull}>{children}</HallRetentionContext.Provider>;
}

export const useMuseumHallRetainsFullContent = () => useContext(HallRetentionContext);

type InstallationVisibility = {
  hallId: string;
  queue?: ReturnType<typeof createDoorwayQueue>;
  active: boolean;
  primaryIds: ReadonlySet<string>;
  supplementalAssetIds: ReadonlySet<string>;
};

// Keep the same queue when an approach becomes the current gallery. Only
// the small entry subset gates the door. Other mounts build in distance
// order over subsequent frames, including the ones admitted at the crossing.
function createDoorwayQueue(definition: MuseumHallDefinition, entranceId: string) {
  const origin = definition.entrances.find(e => e.id === entranceId)!.position;
  const {layout, prefetch} = definition;
  const required = new Set<string>([
    ...prefetch.entryExhibitIdsByEntrance[entranceId] ?? [],
    ...prefetch.entrySceneAssetIdsByEntrance?.[entranceId] ?? [],
  ]);
  const items = new Map<string, {position: MuseumPoint; assets: readonly MuseumAssetId[]}>();
  for (const e of layout.exhibits) items.set(e.id, {position: e.position, assets: e.scene.mediaMounts.map(m => m.assetId)});
  for (const e of layout.supplementalExhibits ?? []) items.set(e.assetId, {position: e.position, assets: [e.assetId]});
  const jobs = new Map<() => void, number>();
  let frame: number | undefined;
  function advance() {
    frame = undefined;
    const next = [...jobs].sort((a, b) => a[1] - b[1])[0];
    if (!next) return;
    jobs.delete(next[0]);
    next[0]();
    if (jobs.size) frame = requestAnimationFrame(advance);
  }
  return (id: string, pending: MuseumPendingMedia | undefined, show: () => void) => {
    const item = items.get(id);
    const tokens = item?.assets.map(asset => {
      const token = Symbol();
      pending?.set(token, asset);
      return token;
    });
    const distance = item ? Math.hypot(item.position.x - origin.x, item.position.z - origin.z) : 0;
    jobs.set(show, distance + (required.has(id) ? 0 : 100));
    if (frame === undefined) frame = requestAnimationFrame(advance);
    return () => {
      jobs.delete(show);
      tokens?.forEach(token => pending?.delete(token));
      if (!jobs.size && frame !== undefined) {
        cancelAnimationFrame(frame);
        frame = undefined;
      }
    };
  };
}

const InstallationVisibilityContext = createContext<InstallationVisibility | undefined>(undefined);

export function MuseumInstallationVisibilityProvider({definition, entryEntranceId, enabled, active, entryExhibitIds, entryAssetIds, children}: {
  definition: MuseumHallDefinition;
  entryEntranceId?: string;
  enabled: boolean;
  active: boolean;
  entryExhibitIds: readonly string[];
  entryAssetIds: readonly string[];
  children: ReactNode;
}) {
  const [queue] = useState(() => enabled && entryEntranceId ? createDoorwayQueue(definition, entryEntranceId) : undefined);
  const value = useMemo(() => enabled ? {
    hallId: definition.id, queue,
    active,
    primaryIds: new Set(entryExhibitIds),
    supplementalAssetIds: new Set(entryAssetIds),
  } : undefined, [definition.id, queue, enabled, active, entryExhibitIds, entryAssetIds]);
  return <InstallationVisibilityContext.Provider value={value}>{children}</InstallationVisibilityContext.Provider>;
}

export function museumRetainedInstallationIsVisible(
  visibility: InstallationVisibility | undefined,
  kind: 'primary' | 'supplemental',
  contentId: string,
): boolean {
  if (!visibility || visibility.active) return true;
  return (kind === 'primary' ? visibility.primaryIds : visibility.supplementalAssetIds).has(contentId);
}

// Three r184's Raycaster explicitly stops recursive intersection on false.
// Visibility alone does not stop raycasts. The hidden root also loses its click
// handler, so cached artwork cannot intercept an exhibit behind it.
const stopRetainedInstallationRaycast = () => false;

/** One installation tree: cached resources stay owned while hidden meshes draw nothing. */
export function MuseumRetainedInstallation({kind, contentId, ...props}: ThreeElements['group'] & {
  kind: 'primary' | 'supplemental';
  contentId: string;
}) {
  const visibility = useContext(InstallationVisibilityContext);
  const pending = useContext(MuseumMediaReadiness);
  const queue = visibility?.queue;
  const [mounted, setMounted] = useState(!queue);
  useLayoutEffect(() => {
    if (!mounted && queue) return queue(contentId, pending, () => setMounted(true));
  }, [queue, contentId, pending, mounted]);
  const visible = props.visible !== false && museumRetainedInstallationIsVisible(visibility, kind, contentId);
  useMuseumDetailVisibility(visibility?.hallId, kind, contentId, mounted && visible);
  if (!mounted) return null;
  return <group
    {...props}
    visible={visible}
    onClick={visible ? props.onClick : undefined}
    raycast={visible ? props.raycast : stopRetainedInstallationRaycast}
    userData={{...props.userData, museumRetainedInstallation: {kind, contentId, visible}}}
  />;
}
