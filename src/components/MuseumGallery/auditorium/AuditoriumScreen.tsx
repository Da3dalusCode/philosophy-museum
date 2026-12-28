import {useContext, useEffect, useLayoutEffect, useMemo} from 'react';
import {CanvasTexture, SRGBColorSpace} from 'three';
import {MUSEUM_TEXTURE_SPECS} from '../../../data/museum/museumTexturePolicy';
import {MUSEUM_ATRIUM} from '../../../data/museum/museumEntranceAtrium';
import {Stonework} from '../MuseumEntranceAtrium';
import {screenHousing} from './doorJoinery';
import {DoorContext} from './useHouseDoors';
import {CurtainContext} from './useHouseCurtain';
import type {Performance} from '../../../data/museum/museumRehearsal';
import {debates,editionLabel,runningTime} from './programme';
import type {DoorStatus} from './doors';

function display() {
  const canvas = document.createElement('canvas');
  const {width,height} = MUSEUM_TEXTURE_SPECS.auditoriumScreen;
  canvas.width = width;
  canvas.height = height;
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  map.name = 'Grand Auditorium entrance';
  return map;
}

function draw(map:CanvasTexture, status:DoorStatus, show:Performance) {
  const canvas = map.image as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const cx = 576, gold = '#efc67c';
  const waiting = status==='preparing', open = status==='open', moving = status==='opening';
  ctx.save();
  ctx.scale(canvas.width/1152,canvas.height/648);
  const field = ctx.createRadialGradient(cx,290,60,cx,300,674);
  field.addColorStop(0,'#173f47');
  field.addColorStop(1,'#081a25');
  ctx.fillStyle=field;
  ctx.fillRect(0,0,1152,648);
  ctx.strokeStyle=gold;
  ctx.lineWidth=2;
  ctx.strokeRect(23,23,1106,602);

  // Two facing crescents, built from the same engraved arcs as the fanlight.
  ctx.save();
  ctx.beginPath();
  ctx.rect(24,24,1104,600);
  ctx.clip();
  for(const side of [-1,1]){
    ctx.save();
    ctx.translate(cx+side*677,307);
    ctx.scale(-side,1);
    for(let i=0;i<19;i++){
      ctx.globalAlpha=.82-i*.037;
      ctx.beginPath();
      ctx.arc(-4*i,0,150+9*i,-1.51,1.51);
      ctx.stroke();
    }
    ctx.globalAlpha=.9;
    for(let i=-20;i<=20;i++){
      ctx.save();
      ctx.rotate(i*.055);
      ctx.beginPath();
      ctx.moveTo(250,0);
      ctx.lineTo(i%5===0?279:259,0);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();

  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillStyle=gold;
  ctx.font='600 30px system-ui';
  ctx.letterSpacing='8px';
  ctx.fillText('GRAND AUDITORIUM',cx+4,87);
  ctx.letterSpacing='0px';
  ctx.fillStyle='#fff6df';
  ctx.font='90px Georgia, serif';
  ctx.fillText(show.headline[0],cx,200,814);
  ctx.font='italic 103px Georgia, serif';
  ctx.fillText(show.headline[1],cx,295,800);
  ctx.fillStyle='#f6d597';
  ctx.font='43px Georgia, serif';
  ctx.fillText(show.cast.map(p=>p.name).join('   ·   '),cx,380,820);
  ctx.fillStyle='#c9dee0';
  ctx.font='30px system-ui';
  ctx.fillText(editionLabel(show)+'    /    '+runningTime(show)+'    /    Moderated by '+show.moderator.name,cx,424,820);
  ctx.fillText(show.disclosure,cx,467,820);
  ctx.beginPath();
  ctx.roundRect(302,506,548,85,8);
  ctx.fillStyle=open?'#b4e5cf':gold;
  ctx.fill();
  ctx.fillStyle='#0b242c';
  ctx.font='bold 42px system-ui';
  const invitation=debates.length>1?'Browse '+debates.length+' debates   →':'Open programme   →';
  ctx.fillText(waiting?'Preparing theatre…':moving?'Opening doors':open?'Doors open':invitation,cx,545,500);
  ctx.restore();
  map.needsUpdate = true;
}

export function AuditoriumScreen() {
  const frame = useMemo(screenHousing,[]);
  const map = useMemo(display,[]);
  const {status} = useContext(DoorContext)!;
  const {show}=useContext(CurtainContext);
  useLayoutEffect(()=>draw(map,status,show),[map,status,show]);
  useEffect(()=>()=>map.dispose(),[map]);
  const gap = MUSEUM_ATRIUM.stationStandOff;
  return <group position={[-19.8+gap,MUSEUM_ATRIUM.screenY,MUSEUM_ATRIUM.screenZ]} rotation={[0,Math.PI/2,0]}>
    <mesh position={[0,0,-gap/2]}>
      <boxGeometry args={[4.6,2.5,gap]}/>
      <meshBasicMaterial color="#271c12"/>
    </mesh>
    <Stonework feature="auditorium-screen" geometry={frame}/>
    <mesh position={[0,0,.125]}>
      <planeGeometry args={[MUSEUM_ATRIUM.screenWidth,MUSEUM_ATRIUM.screenHeight]}/>
      <meshBasicMaterial map={map} toneMapped={false}/>
    </mesh>
  </group>;
}
