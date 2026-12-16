import type {ComponentType} from 'react';
import {getMuseumAsset, museumAssetUrl} from '../../data/museum/museumAssets';
import {MUSEUM_WORLD_DEFINITIONS} from '../../data/museum/museumWorldDefinitions';
import type {
  MuseumExhibitRef,
  MuseumHallDefinition,
  MuseumSupplementalExhibitRef,
} from '../../data/museum/museumWorldTypes';
import {MUSEUM_CANONICAL_HALL_IDS} from '../../data/museum/museumCanonicalProgram';
import type {MuseumPublicHallId} from '../../data/museumCatalog';
import type {MuseumDoorwayDetail} from '../../data/museum/museumTextureBudget';
import {warmMuseumSceneImage} from './museumSceneImages';
import type {MuseumSceneGesture} from './museumRuntime';

export type MuseumHallContentProps = {
  definition: MuseumHallDefinition;
  active: boolean;
  entryEntranceId?: string;
  detail?: MuseumDoorwayDetail;
  nearby?: MuseumExhibitRef;
  nearbySupplemental?: MuseumSupplementalExhibitRef;
  visitorMapNearby: boolean;
  onSelectExhibit: (exhibit: MuseumExhibitRef) => void;
  onSelectSupplementalExhibit: (exhibit: MuseumSupplementalExhibitRef) => void;
  onSelectVisitorMap: () => void;
  onSceneGesture: MuseumSceneGesture;
};

export type MuseumHallRegistration = {
  definition: MuseumHallDefinition;
  loadContent: () => Promise<{default: ComponentType<MuseumHallContentProps>}>;
};

const canonicalContentLoader: MuseumHallRegistration['loadContent'] = () =>
  import('./CanonicalMuseumHallScene').then(({CanonicalMuseumHallContent}) => ({
    default: CanonicalMuseumHallContent,
  }));

const contentLoaders = Object.fromEntries(
  MUSEUM_CANONICAL_HALL_IDS.map((hallId) => [hallId, canonicalContentLoader]),
) as Record<MuseumPublicHallId, MuseumHallRegistration['loadContent']>;

const contentPromises = new Map<MuseumPublicHallId, Promise<{default: ComponentType<MuseumHallContentProps>}>>();

export const MUSEUM_WORLD_REGISTRY = MUSEUM_WORLD_DEFINITIONS.map((definition) => ({
  definition,
  loadContent: contentLoaders[definition.id as MuseumPublicHallId],
})) satisfies readonly MuseumHallRegistration[];

export const getMuseumHallRegistration = (hallId: MuseumPublicHallId): MuseumHallRegistration | undefined =>
  MUSEUM_WORLD_REGISTRY.find(({definition}) => definition.id === hallId);

export const loadMuseumHallContent = (
  hallId: MuseumPublicHallId,
): Promise<{default: ComponentType<MuseumHallContentProps>}> | undefined => {
  const registration = getMuseumHallRegistration(hallId);
  if (!registration) return undefined;
  const existing = contentPromises.get(hallId);
  if (existing) return existing;
  const promise = registration.loadContent().catch((error) => {
    contentPromises.delete(hallId);
    throw error;
  });
  contentPromises.set(hallId, promise);
  return promise;
};

const preloadSceneAsset = (assetId: Parameters<typeof getMuseumAsset>[0]): Promise<void> => {
  const scene = getMuseumAsset(assetId).variants.scene;
  return warmMuseumSceneImage(museumAssetUrl(scene), scene.width, scene.height);
};

/** Load adjacent code and only the media visible from the specifically approached entrance. */
export const prefetchMuseumHallEntry = async (
  hallId: MuseumPublicHallId,
  entranceId?: string,
): Promise<void> => {
  const registration = getMuseumHallRegistration(hallId);
  const content = loadMuseumHallContent(hallId);
  if (!registration || !content) throw new Error(`Museum hall ${hallId} is not registered.`);
  // Scene media has a documented in-world fallback, so a single image must not
  // turn a code-ready doorway into a permanent barrier.
  const assetIds = entranceId === undefined
    ? registration.definition.prefetch.entrySceneAssetIds
    : registration.definition.prefetch.entrySceneAssetIdsByEntrance?.[entranceId] ?? [];
  const entryMedia = Promise.allSettled(assetIds.map(preloadSceneAsset));
  await Promise.all([content, entryMedia]);
};

/** Continue warming the remaining local scene media without gating the doorway. */
export const prefetchMuseumHallRemainder = async (hallId: MuseumPublicHallId): Promise<void> => {
  const registration = getMuseumHallRegistration(hallId);
  if (!registration) throw new Error(`Museum hall ${hallId} is not registered.`);
  await Promise.all(registration.definition.prefetch.sceneAssetIds.map(preloadSceneAsset));
};

export const prefetchMuseumHallContent = loadMuseumHallContent;
