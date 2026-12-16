import {useEffect, useLayoutEffect, useMemo, useRef} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import {CanvasTexture, DoubleSide, SRGBColorSpace, TextureLoader, type Mesh} from 'three';
import {MUSEUM_TEXTURE_SPECS} from '../../data/museum/museumTexturePolicy';
import harbourUrl from '../../data/museum/theseusHarbour.svg';
import {shipyard as yard} from '../../data/museum/museumShipyard';
import {useAtriumMotion} from './museumAtriumMotion';
import {Stonework} from './MuseumEntranceAtrium';
import {shipClock} from './museumShipClock';
import {makeTheseusFleet, shipyardFrame, yardSpacing} from './museumTheseusRelief';

function typePlate() {
  const canvas = document.createElement('canvas');
  canvas.width=MUSEUM_TEXTURE_SPECS.shipPlate.width;
  canvas.height=MUSEUM_TEXTURE_SPECS.shipPlate.height;
  const c=canvas.getContext('2d')!;
  c.fillStyle='#f2ca84';
  c.fillRect(0,0,384,72);
  c.fillStyle='#182431';
  c.fillRect(6,6,372,60);
  c.fillStyle='#ffe3a8';
  c.textAlign='center';
  c.font='bold 41px Georgia,serif';
  c.fillText('T H E S E U S',192,49);
  for(const x of [25,359]) {
    c.beginPath();
    c.arc(x,36,6,0,Math.PI*2);
    c.fill();
  }
  const texture=new CanvasTexture(canvas);
  texture.colorSpace=SRGBColorSpace;
  return texture;
}

export function MuseumShipRelief({nearby, running, reduced}: {
  nearby:boolean; running:boolean; reduced:boolean;
}) {
  const clock=useAtriumMotion();
  const invalidate=useThree(state=>state.invalidate);
  const harbour=useMemo(()=>{
    const t=new TextureLoader().load(harbourUrl,()=>invalidate());
    t.colorSpace=SRGBColorSpace;
    t.anisotropy=4;
    return t;
  },[invalidate]);
  const plate=useMemo(typePlate,[]);
  const frame=useMemo(shipyardFrame,[]);
  const fleet=useMemo(makeTheseusFleet,[]);
  const plaque=useRef<Mesh>(null);
  const previous=useRef(-1);
  useLayoutEffect(()=>shipClock.subscribe(invalidate),[invalidate]);
  useEffect(()=>()=>{
    harbour.dispose();
    plate.dispose();
    fleet.geometry.dispose();
  },[harbour,plate,fleet]);
  useFrame(()=>{
    const now=clock.time.value;
    const dt=previous.current<0 ? 0 : Math.min(.085,now-previous.current);
    previous.current=running && nearby ? now : -1;
    if (running && nearby && shipClock.get().travelling) {
      shipClock.tick(reduced ? Infinity : dt);
      if (shipClock.get().travelling) clock.request(24);
    }
    fleet.sample(shipClock.position());
    const {stage,name}=shipClock.get();
    const left=stage==='refit' || stage==='first' || name==='left';
    const x=left ? -yardSpacing : name==='right' ? yardSpacing : 0;
    if (plaque.current) {
      plaque.current.visible=name!=='neither';
      plaque.current.position.x=x;
    }
  });
  return <group position={[yard.x,yard.y,yard.z]} rotation={[0,Math.PI/2,0]} userData={{museumInstrument:'shipyard'}}>
    <Stonework geometry={frame} feature="shipyard-cabinet"/>
    <mesh position-z={.026}>
      <planeGeometry args={[yard.width,yard.height]}/>
      <meshBasicMaterial map={harbour} toneMapped={false}/>
    </mesh>
    <mesh geometry={fleet.geometry}>
      <meshBasicMaterial vertexColors toneMapped={false} side={DoubleSide}/>
    </mesh>
    <mesh ref={plaque} position={[0,-.613,.14]}>
      <planeGeometry args={[.97,.182]}/>
      <meshBasicMaterial map={plate} toneMapped={false}/>
    </mesh>
  </group>;
}
