import {auditoriumId} from '../../data/museum/museumAuditorium';
import {MUSEUM_BUILDING_MANIFEST} from '../../data/museum/museumBuildingManifest';
import {
  estimateMuseumHallTextureResidency,
  MUSEUM_DECODED_TEXTURE_ADMISSION_BYTES,
  MUSEUM_DECODED_TEXTURE_BUDGET_BYTES,
  museumPersistentTextureBytes,
  type MuseumHallTextureMode,
} from '../../data/museum/museumTextureBudget';
import {getMuseumConnectionTargetHallId, getMuseumNodeConnections} from '../../data/museum/museumBuildingRuntime';
import type {MuseumHallId} from '../../data/museumCatalog';
import {isMuseumCoherentPilotEnabled} from '../../data/museum/museumCoherentPilot';

export type MuseumHallResidencyRequest = {
  /**
   * Undefined while the visitor is in entrance/crosscut/turn architecture.
   * Those persistent shells must not force an unrelated curated subtree resident.
   */
  activeHallId?: MuseumHallId;
  activeNodeId?: string;
  /** Prices a mounted connector owner at full cost without admitting it by itself. */
  logicalActiveHallId?: MuseumHallId;
  approachedHallId?: MuseumHallId;
  approachedEntranceId?: string;
  recentHallId?: MuseumHallId;
};

export type MuseumHallResidencyPlan = {
  hallIds: readonly MuseumHallId[];
  decodedTextureBytes: number;
  persistentDecodedTextureBytes: number;
  decodedTextureBudgetBytes: number;
  skippedForTextureBudget: readonly MuseumHallId[];
};

/**
 * Small hub-safe content policy: current hall first, the specifically approached
 * doorway target second, and one recent hall last, capped by the manifest budget.
 */
export const resolveMuseumHallResidencyPlan = ({
  activeHallId,
  activeNodeId,
  logicalActiveHallId,
  approachedHallId,
  approachedEntranceId,
  recentHallId,
}: MuseumHallResidencyRequest): MuseumHallResidencyPlan => {
  const hallIds: MuseumHallId[] = [];
  const skippedForTextureBudget: MuseumHallId[] = [];
  const persistentDecodedTextureBytes = museumPersistentTextureBytes(activeNodeId);
  // Mirror museumHallContentIsActive. In a connector the last public hall
  // still renders in full if admitted as the recent or approached hall.
  // At the Entrance its Gallery 01 route is only a URL compatibility alias.
  const fullContentHallId = activeHallId ?? (activeNodeId === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId
    || activeNodeId === auditoriumId
    ? undefined : logicalActiveHallId);
  let decodedTextureBytes = persistentDecodedTextureBytes;
  const add = (
    hallId: MuseumHallId | undefined,
    required: boolean,
    entranceId?: string | null,
  ) => {
    if (!hallId || hallIds.includes(hallId)) return;
    if (hallIds.length >= MUSEUM_BUILDING_MANIFEST.residencyPolicy.maxResidentHallContents) return;
    const mode: MuseumHallTextureMode = hallId === fullContentHallId ? 'active' : 'entry-resident';
    const estimate = estimateMuseumHallTextureResidency(hallId, mode, entranceId);
    if (!required && decodedTextureBytes + estimate.totalBytes > MUSEUM_DECODED_TEXTURE_ADMISSION_BYTES) {
      skippedForTextureBudget.push(hallId);
      return;
    }
    hallIds.push(hallId);
    decodedTextureBytes += estimate.totalBytes;
  };

  // The current curated hall is never evicted. Building-only nodes have no
  // activeHallId; an approached curated threshold is still prepared normally.
  add(activeHallId, true);
  add(approachedHallId, true, approachedEntranceId);
  if (MUSEUM_BUILDING_MANIFEST.residencyPolicy.recentHallCount > 0) {
    // A connected recent hall already renders its doorway subset even when
    // the visitor turns away. Charge the same entrance that LoadedHall uses.
    const entrance = activeNodeId && recentHallId
      ? getMuseumNodeConnections(activeNodeId).find(c => getMuseumConnectionTargetHallId(c) === recentHallId)
      : undefined;
    // Beyond a second connector the last public gallery is no longer
    // adjacent. Give the approaching doorway its share of surface memory.
    if (!isMuseumCoherentPilotEnabled() || activeHallId || entrance || !approachedHallId) {
      add(recentHallId, false, entrance?.targetEntranceId ?? null);
    }
  }
  return {
    hallIds,
    decodedTextureBytes,
    persistentDecodedTextureBytes,
    decodedTextureBudgetBytes: MUSEUM_DECODED_TEXTURE_BUDGET_BYTES,
    skippedForTextureBudget,
  };
};

export const resolveMuseumHallResidency = (request: MuseumHallResidencyRequest): readonly MuseumHallId[] =>
  resolveMuseumHallResidencyPlan(request).hallIds;
