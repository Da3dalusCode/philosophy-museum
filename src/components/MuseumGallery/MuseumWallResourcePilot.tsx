import {useEffect, useLayoutEffect, useMemo, useRef} from 'react';
import {BatchedMesh, BoxGeometry, Float32BufferAttribute, Matrix4, MeshStandardMaterial, Quaternion, Vector3, type Group, type InstancedMesh} from 'three';
import {MUSEUM_CANONICAL_WALL_EDGE_MATERIAL, type MuseumWallMaterialSpec} from '../../data/museum/museumArchitectureMaterials';
import {resolveMuseumWallRenderGeometry} from '../../data/museum/museumWallGeometry';
import type {MuseumWallDefinition} from '../../data/museum/museumWorldTypes';
import {museumRenderExperiment} from './museumRenderExperiment';

/** Exact authored wall transforms and finishes. Empty kinds own no resources. */
export function createMuseumWallBatchResources({walls, kind, materialSpec, shaded, stabilizeTrim}: {
  walls: readonly MuseumWallDefinition[];
  kind: 'body' | 'trim' | 'lintel';
  materialSpec: MuseumWallMaterialSpec;
  shaded: boolean;
  stabilizeTrim: boolean;
}) {
  const instances = walls.flatMap(wall => {
    const bottom = wall.bottom ?? 0;
    if ((kind === 'trim' || kind === 'body') && bottom !== 0) return [];
    if (kind === 'lintel' && bottom === 0) return [];
    const {center, size, longAxis} = resolveMuseumWallRenderGeometry(wall);
    const trim = kind === 'trim';
    const width = size.width + (trim && longAxis !== 'width' ? .025 : 0);
    const depth = size.depth + (trim && longAxis === 'width' ? .025 : 0);
    const matrix = new Matrix4().compose(
      new Vector3(center.x, trim ? .075 : bottom + wall.height / 2, center.z),
      new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), wall.rotation),
      new Vector3(width, trim ? .15 : wall.height, depth),
    );
    return [{id: wall.id, openingId: wall.openingId, matrix}];
  });
  if (!instances.length) return null;
  const contact = shaded && kind === 'body';
  const geometry = new BoxGeometry(1, 1, 1, 1, contact ? 16 : 1, 1);
  if (contact) {
    // Authored static contact/bounce cue, not a physical GI bake. White through
    // the display zone preserves the canonical finish and artwork contrast.
    const positions = geometry.getAttribute('position');
    const colors: number[] = [];
    for (let i = 0; i < positions.count; i++) {
      const y = positions.getY(i) + .5;
      const value = 1 - .30 * Math.exp(-y * 22) - .13 * Math.exp(-(1 - y) * 13);
      colors.push(value, value, value);
    }
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  }
  const material = new MeshStandardMaterial({
    ...materialSpec, vertexColors: contact,
    ...(kind === 'trim' ? {polygonOffset: stabilizeTrim, polygonOffsetFactor: -1, polygonOffsetUnits: -1} : {}),
  });
  return {geometry, material, instances};
}

/** Individually sized original boxes retain tight per-wall spheres in r184.
 * BatchedMesh owns copied geometry/textures; the material stays application-owned. */
export function createMuseumCulledWallBatchResources(parameters: Parameters<typeof createMuseumWallBatchResources>[0]) {
  const resources = createMuseumWallBatchResources(parameters);
  if (!resources) return null;
  let mesh: BatchedMesh | undefined;
  try {
    const count = resources.instances.length;
    mesh = new BatchedMesh(count, resources.geometry.attributes.position.count * count, (resources.geometry.index?.count ?? 0) * count, resources.material);
    const position = new Vector3(), rotation = new Quaternion(), scale = new Vector3();
    const rigidMatrix = new Matrix4(), unitScale = new Vector3(1, 1, 1);
    for (const {matrix} of resources.instances) {
      matrix.decompose(position, rotation, scale);
      const geometry = resources.geometry.clone();
      try {
        geometry.scale(scale.x, scale.y, scale.z);
        const geometryId = mesh.addGeometry(geometry);
        const instanceId = mesh.addInstance(geometryId);
        mesh.setMatrixAt(instanceId, rigidMatrix.compose(position, rotation, unitScale));
      } finally {
        geometry.dispose();
      }
    }
    mesh.receiveShadow = parameters.kind !== 'trim';
    mesh.userData = {museumWallResourcePilot: parameters.kind, museumWallBatchStrategy: 'culled', wallIds: resources.instances.map(({id}) => id)};
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
    const ownedMesh = mesh;
    let disposed = false;
    return {mesh: ownedMesh, dispose: () => {
      if (disposed) return;
      disposed = true;
      // BatchedMesh.dispose includes its geometry and owned textures, not material.
      ownedMesh.dispose();
      resources.material.dispose();
    }};
  } catch (error) {
    mesh?.dispose();
    resources.material.dispose();
    throw error;
  } finally {
    resources.geometry.dispose();
  }
}

function CulledWallBatch({walls, kind, materialSpec, shaded, stabilizeTrim}: Parameters<typeof createMuseumWallBatchResources>[0]) {
  const root = useRef<Group>(null);
  useLayoutEffect(() => {
    const group = root.current;
    if (!group) return;
    // StrictMode replays setup after cleanup: each setup must own a fresh batch.
    const resources = createMuseumCulledWallBatchResources({walls, kind, materialSpec, shaded, stabilizeTrim});
    if (!resources) return;
    group.add(resources.mesh);
    return () => {
      group.remove(resources.mesh);
      resources.dispose();
    };
  }, [walls, kind, materialSpec, shaded, stabilizeTrim]);
  return <group ref={root} dispose={null}/>;
}

/** Exact authored wall transforms, grouped by finish. No new physical geometry. */
function WallBatch({walls, kind, materialSpec, shaded, stabilizeTrim}: Parameters<typeof createMuseumWallBatchResources>[0]) {
  const ref = useRef<InstancedMesh>(null);
  const resources = useMemo(() => createMuseumWallBatchResources({walls, kind, materialSpec, shaded, stabilizeTrim}), [walls, kind, materialSpec, shaded, stabilizeTrim]);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh || !resources) return;
    resources.instances.forEach(({matrix}, i) => mesh.setMatrixAt(i, matrix));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
  }, [resources]);
  useEffect(() => {
    if (!resources) return;
    const mesh = ref.current;
    return () => {
      mesh?.dispose();
      resources.geometry.dispose(); resources.material.dispose();
    };
  }, [resources]);
  if (!resources) return null;
  return <instancedMesh
    ref={ref}
    args={[resources.geometry, resources.material, resources.instances.length]}
    dispose={null}
    receiveShadow={kind !== 'trim'}
    userData={{museumWallResourcePilot: kind, wallIds: resources.instances.map(({id}) => id)}}
  />;
}

export function MuseumWallResourcePilot({walls, wallMaterial, stabilizeTrim, shaded = museumRenderExperiment() === 'pilot', culled = false}: {
  walls: readonly MuseumWallDefinition[];
  wallMaterial: MuseumWallMaterialSpec;
  stabilizeTrim: boolean;
  /** Shared ordinary-wall batches must explicitly preserve their unshaded finish. */
  shaded?: boolean;
  culled?: boolean;
}) {
  const Batch = culled ? CulledWallBatch : WallBatch;
  return <>
    <Batch walls={walls} kind="body" materialSpec={wallMaterial} shaded={shaded} stabilizeTrim={stabilizeTrim}/>
    <Batch walls={walls} kind="lintel" materialSpec={wallMaterial} shaded={false} stabilizeTrim={stabilizeTrim}/>
    <Batch walls={walls} kind="trim" materialSpec={MUSEUM_CANONICAL_WALL_EDGE_MATERIAL} shaded={false} stabilizeTrim={stabilizeTrim}/>
  </>;
}
