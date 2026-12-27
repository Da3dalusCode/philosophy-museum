import {BufferAttribute} from 'three';
import {houseSeats} from '../../../data/museum/museumAuditorium';
import {section, type Section, type Placement, abs, bell, sin} from './craft';
import {boxStair, orchestra, platform} from './floor';
import {houseCurtain} from './frontCloth';
import {drapery} from './drapery';
import {lambrequin} from './lambrequin';
import {proscenium} from './proscenium';
import {wings} from './wings';
import {lecterns} from './lecterns';
import {promenade} from './promenade';
import {upperCircle} from './circle';
import {galleries} from './galleries';
import {boxGuards} from './guards';
import {chandelier} from './lustre';
import {cupola} from './cupola';
import {auditoriumChair} from './chair';

function seating():Section[] {
  const geometry=auditoriumChair();
  // Share one vertex buffer. Split on both aisles and the sightline up
  // the rake so a narrow field of view can reject the outer banks.
  const banks=new Map<string,Placement[]>();
  for(const {u,v,y,yaw,tier} of houseSeats()){
    const band=v< -1?0:v<3.7?1:v<8?2:v<13?3:4;
    const zone=tier==='stalls'?'stalls '+band+(abs(u)>6?' wing':' centre'):
      tier==='box'?'box '+(v<0?'front':'rear'):tier;
    const key='Chairs / '+zone+(u<0?' left':' right');
    const bank=banks.get(key)??[];
    const wash=tier==='stalls'
      ?.217+.124*bell((v+9)/5)+.061*bell(u/5)+.054*sin(v*1.42)
      :.361+.12*bell((abs(u)-10.9)/.5);
    bank.push({x:u,y,z:v,yaw,light:wash+.024*sin(233.9*u+15.7*v)});
    banks.set(key,bank);
  }
  return Array.from(banks,([name,copies])=>({name,geometry,copies}));
}

// The finish channel of the joinery is a pair of small integers. Keep
// exact machine values, including floating-point UVs on woven surfaces.
// Do this once per shared geometry, before crossing the worker boundary.
function compactFinishes(sections:Section[]){
  for(const g of new Set(sections.map(p=>p.geometry))){
    const uv=g.getAttribute('uv'),data=uv.array;
    const bytes=new Uint8Array(data.length);
    let i=0;
    for(;i<data.length;i++){
      bytes[i]=data[i];
      if(bytes[i]!==data[i])break;
    }
    if(i===data.length)g.setAttribute('uv',new BufferAttribute(bytes,uv.itemSize));
  }
  return sections;
}

export function buildHouse():Section[]{
  return compactFinishes([
    section('Stalls',orchestra),
    section('Stage',platform),
    ...wings(),
    section('Lecterns',lecterns),
    section('Acoustic backing',drapery),
    houseCurtain(),
    section('Proscenium',proscenium),
    section('Lambrequin',lambrequin),
    section('Box stair',boxStair),
    ...galleries(),
    ...boxGuards(),
    ...promenade(),
    section('Upper circle',upperCircle),
    ...cupola(),
    ...chandelier(),
    ...seating(),
  ]);
}
