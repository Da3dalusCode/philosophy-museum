import {museumEntranceMayBeVisible, museumKioskScreenMayBeVisible} from './museumEntranceVisibility';
import {auditoriumId} from './museumAuditorium';
import {museumPeopleTextureBytes} from './museumPeopleBudget';
import lightingIndex from './lighting/index.json';
import type {MuseumExhibitId, MuseumHallId} from '../museumCatalog';
import type {MuseumAssetId, MuseumAssetRecord} from './museumAssetTypes';
import {MUSEUM_BUILDING_MANIFEST} from './museumBuildingManifest';
import {getMuseumAsset} from './museumAssets';
import {
  MEDITERRANEAN_GALLERY_ID,
} from './mediterraneanGalleryCuration';
import {museumHallHasPermanentSignFaces} from './museumStructuralResidency';
import {
  bytesToMiB,
  decodedTextureBytes,
  MUSEUM_TEXTURE_SPECS,
  museumTextureDimensionsForPlane,
  type MuseumDecodedTextureSpec,
} from './museumTexturePolicy';
import {MUSEUM_WORLD_DEFINITIONS} from './museumWorldDefinitions';
import {getMuseumConnectionTargetHallId, getMuseumNodeConnections, MUSEUM_RUNTIME_NODES} from './museumBuildingRuntime';
import {
  isMuseumOriginalFirstRoomFloorEnabled,
  MUSEUM_COHERENT_FLOOR_ALBEDO_SPEC,
  MUSEUM_FLOOR_REFLECTION_SPEC,
  MUSEUM_ORIGINAL_FIRST_ROOM_ID,
  MUSEUM_PLASTER_TEXTURE_SIZE,
  museumCoherentFloorTextureSpec,
  museumHallHasSurfacePilot,
} from './museumSurfacePilot';
import {isMuseumCoherentPilotEnabled, museumCollectionStudy, MUSEUM_COHERENT_PILOT_HALL_IDS, museumSharedWallOwners} from './museumCoherentPilot';
import type {MuseumExhibitLayout, MuseumHallDefinition} from './museumWorldTypes';

// The plaster grain is a single R8 channel, including its mip chain.
const plasterBytes = decodedTextureBytes({width: MUSEUM_PLASTER_TEXTURE_SIZE, height: MUSEUM_PLASTER_TEXTURE_SIZE, mipmaps: true}) / 4;
const supplementalAtlasBytes = new Map(Object.values(lightingIndex.halls).flatMap(hall => Object.entries(hall.supplemental)));

export type MuseumHallTextureMode = 'active' | 'entry-resident';

export type MuseumHallTextureEstimate = {
  hallId: MuseumHallId;
  mode: MuseumHallTextureMode;
  exhibitCount: number;
  sceneAssetCount: number;
  sceneBytes: number;
  generatedBytes: number;
  architectureBytes: number;
  surfacePilotBytes: number;
  totalBytes: number;
  totalMiB: number;
};

export type MuseumPersistentTextureEstimate = {
  coherentSharedFloorBytes: number;
  coherentCeilingBytes: number;
  coherentWallAtlasBytes: number;
  coherentBoundaryWallAtlasBytes: number;
  coherentStructureAtlasBytes: number;
  surfacePilotBytes: number;
  buildingSignBytes: number;
  grandEntranceOrientationSceneBytes: number;
  grandEntranceOrientationCanvasBytes: number;
  permanentStructuralSignBytes: number;
  plannedStatusSignBytes: number;
  reservationSignBytes: number;
  visitorMapKioskBytes: number;
  readinessGateBytes: number;
  maximumSimultaneousReadinessGates: number;
  totalBytes: number;
  totalMiB: number;
};

const textureBudgetBytes =
  MUSEUM_BUILDING_MANIFEST.residencyPolicy.decodedTextureBudgetMiB * 1024 * 1024;
const reflectionBytes = decodedTextureBytes(MUSEUM_FLOOR_REFLECTION_SPEC);

const sumSpecs = (specs: readonly MuseumDecodedTextureSpec[]): number =>
  specs.reduce((sum, spec) => sum + decodedTextureBytes(spec), 0);

// Only the current physical node mounts readiness signs. Reserve one for
// every public hall it can open onto, even if all of those loads fail.
const readinessGateCounts = new Map<string, number>(MUSEUM_RUNTIME_NODES.map(({id}) =>
  [id, getMuseumNodeConnections(id).filter(getMuseumConnectionTargetHallId).length]));

/**
 * Conservatively reserve every always-mounted building label and the largest
 * number of hall gates that one runtime node can show at once.
 */
export const persistentTextureEstimate = (coherent = isMuseumCoherentPilotEnabled()): MuseumPersistentTextureEstimate => {
  // Gallery wall, plinth and ceiling maps now follow the same bounded
  // residency as the detailed floors. Only the common stone survives eviction.
  const coherentWallAtlasBytes = 0, coherentBoundaryWallAtlasBytes = 0, coherentStructureAtlasBytes = 0;
  const coherentSharedFloorBytes = coherent ? decodedTextureBytes(MUSEUM_COHERENT_FLOOR_ALBEDO_SPEC) : 0;
  const coherentCeilingBytes = 0;
  const entrance = MUSEUM_RUNTIME_NODES.find(({id}) => id === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId);
  if (!entrance) throw new Error('Surface budget cannot resolve the Grand Entrance.');
  // Reserve the full Entrance here. The physical-node plan subtracts only
  // textures that the renderer releases behind closed sightlines.
  // Reserve the opt-in experiment on ordinary visits too, conservatively.
  const surfacePilotBytes = entrance.layout.spatialCells.length * decodedTextureBytes(MUSEUM_TEXTURE_SPECS.surfacePilotEntranceFloor)
    + decodedTextureBytes(MUSEUM_TEXTURE_SPECS.surfacePilotEntranceWall)
    + (coherent ? reflectionBytes : 0);
  const buildingSignBytes = decodedTextureBytes(museumTextureDimensionsForPlane(
    5.6,
    5.6 * .27,
    MUSEUM_TEXTURE_SPECS.buildingSign,
  ));
  const grandEntranceOrientationSceneBytes = MEDITERRANEAN_ORIENTATION_ASSET_IDS.reduce(
    (sum, assetId) => sum + sceneAssetBytes(assetId),
    0,
  );
  const grandEntranceOrientationCanvasBytes = decodedTextureBytes(
    MUSEUM_TEXTURE_SPECS.mediterraneanOrientation,
  );
  const permanentStructuralSignBytes = MUSEUM_WORLD_DEFINITIONS
    .filter(({id}) => museumHallHasPermanentSignFaces(id))
    .reduce((sum, definition) =>
      sum + (definition.layout.signs ?? []).reduce((signSum, sign) => {
        const referenceWidth = definition.id === MEDITERRANEAN_GALLERY_ID
          ? 600
          : MUSEUM_TEXTURE_SPECS.contemporarySignWidth;
        return signSum + decodedTextureBytes(museumTextureDimensionsForPlane(
          sign.width,
          sign.height,
          {
            width: referenceWidth,
            height: Math.round(referenceWidth * sign.height / sign.width),
            mipmaps: true,
          },
        ));
      }, 0), 0);
  const plannedStatusSignBytes = MUSEUM_BUILDING_MANIFEST.nodes.reduce((sum, node) =>
    sum + (node.geometry?.signs ?? []).reduce((signSum, sign) =>
      signSum + decodedTextureBytes(museumTextureDimensionsForPlane(
        sign.width,
        sign.height,
        MUSEUM_TEXTURE_SPECS.buildingSign,
      )), 0), 0);
  const reservationSignBytes = MUSEUM_BUILDING_MANIFEST.reserves.reduce((sum, reservation) =>
    sum + decodedTextureBytes(museumTextureDimensionsForPlane(
      (reservation.boundaryWall?.size.width ?? 4) * .9,
      Math.min(1.1, (reservation.boundaryWall?.size.width ?? 4) * .245),
      MUSEUM_TEXTURE_SPECS.reservationSign,
    )), 0);
  const visitorMapKioskBytes = decodedTextureBytes(MUSEUM_TEXTURE_SPECS.visitorMapKiosk);
  const maximumSimultaneousReadinessGates = Math.max(1, ...readinessGateCounts.values());
  const readinessGateBytes = decodedTextureBytes(MUSEUM_TEXTURE_SPECS.readinessSign);
  const totalBytes = coherentWallAtlasBytes + coherentBoundaryWallAtlasBytes + coherentStructureAtlasBytes + coherentSharedFloorBytes + coherentCeilingBytes + surfacePilotBytes + buildingSignBytes
    + grandEntranceOrientationSceneBytes
    + grandEntranceOrientationCanvasBytes
    + permanentStructuralSignBytes
    + plannedStatusSignBytes
    + reservationSignBytes
    + visitorMapKioskBytes
    + readinessGateBytes * maximumSimultaneousReadinessGates;
  return {
    coherentWallAtlasBytes,
    coherentBoundaryWallAtlasBytes,
    coherentStructureAtlasBytes,
    coherentSharedFloorBytes,
    coherentCeilingBytes,
    surfacePilotBytes,
    buildingSignBytes,
    grandEntranceOrientationSceneBytes,
    grandEntranceOrientationCanvasBytes,
    permanentStructuralSignBytes,
    plannedStatusSignBytes,
    reservationSignBytes,
    visitorMapKioskBytes,
    readinessGateBytes,
    maximumSimultaneousReadinessGates,
    totalBytes,
    totalMiB: bytesToMiB(totalBytes),
  };
};

// The walking texture stays on the wall until its replacement is ready.
// Charge both images. A source with no worthwhile gain keeps its scene map.
export function studyDimensions({variants: {scene, panel}}: MuseumAssetRecord, compact: boolean, available = Infinity) {
  const scale = Math.min(1, (compact ? 896 : 1280) / Math.max(panel.width, panel.height),
    Math.sqrt(Math.max(0, available) / (4 * panel.width * panel.height)));
  const width = Math.floor(panel.width * scale), height = Math.floor(panel.height * scale);
  if (width < scene.width * 1.12 || height < scene.height * 1.12) return;
  return {width, height, bytes: width * height * 4};
}

const sceneAssetBytes = (assetId: Parameters<typeof getMuseumAsset>[0]): number => {
  const scene = getMuseumAsset(assetId).variants.scene;
  const sourceBytes = decodedTextureBytes({...scene, mipmaps: false});
  // A failed source is replaced, not retained beside the fallback. Reserve the
  // larger allocation so failure mode remains inside the same residency budget.
  return Math.max(sourceBytes, decodedTextureBytes(MUSEUM_TEXTURE_SPECS.sceneFallback));
};

const generatedSpecsForExhibit = (
  hallId: MuseumHallId,
  exhibit: MuseumExhibitLayout,
): readonly MuseumDecodedTextureSpec[] => {
  const plaque = museumTextureDimensionsForPlane(
    exhibit.scene.plaque.width,
    exhibit.scene.plaque.height,
    MUSEUM_TEXTURE_SPECS.plaque,
  );
  if (hallId === 'ancient-greek') return [plaque];
  const backing = exhibit.scene.objectBounds.find(({id}) => id.endsWith('-backing'));
  if (!backing) throw new Error(`Museum texture estimate cannot resolve the name-strip backing for ${exhibit.id}.`);
  const interpretationWidth = backing.size.width - .16;
  const interpretationHeight = hallId === MEDITERRANEAN_GALLERY_ID
    ? .7
    : exhibit.scene.mediaMounts.length > 0
    ? .42
    : Math.min(1.55, backing.size.height - .48);
  const specs = [museumTextureDimensionsForPlane(
    interpretationWidth,
    interpretationHeight,
    hallId === MEDITERRANEAN_GALLERY_ID
      ? MUSEUM_TEXTURE_SPECS.mediterraneanNameStrip
      : MUSEUM_TEXTURE_SPECS.contemporaryNameStrip,
  )];
  if (hallId === MEDITERRANEAN_GALLERY_ID) {
    specs.push(museumTextureDimensionsForPlane(
      Math.min(backing.size.width - .34, 2.25),
      .64,
      MUSEUM_TEXTURE_SPECS.mediterraneanBackLabel,
    ));
  }
  return specs;
};

const generatedHallSpecs = (hallId: MuseumHallId): readonly MuseumDecodedTextureSpec[] => {
  const definition = MUSEUM_WORLD_DEFINITIONS.find(({id}) => id === hallId);
  if (!definition) throw new Error(`Museum texture estimate cannot resolve hall ${hallId}.`);
  if (hallId === 'ancient-greek') {
    const orientation = definition.layout.furnishings.find(({kind}) => kind === 'orientation-plinth');
    if (!orientation) throw new Error('Museum texture estimate cannot resolve the Ancient orientation plinth.');
    return [
      ...Array.from(
        {length: MUSEUM_TEXTURE_SPECS.ancientGallerySignCount},
        () => MUSEUM_TEXTURE_SPECS.plaque,
      ),
      museumTextureDimensionsForPlane(
        orientation.size.width - .34,
        .74,
        MUSEUM_TEXTURE_SPECS.ancientOrientationPlinth,
      ),
      MUSEUM_TEXTURE_SPECS.visitorMapKiosk,
    ];
  }
  const signs = (museumHallHasPermanentSignFaces(hallId)
    ? []
    : definition.layout.signs ?? []).flatMap((sign) => {
    const referenceWidth = hallId === MEDITERRANEAN_GALLERY_ID
      ? 600
      : MUSEUM_TEXTURE_SPECS.contemporarySignWidth;
    const reference = {
      width: referenceWidth,
      height: Math.round(referenceWidth * sign.height / sign.width),
      mipmaps: true,
    };
    const spec = museumTextureDimensionsForPlane(sign.width, sign.height, reference);
    return [spec];
  });
  return signs;
};

const generatedSupplementalSpecs = (
  definition: (typeof MUSEUM_WORLD_DEFINITIONS)[number],
  renderedAssetIds: ReadonlySet<string>,
): readonly MuseumDecodedTextureSpec[] => (definition.layout.supplementalExhibits ?? [])
  .filter(({assetId}) => renderedAssetIds.has(assetId))
  .map(({label}) => museumTextureDimensionsForPlane(
    label.width,
    label.height,
    MUSEUM_TEXTURE_SPECS.platoSupplementalLabel,
  ));

const MEDITERRANEAN_ORIENTATION_ASSET_IDS = [
  'plato-school-of-athens',
] as const;

/**
 * Conservative GPU allocation for one lazy hall subtree. Entry-resident mode
 * uses the doorway-gated entry asset set, including every exhibit touched by
 * that set; active mode includes the complete hall.
 */
export const estimateMuseumHallTextureResidency = (
  hallId: MuseumHallId,
  mode: MuseumHallTextureMode,
  entryEntranceId?: string | null,
  originalFirstRoomFloor = isMuseumOriginalFirstRoomFloorEnabled(),
  coherentFloors = isMuseumCoherentPilotEnabled(),
): MuseumHallTextureEstimate => {
  const definition = MUSEUM_WORLD_DEFINITIONS.find(({id}) => id === hallId);
  if (!definition) throw new Error(`Museum texture estimate cannot resolve hall ${hallId}.`);
  const entryExhibitIds = new Set(entryEntranceId === null
    ? []
    : entryEntranceId === undefined
      ? Object.values(definition.prefetch.entryExhibitIdsByEntrance).flat()
      : definition.prefetch.entryExhibitIdsByEntrance[entryEntranceId] ?? []);
  const entrySceneAssetIds = new Set(entryEntranceId === null
    ? []
    : entryEntranceId === undefined
      ? definition.prefetch.entrySceneAssetIds
      : definition.prefetch.entrySceneAssetIdsByEntrance?.[entryEntranceId] ?? []);
  const exhibits = mode === 'active'
    ? definition.layout.exhibits
    : definition.layout.exhibits.filter(({id}) => entryExhibitIds.has(id));
  const supplementalAssetIds = mode === 'active'
    ? (definition.layout.supplementalExhibits ?? []).map(({assetId}) => assetId)
    : (definition.layout.supplementalExhibits ?? [])
        .filter(({assetId}) => entrySceneAssetIds.has(assetId))
        .map(({assetId}) => assetId);
  const sceneAssetIds = [...new Set([
    ...exhibits.flatMap(({scene}) => scene.mediaMounts.map(({assetId}) => assetId)),
    ...supplementalAssetIds,
  ])];
  const sceneBytes = sceneAssetIds.reduce((sum, assetId) => sum + sceneAssetBytes(assetId), 0);
  const surfacePilotBytes = coherentFloors && MUSEUM_COHERENT_PILOT_HALL_IDS.some(id => id === hallId)
    ? definition.layout.spatialCells.reduce((sum, cell) =>
      sum + decodedTextureBytes(museumCoherentFloorTextureSpec(cell)) + reflectionBytes, 0)
    : museumHallHasSurfacePilot(hallId)
    ? definition.layout.spatialCells.reduce((sum, cell) => sum + decodedTextureBytes(
      originalFirstRoomFloor && cell.id === MUSEUM_ORIGINAL_FIRST_ROOM_ID
        ? MUSEUM_TEXTURE_SPECS.surfacePilotOriginalFirstRoomFloor
        : MUSEUM_TEXTURE_SPECS.surfacePilotGalleryFloor,
    ), 0)
    : 0;
  const lighting = coherentFloors && lightingIndex.halls[hallId as keyof typeof lightingIndex.halls];
  // Conservatively reserve the active room's foreign wall maps even when
  // their owner is separately admitted. The runtime shares that allocation.
  const boundaryBytes = lighting && mode === 'active' ? museumSharedWallOwners(hallId).reduce((sum, id) =>
    sum + lightingIndex.halls[id as keyof typeof lightingIndex.halls].walls + plasterBytes, 0) : 0;
  const architectureBytes = lighting ? lighting.walls + lighting.structures + 128 * 128 * 4
    + plasterBytes + boundaryBytes : 0;
  const generatedBytes = sumSpecs([
    ...generatedHallSpecs(hallId),
    ...exhibits.flatMap((exhibit) => generatedSpecsForExhibit(hallId, exhibit)),
    ...generatedSupplementalSpecs(definition, new Set(supplementalAssetIds)),
  ]) + (coherentFloors ? (definition.layout.supplementalExhibits ?? [])
    .filter(({assetId}) => supplementalAssetIds.includes(assetId))
    .reduce((sum, exhibit) => sum + (supplementalAtlasBytes.get(exhibit.id) ?? 0), 0) : 0);
  const totalBytes = sceneBytes + generatedBytes + surfacePilotBytes + architectureBytes;
  return {
    hallId,
    mode,
    exhibitCount: exhibits.length,
    sceneAssetCount: sceneAssetIds.length,
    sceneBytes,
    generatedBytes,
    architectureBytes,
    surfacePilotBytes,
    totalBytes,
    totalMiB: bytesToMiB(totalBytes),
  };
};

export const MUSEUM_PERSISTENT_TEXTURE_ESTIMATE = persistentTextureEstimate();

// The entrance shell remains mounted. Its detailed floor, walls and kiosk
// faces release their textures only where the portals rule out a sightline.
export function museumEntranceTexturesResident(activeNodeId?: string) {
  return !isMuseumCoherentPilotEnabled() || museumEntranceMayBeVisible(activeNodeId);
}

export function museumKioskScreenTexturesResident(activeNodeId?: string) {
  return !isMuseumCoherentPilotEnabled() || museumKioskScreenMayBeVisible(activeNodeId);
}

// From Gallery 02 the first two lintels also mask the roof (the sightline
// through the 3.2 m door cannot reach the 9.8 m spring) and the desk lies
// farther off axis than the kiosk. Keep both through Gallery 01 for returns.
export function museumAtriumDetailsResident(activeNodeId?: string) {
  return museumCollectionStudy() && museumKioskScreenMayBeVisible(activeNodeId);
}
const hangingBytes = decodedTextureBytes(MUSEUM_TEXTURE_SPECS.galleryWeave) / 4; // one shared R8 pattern sheet
const atriumDetailBytes = decodedTextureBytes(MUSEUM_TEXTURE_SPECS.receptionPrint) / 4 // R8
  + decodedTextureBytes(MUSEUM_TEXTURE_SPECS.atriumClouds) / 2; // RG8

// Keep the building-wide allowance for content that can outlive a crossing.
// The optional doorway set only lives at this node, so it can use the
// difference without making the retained gallery depend on the next exit.
export function museumUnusedGateBytes(activeNodeId: string) {
  const estimate = MUSEUM_PERSISTENT_TEXTURE_ESTIMATE;
  const gates = readinessGateCounts.get(activeNodeId) ?? estimate.maximumSimultaneousReadinessGates;
  return (estimate.maximumSimultaneousReadinessGates - gates) * estimate.readinessGateBytes;
}

export function museumPersistentTextureBytes(activeNodeId?: string) {
  const estimate = MUSEUM_PERSISTENT_TEXTURE_ESTIMATE;
  const kiosk = !museumKioskScreenTexturesResident(activeNodeId) ? 0
    : museumCollectionStudy() && activeNodeId && activeNodeId !== MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId
    ? decodedTextureBytes(MUSEUM_TEXTURE_SPECS.visitorMapAcrossDoor) : estimate.visitorMapKioskBytes;
  return estimate.totalBytes
    + (museumCollectionStudy() ? museumPeopleTextureBytes(activeNodeId) : 0)
    + (museumCollectionStudy() ? hangingBytes : 0)
    // The selector faces the rotunda. Only the R8 valance stays resident inside.
    + (activeNodeId === auditoriumId || activeNodeId === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId
      ? decodedTextureBytes(MUSEUM_TEXTURE_SPECS.auditoriumVelvet) / 4 : 0)
    + (museumCollectionStudy() && (!activeNodeId || activeNodeId === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId)
      ? decodedTextureBytes(MUSEUM_TEXTURE_SPECS.auditoriumScreen) : 0)
    + (museumAtriumDetailsResident(activeNodeId) ? atriumDetailBytes + decodedTextureBytes(
      activeNodeId && activeNodeId !== MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId
        ? MUSEUM_TEXTURE_SPECS.bookshopAcrossDoor : MUSEUM_TEXTURE_SPECS.bookshopPrint,
    ) / 4 : 0)
    + (museumCollectionStudy() && museumEntranceTexturesResident(activeNodeId)
      ? decodedTextureBytes(MUSEUM_TEXTURE_SPECS.orientationPrint) / 4 : 0)
    + (isMuseumCoherentPilotEnabled() ? decodedTextureBytes({width: 512, height: 512, mipmaps: false}) : 0)
    // The freestanding introduction leaves the scene with the entrance floor
    // when both first-band apertures are behind solid walls.
    - (museumEntranceTexturesResident(activeNodeId) ? 0 : estimate.surfacePilotBytes
      + estimate.grandEntranceOrientationSceneBytes + estimate.grandEntranceOrientationCanvasBytes)
    - estimate.visitorMapKioskBytes + kiosk;
}

export const MUSEUM_DECODED_TEXTURE_BUDGET_BYTES = textureBudgetBytes;
export const MUSEUM_DECODED_TEXTURE_BUDGET_MIB =
  MUSEUM_BUILDING_MANIFEST.residencyPolicy.decodedTextureBudgetMiB;

/** Leaves deterministic headroom for renderer internals and short-lived decode overlap. */
export const MUSEUM_DECODED_TEXTURE_ADMISSION_BYTES = 92 * 1024 * 1024;

/** Keep the guaranteed doorway set. Spend remaining capacity on the actual
 * displays facing the opening and those closest to a visitor walking in.
 * Charge the same image, fallback, label and lighting costs as a full visit. */
export function planMuseumDoorwayDetail(
  definition: MuseumHallDefinition, entranceId: string, available: number, unusedGateBytes = 0,
) {
  const {prefetch, layout} = definition;
  const entrance = definition.entrances.find(e => e.id === entranceId);
  if (!entrance) return;
  const primary = new Set<MuseumExhibitId>(prefetch.entryExhibitIdsByEntrance[entranceId]);
  const media = new Set<MuseumAssetId>(prefetch.entrySceneAssetIdsByEntrance?.[entranceId]);
  const {position, inwardNormal} = entrance;
  const rank = (item: {position: {x: number; z: number}; rotationY: number}) => {
    const dx = item.position.x - position.x, dz = item.position.z - position.z;
    const lateral = Math.abs(dx * inwardNormal.z - dz * inwardNormal.x);
    const back = dx * Math.sin(item.rotationY) + dz * Math.cos(item.rotationY) > 0;
    return Math.hypot(dx, dz) + lateral * .6 + (back ? 4 : 0);
  };
  const candidates = [
    ...layout.exhibits.filter(e => !primary.has(e.id)).map(e => ({
      rank: rank(e), id: e.id, assets: e.scene.mediaMounts.map(m => m.assetId),
      bytes: sumSpecs(generatedSpecsForExhibit(definition.id, e)),
    })),
    ...(layout.supplementalExhibits ?? []).filter(e => !media.has(e.assetId)).map(e => ({
      rank: rank(e), id: undefined, assets: [e.assetId],
      bytes: decodedTextureBytes(museumTextureDimensionsForPlane(e.label.width, e.label.height, MUSEUM_TEXTURE_SPECS.platoSupplementalLabel))
        + (supplementalAtlasBytes.get(e.id) ?? 0),
    })),
  ].sort((a, b) => a.rank - b.rank);
  let bytes = 0;
  function add(item: typeof candidates[number], limit: number) {
    const cost = item.assets.reduce((sum, id) => sum + (media.has(id) ? 0 : sceneAssetBytes(id)), item.bytes);
    if (bytes + cost > limit) return false;
    bytes += cost;
    if (item.id) primary.add(item.id);
    for (const id of item.assets) media.add(id);
    return true;
  }
  // Fill the normal set first. Otherwise a newly affordable large painting
  // can displace several smaller ones that were already sharp on approach.
  const skipped: typeof candidates = [];
  for (const item of candidates) {
    if (!add(item, available) && unusedGateBytes > 0) skipped.push(item);
  }
  for (const item of skipped) add(item, available + unusedGateBytes);
  return {hallId: definition.id, primary: [...primary], media: [...media], bytes};
}

export type MuseumDoorwayDetail = NonNullable<ReturnType<typeof planMuseumDoorwayDetail>>;
