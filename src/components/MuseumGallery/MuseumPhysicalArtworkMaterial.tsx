import {useEffect, useMemo} from 'react';
import {MeshStandardMaterial, type Texture} from 'three';
import {configureMuseumCoherentDiffuseMaterial} from './museumCoherentLighting';

export const museumPhysicalArtworkRequested = (
  search = typeof window === 'undefined' ? '' : window.location.search,
): boolean => new URLSearchParams(search).get('museumArtwork') === 'physical';

/** Shared by the rendered artwork and the detached shader preparation seed. */
export function createMuseumPhysicalArtworkMaterial(map: Texture): MeshStandardMaterial {
  const material = new MeshStandardMaterial({map, color: 0xffffff, metalness: 0, roughness: .85, toneMapped: true});
  configureMuseumCoherentDiffuseMaterial(material);
  return material;
}

export function MuseumPhysicalArtworkMaterial({texture}: {texture: Texture}) {
  const material = useMemo(() => createMuseumPhysicalArtworkMaterial(texture), [texture]);
  // Scene media owns the image texture, including its decoded bitmap.
  useEffect(() => () => material.dispose(), [material]);
  return <primitive attach="material" object={material}/>;
}
