import {useEffect, useMemo} from 'react';
import {DoubleSide, type BufferGeometry} from 'three';
import {MuseumArmillary} from './MuseumArmillary';
import {MuseumAtriumPlants} from './MuseumAtriumPlants';
import {MuseumSkylight} from './MuseumSkylight';
import {atriumFinish} from './museumAtriumSurface';
import {makeAtriumRoof} from './museumAtriumRoof';
import {elevations, makeAtriumElevation} from './museumAtriumWalls';

export function Stonework({geometry, feature}: {geometry: BufferGeometry; feature: string}) {
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} userData={{museumEntranceFeature:feature}}>
    <meshBasicMaterial {...atriumFinish} vertexColors side={DoubleSide} toneMapped={false}/>
  </mesh>;
}

export function MuseumEntranceAtrium() {
  const ceiling = useMemo(makeAtriumRoof, []);
  const walls = useMemo(() => elevations.map(makeAtriumElevation), []);
  return <>
    <Stonework feature="coffered-ceiling" geometry={ceiling}/>
    <MuseumSkylight/>
    <MuseumArmillary/>
    <MuseumAtriumPlants/>
    {elevations.map(({wall,x,z,yaw},i) =>
      <group key={wall} position={[x,0,z]} rotation={[0,yaw,0]}>
        <Stonework feature="pilasters" geometry={walls[i]}/>
      </group>)}
  </>;
}
