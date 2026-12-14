import {shopIslands, shopRounds} from '../../data/museum/museumBookshop';
import {BRASS, STONE, TIMBER, tint, type Point} from './museumAtriumSurface';
import {dark, gilt, jackets, Shop, tau, walnut} from './museumBookshopGeometry';
import {genres, genreStart, sections, spines} from './museumBookshopPrint';

// A run of identical editions shares its page block and end boards. Only
// the cloth and lettering vary per spine, even in the long book galleries.
function makeBooks(s: Shop) {
  let n = 58391;
  const random = () => ((n = Math.imul(1664525,n)+1013904223|0) >>> 0) / 4294967296;
  const cloth = [0xb98451,0x76604c,0xd1b387,0x394f48,0x522925,0x343637];
  return function stock(x: number, y: number, z: number, span: number, section: number) {
    const p = (u: number, v: number, d: number): Point => [x+u,y+v,z+d];
    let a = -span/2, last = -1;
    while (a < span/2-.046) {
      const w = .042+.029*random();
      const count = Math.min(2+Math.floor(3*random()),Math.floor((span/2-a)/w));
      if (count<1) break;
      const b = a+w*count, f = -.039*random(), h = .214+.079*random();
      let j = random()<.22 ? Math.floor(random()*spines.length)
        : random()<.67 ? 6+section*2+Math.floor(2*random()) : -1;
      if (j===last) j=-1;
      last = j;
      const jacket = j<0 ? cloth[Math.floor(random()*cloth.length)] : jackets[j];
      for (const u of [a,b]) s.quad(p(u,0,f-.194),p(u,0,f),p(u,h,f),p(u,h,f-.194),0x21140e,tint(jacket,.75));
      s.quad(p(a,h,f),p(b,h,f),p(b,h,f-.194),p(a,h,f-.194),0xd2b480,0x3b271a);
      for (let i=0;i<count;i++) {
        const l = a+i*w, r = l+w-.0028;
        const book = tint(jacket,.89+.26*random());
        s.quad(p(l,0,f),p(r,0,f),p(r,h,f),p(l,h,f),tint(book,.48),tint(book,1.5));
        if (j>=0) s.ink.face(spines[j],p(l,0,f+.001),p(r,0,f+.001),p(r,h,f+.001),p(l,h,f+.001));
      }
      a = b+.003;
    }
  };
}

// Six signed cases form two libraries under the landscape hangings. Keep
// the diagonal from the entrance to the auditorium open at eye level.
function walls(s: Shop) {
  const stock=makeBooks(s);
  shopIslands.forEach(({center:{x,z},size:{width:w,depth:d},height:h},index) => {
    const front = z+d/2;
    const color = jackets[6+index*2];
    s.shadow.add(x,.002,z,w-.09,d-.04,.45,.8);
    s.shadow.add(x,h/2,-27.793,w-.12,h-.08,.4,.54,true);
    s.box(x,h/2,z-.176,w-.12,h-.05,.366,0x2f1a12,TIMBER);
    s.box(x,.184,z,w-.077,.368,d-.097,walnut,TIMBER);
    s.box(x,.072,z,w-.064,.018,d-.071,gilt,BRASS);
    for (const i of [-1,0,1]) {
      const u = x+i*1.502;
      s.box(u,1.144,z,.088,1.615,d-.056,walnut,TIMBER);
      s.box(u,1.144,front-.027,.021,1.59,.012,gilt,BRASS);
    }
    for (const side of [-1,1]) {
      const cx = x+.75*side;
      for (const leaf of [-1,1]) {
        const px = cx+leaf*.35;
        s.box(px,.233,front-.044,.673,.235,.022,dark,TIMBER);
        s.box(px,.233,front-.031,.643,.204,.015,0x965f3d,TIMBER);
        s.box(cx+.076*leaf,.233,front-.017,.028,.088,.029,gilt,BRASS);
      }
      for (let j=0;j<4;j++) {
        const y=.382+j*.388;
        if (j===2) {
          s.display(6+index*2+(side>0 ? 1 : 0),cx-side*.508,y,front-.138);
          stock(cx+side*.162,y,front-.112,1.048,index);
        } else if (j===(side>0 ? 3 : 1)) {
          s.stack(6+index*2+(side>0 ? 1 : 0),cx-side*.478,y,front-.213,3+index%3);
          stock(cx+side*.218,y,front-.112,.928,index);
        } else stock(cx,y,front-.112,1.385,index);
      }
    }
    for (let j=0;j<5;j++) {
      const y=.382+j*.388;
      s.box(x,y-.015,z,w-.117,.03,d-.071,0x99653f,TIMBER);
      s.box(x,y-.026,front-.036,w-.117,.007,.012,0xeabb75,BRASS);
      if (j>0) s.box(x,y-.034,front-.068,w-.117,.008,.012,0xffdfad);
    }
    s.box(x,h-.127,z,w-.03,.254,d-.062,walnut,TIMBER);
    s.box(x,h-.133,front-.026,w-.133,.196,.025,gilt,BRASS);
    s.box(x,h-.133,front-.016,w-.162,.174,.019,color,STONE);
    s.ink.label(sections[index],x,h-.133,front-.004,1.316,.188);
    s.box(x,h-.018,z,w-.006,.019,d,gilt,BRASS);
  });
}

function roundTables(s: Shop) {
  shopRounds.forEach(({center:{x,z}},side) => {
    s.shadow.add(x,.002,z,.94,.94,.584,.72);
    s.turn(x,0,z,[[.686,0],[.699,.106],[.642,.189],[.593,.201],[.593,.681],
      [.857,.698],[.915,.744],[1.022,.774],[1.022,.837],[0,.837]],walnut,TIMBER,48);
    for (const [r,h] of [[.701,.082],[.596,.647],[1.025,.79]]) {
      s.turn(x,0,z,[[r,h],[r,h+.018]],gilt,BRASS,48);
    }
    for (let i=0;i<32;i++) {
      const t=i*tau/32;
      s.turn(x+.594*Math.cos(t),.192,z+.594*Math.sin(t),[[.026,0],[.026,.449]],0xa36842,TIMBER,6);
    }
    s.turn(x,.837,z,[[.456,0],[.438,.112],[.52,.134],[.519,.162],[0,.162]],dark,TIMBER,36);
    s.turn(x,.837,z,[[.521,.137],[.521,.155]],gilt,BRASS,36);
    for (const sign of [-1,1]) {
      const first = genreStart+side*3;
      s.box(x,.466,z+sign*.638,1.224,.226,.114,gilt,BRASS);
      s.box(x,.466,z+sign*.694,1.195,.207,.014,jackets[first],STONE);
      const p=(a:number,b:number):Point=>[x+sign*a,.466+b,z+sign*.703];
      s.ink.face(genres[side],p(-.548,-.084),p(.548,-.084),p(.548,.084),p(-.548,.084));
      for (let j=-1;j<=1;j++) {
        const edition = first + (j===0 ? 0 : j<0 ? 1 : 2);
        s.display(edition,x+sign*j*.323,.999,z+sign*.193,sign,j===0 ? 1.4 : 1);
        s.stack(edition,x+sign*j*.328,.837,z+sign*.709,2+(j+side+1)%4,sign);
        s.stack(edition,x+sign*.707,.837,z+j*.362,2+(j+side+3)%4,sign);
      }
    }
  });
}

export function buildBookshopStacks(s: Shop) {
  walls(s);
  roundTables(s);
}
