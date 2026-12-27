import {MuseumAuditorium} from './auditorium/MuseumAuditorium';
import {AuditoriumScreen} from './auditorium/AuditoriumScreen';
import {auditoriumId} from '../../data/museum/museumAuditorium';
import {memo, useEffect, useMemo} from 'react';
import type {ThreeEvent} from '@react-three/fiber';
import type {MuseumSceneGesture} from './museumRuntime';
import {DoubleSide, type Texture} from 'three';
import {atriumFinish} from './museumAtriumSurface';
import {isCrosscutLintel} from '../../data/museum/museumCrosscut';
import {BOARD_FACE_OFFSET, gallerySignPlan, type GalleryBoard} from '../../data/museum/museumGallerySigns';
import {MuseumBoards} from './MuseumGallerySigns';
import {MUSEUM_PLANNED_HALL_TITLES} from '../../data/museum/museumCanonicalProgram';
import {passageFinish} from './museumPassageFinish';
import {
  MUSEUM_BUILDING_MANIFEST,
  type MuseumManifestReserve,
} from '../../data/museum/museumBuildingManifest';
import {
  MUSEUM_CIRCULATION_NODES,
  getMuseumRuntimeNode,
  getMuseumNodeConnections,
  getMuseumHallDefinition,
} from '../../data/museum/museumBuildingRuntime';
import {resolveMuseumWallRenderGeometry} from '../../data/museum/museumWallGeometry';
import type {
  MuseumFurnishingDefinition,
  MuseumRuntimeNodeDefinition,
  MuseumSignDefinition,
  MuseumSpatialCell,
  MuseumWallDefinition,
  MuseumWorldTransform,
} from '../../data/museum/museumWorldTypes';
import {
  MUSEUM_CANONICAL_CEILING_MATERIAL,
  MUSEUM_CANONICAL_WALL_EDGE_MATERIAL,
  resolveMuseumWallMaterial,
} from '../../data/museum/museumArchitectureMaterials';
import {
  MUSEUM_TEXTURE_SPECS,
  decodedTextureBytes,
  museumTextureDimensionsForPlane,
} from '../../data/museum/museumTexturePolicy';
import {museumAtriumDetailsResident, museumEntranceTexturesResident, museumKioskScreenTexturesResident} from '../../data/museum/museumTextureBudget';
import {MUSEUM_VISITOR_MAP_KIOSK} from '../../data/museum/museumVisitorMapKioskDefinition';
import {MEDITERRANEAN_ORIENTATION_DISPLAY} from '../../data/museum/mediterraneanGalleryCuration';
import {MediterraneanGalleryCuration} from './MediterraneanGalleryCuration';
import {museumCollectionStudy} from './gallery02LampStudy';
import {MuseumGrandEntranceArchitecture} from './MuseumGrandEntranceArchitecture';
import {MuseumBookshop} from './MuseumBookshop';
import {MuseumFinalReturn} from './MuseumFinalReturn';
import {MuseumOrientationCourt} from './MuseumOrientationCourt';
import {MUSEUM_GRAND_ENTRANCE_FRONT_DESK as reception} from '../../data/museum/museumGrandEntranceFurnishings';
import {MuseumInteractionMaterial} from './MuseumInteractionMaterial';
import type {MuseumEntranceStop} from '../../data/museum/museumWorldTypes';
import {MUSEUM_ATRIUM} from '../../data/museum/museumEntranceAtrium';
import {MuseumPermanentHallStructure} from './MuseumPermanentHallStructure';
import {MuseumRouteInlay} from './MuseumRouteInlay';
import {MuseumVisitorMapKiosk} from './MuseumVisitorMapKiosk';
import {usePlaqueTexture} from './plaqueTextures';
import {MuseumPilotFloorMaterial, useMuseumPilotWallMap} from './MuseumPilotSurfaceMaterial';
import {isMuseumSurfacePilotEnabled} from '../../data/museum/museumSurfacePilot';
import {isMuseumCoherentPilotEnabled} from '../../data/museum/museumCoherentPilot';
import {MuseumCoherentCirculationFloor} from './MuseumCoherentFloor';
import {MUSEUM_PASSAGE_STONE as FLOOR} from './museumFloorFinish';
import {returnFinish} from '../../data/museum/museumGalleryFinishes';

const FLOOR_FORUM = '#605744';
const METAL = '#18191a';
const BRONZE = '#8b6b43';
const SIGN_REAR = '#d8d2c7';

function Passage({node, cell}: {node: MuseumRuntimeNodeDefinition; cell: MuseumSpatialCell}) {
  const geometry = useMemo(() => passageFinish(node, cell), [node, cell]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <group userData={{buildingCellId: cell.id}}>
    <MuseumCoherentCirculationFloor cell={cell} color={FLOOR} worldTransform={node.worldTransform} lit/>
    <mesh geometry={geometry} userData={{circulationGuide: 'ceiling'}}>
      <meshBasicMaterial {...atriumFinish} vertexColors side={DoubleSide} toneMapped={false}/>
    </mesh>
  </group>;
}

// Print the destinations within the existing single wayfinding allocation.
// Use the doorway normal, including on the mirrored return legs.
function PassageSigns({node, sign}: {node: MuseumRuntimeNodeDefinition; sign: MuseumSignDefinition}) {
  const boards = useMemo(() => getMuseumNodeConnections(node.id).flatMap((connection): GalleryBoard[] => {
    const hall = getMuseumRuntimeNode(connection.targetNodeId);
    const door = node.entrances.find(entry => entry.id === connection.localEntranceId);
    if (!door || !hall?.publicHallId) return [];
    const {position, inwardNormal: normal} = door;
    if (connection.routeRole === 'crosscut') {
      // Keep both faces resident on one panel even when the Forum unloads.
      // Its front faces into the Forum, opposite the passage's inward normal.
      const definition = getMuseumHallDefinition(hall.publicHallId)!;
      const board = gallerySignPlan(definition).find(b => b.crosscutSlot === connection.targetEntranceId)!;
      return [{
        ...board, yaw: Math.atan2(-normal.x, -normal.z),
        center: {x: position.x - normal.x * BOARD_FACE_OFFSET, y: board.center.y, z: position.z - normal.z * BOARD_FACE_OFFSET},
      }];
    }
    return [{
      id: connection.id,
      center: {x: position.x + normal.x*.244, y: 4.21, z: position.z + normal.z*.244},
      yaw: Math.atan2(normal.x,normal.z), width: 3.82, height: .82,
      front: {title: MUSEUM_PLANNED_HALL_TITLES[hall.publicHallId], gallery: hall.publicGalleryNumber, travel: true},
    }];
  }), [node]);
  const allowance = decodedTextureBytes(museumTextureDimensionsForPlane(
    sign.width, sign.height, MUSEUM_TEXTURE_SPECS.buildingSign,
  ));
  return <MuseumBoards boards={boards} id={node.id} allowance={allowance} bodies faces/>;
}

function StructuralCell({cell, forum, pilotWalls, worldTransform, coherentCirculation, atrium, ending}: {ending?: boolean; atrium?: boolean; cell: MuseumSpatialCell; forum: boolean; pilotWalls?: readonly MuseumWallDefinition[]; worldTransform: MuseumWorldTransform; coherentCirculation: boolean}) {
  const renderBounds = cell.renderBounds ?? cell.bounds;
  const width = renderBounds.maxX - renderBounds.minX;
  const depth = renderBounds.maxZ - renderBounds.minZ;
  const x = (renderBounds.minX + renderBounds.maxX) / 2;
  const z = (renderBounds.minZ + renderBounds.maxZ) / 2;
  const alongZ = cell.guidanceAxis ? cell.guidanceAxis === 'z' : depth >= width;
  const run = alongZ ? depth : width;
  const guideSegmentCount = Math.max(1, Math.ceil(run / 12));
  const guideSegmentLength = Math.min(8, Math.max(1, (run - (guideSegmentCount - 1) * 2) / guideSegmentCount));
  const axisMinimum = alongZ ? renderBounds.minZ : renderBounds.minX;
  const guideCenters = Array.from({length: guideSegmentCount}, (_, index) =>
    axisMinimum + (index + .5) * run / guideSegmentCount);
  const markerCount = !atrium && !forum && run >= 24 ? Math.floor(run / 16) : 0;
  const markerCenters = Array.from({length: markerCount}, (_, index) =>
    axisMinimum + (index + 1) * run / (markerCount + 1));
  return <group userData={{buildingCellId: cell.id}}>
    {coherentCirculation
      ? <MuseumCoherentCirculationFloor cell={cell} sunrise={ending} color={ending ? returnFinish.stone : forum ? FLOOR_FORUM : FLOOR} worldTransform={worldTransform}/>
      : <mesh position={[x, -.1, z]} receiveShadow>
      <boxGeometry args={[width, .2, depth]}/>
      {pilotWalls
        ? <MuseumPilotFloorMaterial cell={cell} walls={pilotWalls} entrance color={FLOOR}/>
        : <meshStandardMaterial color={forum ? FLOOR_FORUM : FLOOR} roughness={.82}/>}
    </mesh>}
    {!atrium && <>
      <mesh position={[x, cell.ceilingHeight + .08, z]}>
        <boxGeometry args={[width, .16, depth]}/>
        <meshStandardMaterial {...MUSEUM_CANONICAL_CEILING_MATERIAL} color={ending ? returnFinish.ceiling : MUSEUM_CANONICAL_CEILING_MATERIAL.color}/>
      </mesh>
      {guideCenters.map((center) => <mesh
        key={`ceiling-guide-${center}`}
        position={alongZ ? [x, cell.ceilingHeight - .02, center] : [center, cell.ceilingHeight - .02, z]}
        userData={{circulationGuide: 'ceiling'}}
      >
        <boxGeometry args={alongZ ? [.72, .035, guideSegmentLength] : [guideSegmentLength, .035, .72]}/>
        <meshStandardMaterial color="#e3d5bc" emissive={ending ? returnFinish.lamp : "#fff0d3"} emissiveIntensity={1.05} roughness={.72}/>
      </mesh>)}
    </>}
    {markerCenters.map((center) => <mesh
      key={`floor-marker-${center}`}
      position={alongZ ? [x, -.004, center] : [center, -.004, z]}
      userData={{circulationGuide: 'threshold-marker'}}
    >
      <boxGeometry args={alongZ ? [Math.max(.8, width - .7), .01, .08] : [.08, .01, Math.max(.8, depth - .7)]}/>
      <meshStandardMaterial color={BRONZE} roughness={.48} metalness={.5}/>
    </mesh>)}
  </group>;
}

function StructuralWall({wall, pilot = false, map, ending}: {ending?: boolean; wall: MuseumWallDefinition; pilot?: boolean; map: Texture | null}) {
  const bottom = wall.bottom ?? 0;
  const {center, size, longAxis} = resolveMuseumWallRenderGeometry(wall);
  const edgeSize = longAxis === 'width'
    ? {width: size.width, depth: size.depth + .02}
    : {width: size.width + .02, depth: size.depth};
  const wallMaterial = resolveMuseumWallMaterial();
  return <group
    position={[center.x, bottom + wall.height / 2, center.z]}
    rotation={[0, wall.rotation, 0]}
    userData={{structuralWallId: wall.id, openingId: wall.openingId}}
  >
    <mesh receiveShadow>
      <boxGeometry args={[size.width, wall.height, size.depth]}/>
      <meshStandardMaterial {...wallMaterial} map={map} color={ending ? returnFinish.wash : wallMaterial.color}/>
    </mesh>
    {bottom === 0 && <mesh position={[0, -wall.height / 2 + .07, 0]}>
      <boxGeometry args={[edgeSize.width, .14, edgeSize.depth]}/>
      {/* Keep coplanar trim end caps stable without narrowing an opening. */}
      <meshStandardMaterial {...MUSEUM_CANONICAL_WALL_EDGE_MATERIAL} color={ending ? returnFinish.band : MUSEUM_CANONICAL_WALL_EDGE_MATERIAL.color} polygonOffset={pilot} polygonOffsetFactor={-1} polygonOffsetUnits={-1}/>
    </mesh>}
  </group>;
}

function StructuralBench({item}: {item: MuseumFurnishingDefinition}) {
  return <group position={[item.center.x, 0, item.center.z]} rotation={[0, item.rotation, 0]}>
    <mesh position={[0, .42, 0]}><boxGeometry args={[item.size.width, .16, item.size.depth]}/><meshStandardMaterial color="#766a58" roughness={.8}/></mesh>
    {[-item.size.width * .34, item.size.width * .34].map((x) => <mesh key={x} position={[x, .2, 0]}><boxGeometry args={[.14, .4, item.size.depth * .7]}/><meshStandardMaterial color={METAL} metalness={.48} roughness={.5}/></mesh>)}
  </group>;
}

function BuildingSign({
  title,
  kicker,
  subtitle,
  position,
  rotation = 0,
  width = 4.8,
  height = width * .27,
  twoSided = false,
}: {
  title: string;
  kicker: string;
  subtitle: string;
  position: readonly [number, number, number];
  rotation?: number;
  width?: number;
  height?: number;
  twoSided?: boolean;
}) {
  const textureSize = museumTextureDimensionsForPlane(
    width,
    height,
    MUSEUM_TEXTURE_SPECS.buildingSign,
  );
  const texture = usePlaqueTexture({
    title,
    kicker,
    subtitle,
    accent: BRONZE,
    width: textureSize.width,
    height: textureSize.height,
  });
  return <group position={position} rotation={[0, rotation, 0]}>
    <mesh position={[0, 0, -.035]}><boxGeometry args={[width + .12, height + .12, .07]}/><meshStandardMaterial color={METAL} roughness={.4} metalness={.5}/></mesh>
    <mesh position={[0, 0, .005]}><planeGeometry args={[width, height]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>
    <mesh position={[0, 0, -.072]} rotation={[0, Math.PI, 0]}>
      <planeGeometry args={[width, height]}/>
      {twoSided
        ? <meshBasicMaterial map={texture} toneMapped={false}/>
        : <meshStandardMaterial color={SIGN_REAR} roughness={.88} metalness={.02}/>}
    </mesh>
    {!twoSided && <mesh position={[0, -height * .36, -.074]} rotation={[0, Math.PI, 0]}>
      <planeGeometry args={[width * .72, .026]}/>
      <meshStandardMaterial color={BRONZE} roughness={.42} metalness={.38}/>
    </mesh>}
  </group>;
}

function AuthoredBuildingSign({sign}: {sign: MuseumSignDefinition}) {
  return <BuildingSign
    title={sign.title}
    kicker={sign.kicker}
    subtitle={sign.subtitle}
    position={[sign.position.x, sign.position.y, sign.position.z]}
    rotation={sign.rotationY}
    width={sign.width}
    height={sign.height}
    twoSided={sign.id === 'mediterranean-beginnings-classical:entrance-sign'}
  />;
}

function ReservationBarrier({reservation}: {reservation: MuseumManifestReserve}) {
  const authoredWall = reservation.boundaryWall;
  if (!authoredWall) return null;
  const body = {
    id: reservation.id,
    center: {x: authoredWall.center.x, z: authoredWall.center.z},
    size: {width: authoredWall.size.width, depth: authoredWall.size.depth},
    rotation: authoredWall.rotationY,
    height: authoredWall.size.height,
  };
  const labelWidth = body.size.width * .9;
  const labelHeight = Math.min(1.1, body.size.width * .245);
  const textureSize = museumTextureDimensionsForPlane(
    labelWidth,
    labelHeight,
    MUSEUM_TEXTURE_SPECS.reservationSign,
  );
  const texture = usePlaqueTexture({
    title: reservation.label ?? 'Future gallery — not yet open',
    kicker: 'This doorway is closed',
    subtitle: 'Continue along the open Museum route.',
    accent: '#a56d45',
    width: textureSize.width,
    height: textureSize.height,
  });
  return <group
    position={[body.center.x, 0, body.center.z]}
    rotation={[0, body.rotation, 0]}
    userData={{reservationId: reservation.id, blocked: true, label: reservation.label ?? reservation.title}}
  >
    <mesh position={[0, body.height / 2, 0]}><boxGeometry args={[body.size.width, body.height, body.size.depth]}/><meshStandardMaterial color="#ddd7cc" roughness={.84} metalness={.02}/></mesh>
    <mesh position={[0, 2.05, body.size.depth / 2 + .02]}><planeGeometry args={[labelWidth, labelHeight]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>
    <mesh position={[0, 2.05, -body.size.depth / 2 - .02]} rotation={[0, Math.PI, 0]}><planeGeometry args={[labelWidth, labelHeight]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>
  </group>;
}

const CirculationNode = memo(function CirculationNode({node, shadowed, entranceResident, visited}: {
  entranceResident: boolean; node: MuseumRuntimeNodeDefinition; shadowed: boolean; visited?: readonly number[];
}) {
  const forum = node.programHallId === 'core-questions-forum';
  const architectureWalls = node.architectureWalls ?? node.layout.wallColliders;
  const entranceCell = node.id === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId
    ? node.layout.spatialCells.find(({id}) => id.endsWith(':orientation-court'))
      ?? node.layout.spatialCells[0]
    : undefined;
  const passage = museumCollectionStudy() && (
    node.kind === 'court' || node.pilotRole === 'crosscut-intersection'
    || node.id === MUSEUM_BUILDING_MANIFEST.crosscut.id + ':north-extension'
  );
  const atrium = Boolean(entranceCell) && museumCollectionStudy();
  const ending = node.id === MUSEUM_BUILDING_MANIFEST.finalThresholdNodeId && museumCollectionStudy();
  // The raked stalls pass below zero. A depth bias on the horizontal
  // skirting at the old floor level bleeds through the stage curtain.
  const wallMap = useMuseumPilotWallMap(Boolean(entranceCell) && entranceResident && isMuseumSurfacePilotEnabled() && !atrium);
  return <group
    position={[node.worldTransform.x, 0, node.worldTransform.z]}
    rotation={[0, node.worldTransform.yaw, 0]}
    userData={{museumPhysicalNodeId: node.id}}
  >
    {node.kind === 'auditorium' ? <MuseumAuditorium node={node} resident={entranceResident}/>
      : node.layout.spatialCells.map((cell) => passage
      ? <Passage key={cell.id} cell={cell} node={node}/>
      : <StructuralCell
      key={cell.id} cell={cell} forum={forum} worldTransform={node.worldTransform}
      atrium={atrium} ending={ending} coherentCirculation={!entranceCell && isMuseumCoherentPilotEnabled()}
      pilotWalls={entranceCell && entranceResident && isMuseumSurfacePilotEnabled() ? architectureWalls : undefined}
    />)}
    {architectureWalls.map((wall) => passage && isCrosscutLintel(node.id, wall) ? null : <StructuralWall key={wall.id} wall={wall} ending={ending} pilot={node.kind !== 'auditorium' && (Boolean(entranceCell) || isMuseumCoherentPilotEnabled())} map={wallMap}/>)}
    {node.layout.furnishings
      .filter(({kind}) => kind === 'bench' && !atrium)
      .map((item) => <StructuralBench key={item.id} item={item}/>)}
    {(node.layout.signs ?? []).map((sign) => passage && sign.kind === 'wayfinding'
      ? <PassageSigns key={sign.id} node={node} sign={sign}/>
      : <AuthoredBuildingSign key={sign.id} sign={sign}/>)}
    {ending && <MuseumFinalReturn visited={visited ?? []}/>}
    {entranceCell && <>
      <MuseumGrandEntranceArchitecture node={node} shadowsEnabled={shadowed}/>
      {entranceResident && <MediterraneanGalleryCuration display={MEDITERRANEAN_ORIENTATION_DISPLAY}/>}
    </>}
  </group>;
});

const MuseumRouteInlayLayer = memo(MuseumRouteInlay);

export function MuseumBuildingArchitecture({
  activeNodeId,
  visitedGalleryNumbers,
  activeHallId,
  surfaceResidentHallIds,
  shadowsEnabled,
  visitorMapNearby,
  onSelectVisitorMap,
  entranceStop,
  furnishingId,
  onSelectEntranceStop,
  onFocusGallery,
  onSceneGesture,
}: {
  activeNodeId: string;
  visitedGalleryNumbers: readonly number[];
  activeHallId: string;
  surfaceResidentHallIds: readonly string[];
  shadowsEnabled: boolean;
  visitorMapNearby: boolean;
  onSelectVisitorMap: () => void;
  entranceStop?: MuseumEntranceStop;
  furnishingId?: string;
  onSelectEntranceStop: (gallery?: number, station?: 'listening' | 'auditorium') => void;
  onFocusGallery: (gallery?: number) => void;
  onSceneGesture: MuseumSceneGesture;
}) {
  const activate = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 7) return;
    event.stopPropagation();
    onSceneGesture(event.point);
  };
  const entranceResident = museumEntranceTexturesResident(activeNodeId);
  const auditoriumResident = activeNodeId === auditoriumId || activeNodeId === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId;
  const kioskHost = getMuseumRuntimeNode(MUSEUM_VISITOR_MAP_KIOSK.nodeId);
  return <group onClick={activate} userData={{museumBuilding: MUSEUM_BUILDING_MANIFEST.manifestVersion}}>
    {MUSEUM_CIRCULATION_NODES.map((node) => <CirculationNode
      key={node.id}
      node={node}
      visited={node.id === MUSEUM_BUILDING_MANIFEST.finalThresholdNodeId ? visitedGalleryNumbers : undefined}
      entranceResident={node.kind === 'auditorium'
        ? auditoriumResident
        : entranceResident && node.id === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId}
      shadowed={shadowsEnabled && activeNodeId === node.id}
    />)}
    {/* Compact devices omit the entrance shadow light. Keep the unshadowed
        gallery key's slot so animated visitors cross without a new shader. */}
    {!shadowsEnabled && activeNodeId === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId &&
      <directionalLight position={[0,24,4]} intensity={0} userData={{museumLightId:'entrance:compact-key'}}/>}
    <MuseumPermanentHallStructure
      activeHallId={activeHallId}
      surfaceResidentHallIds={surfaceResidentHallIds}
      shadowKeyReserved={activeNodeId === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId}
      shadowsEnabled={shadowsEnabled}
      onSceneGesture={onSceneGesture}
    />
    <MuseumRouteInlayLayer/>
    {kioskHost && <group
      position={[kioskHost.worldTransform.x, 0, kioskHost.worldTransform.z]}
      rotation={[0, kioskHost.worldTransform.yaw, 0]}
    >
      {entranceResident && museumCollectionStudy() && <MuseumOrientationCourt
        nearby={entranceStop === 'model'} signNearby={entranceStop === 'tour'}
        onSelect={onSelectEntranceStop} onTour={onSelectEntranceStop} onFocusGallery={onFocusGallery}
      />}
      {activeNodeId === kioskHost.id && museumCollectionStudy() && <AuditoriumScreen/>}
      {activeNodeId === kioskHost.id && museumCollectionStudy() &&
        (['listening','auditorium'] as const).map(station => <mesh key={station}
        position={[-19.66,station==='listening'?MUSEUM_ATRIUM.listeningY:MUSEUM_ATRIUM.screenY,
          station==='listening'?MUSEUM_ATRIUM.listeningZ:MUSEUM_ATRIUM.screenZ]}
        rotation={[0,Math.PI/2,0]}
        onClick={event=>{
          if (event.delta > 7 || event.distance > (station==='listening' ? 5.5 : MUSEUM_ATRIUM.screenReach)) return;
          event.stopPropagation();
          onSelectEntranceStop(undefined,station);
        }}
      >
        <planeGeometry args={station==='listening' ? [1.39,1.04] : [MUSEUM_ATRIUM.screenWidth,MUSEUM_ATRIUM.screenHeight]}/>
        <MuseumInteractionMaterial/>
      </mesh>)}
      {entranceStop === 'reception' && <mesh
        position={[reception.center.x, reception.height / 2, reception.center.z]}
        rotation={[0, reception.rotation, 0]}
        onClick={event => {
          if (event.delta > 7) return;
          event.stopPropagation();
          onSelectEntranceStop();
        }}
      >
        <boxGeometry args={[reception.size.width, reception.height, reception.size.depth]}/>
        <MuseumInteractionMaterial/>
      </mesh>}
      {museumAtriumDetailsResident(activeNodeId) && museumCollectionStudy() &&
        <MuseumBookshop acrossDoor={activeNodeId !== kioskHost.id} nearby={entranceStop === 'bookshop'}
          activeId={entranceStop === 'bookshop' ? furnishingId : undefined} onSelect={onSelectEntranceStop}/>}
      <MuseumVisitorMapKiosk
        active={activeNodeId === kioskHost.id}
        screenResident={museumKioskScreenTexturesResident(activeNodeId)}
        nearby={visitorMapNearby}
        onActivate={onSelectVisitorMap}
      />
    </group>}
    {MUSEUM_BUILDING_MANIFEST.reserves.map((reservation) =>
      <ReservationBarrier key={reservation.id} reservation={reservation}/>)}
  </group>;
}
