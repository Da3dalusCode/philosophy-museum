import {useContext, useEffect, useMemo} from 'react';
import {AtriumDetailsResident} from './museumAtriumMotion';
import {Color} from 'three';
import {MUSEUM_GRAND_ENTRANCE_FRONT_DESK as desk, MUSEUM_GRAND_ENTRANCE_WELCOME_COMPOSITION as welcome} from '../../data/museum/museumGrandEntranceFurnishings';
import {MUSEUM_ATRIUM} from '../../data/museum/museumEntranceAtrium';
import {makeAtriumLettering, inscription} from './museumAtriumLettering';
import {makeAuditoriumDoors, makeAuditoriumRunner, makeListeningStation, makeThreshold, makeWelcomeWall} from './museumAtriumJoinery';
import {Stonework} from './MuseumEntranceAtrium';
import {MuseumReceptionDetails} from './MuseumReceptionDetails';

const masks = {
  welcome: new Color(1,0,0), gallery: new Color(0,1,0), auditorium: new Color(0,.25,0),
  listening: new Color(0,0,1), desk: new Color(0,0,.25),
};

export function MuseumAtriumReception() {
  const detailed = useContext(AtriumDetailsResident);
  const atlas = useMemo(makeAtriumLettering, []);
  useEffect(() => () => atlas.dispose(), [atlas]);
  const wall = useMemo(makeWelcomeWall, []);
  const entrance = useMemo(() => makeThreshold(true), []);
  const auditorium = useMemo(makeAuditoriumDoors, []);
  const station = useMemo(makeListeningStation, []);
  const runner = useMemo(makeAuditoriumRunner, []);
  const gallery = useMemo(() => makeThreshold(false), []);
  function letters(key: keyof typeof masks, y:number, z:number, w:number, h:number) {
    return <mesh position={[0,y,z]} userData={{museumEntranceFeature:'inscription'}}>
      <planeGeometry args={[w,h]}/>
      <meshBasicMaterial map={atlas} {...inscription} color={masks[key]} transparent depthWrite={false} toneMapped={false}/>
    </mesh>;
  }
  return <>
    <group position={[-19.8,0,welcome.centerlineZ]} rotation={[0,welcome.inwardRotation,0]}>
      <Stonework feature="orientation-oculus" geometry={wall}/>
      <group userData={{museumEntranceFeature:'enter-the-conversation-sign'}}>
        {letters('welcome',welcome.welcomeSign.center.y,.10,welcome.welcomeSign.size.width,welcome.welcomeSign.size.height)}
      </group>
    </group>
    <group position={[desk.center.x,0,desk.center.z]} rotation={[0,desk.rotation,0]} userData={{furnishingId:desk.id}}>
      <MuseumReceptionDetails detailed={detailed}/>
      {letters('desk',.556,desk.size.depth/2+.008,2.08,.3)}
    </group>
    <group position={[-19.8,0,MUSEUM_ATRIUM.auditoriumZ]} rotation={[0,Math.PI/2,0]}>
      <Stonework feature="auditorium-portal" geometry={auditorium}/>
      <Stonework feature="auditorium-runner" geometry={runner}/>
      {letters('auditorium',3.55,.129,3.67,.51)}
    </group>
    <group position={[-19.8+MUSEUM_ATRIUM.stationStandOff,MUSEUM_ATRIUM.listeningY-2.17*.54,MUSEUM_ATRIUM.listeningZ]} rotation={[0,Math.PI/2,0]} scale={.54}>
      <Stonework feature="listening-station" geometry={station}/>
      {letters('listening',1.714,.155,2.2,.35)}
    </group>
    <group position={[-19.8,0,MUSEUM_ATRIUM.galleryZ]} rotation={[0,Math.PI/2,0]}>
      <Stonework feature="gallery-one-portal" geometry={gallery}/>
      {letters('gallery',3.732,.155,3.98,.594)}
    </group>
    <group position={[19.8,0,0]} rotation={[0,-Math.PI/2,0]}>
      <Stonework feature="public-threshold" geometry={entrance}/>
    </group>
  </>;
}
