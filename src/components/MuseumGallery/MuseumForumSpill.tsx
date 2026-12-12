import {useEffect, useMemo} from 'react';
import {AdditiveBlending, DoubleSide} from 'three';
import {isCrosscutSlot} from '../../data/museum/museumCrosscut';
import type {MuseumHallDefinition} from '../../data/museum/museumWorldTypes';
import {AtriumSurface, tint} from './museumAtriumSurface';

// Light borrowed from the corridor across the two Forum portals. Draw it on
// the reveal surfaces only. Opaque exhibits retain their own lighting and
// occlude the wash. No texture, per-frame work or camera exposure change.
function forumSpill(definition: MuseumHallDefinition) {
  const surface = new AtriumSurface();
  const ceiling = definition.layout.spatialCells[0].ceilingHeight;
  for (const door of definition.entrances) {
    if (!isCrosscutSlot(definition.physicalNodeId, door.id)) continue;
    const depth = (t: number) => door.position.z + t*door.inwardNormal.z*5.2;
    const extent = door.transitionBounds.size.width/2 - .19;
    const fade = (t: number) => (1 - t*t*(3-2*t)) ** 2;
    for (const side of [-1,1]) {
      surface.grid(12,6,0,(u,v) => [
        [side*extent, .15+v*(ceiling-.15), depth(u)],
        tint(0x473d31,fade(u)*(.23+.77*Math.sin(v*2.25))),
      ]);
    }
    surface.grid(10,12,0,(u,v) => [
      [(2*u-1)*extent,ceiling-.009,depth(v)],
      tint(0x50432f,fade(v)*(.37+.63*Math.sin(u*Math.PI))),
    ]);
  }
  return surface.geometry();
}

export function MuseumForumSpill({definition}: {definition: MuseumHallDefinition}) {
  const geometry = useMemo(() => forumSpill(definition), [definition]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry}>
    <meshBasicMaterial vertexColors transparent depthWrite={false} toneMapped={false}
      side={DoubleSide} forceSinglePass blending={AdditiveBlending}/>
  </mesh>;
}
