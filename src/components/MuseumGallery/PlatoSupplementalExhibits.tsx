import {MuseumRetainedInstallation} from './MuseumContentRetention';
import {MuseumInteractionMaterial} from './MuseumInteractionMaterial';
import type {ThreeEvent} from '@react-three/fiber';
import type {
  MuseumSupplementalExhibitId,
  MuseumSupplementalExhibitLayout,
} from '../../data/museum/museumWorldTypes';
import {
  getPlatoSupplementalExhibit,
  PLATO_SUPPLEMENTAL_BACKING_WIDTH,
} from '../../data/museum/platoSupplementalExhibits';
import {MEDITERRANEAN_PALETTE} from '../../data/museum/mediterraneanGalleryCuration';
import {
  MUSEUM_CANONICAL_EXHIBIT_BACKING_MATERIAL,
  MUSEUM_CANONICAL_EXHIBIT_PLINTH_GEOMETRY,
  MUSEUM_CANONICAL_EXHIBIT_PLINTH_MATERIAL,
} from '../../data/museum/museumArchitectureMaterials';
import {MuseumSceneMedia} from './MuseumSceneMedia';
import {useSupplementalPlaqueTexture} from './supplementalPlaqueContract';
import {hasMuseumCoherentSupplementalAssembly, MuseumCoherentSupplementalAssembly} from './MuseumCoherentSupplementalAssembly';

const GALLERY_FRAME_BRONZE = '#675039';

function ExhibitLabel({layout}: {layout: MuseumSupplementalExhibitLayout}) {
  const record = getPlatoSupplementalExhibit(layout.id);
  const texture = useSupplementalPlaqueTexture(record, layout);
  return <group position={layout.label.position}>
    {!hasMuseumCoherentSupplementalAssembly(layout.id) && <mesh position={[0, 0, -.04]}>
      <boxGeometry args={[layout.label.width + .14, layout.label.height + .12, .09]}/>
      <meshStandardMaterial color={MEDITERRANEAN_PALETTE.ink} roughness={.58} metalness={.12}/>
    </mesh>}
    <mesh position={[0, 0, .012]}>
      <planeGeometry args={[layout.label.width, layout.label.height]}/>
      <meshBasicMaterial map={texture} toneMapped={false}/>
    </mesh>
  </group>;
}

function CaveArchitecture() {
  return <group>
    <mesh position={[0, 2.28, -.58]}>
      <boxGeometry args={[PLATO_SUPPLEMENTAL_BACKING_WIDTH, 4.5, .2]}/>
      <meshStandardMaterial {...MUSEUM_CANONICAL_EXHIBIT_BACKING_MATERIAL}/>
    </mesh>
    {[-2.18, 2.18].map((x) => <mesh key={x} position={[x, 2.18, -.32]}>
      <boxGeometry args={[.28, 3.82, .42]}/>
      <meshStandardMaterial color={MEDITERRANEAN_PALETTE.ink} roughness={.82}/>
    </mesh>)}
    <mesh position={[0, 3.56, -.31]}>
      <boxGeometry args={[4.62, .18, .43]}/>
      <meshStandardMaterial color={MEDITERRANEAN_PALETTE.ink} roughness={.82}/>
    </mesh>
  </group>;
}

function RepublicArchitecture() {
  return <group>
    <mesh position={[0, 2.28, -.58]}>
      <boxGeometry args={[PLATO_SUPPLEMENTAL_BACKING_WIDTH, 4.5, .2]}/>
      <meshStandardMaterial {...MUSEUM_CANONICAL_EXHIBIT_BACKING_MATERIAL}/>
    </mesh>
  </group>;
}

function SupplementalInstallation({layout, nearby}: {
  layout: MuseumSupplementalExhibitLayout;
  nearby: boolean;
}) {
  const plinth = MUSEUM_CANONICAL_EXHIBIT_PLINTH_GEOMETRY;
  const structuralRearZ = -.58 - .2 / 2;
  return <group userData={{
    supplementalExhibitId: layout.id,
    parentExhibitId: layout.parentExhibitId,
    museumStatus: 'supplemental-work',
  }}>
    {hasMuseumCoherentSupplementalAssembly(layout.id)
      ? <MuseumCoherentSupplementalAssembly layout={layout} ink={MEDITERRANEAN_PALETTE.ink}/>
      : layout.installationKind === 'cave-ascent'
      ? <CaveArchitecture/>
      : <RepublicArchitecture/>}
    <MuseumSceneMedia mount={layout.mediaMount} label={layout.label} nearby={nearby} accent={GALLERY_FRAME_BRONZE}/>
    <ExhibitLabel layout={layout}/>
    {!hasMuseumCoherentSupplementalAssembly(layout.id) && <mesh position={[0, plinth.height / 2, structuralRearZ + plinth.largeDepth / 2]}>
      <boxGeometry args={[
        PLATO_SUPPLEMENTAL_BACKING_WIDTH + plinth.sideOverhang * 2,
        plinth.height,
        plinth.largeDepth,
      ]}/>
      <meshStandardMaterial {...MUSEUM_CANONICAL_EXHIBIT_PLINTH_MATERIAL}/>
    </mesh>}
    <mesh position={[0, layout.footprint.height / 2, 0]} userData={{interactionForSupplemental: layout.id}}>
      <boxGeometry args={[layout.footprint.width, layout.footprint.height, layout.footprint.depth]}/>
      <MuseumInteractionMaterial/>
    </mesh>
  </group>;
}

export function PlatoSupplementalExhibits({
  layouts,
  nearbyId,
  onSelect,
}: {
  layouts: readonly MuseumSupplementalExhibitLayout[];
  nearbyId?: MuseumSupplementalExhibitId;
  onSelect: (id: MuseumSupplementalExhibitId) => void;
}) {
  return <group userData={{supplementalCollection: 'plato-work-exhibits-v1'}}>
    {layouts.map((layout) => {
      const activate = (event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        if (event.delta <= 7) onSelect(layout.id);
      };
      return <MuseumRetainedInstallation kind="supplemental" contentId={layout.assetId}
        key={layout.id}
        position={[layout.position.x, 0, layout.position.z]}
        rotation={[0, layout.rotationY, 0]}
        onClick={activate}
      >
        <SupplementalInstallation layout={layout} nearby={nearbyId === layout.id}/>
      </MuseumRetainedInstallation>;
    })}
  </group>;
}

