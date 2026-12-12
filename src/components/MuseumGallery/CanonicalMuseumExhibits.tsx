import {memo, useMemo} from 'react';
import {MuseumRetainedInstallation} from './MuseumContentRetention';
import {MuseumInteractionMaterial} from './MuseumInteractionMaterial';
import type {ThreeEvent} from '@react-three/fiber';
import type {MuseumExhibitLayout, MuseumHallDefinition, MuseumSceneVolume} from '../../data/museum/museumWorldTypes';
import {
  MUSEUM_GALLERY_02_EXHIBIT_BACKING_MATERIAL,
  MUSEUM_GALLERY_02_EXHIBIT_PLINTH_MATERIAL,
} from '../../data/museum/museumArchitectureMaterials';
import {
  MEDITERRANEAN_EXHIBIT_CURATION,
  MEDITERRANEAN_GALLERY_ID,
  MEDITERRANEAN_PALETTE,
  MEDITERRANEAN_ROOM_ACCENTS,
  type MediterraneanExhibitCuration,
  type MediterraneanExhibitId,
} from '../../data/museum/mediterraneanGalleryCuration';
import type {MuseumExhibitId} from '../../data/museumCatalog';
import {
  RENAISSANCE_EXHIBIT_CURATION,
  RENAISSANCE_GALLERY_ID,
  RENAISSANCE_PALETTE,
  RENAISSANCE_ROOM_ACCENTS,
  type RenaissanceExhibitCuration,
  type RenaissancePrimaryExhibitId,
} from '../../data/museum/renaissanceGalleryCuration';
import {MuseumPrimaryExhibitStructure} from './MuseumPrimaryExhibitStructure';
import {MuseumBakedFramePart} from './MuseumBakedFramePart';
import {isMuseumCoherentPilotEnabled} from '../../data/museum/museumCoherentPilot';
import {
  museumMediterraneanBackAccentLightingId,
  museumMediterraneanFinishedBackGeometry,
  museumRenaissanceBackAccentLightingId,
  museumRenaissanceFinishedBackGeometry,
} from '../../data/museum/museumInstallationDetailGeometry';
import {MUSEUM_TEXTURE_SPECS, museumTextureDimensionsForPlane} from '../../data/museum/museumTexturePolicy';
import {MuseumSceneMedia} from './MuseumSceneMedia';
import {usePlaqueTexture} from './plaqueTextures';
import {
  museumHallUsesPrimaryEmphasis,
  resolvePrimaryPlaqueConfiguration,
  type PrimaryPlaqueConfiguration,
} from './primaryPlaqueContract';

const ACCENTS = ['#8d6947', '#4f7480', '#755f88', '#897241', '#546f67', '#825861', '#556f8a', '#8b654b', '#657153'];

function Gallery02SurfaceMaterial({kind}: {
  kind: 'backing' | 'plinth';
}) {
  return <meshStandardMaterial {...(kind === 'backing'
    ? MUSEUM_GALLERY_02_EXHIBIT_BACKING_MATERIAL
    : MUSEUM_GALLERY_02_EXHIBIT_PLINTH_MATERIAL)}/>;
}

function Box({volume, color, roughness = .9, metalness, gallery02Surface, lightingId}: {
  volume: MuseumSceneVolume;
  color: string;
  roughness?: number;
  metalness?: number;
  gallery02Surface?: boolean;
  lightingId?: string;
}) {
  if (lightingId && !gallery02Surface) return <MuseumBakedFramePart
    mountId={lightingId}
    position={[volume.center.x, volume.center.y, volume.center.z]}
    size={[volume.size.width, volume.size.height, volume.size.depth]}
    color={color}
    roughness={roughness}
    metalness={metalness ?? (volume.role === 'concept-object' ? .34 : .03)}
  />;
  return <mesh position={[volume.center.x, volume.center.y, volume.center.z]}>
    <boxGeometry args={[volume.size.width, volume.size.height, volume.size.depth]}/>
    {gallery02Surface
      ? <Gallery02SurfaceMaterial kind={volume.id.endsWith('-plinth') ? 'plinth' : 'backing'}/>
      : <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={metalness ?? (volume.role === 'concept-object' ? .34 : .03)}
      />}
  </mesh>;
}

function InterpretationFace({hallId, layout, plaque, accent}: {
  hallId: string;
  layout: MuseumExhibitLayout;
  plaque: PrimaryPlaqueConfiguration;
  accent: string;
}) {
  const backing = layout.scene.objectBounds.find(({id}) => id.endsWith('-backing'))!;
  const hasMedia = layout.scene.mediaMounts.length > 0;
  const width = plaque.physicalWidth;
  const height = plaque.physicalHeight;
  const centerY = hasMedia
    ? backing.center.y + backing.size.height / 2 - .28
    : backing.center.y;
  const texture = usePlaqueTexture({...plaque, accent});
  return <group position={[0, centerY, backing.center.z + backing.size.depth / 2 + .012]}>
    <MuseumBakedFramePart
      mountId={`primary-object:${hallId}:${layout.id}:plaque`}
      position={[0, 0, -.035]}
      lightingPosition={[0, centerY, backing.center.z + backing.size.depth / 2 + .012 - .035]}
      size={[width + .12, height + .1, .07]}
      color={plaque.theme === 'mediterranean' ? accent : plaque.renaissance ? RENAISSANCE_PALETTE.walnutEdge : '#202324'}
      roughness={.62}
      metalness={0}
    />
    <mesh position={[0, 0, .005]}><planeGeometry args={[width, height]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>
  </group>;
}

function MediterraneanFinishedBack({backing, groupLabel, accent, lightingId}: {
  backing: MuseumSceneVolume;
  groupLabel: string;
  accent: string;
  lightingId: string;
}) {
  const {width, height, position, rotationY, accent: accentBox} = museumMediterraneanFinishedBackGeometry(backing);
  const textureSize = museumTextureDimensionsForPlane(
    width,
    height,
    MUSEUM_TEXTURE_SPECS.mediterraneanBackLabel,
  );
  const texture = usePlaqueTexture({
    title: groupLabel,
    kicker: 'Gallery 01 · paired inquiry',
    subtitle: 'Turn around for the question and source image.',
    accent: MEDITERRANEAN_PALETTE.aegean,
    width: textureSize.width,
    height: textureSize.height,
    theme: 'mediterranean',
  });
  return <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, 0, .012]}>
      <planeGeometry args={[width, height]}/>
      <meshBasicMaterial map={texture} toneMapped={false}/>
    </mesh>
    <MuseumBakedFramePart mountId={lightingId} {...accentBox} color={accent} roughness={.48} metalness={.18}/>
  </group>;
}

function RenaissanceFinishedBack({backing, accent, lightingId}: {
  backing: MuseumSceneVolume;
  accent: string;
  lightingId: string;
}) {
  const {width, height, position, rotationY, accent: accentBox} = museumRenaissanceFinishedBackGeometry(backing);
  return <group position={position} rotation={[0, rotationY, 0]}>
    <mesh>
      <planeGeometry args={[width, height]}/>
      <Gallery02SurfaceMaterial kind="backing"/>
    </mesh>
    <MuseumBakedFramePart mountId={lightingId} {...accentBox} color={accent} roughness={.48} metalness={.32}/>
  </group>;
}

const Installation = memo(function Installation({definition, layout, plaque, accent, nearby, curation, renaissanceCuration, primaryEmphasis, includeStructure}: {
  definition: MuseumHallDefinition;
  layout: MuseumExhibitLayout;
  plaque: PrimaryPlaqueConfiguration;
  accent: string;
  nearby: boolean;
  curation?: MediterraneanExhibitCuration;
  renaissanceCuration?: RenaissanceExhibitCuration;
  primaryEmphasis: boolean;
  includeStructure: boolean;
}) {
  const backing = layout.scene.objectBounds.find(({id}) => id.endsWith('-backing'))!;
  const motif = layout.scene.objectBounds.find(({id}) => id.endsWith('-concept'))!;
  const interaction = layout.scene.interactionBounds;
  const canonicalConstruction = Boolean(curation || renaissanceCuration || primaryEmphasis);
  // The generic concept volume is not an artwork. Keep the hitbox and
  // authored installation bounds while leaving the image unobstructed.
  const showConcept = !isMuseumCoherentPilotEnabled() || layout.scene.mediaMounts.length === 0;
  return <group>
    {includeStructure && <MuseumPrimaryExhibitStructure
      layout={layout}
      definition={definition}
      canonical={canonicalConstruction}
    />}
    {curation
      ? <MediterraneanFinishedBack backing={backing} groupLabel={curation.groupLabel} accent={accent} lightingId={museumMediterraneanBackAccentLightingId(definition.id, layout.id)}/>
      : renaissanceCuration
        ? <RenaissanceFinishedBack backing={backing} accent={accent} lightingId={museumRenaissanceBackAccentLightingId(definition.id, layout.id)}/>
        : showConcept && <Box volume={motif} color={nearby ? accent : '#4a4d4e'} lightingId={`primary-object:${definition.id}:${layout.id}:concept`}/>}
    <InterpretationFace
      hallId={definition.id}
      layout={layout}
      plaque={plaque}
      accent={accent}
    />
    {layout.scene.mediaMounts.map((mount) => <MuseumSceneMedia key={mount.id} mount={mount} nearby={nearby} accent={accent}/>)}
    <mesh position={[interaction.center.x, interaction.center.y, interaction.center.z]} userData={{interactionFor: layout.id}}>
      <boxGeometry args={[interaction.size.width, interaction.size.height, interaction.size.depth]}/>
      <MuseumInteractionMaterial/>
    </mesh>
  </group>;
});

/** Every Gallery 01 installation presents provenance-backed imagery in a physically supported frame. */
export function CanonicalMuseumExhibits({definition, nearbyId, visibleExhibitIds, includeStructure = true, onSelectExhibit}: {
  definition: MuseumHallDefinition;
  nearbyId?: MuseumExhibitId;
  visibleExhibitIds?: readonly MuseumExhibitId[];
  includeStructure?: boolean;
  onSelectExhibit: (id: MuseumExhibitId) => void;
}) {
  const primaryEmphasis = museumHallUsesPrimaryEmphasis(definition);
  const installations = useMemo(() => definition.layout.exhibits.map(layout => ({
    layout, plaque: resolvePrimaryPlaqueConfiguration(definition, layout),
  })), [definition]);
  return <group>{installations
    .filter(({layout}) => !visibleExhibitIds || visibleExhibitIds.includes(layout.id))
    .map(({layout, plaque}) => {
      const roomIndex = plaque.roomIndex;
      const curation: MediterraneanExhibitCuration | undefined = definition.id === MEDITERRANEAN_GALLERY_ID
        ? MEDITERRANEAN_EXHIBIT_CURATION[layout.id as MediterraneanExhibitId]
        : undefined;
      const renaissanceCuration: RenaissanceExhibitCuration | undefined = definition.id === RENAISSANCE_GALLERY_ID
        ? RENAISSANCE_EXHIBIT_CURATION[layout.id as RenaissancePrimaryExhibitId]
        : undefined;
      const accent = curation
        ? MEDITERRANEAN_ROOM_ACCENTS[Math.max(0, roomIndex) % MEDITERRANEAN_ROOM_ACCENTS.length]
        : renaissanceCuration
          ? RENAISSANCE_ROOM_ACCENTS[Math.max(0, roomIndex) % RENAISSANCE_ROOM_ACCENTS.length]
        : ACCENTS[Math.max(0, roomIndex) % ACCENTS.length];
      const activate = (event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        if (event.delta <= 7) onSelectExhibit(layout.id);
      };
      return <MuseumRetainedInstallation kind="primary" contentId={layout.id} key={layout.id} position={[layout.position.x, 0, layout.position.z]} rotation={[0, layout.rotationY, 0]} onClick={activate}>
        <Installation
          definition={definition}
          layout={layout}
          plaque={plaque}
          accent={accent}
          nearby={nearbyId === layout.id}
          curation={curation}
          renaissanceCuration={renaissanceCuration}
          primaryEmphasis={primaryEmphasis}
          includeStructure={includeStructure}
        />
      </MuseumRetainedInstallation>;
    })}
  </group>;
}
