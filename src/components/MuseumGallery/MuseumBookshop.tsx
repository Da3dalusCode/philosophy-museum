import {useEffect, useMemo} from 'react';
import {BufferAttribute, BufferGeometry, DoubleSide} from 'three';
import {MUSEUM_BOOKSHOP_FURNISHINGS, MUSEUM_BOOKSHOP_TABLE as table} from '../../data/museum/museumBookshop';
import {inscription} from './museumAtriumLettering';
import {BookshopShadows, Shop} from './museumBookshopGeometry';
import {buildBookshopJoinery} from './museumBookshopJoinery';
import {buildBookshopLounge} from './museumBookshopLounge';
import {buildBookshopStacks} from './museumBookshopStacks';
import {buildBookshopStudy} from './museumBookshopStudy';
import {BookshopLetters, bookshopPrint} from './museumBookshopPrint';
import {Stonework} from './MuseumEntranceAtrium';
import {MuseumInteractionMaterial} from './MuseumInteractionMaterial';

function buildBookshop() {
  const type = new BookshopLetters();
  const shadow = new BookshopShadows();
  const shop = new Shop(type, shadow);
  buildBookshopJoinery(shop);
  buildBookshopLounge(shop);
  buildBookshopStacks(shop);
  buildBookshopStudy(shop);
  return {furniture: shop.geometry(), lettering: type.geometry(), shadows: shadow.geometry()};
}

// The entrance detail unmounts beyond Gallery 01. Give each return its
// own GPU lifetime without cloning the immutable vertex data on the CPU.
let template: ReturnType<typeof buildBookshop> | undefined;
function mountGeometry(source: BufferGeometry) {
  const geometry = new BufferGeometry();
  for (const [name,attribute] of Object.entries(source.attributes)) {
    geometry.setAttribute(name, new BufferAttribute(attribute.array,attribute.itemSize,attribute.normalized));
  }
  if (source.index) geometry.setIndex(new BufferAttribute(source.index.array,1));
  geometry.boundingBox = source.boundingBox?.clone() ?? null;
  geometry.boundingSphere = source.boundingSphere?.clone() ?? null;
  return geometry;
}

function makeBookshop() {
  template ??= buildBookshop();
  return {
    furniture: mountGeometry(template.furniture),
    lettering: mountGeometry(template.lettering),
    shadows: mountGeometry(template.shadows),
  };
}

function BookshopInk({geometry, acrossDoor}: {geometry: BufferGeometry; acrossDoor: boolean}) {
  const atlas = useMemo(() => bookshopPrint(acrossDoor), [acrossDoor]);
  useEffect(() => () => atlas.dispose(), [atlas]);
  return <mesh geometry={geometry}>
    <meshBasicMaterial map={atlas} {...inscription} transparent depthWrite={false} toneMapped={false}
      polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1}/>
  </mesh>;
}

export function MuseumBookshop({nearby, activeId, onSelect, acrossDoor}: {
  nearby?: boolean; activeId?: string; onSelect?: () => void; acrossDoor: boolean;
}) {
  const {furniture, lettering, shadows} = useMemo(makeBookshop, []);
  useEffect(() => () => { lettering.dispose(); shadows.dispose(); }, [lettering, shadows]);
  const item = activeId ? MUSEUM_BOOKSHOP_FURNISHINGS.find(f => f.id === activeId) : nearby ? table : undefined;
  const hitHeight = item === table ? table.height + .51 : item?.height;
  return <group userData={{museumEntranceFeature: 'bookshop'}}>
    <Stonework feature="shop-furniture" geometry={furniture}/>
    <BookshopInk geometry={lettering} acrossDoor={acrossDoor}/>
    <mesh geometry={shadows}>
      <meshBasicMaterial transparent side={DoubleSide} vertexColors depthWrite={false} toneMapped={false}
        polygonOffset polygonOffsetUnits={-1} forceSinglePass/>
    </mesh>
    {item && hitHeight && onSelect && <group position={[item.center.x, 0, item.center.z]}
      rotation={[0,item.rotation,0]} userData={{furnishingId: item.id}}>
      {item === table && <mesh position={[0, table.height - .086, 0]}>
        <boxGeometry args={[table.size.width - .073, .021, table.size.depth - .073]}/>
        <meshBasicMaterial color="#ffdfa0" toneMapped={false}/>
      </mesh>}
      {item.kind === 'bookcase' && <mesh position={[0, item.height - .038, 0]}>
        <boxGeometry args={[item.size.width + .004,.013,item.size.depth + .004]}/>
        <meshBasicMaterial color="#ffdfa0" toneMapped={false}/>
      </mesh>}
      <mesh position={[0, hitHeight / 2, 0]} onClick={event => {
        if (event.delta > 7) return;
        event.stopPropagation();
        onSelect();
      }}>
        <boxGeometry args={[item.size.width, hitHeight, item.size.depth]}/>
        <MuseumInteractionMaterial/>
      </mesh>
    </group>}
  </group>;
}
