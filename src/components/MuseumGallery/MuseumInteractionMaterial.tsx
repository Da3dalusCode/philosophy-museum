import {museumRenderExperiment} from './museumRenderExperiment';

/** Material visibility skips drawing, while Mesh.raycast still tests the volume. */
export function MuseumInteractionMaterial() {
  return <meshBasicMaterial
    visible={museumRenderExperiment() === 'off'}
    transparent opacity={0} depthWrite={false} colorWrite={false}
  />;
}
