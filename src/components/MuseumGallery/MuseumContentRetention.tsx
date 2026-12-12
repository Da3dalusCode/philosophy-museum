import {createContext, useContext, useMemo, type ReactNode} from 'react';
import type {ThreeElements} from '@react-three/fiber';
import {MUSEUM_BUILDING_MANIFEST} from '../../data/museum/museumBuildingManifest';
import {
  estimateMuseumHallTextureResidency,
  MUSEUM_DECODED_TEXTURE_ADMISSION_BYTES,
  MUSEUM_DECODED_TEXTURE_BUDGET_BYTES,
  museumPersistentTextureBytes,
} from '../../data/museum/museumTextureBudget';
import type {MuseumPublicHallId} from '../../data/museumCatalog';
import type {MuseumHallRegistration} from './museumWorldRegistry';

export const MUSEUM_MAX_RETAINED_CONTENT_HALLS = 2;

/** Oldest first. Only genuinely active content can become a retained hall.
 * Charge every mounted doorway before spending any headroom on a revisit. */
export function planMuseumContentRetention(
  previous: readonly MuseumHallRegistration[],
  admitted: readonly MuseumHallRegistration[],
  activeHallId: MuseumPublicHallId | undefined,
  entryByHall: ReadonlyMap<MuseumPublicHallId, string>,
  activeNodeId: string,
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
  return {
    registrations,
    cost: {
      mode: 'bounded-hall-retention',
      maximumRetainedFullHalls: MUSEUM_MAX_RETAINED_CONTENT_HALLS,
      halls,
      retainedContentTextureBytes: halls.reduce((sum, hall) => sum + hall.retainedContentTextureBytes, 0),
      additionalContentTextureBytes,
      admittedBytes,
      totalDecodedTextureBytes: admittedBytes + additionalContentTextureBytes,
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
  active: boolean;
  primaryIds: ReadonlySet<string>;
  supplementalAssetIds: ReadonlySet<string>;
};

const InstallationVisibilityContext = createContext<InstallationVisibility | undefined>(undefined);

export function MuseumInstallationVisibilityProvider({enabled, active, entryExhibitIds, entryAssetIds, children}: {
  enabled: boolean;
  active: boolean;
  entryExhibitIds: readonly string[];
  entryAssetIds: readonly string[];
  children: ReactNode;
}) {
  const value = useMemo(() => enabled ? {
    active,
    primaryIds: new Set(entryExhibitIds),
    supplementalAssetIds: new Set(entryAssetIds),
  } : undefined, [enabled, active, entryExhibitIds, entryAssetIds]);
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
  const visible = props.visible !== false && museumRetainedInstallationIsVisible(visibility, kind, contentId);
  return <group
    {...props}
    visible={visible}
    onClick={visible ? props.onClick : undefined}
    raycast={visible ? props.raycast : stopRetainedInstallationRaycast}
    userData={{...props.userData, museumRetainedInstallation: {kind, contentId, visible}}}
  />;
}
