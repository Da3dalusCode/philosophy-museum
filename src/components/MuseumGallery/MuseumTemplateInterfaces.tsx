import {isCrosscutSlot} from '../../data/museum/museumCrosscut';
import {museumCollectionStudy} from './gallery02LampStudy';
import type {MuseumHallDefinition} from '../../data/museum/museumWorldTypes';

const THRESHOLD_LIGHT = '#fff1d5';

/**
 * Renders the standard threshold-light interface resolved by the hall-template
 * compiler. Inactive manifest slots deliberately have no luminous invitation.
 */
export function MuseumTemplateInterfaces({definition, ownedPortalIds}: {
  definition: MuseumHallDefinition;
  ownedPortalIds?: ReadonlySet<string>;
}) {
  const activePortals = definition.resolvedTemplate.portalInterfaces.filter(
    ({active, manifestSlotId}) =>
      active && (!ownedPortalIds || ownedPortalIds.has(manifestSlotId))
      && !(museumCollectionStudy() && isCrosscutSlot(definition.physicalNodeId, manifestSlotId)),
  );
  return <group userData={{museumTemplateId: definition.resolvedTemplate.templateId}}>
    {activePortals.map((portal) => {
      const {position, width, depth} = portal.thresholdLightAnchor;
      const normalRunsAlongX = Math.abs(portal.inwardNormal.x) > .5;
      return <mesh
        key={portal.manifestSlotId}
        position={[position.x, position.y, position.z]}
        userData={{
          museumTemplatePortalId: portal.templateSlotId,
          museumManifestSlotId: portal.manifestSlotId,
          museumThresholdLight: true,
          museumStructuralId: `threshold-light:${definition.id}:${portal.manifestSlotId}`,
        }}
      >
        <boxGeometry args={normalRunsAlongX ? [depth, .045, width] : [width, .045, depth]}/>
        <meshStandardMaterial
          color="#decfb5"
          emissive={THRESHOLD_LIGHT}
          emissiveIntensity={1.15}
          roughness={.62}
        />
      </mesh>;
    })}
  </group>;
}
