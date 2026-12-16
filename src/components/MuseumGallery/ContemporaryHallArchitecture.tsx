import {isCrosscutLintel} from '../../data/museum/museumCrosscut';
import type {ThreeEvent} from '@react-three/fiber';
import type {MuseumSceneGesture} from './museumRuntime';
import {memo, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {
  BackSide,
  BoxGeometry,
  CircleGeometry,
  CylinderGeometry,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Path,
  PlaneGeometry,
  Quaternion,
  RingGeometry,
  Shape,
  ShapeGeometry,
  TorusGeometry,
  Vector3,
  type BufferGeometry,
  type InstancedMesh,
  type Material,
} from 'three';
import type {
  MuseumExhibitLightDefinition,
  MuseumAmbientDiffuserDefinition,
  MuseumCirculationDownlightDefinition,
  MuseumFurnishingDefinition,
  MuseumHallDefinition,
  MuseumLightingDefinition,
  MuseumLightingFixtureDefinition,
  MuseumPassageIlluminatorDefinition,
  MuseumSignDefinition,
  MuseumSpatialCell,
  MuseumSpatialConnection,
  MuseumTrackDefinition,
  MuseumWallDefinition,
  MuseumWorldTransform,
} from '../../data/museum/museumWorldTypes';
import {GALLERY_02_RECESS_PROFILE} from '../../data/museum/galleryLightingPrototypes';
import {MUSEUM_AIMED_RECESS, museumAimedRecess} from '../../data/museum/museumFixtureHousing';
import {museumG02TrackPlan} from '../../data/museum/museumG02TrackPlan';
import {MuseumGallerySigns} from './MuseumGallerySigns';
import {MuseumGalleryTrackStudy} from './MuseumGalleryTrackStudy';
import {museumCollectionLongTracks, museumCollectionTrackPlan} from '../../data/museum/museumCollectionTrackPlan';
import {gallery02LampStudy, museumCollectionStudy} from './gallery02LampStudy';
import {
  MUSEUM_CANONICAL_CEILING_MATERIAL,
  MUSEUM_CANONICAL_WALL_EDGE_MATERIAL,
  resolveMuseumWallMaterial,
  type MuseumWallMaterialSpec,
} from '../../data/museum/museumArchitectureMaterials';
import {
  MEDITERRANEAN_GALLERY_ID,
  MEDITERRANEAN_PALETTE,
} from '../../data/museum/mediterraneanGalleryCuration';
import {
  RENAISSANCE_GALLERY_ID,
  RENAISSANCE_PALETTE,
} from '../../data/museum/renaissanceGalleryCuration';
import {
  MUSEUM_TEXTURE_SPECS,
  museumTextureDimensionsForPlane,
} from '../../data/museum/museumTexturePolicy';
import {resolveMuseumWallRenderGeometry} from '../../data/museum/museumWallGeometry';
import {MuseumTemplateInterfaces} from './MuseumTemplateInterfaces';
import {usePlaqueTexture} from './plaqueTextures';
import {MUSEUM_GALLERY_STONE as FLOOR, museumFloorContacts, type FloorContact} from './museumFloorFinish';
import {galleryFinish} from '../../data/museum/museumGalleryFinishes';
import {applyCeilingInlay} from './museumWallWash';
import {MuseumForumSpill} from './MuseumForumSpill';
import {MuseumCoherentCirculationFloor, MuseumCoherentFloor} from './MuseumCoherentFloor';
import {MuseumPilotFloorMaterial} from './MuseumPilotSurfaceMaterial';
import {isMuseumSurfacePilotEnabled, museumHallHasSurfacePilot} from '../../data/museum/museumSurfacePilot';
import {MuseumWallResourcePilot} from './MuseumWallResourcePilot';
import {museumCulledStructureExperimentEnabled, museumSharedStructureExperimentEnabled, museumWallExperimentApplies} from './museumRenderExperiment';
import {isMuseumCoherentPilotEnabled, museumHallHasCoherentPilot} from '../../data/museum/museumCoherentPilot';
import {applyMuseumCoherentCeilingUv, createMuseumCoherentCeilingResources} from './museumCoherentLighting';
import {useMuseumLighting} from './museumLightingResource';
import distantLight from '../../data/museum/lighting/distant.json';

import MuseumBakedWallPilot, {MuseumDistantWalls} from './MuseumBakedWallPilot';
const legacyWallPilot = (hallId: string) => (typeof window !== 'undefined'
  && new URLSearchParams(window.location.search).get('museumProof') === '1'
  && ['mediterranean-beginnings-classical', 'hellenistic-roman-ways', 'phenomenology-existence-embodiment'].includes(hallId));

const FLOOR_PASSAGE = '#5b554d';
const BLACK_METAL = '#151617';
const BRONZE = '#8b6b43';
const LUMINOUS = '#fff3dc';
// Emitting apertures stay bright independently of the room's exposure. Their
// received illumination is computed separately from the same fixture poses.
const COHERENT_FIXTURE_LENS_MATERIAL = new MeshBasicMaterial({color: '#fff4dc', toneMapped: false});
const COHERENT_DIFFUSER_MATERIAL = new MeshBasicMaterial({color: '#fff7e8', toneMapped: false});
const SIGN_REAR = '#d8d2c7';
const TRACK_GEOMETRY = new BoxGeometry(1, 1, 1);
const TRACK_HEAD_BODY_GEOMETRY = new BoxGeometry(.14, .3, .13);
const TRACK_HEAD_LENS_GEOMETRY = new CircleGeometry(.075, 6);
const RECESSED_LENS_GEOMETRY = new CircleGeometry(.135, 8);
const WALL_WASHER_APERTURE_GEOMETRY = new PlaneGeometry(1, 1);
const PROTOTYPE_TRACK_HEAD_BODY_GEOMETRY = new CylinderGeometry(.105, .13, .28, 32);
const PROTOTYPE_TRACK_HEAD_SNOOT_GEOMETRY = new CylinderGeometry(.09, .105, .16, 48, 1, true);
const PROTOTYPE_TRACK_HEAD_LENS_GEOMETRY = new CircleGeometry(.076, 64);
const PROTOTYPE_TRACK_HEAD_YOKE_GEOMETRY = new TorusGeometry(.14, .022, 12, 48);
const PROTOTYPE_RECESSED_TRIM_GEOMETRY = new RingGeometry(.145, .215, 96);
const PROTOTYPE_RECESSED_BAFFLE_GEOMETRY = new CylinderGeometry(
  .14,
  .112,
  GALLERY_02_RECESS_PROFILE.baffleDepth,
  64,
  1,
  true,
);
const PROTOTYPE_RECESSED_GIMBAL_GEOMETRY = new TorusGeometry(.13, .021, 16, 64);
const PROTOTYPE_RECESSED_LENS_GEOMETRY = new CircleGeometry(.104, 64);
// Production rollout fixtures stay circular at their rendered size while
// avoiding the prototype-study tessellation cost across 24 permanent halls.
// The locked Gallery 01/02 references continue to use the geometries above.
const ROLLOUT_TRACK_HEAD_BODY_GEOMETRY = new CylinderGeometry(.105, .13, .28, 16);
const ROLLOUT_TRACK_HEAD_SNOOT_GEOMETRY = new CylinderGeometry(.09, .105, .16, 16, 1, true);
const ROLLOUT_TRACK_HEAD_LENS_GEOMETRY = new CircleGeometry(.076, 16);
const ROLLOUT_TRACK_HEAD_YOKE_GEOMETRY = new TorusGeometry(.14, .022, 6, 16);
const ROLLOUT_RECESSED_TRIM_GEOMETRY = new RingGeometry(.145, .215, 24);
const ROLLOUT_RECESSED_BAFFLE_GEOMETRY = new CylinderGeometry(
  .14,
  .112,
  GALLERY_02_RECESS_PROFILE.baffleDepth,
  24,
  1,
  true,
);
const ROLLOUT_RECESSED_GIMBAL_GEOMETRY = new TorusGeometry(.13, .021, 6, 16);
const ROLLOUT_RECESSED_LENS_GEOMETRY = new CircleGeometry(.104, 16);
// Scale a single sleeve per instance to enclose the off-axis gimbal and
// ceiling aperture. Straight downlights share both existing draw batches.
const aimedRecessGeometry = (segments: number, baffleSegments = segments) => ({
  recessedTrim: new RingGeometry(MUSEUM_AIMED_RECESS.trimInnerRadius, MUSEUM_AIMED_RECESS.trimOuterRadius, segments),
  recessedBaffle: new CylinderGeometry(1, 1, MUSEUM_AIMED_RECESS.baffleDepth, baffleSegments, 1, true),
});
const PROTOTYPE_AIMED_RECESS = aimedRecessGeometry(96, 64);
const ROLLOUT_AIMED_RECESS = aimedRecessGeometry(24);
const FIXTURE_DARK_MATERIAL = new MeshStandardMaterial({
  color: '#252729',
  metalness: .3,
  roughness: .54,
});
const FIXTURE_LENS_MATERIAL = new MeshStandardMaterial({
  color: '#eadcc4',
  emissive: LUMINOUS,
  emissiveIntensity: 1.04,
  roughness: .7,
});
const PROTOTYPE_BLACK_MATERIAL = new MeshStandardMaterial({
  color: '#050606',
  metalness: .22,
  roughness: .46,
});
const PROTOTYPE_RECESS_BAFFLE_MATERIAL = new MeshStandardMaterial({
  color: '#050606',
  metalness: .14,
  roughness: .58,
  side: BackSide,
});
// The downward-facing metal sees very little of the overhead key. Approximate
// the reflected room fill and a warm glancing highlight without a reflection
// texture, another light, or a second draw. The lens itself is independent.
function fixtureFinish(color: string, interior = false) {
  const material = new MeshStandardMaterial({
    color, metalness: .42, roughness: .39, emissive: color, emissiveIntensity: .115,
    ...(interior ? {side: BackSide} : {}),
  });
  material.customProgramCacheKey = () => 'museum-fixture-metal-v1';
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      float grazing = 1.0 - saturate(abs(dot(normal, geometryViewDir)));
      outgoingLight += vec3(.085, .068, .047) * grazing * grazing * grazing;
      #include <opaque_fragment>
    `);
  };
  return material;
}
const GRAPHITE_HARDWARE = fixtureFinish('#666a70');
const BRONZE_HARDWARE = fixtureFinish('#a88863');
const BRONZE_LINER = fixtureFinish('#967e65', true);
const CEILING_TRIM_MATERIAL = new MeshStandardMaterial({
  ...MUSEUM_CANONICAL_CEILING_MATERIAL,
});

// At a distance use the mean indirect light from the finished ceiling. The
// detailed light map replaces only the spatial variation as visitors approach.
function distantCeiling(hallId: string, daylight: boolean) {
  const {ceiling} = distantLight[hallId as keyof typeof distantLight];
  const material = new MeshStandardMaterial({...MUSEUM_CANONICAL_CEILING_MATERIAL, color: galleryFinish(hallId).ceiling});
  material.emissive.fromArray(ceiling).multiply(material.color).multiplyScalar(1 / (255 * Math.PI));
  material.color.multiplyScalar(daylight ? .76 : .50);
  material.onBeforeCompile = shader => applyCeilingInlay(shader, hallId);
  material.customProgramCacheKey = () => 'museum-distant-ceiling-v1';
  return {material, dispose: () => material.dispose()};
}
const PROTOTYPE_3000K_STANDARD_MATERIAL = new MeshStandardMaterial({
  color: '#ffd6a0',
  emissive: '#ffd6a0',
  emissiveIntensity: .72,
  roughness: .62,
});
const PROTOTYPE_3000K_ANCHOR_MATERIAL = new MeshStandardMaterial({
  color: '#ffd6a0',
  emissive: '#ffd6a0',
  emissiveIntensity: 1.152,
  roughness: .62,
});
const PROTOTYPE_3000K_CIRCULATION_MATERIAL = new MeshStandardMaterial({
  color: '#ffd6a0',
  emissive: '#ffd6a0',
  emissiveIntensity: .82,
  roughness: .68,
});
const PROTOTYPE_DIFFUSER_MATERIAL = new MeshStandardMaterial({
  color: '#f4d1a0',
  emissive: '#ffd6a0',
  emissiveIntensity: 1.05,
  roughness: .72,
});
const prototypeLightingEnabled = (): boolean => !(
  import.meta.env.DEV
  && typeof window !== 'undefined'
  && new URLSearchParams(window.location.search).get('museumLightingPrototype') === '0'
);

function CoherentCeilingBox({hallId, width, depth, x, z, ceilingHeight, material}: {
  hallId: string; width: number; depth: number; x: number; z: number; ceilingHeight: number; material: MeshStandardMaterial;
}) {
  const geometry = useMemo(() => {
    const result = new BoxGeometry(width, .18, depth);
    applyMuseumCoherentCeilingUv(result, hallId, [x, ceilingHeight + .09, z]);
    return result;
  }, [hallId, width, depth, x, z, ceilingHeight]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh position={[x, ceilingHeight + .09, z]} geometry={geometry} material={material}/>;
}

function CellShell({cell, floorIndex, reflectionBounds, floorContacts, hallId, renaissance, forum, customAmbient, recessedCeiling, pilotWalls, pilotLighting, coherentCeilingMaterial, worldTransform}: {
  floorIndex: number;
  cell: MuseumSpatialCell;
  hallId: string;
  renaissance: boolean;
  forum: boolean;
  customAmbient: boolean;
  recessedCeiling: boolean;
  pilotWalls?: readonly MuseumWallDefinition[];
  floorContacts?: readonly FloorContact[];
  reflectionBounds?: MuseumSpatialCell['bounds'];
  pilotLighting?: MuseumLightingDefinition;
  coherentCeilingMaterial?: MeshStandardMaterial;
  worldTransform: MuseumWorldTransform;
}) {
  const bounds = cell.renderBounds ?? cell.bounds;
  const width = bounds.maxX - bounds.minX;
  const depth = bounds.maxZ - bounds.minZ;
  const x = (bounds.minX + bounds.maxX) / 2;
  const z = (bounds.minZ + bounds.maxZ) / 2;
  const renderCell = bounds === cell.bounds ? cell : {...cell, bounds};
  const stone = museumCollectionStudy() ? galleryFinish(hallId).stone : FLOOR;
  // Generate the per-cell light and reflection canvases on different
  // frames. The same continuous stone stays visible while they are queued.
  const [floorReady, setFloorReady] = useState(Boolean(pilotWalls));
  useEffect(() => {
    if (!pilotWalls) {
      setFloorReady(false);
      return;
    }
    if (floorReady || !museumCollectionStudy()) return;
    let remaining = 2 + floorIndex * 2;
    let frame = requestAnimationFrame(function next() {
      if (--remaining === 0) setFloorReady(true);
      else frame = requestAnimationFrame(next);
    });
    return () => cancelAnimationFrame(frame);
  }, [floorIndex, pilotWalls, floorReady]);
  return <group userData={{
    spatialCellId: cell.id,
    museumStructuralId: `cell:${cell.id}`,
  }}>
    {pilotWalls && (floorReady || !museumCollectionStudy()) && museumHallHasCoherentPilot(hallId) ? <MuseumCoherentFloor cell={cell} reflectionBounds={reflectionBounds} contacts={floorContacts} walls={pilotWalls} lighting={pilotLighting} color={stone} worldTransform={worldTransform}/>
      : museumCollectionStudy() && museumHallHasCoherentPilot(hallId)
      ? <MuseumCoherentCirculationFloor cell={cell} color={stone} worldTransform={worldTransform} lighting={pilotLighting}/>
      : <mesh position={[x, -.11, z]} receiveShadow>
      <boxGeometry args={[width, .22, depth]}/>
      {pilotWalls ? <MuseumPilotFloorMaterial cell={cell} walls={pilotWalls} color={FLOOR} lighting={pilotLighting}/> : <meshStandardMaterial
        color={cell.kind === 'passage'
          ? FLOOR_PASSAGE
          : forum
            ? '#3f3b34'
            : renaissance
              ? '#443a33'
              : FLOOR}
        roughness={.82}
        metalness={.012}
      />}
    </mesh>}
    {!recessedCeiling && (coherentCeilingMaterial?.lightMap
      ? <CoherentCeilingBox hallId={hallId} width={width} depth={depth} x={x} z={z} ceilingHeight={cell.ceilingHeight} material={coherentCeilingMaterial}/>
      : <mesh position={[x, cell.ceilingHeight + .09, z]} material={coherentCeilingMaterial ?? CEILING_TRIM_MATERIAL}>
        <boxGeometry args={[width, .18, depth]}/>
      </mesh>)}
    {!customAmbient && <CeilingLightStrips cell={renderCell}/>}
  </group>;
}

function CeilingLightStrips({cell}: {cell: MuseumSpatialCell}) {
  const width = cell.bounds.maxX - cell.bounds.minX;
  const depth = cell.bounds.maxZ - cell.bounds.minZ;
  const x = (cell.bounds.minX + cell.bounds.maxX) / 2;
  const z = (cell.bounds.minZ + cell.bounds.maxZ) / 2;
  const y = cell.ceilingHeight - .015;
  const alongZ = depth >= width;
  if (cell.kind === 'passage') return <mesh position={[x, y, z]}>
    <boxGeometry args={alongZ ? [1.02, .035, Math.max(1.1, depth - .65)] : [Math.max(1.1, width - .65), .035, 1.02]}/>
    <meshStandardMaterial color="#e4d7bf" emissive={LUMINOUS} emissiveIntensity={1.05} roughness={.72}/>
  </mesh>;
  const run = Math.max(3, (alongZ ? depth : width) - 4);
  const offset = Math.min(5, (alongZ ? width : depth) * .23);
  return <group>{[-offset, offset].map((lane) => <mesh key={lane} position={alongZ ? [x + lane, y, z] : [x, y, z + lane]}>
    <boxGeometry args={alongZ ? [.7, .035, run] : [run, .035, .7]}/>
    <meshStandardMaterial color="#e4d7bf" emissive={LUMINOUS} emissiveIntensity={1.05} roughness={.72}/>
  </mesh>)}</group>;
}

function GalleryWall({wall, wallMaterial, stabilizeTrim = false}: {wall: MuseumWallDefinition; wallMaterial: MuseumWallMaterialSpec; stabilizeTrim?: boolean}) {
  const bottom = wall.bottom ?? 0;
  const {center, size, longAxis} = resolveMuseumWallRenderGeometry(wall);
  const edgeSize = longAxis === 'width'
    ? {width: size.width, depth: size.depth + .025}
    : {width: size.width + .025, depth: size.depth};
  return <group position={[center.x, bottom + wall.height / 2, center.z]} rotation={[0, wall.rotation, 0]} userData={{wallColliderId: wall.id, openingId: wall.openingId}}>
    <mesh receiveShadow><boxGeometry args={[size.width, wall.height, size.depth]}/><meshStandardMaterial {...wallMaterial}/></mesh>
    {/* Trim end caps share the wall's end plane. Bias their depth, not the
        geometry, so the doorway dimensions and collisions remain exact. */}
    {bottom === 0 && <mesh position={[0, -wall.height / 2 + .075, 0]}><boxGeometry args={[edgeSize.width, .15, edgeSize.depth]}/><meshStandardMaterial {...MUSEUM_CANONICAL_WALL_EDGE_MATERIAL} polygonOffset={stabilizeTrim} polygonOffsetFactor={-1} polygonOffsetUnits={-1}/></mesh>}
  </group>;
}

function ThresholdFascia({connection, cells, wallMaterial}: {connection: MuseumSpatialConnection; cells: readonly MuseumSpatialCell[]; wallMaterial: MuseumWallMaterialSpec}) {
  const from = cells.find(({id}) => id === connection.fromCellId);
  const to = cells.find(({id}) => id === connection.toCellId);
  if (!from || !to) return null;
  const lower = Math.min(from.ceilingHeight, to.ceilingHeight);
  const upper = Math.max(from.ceilingHeight, to.ceilingHeight);
  if (upper - lower < .02) return null;
  const {openingBounds} = connection;
  const x = (openingBounds.minX + openingBounds.maxX) / 2;
  const z = (openingBounds.minZ + openingBounds.maxZ) / 2;
  const width = Math.max(.42, openingBounds.maxX - openingBounds.minX);
  const depth = Math.max(.42, openingBounds.maxZ - openingBounds.minZ);
  return <mesh position={[x, (lower + upper) / 2, z]} userData={{
    thresholdFasciaId: connection.id,
    museumStructuralId: `threshold-fascia:${connection.id}`,
  }}>
    <boxGeometry args={[width, upper - lower + .08, depth]}/>
    <meshStandardMaterial {...wallMaterial}/>
  </mesh>;
}

type FixtureDefinition = MuseumLightingFixtureDefinition | MuseumExhibitLightDefinition;

function InstanceBatch({
  geometry,
  material,
  matrices,
  userData,
}: {
  geometry: BufferGeometry;
  material: Material;
  matrices: readonly Matrix4[];
  userData: Record<string, unknown>;
}) {
  const meshRef = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
  }, [matrices]);
  useLayoutEffect(() => {
    const mesh = meshRef.current;
    // Keep shared fixture geometry/materials; release this batch's own GPU
    // instance attributes, which dispose={null} otherwise leaves behind.
    return () => mesh?.dispose();
  }, [geometry, material, matrices.length]);
  if (!matrices.length) return null;
  return <instancedMesh
    ref={meshRef}
    args={[geometry, material, matrices.length]}
    dispose={null}
    userData={userData}
  />;
}

function Gallery02RecessedCeiling({cells, lighting, hallId, coherentMaterial}: {
  cells: readonly MuseumSpatialCell[];
  lighting: MuseumLightingDefinition;
  hallId: string;
  coherentMaterial?: MeshStandardMaterial;
}) {
  const coherent = museumHallHasCoherentPilot(hallId);
  const ceilingHeight = cells[0]?.ceilingHeight ?? 6.2;
  const study = gallery02LampStudy(hallId);
  const wells = study === 'daylight' ? lighting.ambientDiffusers : undefined;
  const bounds = useMemo(() => cells.reduce((extent, cell) => ({
    minX: Math.min(extent.minX, (cell.renderBounds ?? cell.bounds).minX),
    maxX: Math.max(extent.maxX, (cell.renderBounds ?? cell.bounds).maxX),
    minZ: Math.min(extent.minZ, (cell.renderBounds ?? cell.bounds).minZ),
    maxZ: Math.max(extent.maxZ, (cell.renderBounds ?? cell.bounds).maxZ),
  }), {minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity}), [cells]);
  const cutouts = useMemo(() => study ? [] : [
    ...(lighting.fixtures ?? []).filter(({prototypeRole, lightingRole}) => (
      prototypeRole === 'gallery-02-recessed-gimbal' || lightingRole === 'recessed-gimbal'
    ))
      .map(fixture => coherent
        ? {...museumAimedRecess(fixture), radius: MUSEUM_AIMED_RECESS.cutoutRadius}
        : {...fixture.mountPosition, radius: GALLERY_02_RECESS_PROFILE.cutoutRadius}),
    ...(lighting.circulationDownlights ?? []).map(({position}) => ({...position, radius: GALLERY_02_RECESS_PROFILE.cutoutRadius})),
    ...(lighting.passageIlluminators ?? [])
      .filter(({kind}) => kind === 'recess')
      .map(({position}) => ({...position, radius: GALLERY_02_RECESS_PROFILE.cutoutRadius})),
  ], [lighting, coherent, study]);
  const geometry = useMemo(() => {
    const {minX, maxX, minZ, maxZ} = bounds;
    const shape = new Shape();
    shape.moveTo(minX, minZ);
    shape.lineTo(maxX, minZ);
    shape.lineTo(maxX, maxZ);
    shape.lineTo(minX, maxZ);
    shape.closePath();
    for (const {center: {x, z}} of wells ?? []) {
      const hole = new Path();
      hole.moveTo(x - 1.54, z - 1.54);
      hole.lineTo(x - 1.54, z + 1.54);
      hole.lineTo(x + 1.54, z + 1.54);
      hole.lineTo(x + 1.54, z - 1.54);
      hole.closePath();
      shape.holes.push(hole);
    }
    for (const cutout of cutouts) {
      const hole = new Path();
      hole.absarc(cutout.x, cutout.z, cutout.radius, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
    const ceilingGeometry = new ShapeGeometry(shape, 16);
    ceilingGeometry.rotateX(Math.PI / 2);
    return ceilingGeometry;
  }, [bounds, cutouts, wells]);
  // The plate is permanent. Add its fixed lightmap coordinates when the
  // pack first arrives, without re-triangulating holes on each residency change.
  useLayoutEffect(() => {
    if (coherentMaterial?.lightMap && !geometry.hasAttribute('uv1')) {
      applyMuseumCoherentCeilingUv(geometry, hallId, [0, ceilingHeight, 0]);
    }
  }, [geometry, hallId, ceilingHeight, coherentMaterial]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const width = bounds.maxX - bounds.minX;
  const depth = bounds.maxZ - bounds.minZ;
  const x = (bounds.minX + bounds.maxX) / 2;
  const z = (bounds.minZ + bounds.maxZ) / 2;
  const backingGap = wells ? .32 : GALLERY_02_RECESS_PROFILE.baffleDepth + .02;
  return <group userData={{museumStructuralId: 'gallery-02-perforated-recess-ceiling', ceilingCutoutCount: wells?.length ?? cutouts.length}}>
    <mesh geometry={geometry} material={coherentMaterial ?? CEILING_TRIM_MATERIAL} position={[0, ceilingHeight, 0]}/>
    {(cutouts.length > 0 || wells) && <mesh position={[x, ceilingHeight + backingGap + .09, z]} material={coherent ? PROTOTYPE_BLACK_MATERIAL : CEILING_TRIM_MATERIAL}>
      <boxGeometry args={[width, .18, depth]}/>
    </mesh>}
  </group>;
}

const scaledBoxMatrix = (
  center: {x: number; y: number; z: number},
  size: {width: number; height: number; depth: number},
) => new Matrix4().compose(
  new Vector3(center.x, center.y, center.z),
  new Quaternion(),
  new Vector3(size.width, size.height, size.depth),
);

const trackMatrices = (tracks: readonly MuseumTrackDefinition[]): readonly Matrix4[] => tracks.flatMap(
  (track) => (track.segments ?? [track]).map((segment) => new Matrix4().compose(
    new Vector3(segment.center.x, segment.center.y, segment.center.z),
    new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), segment.rotationY ?? 0),
    new Vector3(segment.size.width, segment.size.height, segment.size.depth),
  )),
);

function MuseumDetailedAmbientDiffusers({hallId, diffusers, passages}: {
  hallId: string;
  diffusers: readonly MuseumAmbientDiffuserDefinition[];
  passages: readonly MuseumPassageIlluminatorDefinition[];
}) {
  const ceilingElements = useMemo(() => [
    ...diffusers.map(({id, center, size}) => ({id, center, size})),
    ...passages.filter(({kind}) => kind === 'slot').map(({id, position, size}) => ({
      id,
      center: position,
      size: size!,
    })),
  ], [diffusers, passages]);
  const batches = useMemo(() => ({
    trims: ceilingElements.map(({center, size}) => scaledBoxMatrix(
      {...center, y: center.y + .006},
      {width: size.width + .18, height: .02, depth: size.depth + .18},
    )),
    apertures: ceilingElements.map(({center, size}) => scaledBoxMatrix(
      {...center, y: center.y - .008},
      {width: size.width + .08, height: .025, depth: size.depth + .08},
    )),
    lenses: ceilingElements.map(({center, size}) => scaledBoxMatrix(
      {...center, y: center.y - .022},
      size,
    )),
  }), [ceilingElements]);
  const userData = {museumLightingHallId: hallId, museumDetailedAmbient: true};
  const coherent = museumHallHasCoherentPilot(hallId);
  if (gallery02LampStudy(hallId)) return null;
  return <group userData={{museumDetailedAmbientFor: hallId}}>
    <InstanceBatch geometry={TRACK_GEOMETRY} material={CEILING_TRIM_MATERIAL} matrices={batches.trims} userData={{...userData, museumStructuralId: `lighting-detailed-diffuser-trims:${hallId}`}}/>
    <InstanceBatch geometry={TRACK_GEOMETRY} material={coherent ? GRAPHITE_HARDWARE : PROTOTYPE_BLACK_MATERIAL} matrices={batches.apertures} userData={{...userData, museumStructuralId: `lighting-detailed-diffuser-apertures:${hallId}`}}/>
    <InstanceBatch geometry={TRACK_GEOMETRY} material={coherent ? COHERENT_DIFFUSER_MATERIAL : PROTOTYPE_DIFFUSER_MATERIAL} matrices={batches.lenses} userData={{...userData, museumStructuralId: `lighting-detailed-diffuser-lenses:${hallId}`}}/>
  </group>;
}

const fixtureRootMatrix = (definition: FixtureDefinition): Matrix4 => {
  const direction = new Vector3(
    definition.target.x - definition.mountPosition.x,
    definition.target.y - definition.mountPosition.y,
    definition.target.z - definition.mountPosition.z,
  ).normalize();
  const quaternion = new Quaternion().setFromUnitVectors(new Vector3(0, -1, 0), direction);
  return new Matrix4().compose(
    new Vector3(definition.mountPosition.x, definition.mountPosition.y, definition.mountPosition.z),
    quaternion,
    new Vector3(1, 1, 1),
  );
};

const horizontalRoundMatrix = ({x, y, z}: {x: number; y: number; z: number}) => new Matrix4()
  .makeTranslation(x, y, z)
  .multiply(new Matrix4().makeRotationX(Math.PI / 2));

const recessedOpticRootMatrix = (definition: MuseumLightingFixtureDefinition, coherent: boolean): Matrix4 => {
  const direction = new Vector3(
    definition.target.x - definition.mountPosition.x,
    definition.target.y - definition.mountPosition.y,
    definition.target.z - definition.mountPosition.z,
  ).normalize();
  const ceilingPlaneY = definition.mountPosition.y + GALLERY_02_RECESS_PROFILE.mountInset;
  return new Matrix4().compose(
    new Vector3(
      definition.mountPosition.x,
      ceilingPlaneY + (coherent ? MUSEUM_AIMED_RECESS : GALLERY_02_RECESS_PROFILE).opticCenterInset,
      definition.mountPosition.z,
    ),
    new Quaternion().setFromUnitVectors(new Vector3(0, -1, 0), direction),
    new Vector3(1, 1, 1),
  );
};

const detailedFixtureRole = (
  fixture: MuseumLightingFixtureDefinition,
): 'track-head' | 'recessed-gimbal' | undefined => fixture.lightingRole
  ?? (fixture.prototypeRole === 'gallery-01-track-head'
    ? 'track-head'
    : fixture.prototypeRole === 'gallery-02-recessed-gimbal'
      ? 'recessed-gimbal'
      : undefined);

const pushCirculationRecess = (
  downlight: MuseumCirculationDownlightDefinition,
  coherent: boolean,
  trims: Matrix4[],
  baffles: Matrix4[],
  lenses: Matrix4[],
) => {
  const {position} = downlight;
  const trim = horizontalRoundMatrix({...position, y: position.y - GALLERY_02_RECESS_PROFILE.trimInset});
  const baffle = new Matrix4().makeTranslation(
    position.x,
    position.y + GALLERY_02_RECESS_PROFILE.baffleDepth / 2,
    position.z,
  );
  if (coherent) {
    const scale = .145 / MUSEUM_AIMED_RECESS.trimInnerRadius;
    trim.scale(new Vector3(scale, scale, 1));
    baffle.scale(new Vector3(.155, 1, .155));
  }
  trims.push(trim);
  baffles.push(baffle);
  lenses.push(horizontalRoundMatrix({
    ...position,
    y: position.y + GALLERY_02_RECESS_PROFILE.opticCenterInset,
  }));
};

function MuseumLightingInstallationDefault({hallId, lighting}: {
  hallId: string;
  lighting: MuseumLightingDefinition;
}) {
  const batches = useMemo(() => {
    const tracks = trackMatrices(lighting.tracks);
    const fixtures: readonly FixtureDefinition[] = lighting.fixtures ?? lighting.exhibitLights;
    const trackHeadBodies: Matrix4[] = [];
    const trackHeadLenses: Matrix4[] = [];
    const recessedLenses: Matrix4[] = [];
    const wallWashers: Matrix4[] = [];
    for (const fixture of fixtures) {
      const kind = 'kind' in fixture ? fixture.kind : 'track-head';
      const root = fixtureRootMatrix(fixture);
      if (kind === 'track-head') {
        trackHeadBodies.push(root.clone().multiply(new Matrix4().makeTranslation(0, -.13, 0)));
        trackHeadLenses.push(root.clone()
          .multiply(new Matrix4().makeTranslation(0, -.292, 0))
          .multiply(new Matrix4().makeRotationX(Math.PI / 2)));
      } else if (kind === 'recessed-spot') {
        recessedLenses.push(root.clone()
          .multiply(new Matrix4().makeTranslation(0, -.055, 0))
          .multiply(new Matrix4().makeRotationX(Math.PI / 2)));
      } else {
        const width = 'width' in fixture ? fixture.width : .9;
        wallWashers.push(root.clone()
          .multiply(new Matrix4().makeTranslation(0, -.075, 0))
          .multiply(new Matrix4().makeRotationX(Math.PI / 2))
          .multiply(new Matrix4().makeScale(Math.max(.7, width - .18), .12, 1)));
      }
    }
    const fixtureMetadata = fixtures.map((fixture) => ({
      id: fixture.id,
      kind: 'kind' in fixture ? fixture.kind : 'track-head',
      ...('targetGroupId' in fixture ? {
        targetGroupId: fixture.targetGroupId,
        sourceIds: fixture.sourceIds,
        spatialCellId: fixture.spatialCellId,
      } : {}),
    }));
    return {tracks, trackHeadBodies, trackHeadLenses, recessedLenses, wallWashers, fixtureMetadata};
  }, [lighting]);
  const sharedUserData = {
    museumLightingHallId: hallId,
    museumFixtureInstances: batches.fixtureMetadata,
  };
  return <group userData={{museumLightingInstallationFor: hallId}}>
    <InstanceBatch
      geometry={TRACK_GEOMETRY}
      material={FIXTURE_DARK_MATERIAL}
      matrices={batches.tracks}
      userData={{...sharedUserData, museumStructuralId: `lighting-tracks:${hallId}`}}
    />
    <InstanceBatch
      geometry={TRACK_HEAD_BODY_GEOMETRY}
      material={FIXTURE_DARK_MATERIAL}
      matrices={batches.trackHeadBodies}
      userData={{...sharedUserData, museumStructuralId: `lighting-track-heads:${hallId}`}}
    />
    <InstanceBatch
      geometry={TRACK_HEAD_LENS_GEOMETRY}
      material={museumHallHasCoherentPilot(hallId) ? COHERENT_FIXTURE_LENS_MATERIAL : FIXTURE_LENS_MATERIAL}
      matrices={batches.trackHeadLenses}
      userData={{...sharedUserData, museumStructuralId: `lighting-track-lenses:${hallId}`}}
    />
    <InstanceBatch
      geometry={RECESSED_LENS_GEOMETRY}
      material={museumHallHasCoherentPilot(hallId) ? COHERENT_FIXTURE_LENS_MATERIAL : FIXTURE_LENS_MATERIAL}
      matrices={batches.recessedLenses}
      userData={{...sharedUserData, museumStructuralId: `lighting-recessed-lenses:${hallId}`}}
    />
    <InstanceBatch
      geometry={WALL_WASHER_APERTURE_GEOMETRY}
      material={museumHallHasCoherentPilot(hallId) ? COHERENT_FIXTURE_LENS_MATERIAL : FIXTURE_LENS_MATERIAL}
      matrices={batches.wallWashers}
      userData={{...sharedUserData, museumStructuralId: `lighting-wall-washers:${hallId}`}}
    />
  </group>;
}

function MuseumDetailedLightingInstallation({hallId, lighting}: {
  hallId: string;
  lighting: MuseumLightingDefinition;
}) {
  const productionRollout = Boolean(lighting.lightingStandard);
  const coherent = museumHallHasCoherentPilot(hallId);
  const study = gallery02LampStudy(hallId);
  const batches = useMemo(() => {
    // The study combines the visible hardware with its ceiling cutouts.
    // Only the focused comparison removes the old central area source.
    const fixtures = study ? [] : lighting.fixtures ?? [];
    const tracks = trackMatrices(lighting.tracks);
    const trackBodies: Matrix4[] = [];
    const trackSnoots: Matrix4[] = [];
    const trackYokes: Matrix4[] = [];
    const trackLenses: Matrix4[] = [];
    const trackAnchorLenses: Matrix4[] = [];
    const recessedTrims: Matrix4[] = [];
    const recessedBaffles: Matrix4[] = [];
    const recessedGimbals: Matrix4[] = [];
    const recessedLenses: Matrix4[] = [];
    const recessedAnchorLenses: Matrix4[] = [];
    const circulationLenses: Matrix4[] = [];
    const surfaceCirculationLenses: Matrix4[] = [];
    // Only the stock finish uses different lens materials by role. With
    // equal emissions, keep the aimed lenses in fixture order, then append
    // the straight downlights that share the same recessed disc geometry.
    const downlightLenses = coherent ? recessedLenses : circulationLenses;

    for (const fixture of fixtures) {
      const root = fixtureRootMatrix(fixture);
      const separateAnchor = !coherent && (fixture.contrastScale ?? 1) > 1;
      const role = detailedFixtureRole(fixture);
      if (role === 'track-head') {
        trackBodies.push(root.clone().multiply(new Matrix4().makeTranslation(0, -.15, 0)));
        trackSnoots.push(root.clone().multiply(new Matrix4().makeTranslation(0, -.3, 0)));
        trackYokes.push(root.clone()
          .multiply(new Matrix4().makeTranslation(0, -.14, 0))
          .multiply(new Matrix4().makeRotationX(Math.PI / 2)));
        (separateAnchor ? trackAnchorLenses : trackLenses).push(root.clone()
          // The closed body ends at -.29; the snoot lip ends at -.38.
          // Keep the emitting face between them, not behind the opaque body cap.
          .multiply(new Matrix4().makeTranslation(0, coherent ? -.345 : -.255, 0))
          .multiply(new Matrix4().makeRotationX(Math.PI / 2)));
      } else if (role === 'recessed-gimbal') {
        const ceilingPlaneY = fixture.mountPosition.y + GALLERY_02_RECESS_PROFILE.mountInset;
        const opticRoot = recessedOpticRootMatrix(fixture, coherent);
        const opening = coherent ? museumAimedRecess(fixture) : undefined;
        recessedTrims.push(horizontalRoundMatrix({
          x: opening?.x ?? fixture.mountPosition.x,
          y: ceilingPlaneY - GALLERY_02_RECESS_PROFILE.trimInset,
          z: opening?.z ?? fixture.mountPosition.z,
        }));
        const sleeve = new Matrix4().makeTranslation(
          opening?.sleeveX ?? fixture.mountPosition.x,
          ceilingPlaneY + GALLERY_02_RECESS_PROFILE.baffleDepth / 2,
          opening?.sleeveZ ?? fixture.mountPosition.z,
        );
        if (opening) sleeve.scale(new Vector3(opening.sleeveRadius, 1, opening.sleeveRadius));
        recessedBaffles.push(sleeve);
        recessedGimbals.push(opticRoot.clone().multiply(new Matrix4().makeRotationX(Math.PI / 2)));
        (separateAnchor ? recessedAnchorLenses : recessedLenses).push(opticRoot.clone()
          .multiply(new Matrix4().makeTranslation(0, .012, 0))
          .multiply(new Matrix4().makeRotationX(Math.PI / 2)));
      }
    }
    for (const downlight of study ? [] : lighting.circulationDownlights ?? []) {
      if (lighting.lightingStandard?.system === 'track') {
        surfaceCirculationLenses.push(horizontalRoundMatrix({
          ...downlight.position,
          y: downlight.position.y - .022,
        }));
      } else {
        pushCirculationRecess(downlight, coherent, recessedTrims, recessedBaffles, downlightLenses);
      }
    }
    for (const passage of lighting.passageIlluminators ?? []) {
      if (passage.kind !== 'recess') continue;
      pushCirculationRecess(
        {id: passage.id, position: passage.position, colorTemperatureK: passage.colorTemperatureK},
        coherent,
        recessedTrims,
        recessedBaffles,
        downlightLenses,
      );
    }
    return {
      fixtures,
      tracks,
      trackBodies,
      trackSnoots,
      trackYokes,
      trackLenses,
      trackAnchorLenses,
      recessedTrims,
      recessedBaffles,
      recessedGimbals,
      recessedLenses,
      recessedAnchorLenses,
      circulationLenses,
      surfaceCirculationLenses,
    };
  }, [lighting, coherent, study]);
  const fixtureMetadata = batches.fixtures.map((fixture) => ({
    id: fixture.id,
    prototypeRole: fixture.prototypeRole,
    lightingRole: fixture.lightingRole,
    trackSegmentId: fixture.trackSegmentId,
    sourceOverrideId: fixture.sourceOverrideId,
    contrastScale: fixture.contrastScale,
    sourceIds: fixture.sourceIds,
    spatialCellId: fixture.spatialCellId,
  }));
  const userData = {museumLightingHallId: hallId, museumFixtureInstances: fixtureMetadata};
  const detailedGeometry = productionRollout ? {
    trackBody: ROLLOUT_TRACK_HEAD_BODY_GEOMETRY,
    trackSnoot: ROLLOUT_TRACK_HEAD_SNOOT_GEOMETRY,
    trackYoke: ROLLOUT_TRACK_HEAD_YOKE_GEOMETRY,
    trackLens: ROLLOUT_TRACK_HEAD_LENS_GEOMETRY,
    recessedTrim: ROLLOUT_RECESSED_TRIM_GEOMETRY,
    recessedBaffle: ROLLOUT_RECESSED_BAFFLE_GEOMETRY,
    recessedGimbal: ROLLOUT_RECESSED_GIMBAL_GEOMETRY,
    recessedLens: ROLLOUT_RECESSED_LENS_GEOMETRY,
    ...(coherent ? ROLLOUT_AIMED_RECESS : {}),
  } : {
    trackBody: PROTOTYPE_TRACK_HEAD_BODY_GEOMETRY,
    trackSnoot: PROTOTYPE_TRACK_HEAD_SNOOT_GEOMETRY,
    trackYoke: PROTOTYPE_TRACK_HEAD_YOKE_GEOMETRY,
    trackLens: PROTOTYPE_TRACK_HEAD_LENS_GEOMETRY,
    recessedTrim: PROTOTYPE_RECESSED_TRIM_GEOMETRY,
    recessedBaffle: PROTOTYPE_RECESSED_BAFFLE_GEOMETRY,
    recessedGimbal: PROTOTYPE_RECESSED_GIMBAL_GEOMETRY,
    recessedLens: PROTOTYPE_RECESSED_LENS_GEOMETRY,
    ...(coherent ? PROTOTYPE_AIMED_RECESS : {}),
  };
  const housing = coherent ? GRAPHITE_HARDWARE : FIXTURE_DARK_MATERIAL;
  const lens = coherent ? COHERENT_FIXTURE_LENS_MATERIAL : PROTOTYPE_3000K_STANDARD_MATERIAL;
  const lensRole = coherent ? 'all' : 'standard';
  return <group userData={{museumDetailedLightingFor: hallId}}>
    <InstanceBatch geometry={TRACK_GEOMETRY} material={housing} matrices={batches.tracks} userData={{...userData, museumStructuralId: `lighting-detailed-tracks:${hallId}`}}/>
    <InstanceBatch geometry={detailedGeometry.trackBody} material={housing} matrices={batches.trackBodies} userData={{...userData, museumStructuralId: `lighting-detailed-track-bodies:${hallId}`}}/>
    <InstanceBatch geometry={detailedGeometry.trackSnoot} material={coherent ? GRAPHITE_HARDWARE : PROTOTYPE_BLACK_MATERIAL} matrices={batches.trackSnoots} userData={{...userData, museumStructuralId: `lighting-detailed-track-snoots:${hallId}`}}/>
    <InstanceBatch geometry={detailedGeometry.trackYoke} material={coherent ? BRONZE_HARDWARE : FIXTURE_DARK_MATERIAL} matrices={batches.trackYokes} userData={{...userData, museumStructuralId: `lighting-detailed-track-yokes:${hallId}`}}/>
    <InstanceBatch geometry={detailedGeometry.trackLens} material={lens} matrices={batches.trackLenses} userData={{...userData, museumStructuralId: `lighting-detailed-track-${lensRole}-lenses:${hallId}`}}/>
    {!coherent && <InstanceBatch geometry={detailedGeometry.trackLens} material={PROTOTYPE_3000K_ANCHOR_MATERIAL} matrices={batches.trackAnchorLenses} userData={{...userData, museumStructuralId: `lighting-detailed-track-anchor-lenses:${hallId}`}}/>}
    <InstanceBatch geometry={detailedGeometry.recessedTrim} material={coherent ? BRONZE_HARDWARE : CEILING_TRIM_MATERIAL} matrices={batches.recessedTrims} userData={{...userData, museumStructuralId: `lighting-detailed-recessed-trims:${hallId}`}}/>
    <InstanceBatch geometry={detailedGeometry.recessedBaffle} material={coherent ? BRONZE_LINER : PROTOTYPE_RECESS_BAFFLE_MATERIAL} matrices={batches.recessedBaffles} userData={{...userData, museumStructuralId: `lighting-detailed-recessed-baffles:${hallId}`}}/>
    <InstanceBatch geometry={detailedGeometry.recessedGimbal} material={housing} matrices={batches.recessedGimbals} userData={{...userData, museumStructuralId: `lighting-detailed-recessed-gimbals:${hallId}`}}/>
    <InstanceBatch geometry={detailedGeometry.recessedLens} material={lens} matrices={batches.recessedLenses} userData={{...userData, museumStructuralId: `lighting-detailed-recessed-${lensRole}-lenses:${hallId}`}}/>
    {!coherent && <InstanceBatch geometry={detailedGeometry.recessedLens} material={PROTOTYPE_3000K_ANCHOR_MATERIAL} matrices={batches.recessedAnchorLenses} userData={{...userData, museumStructuralId: `lighting-detailed-recessed-anchor-lenses:${hallId}`}}/>}
    {!coherent && <InstanceBatch geometry={detailedGeometry.recessedLens} material={PROTOTYPE_3000K_CIRCULATION_MATERIAL} matrices={batches.circulationLenses} userData={{...userData, museumStructuralId: `lighting-detailed-recessed-circulation-lenses:${hallId}`}}/>}
    <InstanceBatch geometry={detailedGeometry.recessedLens} material={coherent ? COHERENT_FIXTURE_LENS_MATERIAL : PROTOTYPE_3000K_CIRCULATION_MATERIAL} matrices={batches.surfaceCirculationLenses} userData={{...userData, museumStructuralId: `lighting-detailed-surface-circulation-lenses:${hallId}`}}/>
    {study !== 'focused' && lighting.circulationLightPool && <rectAreaLight
      position={[
        lighting.circulationLightPool.position.x,
        lighting.circulationLightPool.position.y,
        lighting.circulationLightPool.position.z,
      ]}
      color={lighting.circulationLightPool.color}
      intensity={lighting.circulationLightPool.intensity}
      width={lighting.circulationLightPool.width}
      height={lighting.circulationLightPool.height}
      rotation={[-Math.PI / 2, 0, 0]}
      userData={{museumLightingPool: 'gallery-02-circulation', museumLightingHallId: hallId}}
    />}
  </group>;
}

function MuseumLightingInstallation({hallId, lighting, detailedEnabled}: {
  hallId: string;
  lighting: MuseumLightingDefinition;
  detailedEnabled: boolean;
}) {
  return detailedEnabled
    ? <MuseumDetailedLightingInstallation hallId={hallId} lighting={lighting}/>
    : <MuseumLightingInstallationDefault hallId={hallId} lighting={lighting}/>;
}

function Bench({definition, mediterranean}: {definition: MuseumFurnishingDefinition; mediterranean: boolean}) {
  const {width, depth} = definition.size;
  return <group position={[definition.center.x, 0, definition.center.z]} rotation={[0, definition.rotation, 0]} userData={{
    furnishingId: definition.id,
    museumStructuralId: `furnishing:${definition.id}`,
  }}>
    <mesh position={[0, .43, 0]}><boxGeometry args={[width, .16, depth]}/><meshStandardMaterial color={mediterranean ? '#9b644a' : '#756957'} roughness={.78}/></mesh>
    {[-width * .34, width * .34].map((x) => <mesh key={x} position={[x, .21, 0]}><boxGeometry args={[.14, .42, depth * .72]}/><meshStandardMaterial color={BLACK_METAL} metalness={.52} roughness={.46}/></mesh>)}
  </group>;
}

const physicalSignPresentation = ({definition, mediterranean, renaissance}: {
  definition: MuseumSignDefinition;
  mediterranean: boolean;
  renaissance: boolean;
}) => {
  const museumIdentity = mediterranean && definition.kind === 'entrance';
  const accent = museumIdentity
    ? '#b88b4a'
    : mediterranean
    ? definition.kind === 'entrance' ? MEDITERRANEAN_PALETTE.terracotta : definition.kind === 'wayfinding' ? MEDITERRANEAN_PALETTE.aegean : MEDITERRANEAN_PALETTE.ochre
    : renaissance
      ? definition.kind === 'entrance' ? RENAISSANCE_PALETTE.agedBrass : definition.kind === 'wayfinding' ? RENAISSANCE_PALETTE.inkBlue : RENAISSANCE_PALETTE.oxblood
      : definition.kind === 'entrance' ? '#7b5d3d' : definition.kind === 'wayfinding' ? '#486d70' : BRONZE;
  return {accent, museumIdentity};
};

function PhysicalSignStructure({definition, mediterranean, renaissance}: {
  definition: MuseumSignDefinition;
  mediterranean: boolean;
  renaissance: boolean;
}) {
  const {accent, museumIdentity} = physicalSignPresentation({
    definition,
    mediterranean,
    renaissance,
  });
  const frameTop = (definition.height + .1) / 2;
  const suspensionHeight = definition.suspendedFromY === undefined
    ? 0
    : definition.suspendedFromY - definition.position.y - frameTop;
  return <>
    <mesh position={[0, 0, -.04]}><boxGeometry args={[definition.width + .1, definition.height + .1, .07]}/><meshStandardMaterial color={mediterranean && !museumIdentity ? SIGN_REAR : BLACK_METAL} roughness={mediterranean && !museumIdentity ? .86 : .52} metalness={mediterranean && !museumIdentity ? .02 : .42}/></mesh>
    {suspensionHeight > 0 && [-1, 1].map((side) => <mesh
      key={side}
      position={[side * definition.width * .38, frameTop + suspensionHeight / 2, -.04]}
      userData={{museumSignSuspension: definition.id}}
    >
      <cylinderGeometry args={[.018, .018, suspensionHeight, 8]}/>
      <meshStandardMaterial color={BRONZE} roughness={.5} metalness={.42}/>
    </mesh>)}
    {!mediterranean && <>
      <mesh position={[0, 0, -.077]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[definition.width, definition.height]}/>
        <meshStandardMaterial color={renaissance ? RENAISSANCE_PALETTE.walnutEdge : SIGN_REAR} roughness={.88} metalness={.02}/>
      </mesh>
      <mesh position={[0, -definition.height * .36, -.079]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[definition.width * .72, .026]}/>
        <meshStandardMaterial color={accent} roughness={.42} metalness={.38}/>
      </mesh>
    </>}
  </>;
}

function PhysicalSignFace({definition, mediterranean, renaissance}: {
  definition: MuseumSignDefinition;
  mediterranean: boolean;
  renaissance: boolean;
}) {
  const {accent, museumIdentity} = physicalSignPresentation({
    definition,
    mediterranean,
    renaissance,
  });
  const referenceWidth = mediterranean ? 600 : MUSEUM_TEXTURE_SPECS.contemporarySignWidth;
  const referenceHeight = Math.round(
    referenceWidth * definition.height / definition.width,
  );
  const textureSize = museumTextureDimensionsForPlane(
    definition.width,
    definition.height,
    {width: referenceWidth, height: referenceHeight, mipmaps: true},
  );
  const texture = usePlaqueTexture({
    title: definition.title,
    kicker: definition.kicker,
    subtitle: definition.subtitle,
    accent,
    width: textureSize.width,
    height: textureSize.height,
    theme: mediterranean && !museumIdentity ? 'mediterranean' : 'dark',
  });
  return <mesh position={[0, 0, .002]} userData={{museumSignFaceId: definition.id}}>
    <planeGeometry args={[definition.width, definition.height]}/>
    <meshBasicMaterial map={texture} toneMapped={false}/>
  </mesh>;
}

function PhysicalSign({definition, mediterranean, renaissance, includeFace}: {
  definition: MuseumSignDefinition;
  mediterranean: boolean;
  renaissance: boolean;
  includeFace: boolean;
}) {
  return <group
    position={[definition.position.x, definition.position.y, definition.position.z]}
    rotation={[0, definition.rotationY, 0]}
    userData={{
      museumSignId: definition.id,
      museumSignKind: definition.kind,
      museumStructuralId: `sign-body:${definition.id}`,
    }}
  >
    <PhysicalSignStructure
      definition={definition}
      mediterranean={mediterranean}
      renaissance={renaissance}
    />
    {includeFace && <>
      <PhysicalSignFace
        definition={definition}
        mediterranean={mediterranean}
        renaissance={renaissance}
      />
    </>}
  </group>;
}

/** Texture-bearing sign faces that remain tied to lazy hall-content residency. */
export function ContemporaryHallSignFaces({definition}: {
  definition: MuseumHallDefinition;
}) {
  const mediterranean = definition.id === MEDITERRANEAN_GALLERY_ID;
  const renaissance = definition.id === RENAISSANCE_GALLERY_ID;
  if (museumCollectionStudy()) return <MuseumGallerySigns definition={definition} bodies={false} faces/>;
  return <group userData={{museumResidentSignFacesFor: definition.id}}>
    {definition.layout.signs?.map((sign) => <group
      key={sign.id}
      position={[sign.position.x, sign.position.y, sign.position.z]}
      rotation={[0, sign.rotationY, 0]}
    >
      <PhysicalSignFace
        definition={sign}
        mediterranean={mediterranean}
        renaissance={renaissance}
      />
    </group>)}
  </group>;
}

export const ContemporaryHallArchitecture = memo(function ContemporaryHallArchitecture({
  definition,
  architectureWalls = definition.architectureWalls,
  ownedPortalIds,
  includeSignFaces = true,
  adjacent = false,
  surfaceTexturesResident = false,
  sharedWallResident = false,
  onSceneGesture,
}: {
  definition: MuseumHallDefinition;
  architectureWalls?: readonly MuseumWallDefinition[];
  ownedPortalIds?: ReadonlySet<string>;
  includeSignFaces?: boolean;
  adjacent?: boolean;
  surfaceTexturesResident?: boolean;
  sharedWallResident?: boolean;
  onSceneGesture: MuseumSceneGesture;
}) {
  const {layout} = definition;
  const floorContacts = useMemo(() => surfaceTexturesResident && museumHallHasCoherentPilot(definition.id)
    ? museumFloorContacts(definition) : undefined, [definition, surfaceTexturesResident]);
  const lit = useMuseumLighting(definition.id, surfaceTexturesResident || sharedWallResident) === 'ready';
  const study = gallery02LampStudy(definition.id);
  const collection = museumCollectionStudy();
  const hasDistantLight = collection && Object.hasOwn(distantLight, definition.id);
  const plan = useMemo(() => {
    if (study) return museumG02TrackPlan(definition);
    if (!collection) return;
    return layout.lighting.lightingStandard?.system === 'recessed'
      ? museumCollectionTrackPlan(definition) : museumCollectionLongTracks(definition);
  }, [study, collection, definition, layout.lighting]);
  const visualLighting = useMemo(() => plan ? {
    ...layout.lighting, fixtures: plan.fixtures, circulationDownlights: [], passageIlluminators: [],
    ambientDiffusers: study === 'daylight' ? plan.laylights : plan.ambientDiffusers,
  } : layout.lighting, [layout.lighting, plan, study]);
  const coherentCeiling = useMemo(() => lit && surfaceTexturesResident
    ? createMuseumCoherentCeilingResources(definition.id, collection
      ? {...MUSEUM_CANONICAL_CEILING_MATERIAL, color: galleryFinish(definition.id).ceiling}
      : MUSEUM_CANONICAL_CEILING_MATERIAL, visualLighting, architectureWalls)
    : hasDistantLight ? distantCeiling(definition.id, Boolean(visualLighting.ambientDiffusers?.length)) : null,
  [definition.id, collection, lit, visualLighting, architectureWalls, surfaceTexturesResident, hasDistantLight]);
  useEffect(() => () => coherentCeiling?.dispose(), [coherentCeiling]);
  const mediterranean = definition.id === MEDITERRANEAN_GALLERY_ID;
  const renaissance = definition.id === RENAISSANCE_GALLERY_ID;
  const forum = definition.id === 'core-questions-forum';
  const visibleWalls = useMemo(() => collection && forum
    ? architectureWalls.filter(wall => !isCrosscutLintel(definition.physicalNodeId, wall))
    : architectureWalls, [architectureWalls, collection, forum, definition.physicalNodeId]);
  const prototypeEnabled = Boolean(layout.lighting.prototypeId) && prototypeLightingEnabled();
  const productionDetailed = Boolean(layout.lighting.lightingStandard);
  const detailedEnabled = productionDetailed || prototypeEnabled;
  const recessedCeiling = layout.lighting.lightingStandard?.system === 'recessed'
    || (prototypeEnabled && layout.lighting.prototypeId === 'gallery-02-option-a');
  const wallMaterial = resolveMuseumWallMaterial(definition.id);
  const culledWalls = museumCulledStructureExperimentEnabled();
  const sharedWalls = museumSharedStructureExperimentEnabled() || culledWalls;
  const activate = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 7) return;
    event.stopPropagation();
    onSceneGesture(event.point);
  };
  return <group onClick={activate}>
    {layout.spatialCells.map((cell, floorIndex) => <CellShell
      floorIndex={floorIndex}
      key={cell.id}
      cell={cell}
      hallId={definition.id}
      renaissance={renaissance}
      forum={forum}
      customAmbient={detailedEnabled}
      recessedCeiling={recessedCeiling}
      pilotWalls={surfaceTexturesResident && ((isMuseumSurfacePilotEnabled() && museumHallHasSurfacePilot(definition.id)) || museumHallHasCoherentPilot(definition.id)) ? architectureWalls : undefined}
      pilotLighting={visualLighting}
      reflectionBounds={study === 'focused' || (collection && layout.lighting.roomPlans?.[0]?.profile === 'hub') ? layout.bounds : undefined}
      floorContacts={floorContacts}
      coherentCeilingMaterial={coherentCeiling?.material}
      worldTransform={definition.worldTransform}
    />)}
    {recessedCeiling && <Gallery02RecessedCeiling
      cells={layout.spatialCells}
      lighting={visualLighting}
      hallId={definition.id}
      coherentMaterial={coherentCeiling?.material}
    />}
    {plan && <MuseumGalleryTrackStudy hallId={definition.id} plan={plan} daylight={study === 'daylight'}/>}
    {!plan && detailedEnabled && layout.lighting.ambientDiffusers && <MuseumDetailedAmbientDiffusers
      hallId={definition.id}
      diffusers={layout.lighting.ambientDiffusers}
      passages={layout.lighting.passageIlluminators ?? []}
    />}
    {forum && collection && <MuseumForumSpill definition={definition}/>}
    {forum && <group userData={{forumCirculationCross: true}}>
      <mesh position={[0, .012, 0]}><boxGeometry args={[27.2, .014, .055]}/><meshStandardMaterial color={BRONZE} roughness={.5} metalness={.38}/></mesh>
      <mesh position={[0, .013, 0]}><boxGeometry args={[.055, .015, 27.2]}/><meshStandardMaterial color={BRONZE} roughness={.5} metalness={.38}/></mesh>
      <mesh position={[0, .016, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[.55, .64, 48]}/><meshStandardMaterial color={BRONZE} roughness={.45} metalness={.42}/></mesh>
    </group>}
    {layout.spatialConnections.map((connection) => <ThresholdFascia key={connection.id} connection={connection} cells={layout.spatialCells} wallMaterial={wallMaterial}/>)}
    {lit || legacyWallPilot(definition.id)
      ? <Suspense fallback={museumWallExperimentApplies(definition.id)
        ? <MuseumWallResourcePilot walls={visibleWalls} wallMaterial={wallMaterial} stabilizeTrim={isMuseumCoherentPilotEnabled() || mediterranean}/>
        : visibleWalls.map((wall) => <GalleryWall key={wall.id} wall={wall} wallMaterial={wallMaterial} stabilizeTrim={isMuseumCoherentPilotEnabled() || mediterranean}/>)}>
        <MuseumBakedWallPilot hallId={definition.id} walls={architectureWalls} cells={layout.spatialCells} wallMaterial={wallMaterial} stabilizeTrim={isMuseumCoherentPilotEnabled() || mediterranean}/>
      </Suspense>
      : hasDistantLight
      ? <MuseumDistantWalls hallId={definition.id} walls={visibleWalls} wallMaterial={wallMaterial}/>
      : sharedWalls || museumWallExperimentApplies(definition.id)
      ? <MuseumWallResourcePilot walls={visibleWalls} wallMaterial={wallMaterial} stabilizeTrim={isMuseumCoherentPilotEnabled() || mediterranean} shaded={sharedWalls ? false : undefined} culled={culledWalls}/>
      : visibleWalls.map((wall) => <GalleryWall key={wall.id} wall={wall} wallMaterial={wallMaterial} stabilizeTrim={isMuseumCoherentPilotEnabled() || mediterranean}/>)}
    <MuseumTemplateInterfaces definition={definition} ownedPortalIds={ownedPortalIds}/>
    {layout.furnishings.filter(({kind}) => kind === 'bench').map((item) => <Bench key={item.id} definition={item} mediterranean={mediterranean}/>)}
    {!collection && <MuseumLightingInstallation hallId={definition.id} lighting={layout.lighting} detailedEnabled={detailedEnabled}/>}
    {collection
      ? <MuseumGallerySigns
          definition={definition}
          bodies
          faces={includeSignFaces}
          distant={adjacent && !includeSignFaces && !surfaceTexturesResident}
        />
      : layout.signs?.map((sign) => <PhysicalSign
          key={sign.id}
          definition={sign}
          mediterranean={mediterranean}
          renaissance={renaissance}
          includeFace={includeSignFaces}
        />)}
  </group>;
});
