import {useEffect, useMemo} from 'react';
import {DoubleSide, Euler, LatheGeometry, Matrix4, SphereGeometry, TorusGeometry, Vector2, type BufferGeometry} from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {MUSEUM_ATRIUM as roof} from '../../data/museum/museumEntranceAtrium';
import {museumMetalFinish} from './museumMaterialFinish';
import {atriumFinish} from './museumAtriumSurface';
import {makeAtriumRoof} from './museumAtriumRoof';
import {elevations, makeAtriumElevation} from './museumAtriumWalls';

export function Stonework({geometry, feature}: {geometry: BufferGeometry; feature: string}) {
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} userData={{museumEntranceFeature:feature}}>
    <meshBasicMaterial {...atriumFinish} vertexColors side={DoubleSide} toneMapped={false}/>
  </mesh>;
}

// The meridian, equator and ecliptic are rolled metal bands with a fine bead
// on each edge. The suspension passes through the crown and the two poles.
function makeArmillary() {
  const pieces: BufferGeometry[] = [];
  function band(radius: number, width: number, tilt: number, yaw: number, roll: number) {
    const turn = new Matrix4().makeRotationFromEuler(new Euler(tilt,yaw,roll,'YXZ'));
    const section = [[-.025,-.5],[.025,-.5],[.025,.5],[-.025,.5],[-.025,-.5]];
    pieces.push(new LatheGeometry(section.map(([dr,dy]) => new Vector2(radius+dr,width*dy)),96).applyMatrix4(turn));
    for (const side of [-1,1]) pieces.push(new TorusGeometry(radius+.023,.014,5,96)
      .rotateX(Math.PI/2).translate(0,side*width/2,0).applyMatrix4(turn));
  }
  band(2.28,.15,Math.PI/2,-1.17,0);
  band(2.15,.104,Math.PI/2,.4,0);
  band(2.52,.18,0,0,0);
  band(2.02,.20,.38,-.85,.46);
  band(1.61,.085,1.1,.22,.1);
  for (const y of [-2.35,2.35]) pieces.push(new SphereGeometry(.122,16,12).translate(0,y,0));
  // Gold hour studs along the equatorial belt.
  for (let i=0; i<24; i++) {
    const angle = i*Math.PI/12;
    pieces.push(new SphereGeometry(i%3 ? .04 : .07,8,6).translate(2.55*Math.cos(angle),0,2.55*Math.sin(angle)));
  }
  return mergeGeometries(pieces);
}

function Armillary() {
  const bands = useMemo(makeArmillary, []);
  useEffect(() => () => bands.dispose(), [bands]);
  const center = 6.05;
  const length = roof.peak - .39 - center + 2.35;
  return <group position={[roof.centerX,center,roof.centerZ]} userData={{museumEntranceFeature:'armillary'}}>
    <mesh geometry={bands}>
      <meshStandardMaterial {...museumMetalFinish()} color="#e8b567" metalness={.73} roughness={.25}/>
    </mesh>
    <mesh position={[0,length/2 - 2.35,0]}>
      <cylinderGeometry args={[.033,.033,length,12]}/>
      <meshStandardMaterial {...museumMetalFinish()} color="#946233" metalness={.54} roughness={.32}/>
    </mesh>
    <mesh>
      <sphereGeometry args={[.44,32,24]}/>
      <meshStandardMaterial {...museumMetalFinish()} color="#ffd083" emissive="#d17d22" emissiveIntensity={.29} metalness={.76} roughness={.19}/>
    </mesh>
  </group>;
}

export function MuseumEntranceAtrium() {
  const ceiling = useMemo(makeAtriumRoof, []);
  const walls = useMemo(() => elevations.map(makeAtriumElevation), []);
  return <>
    <Stonework feature="coffered-ceiling" geometry={ceiling}/>
    <Armillary/>
    {elevations.map(({wall,x,z,yaw},i) =>
      <group key={wall} position={[x,0,z]} rotation={[0,yaw,0]}>
        <Stonework feature="pilasters" geometry={walls[i]}/>
      </group>)}
  </>;
}
