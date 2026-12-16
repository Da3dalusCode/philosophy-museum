import type {ThreeEvent} from '@react-three/fiber';
import type {MuseumSceneGesture} from './museumRuntime';
import {useMemo} from 'react';
import {Quaternion, Vector3} from 'three';
import type {
  MuseumExhibitLightDefinition,
  MuseumFurnishingDefinition,
  MuseumHallDefinition,
  MuseumSpatialCell,
  MuseumTrackDefinition,
  MuseumWallDefinition,
} from '../../data/museum/museumWorldTypes';
import {
  MUSEUM_CANONICAL_CEILING_MATERIAL,
  MUSEUM_CANONICAL_WALL_EDGE_MATERIAL,
  resolveMuseumWallMaterial,
  type MuseumWallMaterialSpec,
} from '../../data/museum/museumArchitectureMaterials';
import {
  MUSEUM_TEXTURE_SPECS,
  museumTextureDimensionsForPlane,
} from '../../data/museum/museumTexturePolicy';
import {
  MUSEUM_PUBLIC_GALLERY_NUMBERS,
  formatMuseumPublicGalleryNumber,
} from '../../data/museum/museumPublicRoute';
import type {MuseumPlannedHallId} from '../../data/museum/museumCanonicalProgram';
import {MuseumTemplateInterfaces} from './MuseumTemplateInterfaces';
import {usePlaqueTexture} from './plaqueTextures';

const FLOOR = '#4e4b45';
const FLOOR_PASSAGE = '#5b554d';
const BLACK_METAL = '#151617';
const LUMINOUS = '#fff3dc';

function CellShell({cell}: {cell: MuseumSpatialCell}) {
  const bounds = cell.renderBounds ?? cell.bounds;
  const renderCell = bounds === cell.bounds ? cell : {...cell, bounds};
  const width = bounds.maxX - bounds.minX;
  const depth = bounds.maxZ - bounds.minZ;
  const x = (bounds.minX + bounds.maxX) / 2;
  const z = (bounds.minZ + bounds.maxZ) / 2;
  const floorColor = cell.kind === 'passage' ? FLOOR_PASSAGE : FLOOR;
  return <group userData={{spatialCellId: cell.id}}>
    <mesh position={[x, -.11, z]} receiveShadow>
      <boxGeometry args={[width, .22, depth]}/>
      <meshStandardMaterial color={floorColor} roughness={.93} metalness={.015}/>
    </mesh>
    <mesh position={[x, cell.ceilingHeight + .09, z]}>
      <boxGeometry args={[width, .18, depth]}/>
      <meshStandardMaterial {...MUSEUM_CANONICAL_CEILING_MATERIAL}/>
    </mesh>
    <CeilingLightStrips cell={renderCell}/>
  </group>;
}

function CeilingLightStrips({cell}: {cell: MuseumSpatialCell}) {
  const width = cell.bounds.maxX - cell.bounds.minX;
  const depth = cell.bounds.maxZ - cell.bounds.minZ;
  const x = (cell.bounds.minX + cell.bounds.maxX) / 2;
  const z = (cell.bounds.minZ + cell.bounds.maxZ) / 2;
  const y = cell.ceilingHeight - .015;

  if (cell.kind === 'passage') {
    const alongZ = depth >= width;
    return <mesh position={[x, y, z]}>
      <boxGeometry args={alongZ ? [1.05, .035, Math.max(1.2, depth - .7)] : [Math.max(1.2, width - .7), .035, 1.05]}/>
      <meshBasicMaterial color={LUMINOUS} toneMapped={false}/>
    </mesh>;
  }

  const alongZ = depth >= width;
  const run = Math.max(3, (alongZ ? depth : width) - 4);
  const offset = Math.min(5, (alongZ ? width : depth) * .23);
  return <group>
    {[-offset, offset].map((lane) => <mesh
      key={lane}
      position={alongZ ? [x + lane, y, z] : [x, y, z + lane]}
    >
      <boxGeometry args={alongZ ? [.72, .035, run] : [run, .035, .72]}/>
      <meshBasicMaterial color={LUMINOUS} toneMapped={false}/>
    </mesh>)}
  </group>;
}

function GalleryWall({wall, wallMaterial}: {wall: MuseumWallDefinition; wallMaterial: MuseumWallMaterialSpec}) {
  const bottom = wall.bottom ?? 0;
  const renderWall = {
    ...wall,
    center: wall.renderCenter ?? wall.center,
    size: wall.renderSize ?? wall.size,
  };
  return <group
    position={[renderWall.center.x, bottom + renderWall.height / 2, renderWall.center.z]}
    rotation={[0, renderWall.rotation, 0]}
    userData={{wallColliderId: wall.id, openingId: wall.openingId}}
  >
    <mesh receiveShadow>
      <boxGeometry args={[renderWall.size.width, renderWall.height, renderWall.size.depth]}/>
      <meshStandardMaterial {...wallMaterial}/>
    </mesh>
    {bottom === 0 && <mesh position={[0, -renderWall.height / 2 + .075, 0]}>
      <boxGeometry args={[renderWall.size.width + .015, .15, renderWall.size.depth + .025]}/>
      <meshStandardMaterial {...MUSEUM_CANONICAL_WALL_EDGE_MATERIAL}/>
    </mesh>}
  </group>;
}

function LightingTrack({track}: {track: MuseumTrackDefinition}) {
  return <mesh position={[track.center.x, track.center.y, track.center.z]} userData={{trackId: track.id}}>
    <boxGeometry args={[track.size.width, track.size.height, track.size.depth]}/>
    <meshStandardMaterial color={BLACK_METAL} roughness={.3} metalness={.72}/>
  </mesh>;
}

function TrackFixture({definition}: {definition: MuseumExhibitLightDefinition}) {
  const quaternion = useMemo(() => {
    const direction = new Vector3(
      definition.target.x - definition.mountPosition.x,
      definition.target.y - definition.mountPosition.y,
      definition.target.z - definition.mountPosition.z,
    ).normalize();
    return new Quaternion().setFromUnitVectors(new Vector3(0, -1, 0), direction);
  }, [definition.mountPosition.x, definition.mountPosition.y, definition.mountPosition.z, definition.target.x, definition.target.y, definition.target.z]);
  return <group
    position={[definition.mountPosition.x, definition.mountPosition.y, definition.mountPosition.z]}
    quaternion={quaternion}
    userData={{trackId: definition.trackId, exhibitId: definition.exhibitId}}
  >
    <mesh position={[0, -.08, 0]}>
      <cylinderGeometry args={[.055, .055, .18, 10]}/>
      <meshStandardMaterial color={BLACK_METAL} roughness={.28} metalness={.7}/>
    </mesh>
    <mesh position={[0, -.23, 0]}>
      <cylinderGeometry args={[.13, .085, .22, 12]}/>
      <meshStandardMaterial color={BLACK_METAL} roughness={.3} metalness={.68}/>
    </mesh>
    <mesh position={[0, -.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <circleGeometry args={[.075, 16]}/>
      <meshBasicMaterial color={LUMINOUS} toneMapped={false}/>
    </mesh>
  </group>;
}

function GallerySign({
  title,
  kicker,
  subtitle,
  position,
  rotationY = 0,
  width = 4.4,
}: {
  title: string;
  kicker: string;
  subtitle: string;
  position: readonly [number, number, number];
  rotationY?: number;
  width?: number;
}) {
  const height = width / 4;
  const textureSize = museumTextureDimensionsForPlane(width, height, MUSEUM_TEXTURE_SPECS.plaque);
  const texture = usePlaqueTexture({
    title,
    kicker,
    subtitle,
    accent: '#7b5d3d',
    width: textureSize.width,
    height: textureSize.height,
  });
  return <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, 0, -.035]}>
      <boxGeometry args={[width + .12, height + .12, .07]}/>
      <meshStandardMaterial color={BLACK_METAL} roughness={.38} metalness={.58}/>
    </mesh>
    <mesh position={[0, 0, .01]}>
      <planeGeometry args={[width, height]}/>
      <meshBasicMaterial map={texture} toneMapped={false}/>
    </mesh>
  </group>;
}

function GalleryBench({definition}: {definition: MuseumFurnishingDefinition}) {
  const {width, depth} = definition.size;
  return <group
    position={[definition.center.x, 0, definition.center.z]}
    rotation={[0, definition.rotation, 0]}
    userData={{furnishingId: definition.id, furnishingKind: definition.kind}}
  >
    <mesh position={[0, .4, 0]}>
      <boxGeometry args={[width, .16, depth]}/>
      <meshStandardMaterial color="#b6a284" roughness={.78}/>
    </mesh>
    {[-width * .32, width * .32].map((x) => <mesh key={x} position={[x, .2, 0]}>
      <boxGeometry args={[.18, .4, depth * .66]}/>
      <meshStandardMaterial color={BLACK_METAL} roughness={.38} metalness={.58}/>
    </mesh>)}
    <mesh position={[0, .49, 0]}>
      <boxGeometry args={[width * .88, .025, depth * .72]}/>
      <meshStandardMaterial color="#d6c5a7" roughness={.66}/>
    </mesh>
  </group>;
}

function OrientationPlinth({definition}: {definition: MuseumFurnishingDefinition}) {
  const {width, depth} = definition.size;
  const labelWidth = width - .34;
  const labelHeight = .74;
  const textureSize = museumTextureDimensionsForPlane(
    labelWidth,
    labelHeight,
    MUSEUM_TEXTURE_SPECS.ancientOrientationPlinth,
  );
  const texture = usePlaqueTexture({
    title: 'Philosophy Atlas',
    kicker: 'Museum · Ancient wing',
    subtitle: 'Ancient thought: inquiry, practice, inheritance',
    accent: '#7b5d3d',
    width: textureSize.width,
    height: textureSize.height,
  });
  return <group
    position={[definition.center.x, 0, definition.center.z]}
    rotation={[0, definition.rotation, 0]}
    userData={{furnishingId: definition.id, furnishingKind: definition.kind}}
  >
    <mesh position={[0, definition.height / 2, 0]}>
      <boxGeometry args={[width, definition.height, depth]}/>
      <meshStandardMaterial color="#ded9cf" roughness={.92}/>
    </mesh>
    <mesh position={[0, 1.55, depth / 2 + .012]}>
      <planeGeometry args={[labelWidth, labelHeight]}/>
      <meshBasicMaterial map={texture} toneMapped={false}/>
    </mesh>
    <mesh position={[0, .56, depth / 2 + .025]}>
      <boxGeometry args={[width * .72, .045, .035]}/>
      <meshStandardMaterial color="#7b5d3d" roughness={.36} metalness={.64}/>
    </mesh>
    {[-.72, 0, .72].map((x, index) => <mesh key={x} position={[x, .56, depth / 2 + .055]}>
      <sphereGeometry args={[index === 1 ? .075 : .055, 12, 9]}/>
      <meshStandardMaterial color={index === 1 ? '#d4b67a' : BLACK_METAL} roughness={.35} metalness={.58}/>
    </mesh>)}
  </group>;
}

function GalleryFurnishing({definition}: {definition: MuseumFurnishingDefinition}) {
  if (definition.kind === 'bench') return <GalleryBench definition={definition}/>;
  if (definition.kind === 'orientation-plinth') return <OrientationPlinth definition={definition}/>;
  return null;
}

export function HallArchitecture({definition, onSceneGesture}: {
  definition: MuseumHallDefinition;
  onSceneGesture: MuseumSceneGesture;
}) {
  const {layout} = definition;
  const publicHallId = definition.id as MuseumPlannedHallId;
  const publicGalleryLabel = Object.hasOwn(MUSEUM_PUBLIC_GALLERY_NUMBERS, publicHallId)
    ? formatMuseumPublicGalleryNumber(publicHallId)
    : undefined;
  const publicKicker = (kicker: string) => publicGalleryLabel
    ? kicker.replace(/^Gallery \d{2}/, publicGalleryLabel)
    : kicker;
  const wallMaterial = resolveMuseumWallMaterial(definition.id);
  const activateScene = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 7) return;
    event.stopPropagation();
    onSceneGesture(event.point);
  };
  return <group onClick={activateScene}>
    {layout.spatialCells.map((cell) => <CellShell key={cell.id} cell={cell}/>)}
    {definition.architectureWalls.map((wall) => <GalleryWall key={wall.id} wall={wall} wallMaterial={wallMaterial}/>)}
    <MuseumTemplateInterfaces definition={definition}/>
    {layout.furnishings.map((furnishing) => <GalleryFurnishing key={furnishing.id} definition={furnishing}/>)}
    {layout.lighting.tracks.map((track) => <LightingTrack key={track.id} track={track}/>)}
    {layout.lighting.exhibitLights.map((light) => <TrackFixture key={light.id} definition={light}/>)}

    {layout.signs?.map((sign) => <GallerySign
      key={sign.id}
      title={sign.title}
      kicker={publicKicker(sign.kicker)}
      subtitle={sign.subtitle}
      position={[sign.position.x, sign.position.y, sign.position.z]}
      rotationY={sign.rotationY}
      width={sign.width}
    />)}
  </group>;
}
