import {useLayoutEffect, useRef, type ReactNode} from 'react';
import type {InstancedMesh, Matrix4} from 'three';

export type MuseumStaticInstance = {id: string; matrix: Matrix4};

/** One material, one unit primitive, fixed local transforms. The geometry,
 * material and instance buffer belong to this subtree and use normal R3F
 * disposal. Instance order keeps a stable mapping to the source records. */
export function MuseumStaticInstances({instances, userData, children}: {
  instances: readonly MuseumStaticInstance[];
  userData: Record<string, unknown>;
  children: ReactNode;
}) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    instances.forEach(({matrix}, i) => mesh.setMatrixAt(i, matrix));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
  }, [instances]);
  if (!instances.length) return null;
  return <instancedMesh
    ref={ref}
    args={[undefined, undefined, instances.length]}
    userData={{...userData, museumInstanceIds: instances.map(({id}) => id)}}
  >{children}</instancedMesh>;
}
