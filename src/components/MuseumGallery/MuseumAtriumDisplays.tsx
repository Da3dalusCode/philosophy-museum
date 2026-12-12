import {useMemo} from 'react';
import {MEDITERRANEAN_ORIENTATION_DISPLAY} from '../../data/museum/mediterraneanGalleryCuration';
import {MUSEUM_VISITOR_MAP_KIOSK as kiosk} from '../../data/museum/museumVisitorMapKioskDefinition';
import {AtriumSurface, BRASS, STONE, TIMBER, tint} from './museumAtriumSurface';
import {Stonework} from './MuseumEntranceAtrium';

export const introduction = {
  width: 5.54, height: 2.69, y: 1.73,
  painting: {x: 1.325, y: 1.856, width: 2.29, height: 2.29*418/640},
};
const bronze = 0xb9874e, dark = 0x383026;

// Side returns and feet are fully finished because visitors can walk all
// the way around either case. The frame stays inside its collision footprint.
function cabinet(w: number, d: number, height: number, base: number, depth: number) {
  const s = new AtriumSurface();
  s.box(0,.036,0,w-.08,.072,d-.08,dark,BRASS);
  s.box(0,.123,0,w,.104,d,0xb8ab95,STONE);
  s.box(0,.18,0,w-.06,.023,d-.056,bronze,BRASS);
  s.box(0,(base+.18)/2,0,w-.32,base-.18,depth-.04,0x432e23,TIMBER);
  const count = Math.floor((w-.38)/.071);
  for (let i=0;i<count;i++) {
    const x = (i-(count-1)/2)*.071;
    s.box(x,(base+.18)/2,0,.045,base-.196,depth-.012,tint(0x865237,.87+.13*Math.cos(i*4)),TIMBER);
  }
  s.box(0,base-.032,0,w-.1,.064,depth+.032,dark,BRASS);
  s.box(0,(base+height)/2,0,w-.13,height-base,depth,0x2e3430,STONE);
  for (const dir of [-1,1]) {
    s.box(dir*(w/2-.067), (base+height)/2,0,.084,height-base,depth+.047,0x644635,BRASS);
    s.box(dir*(w/2-.094), (base+height)/2,0,.023,height-base,depth+.069,0xe1b675,BRASS);
  }
  s.box(0,base+.018,0,w-.046,.036,depth+.078,bronze,BRASS);
  s.box(0,height-.056,0,w-.048,.092,depth+.091,0x644629,BRASS);
  s.box(0,height-.022,0,w,.044,depth+.101,0xd4a364,BRASS);
  return s;
}

function frame(s: AtriumSurface,x:number,y:number,z:number,width:number,height:number) {
  const side = Math.sign(z);
  for (const dir of [-1,1]) {
    s.box(x+dir*(width+.032)/2,y,z,.037,height+.074,.033,bronze,BRASS);
    s.box(x,y+dir*(height+.032)/2,z,width,.034,.033,bronze,BRASS);
  }
  s.box(x,y+height/2+.049,z+side*.016,width+.092,.018,.031,0xffedc7);
}

function openingCase() {
  const {size,height} = MEDITERRANEAN_ORIENTATION_DISPLAY;
  const {width,height:h,y,painting} = introduction;
  const s = cabinet(size.width,size.depth,height,.34,.24);
  frame(s,0,y,.147,width,h);
  s.box(painting.x,painting.y,.152,painting.width+.13,painting.height+.13,.032,dark);
  frame(s,painting.x,painting.y,.181,painting.width,painting.height);
  // Veneered reverse with bookmatched panels instead of a second label.
  for (let i=-3;i<=3;i++) {
    s.box(i*.786,y,-.129,.777,2.63,.017,i%2 ? 0x764c37 : 0x6a432e,TIMBER);
  }
  frame(s,0,y,-.141,width,h);
  return s.geometry();
}

function mapCase() {
  const {size,height,screen} = kiosk;
  const s = cabinet(size.width,size.depth,height,.76,.26);
  for (const side of [-1,1]) frame(s,0,screen.centerY,side*.155,screen.width,screen.height);
  return s.geometry();
}

export function AtriumIntroductionCase() {
  const geometry = useMemo(openingCase, []);
  return <Stonework feature="gallery-introduction" geometry={geometry}/>;
}

export function AtriumMapCase({nearby}: {nearby: boolean}) {
  const geometry = useMemo(mapCase, []);
  return <>
    <Stonework feature="visitor-map-case" geometry={geometry}/>
    <mesh position={[0,.775,0]}>
      <boxGeometry args={[kiosk.size.width-.24,.026,.359]}/>
      <meshBasicMaterial color={nearby ? '#fff1bd' : '#b98f52'} toneMapped={false}/>
    </mesh>
  </>;
}
