import {adjacentGallerySigns} from '../../data/museum/museumGallerySigns';
import {museumCollectionStudy, museumSharedWallOwners} from '../../data/museum/museumCoherentPilot';
import {MUSEUM_PERMANENT_STRUCTURAL_HALLS} from '../../data/museum/museumBuildingRuntime';
import {museumHallHasPermanentSignFaces} from '../../data/museum/museumStructuralResidency';
import {ContemporaryHallArchitecture} from './ContemporaryHallArchitecture';
import {ContemporaryHallBaseLighting} from './ContemporaryHallLighting';
import {MediterraneanOrientationStructure} from './MediterraneanOrientationStructure';
import {MuseumHallSpatialRoot} from './MuseumHallSpatialRoot';
import {MuseumPrimaryExhibitStructures} from './MuseumPrimaryExhibitStructure';
import {MuseumDistantArt} from './MuseumDistantArt';
import type {MuseumSceneGesture} from './museumRuntime';

const MEDITERRANEAN_GALLERY_ID = 'mediterranean-beginnings-classical';
const structures = MUSEUM_PERMANENT_STRUCTURAL_HALLS.map(hall => ({
  ...hall, portalIds: new Set(hall.ownedPortalIds),
}));

/**
 * Every canonical hall's authored physical truth lives outside lazy content
 * registration. Nothing in this subtree imports scene media or interactions.
 */
export function MuseumPermanentHallStructure({
  activeHallId,
  surfaceResidentHallIds,
  shadowKeyReserved,
  shadowsEnabled,
  onSceneGesture,
}: {
  activeHallId: string;
  surfaceResidentHallIds: readonly string[];
  shadowKeyReserved: boolean;
  shadowsEnabled: boolean;
  onSceneGesture: MuseumSceneGesture;
}) {
  // A boundary can face the current room while its physical owner has
  // no admitted exhibits. Keep only its wall finish in that case.
  const wallOwners = !shadowKeyReserved && surfaceResidentHallIds.includes(activeHallId)
    ? museumSharedWallOwners(activeHallId) : [];
  return <group userData={{museumStructuralResidency: 'permanent-world'}}>
    {structures.map((hall) => {
      // Circulation nodes may keep the logical hall's light for a stable seam,
      // but a node with its own architectural key must be the sole shadow owner.
      const ownsShadowKey = hall.hallId === activeHallId && !shadowKeyReserved;
      const {minX, maxX, minZ, maxZ} = hall.definition.layout.bounds;
      const shadowExtent = Math.ceil(Math.hypot(
        Math.max(Math.abs(minX), Math.abs(maxX)),
        Math.max(Math.abs(minZ), Math.abs(maxZ)),
      )) + 2;
      return <MuseumHallSpatialRoot key={hall.hallId} definition={hall.definition}>
        <group userData={{museumStructuralResidencyHallId: hall.hallId}}>
          {museumCollectionStudy() && <MuseumDistantArt definition={hall.definition}/>}
          <ContemporaryHallArchitecture
            definition={hall.definition}
            surfaceTexturesResident={surfaceResidentHallIds.includes(hall.hallId)}
            sharedWallResident={wallOwners.includes(hall.hallId)}
            adjacent={adjacentGallerySigns(activeHallId, hall.hallId)}
            architectureWalls={hall.definition.architectureWalls}
            ownedPortalIds={hall.portalIds}
            includeSignFaces={museumHallHasPermanentSignFaces(hall.hallId)}
            onSceneGesture={onSceneGesture}
          />
          <MuseumPrimaryExhibitStructures
            definition={hall.definition}
            surfaceTexturesResident={surfaceResidentHallIds.includes(hall.hallId)}
            shadowed={shadowsEnabled && ownsShadowKey}
          />
          {/* The atrium has one complete freestanding display, owned by the entrance node. */}
          {hall.hallId === MEDITERRANEAN_GALLERY_ID && !museumCollectionStudy()
            && <MediterraneanOrientationStructure/>}
          {ownsShadowKey
            && <ContemporaryHallBaseLighting
              lighting={hall.definition.layout.lighting}
              shadowsEnabled={shadowsEnabled}
              shadowExtent={shadowExtent}
            />}
        </group>
      </MuseumHallSpatialRoot>;
    })}
  </group>;
}
