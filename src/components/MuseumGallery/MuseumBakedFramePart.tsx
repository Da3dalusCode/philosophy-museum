import {useEffect, useMemo} from 'react';
import {BoxGeometry, MeshStandardMaterial} from 'three';
import {isMuseumCoherentPilotEnabled} from '../../data/museum/museumCoherentPilot';
import {applyMuseumCoherentInstallationLighting, configureMuseumCoherentDiffuseMaterial, hasMuseumCoherentInstallationLighting} from './museumCoherentLighting';
import {createMuseumBeveledBoxGeometry, isMuseumExhibitBevelEnabled} from './museumExhibitBevel';

/** Existing frame shape and finish, with the installation's fixed light field. */
export function MuseumBakedFramePart({mountId, size, position, rotation, lightingPosition = position, color, roughness, metalness}: {
  mountId: string;
  size: [number, number, number];
  position: [number, number, number];
  rotation?: [number, number, number];
  /** Lookup coordinates when an existing nested group offsets this mesh. */
  lightingPosition?: [number, number, number];
  color: string;
  roughness: number;
  metalness: number;
}) {
  const lit = isMuseumCoherentPilotEnabled() && hasMuseumCoherentInstallationLighting(mountId);
  const beveled = lit && isMuseumExhibitBevelEnabled();
  const [width, height, depth] = size, [x, y, z] = lightingPosition;
  const geometry = useMemo(() => {
    const result = new BoxGeometry(width, height, depth);
    if (lit) applyMuseumCoherentInstallationLighting(result, mountId, [x, y, z], [width, height, depth]);
    if (beveled) {const detailed = createMuseumBeveledBoxGeometry(result, [width, height, depth]); result.dispose(); return detailed;}
    return result;
  }, [width, height, depth, x, y, z, lit, mountId, beveled]);
  const material = useMemo(() => {
    const result = new MeshStandardMaterial({color, roughness, metalness});
    if (lit) configureMuseumCoherentDiffuseMaterial(result);
    return result;
  }, [color, roughness, metalness, lit]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);
  return <mesh position={position} rotation={rotation} geometry={geometry} material={material}/>;
}
