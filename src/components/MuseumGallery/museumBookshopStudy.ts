import {readingChairs, readingTable} from '../../data/museum/museumBookshop';
import {BRASS, STONE, TIMBER, tint, type Point} from './museumAtriumSurface';
import {dark, enamel, gilt, Shop, tau, walnut} from './museumBookshopGeometry';

// Three brass reading lights with fluted green glass over ivory diffusers.
function readingLight(s: Shop, x: number, y: number, z: number) {
  s.shadow.add(x,y+.001,z,.164,.164,.115,.56);
  s.turn(x,y,z,[[.103,0],[.106,.019],[.066,.039],[.027,.054],[.042,.11],
    [.021,.145],[.021,.387],[.036,.408],[.028,.439],[0,.45]],gilt,BRASS,16);
  for (const sign of [-1,1]) {
    s.box(x,y+.42,z+sign*.111,.02,.017,.242,gilt,BRASS);
    s.box(x,y+.464,z+sign*.223,.018,.104,.027,gilt,BRASS);
  }
  const dome = (u:number,v:number): Point => {
    const a = u*tau/2;
    return [x+.136*Math.cos(a),y+.486+.117*Math.sin(a),z+(v-.5)*.439];
  };
  s.grid(20,4,0,(u,v) => [dome(u,v),tint(0x107047,.71+.26*Math.cos(v*12)
    +1.25*Math.sin(u*Math.PI)+1.56*Math.exp(-((u-.28)**2)*229))]);
  s.box(x,y+.477,z,.274,.021,.444,gilt,BRASS);
  s.box(x,y+.469,z,.261,.017,.414,0xffe1ad);
  for (const end of [0,1]) s.grid(20,1,BRASS,(u,v) => [v ? dome(u,end) : [x,y+.486,z+(end-.5)*.439],gilt]);
  s.box(x+.043,y+.401,z+.128,.004,.162,.004,gilt,BRASS);
  s.turn(x+.043,y+.308,z+.128,[[0,0],[.012,.01],[0,.025]],gilt,BRASS,8);
}

function openBook(s: Shop, x: number, y: number, z: number, side: number) {
  s.shadow.add(x,y+.001,z,.333,.463,.085,.64);
  s.box(x,y+.007,z,.337,.014,.463,0x6e2427);
  for (const sign of [-1,1]) {
    s.box(x,y+.021,z+sign*.112,.318,.018,.22,0xd2ae77);
    const edge = (u:number,v:number,lift=0):Point => [
      x-(u-.5)*.318*side, y+.031+.017*Math.sin(Math.PI*v)+lift, z+sign*(.002+.22*v),
    ];
    s.grid(1,8,0,(u,v) => [edge(u,v),tint(0xffebba,.73+.33*Math.sin(Math.PI*v))]);
    for (const u of [0,1]) s.grid(8,1,0,(v,a) =>
      [edge(u,v,-.017*a*Math.sin(Math.PI*v)),0xd4bb8c]);
    // A typeset page viewed from across the table, with an illuminated
    // headpiece, short last lines and the ribbon just over the page edge.
    for (let i=0;i<18;i++) {
      const u = .146+i*.042;
      if (i===1) continue;
      const start = i===0 ? .31 : .139, end=i%7===0 ? .636 : .87;
      s.grid(1,7,0,(a,b) => [edge(u+a*(i ? .006 : .013),start+b*(end-start),.0014),i ? 0x9f8763 : 0x8d2f2a]);
    }
  }
  const ribbon = (u:number,v:number):Point =>
    [x-(.09+.102*u)*side, y+.033-.022*u**8, z+(v-.5)*.013];
  s.grid(8,1,0,(u,v)=>[ribbon(u,v),0x9c3227]);
}

export function buildBookshopStudy(s: Shop) {
  const {center:{x,z},height:h,size:{width:w,depth:d}}=readingTable;
  s.shadow.add(x,.002,z,w-.42,d-.434,.71,.36);
  s.box(x,h-.043,z,w,.082,d,walnut,TIMBER);
  // Bake three pools of light into the desktop without adding scene lights.
  s.grid(12,36,TIMBER,(u,v) => {
    const dx=(u-.5)*w, dz=(v-.5)*d;
    const offset=dz-Math.round(dz/1.65)*1.65;
    const light=Math.exp(-6*dx*dx-5*offset*offset);
    return [[x+dx,h,z+dz],tint(0x995b35,.56+1.6*light)];
  });
  s.box(x,h-.071,z,w+.002,.014,d+.002,gilt,BRASS);
  s.box(x,h-.119,z,w-.252,.098,d-.252,dark,TIMBER);
  for (const end of [-1,1]) for (const sign of [-1,1]) {
    const dx=x+sign*.55,dz=z+end*2.381;
    s.turn(dx,0,dz,[[.079,0],[.083,.064],[.057,.098],[.047,.431],
      [.084,.533],[.077,.584],[.109,.658]],walnut,TIMBER,16);
    s.turn(dx,0,dz,[[.085,0],[.085,.039]],gilt,BRASS,16);
    s.shadow.add(dx,.002,dz,.14,.14,.183,.81);
  }
  for (const dz of [-1.65,0,1.65]) readingLight(s,x,h,z+dz);
  readingChairs.forEach(({center:{x:cx,z:cz},rotation},i) => {
    const dir = Math.sin(rotation);
    const px = x-dir*.391;
    s.box(px,h+.001,cz,.476,.002,.854,0xa77743);
    s.grid(4,6,STONE,(u,v)=>[[px+(u-.5)*.457,h+.004,cz+(v-.5)*.837],
      tint(0x375546,.72+.88*Math.sin(v*tau/2)*(.5+(u-.5)*dir))]);
    if (i===0 || i===5) openBook(s,px,h+.004,cz,dir);
    if (i===2 || i===4) s.stack(6+i,px,h+.004,cz-.171,2+i%3);
    s.shadow.add(cx,.002,cz,.498,.473,.36,.57);
    for (const a of [-1,1]) for (const b of [-1,1]) {
      const dx=cx+dir*a*.245,dz=cz+b*.256;
      const top = a>0 ? .414 : .974;
      s.box(dx,top/2,dz,.054,top,.054,walnut,TIMBER);
      s.box(dx,.029,dz,.056,.058,.056,gilt,BRASS);
      s.shadow.add(dx,.002,dz,.067,.067,.092,.68);
    }
    s.box(cx,.387,cz,.577,.059,.615,walnut,TIMBER);
    s.box(cx,.433,cz,.576,.055,.622,enamel,STONE);
    const back = cx-dir*.248;
    s.box(back,.93,cz,.078,.104,.598,walnut,TIMBER);
    s.box(back,.939,cz,.079,.011,.606,gilt,BRASS);
    for (let j=-2;j<=2;j++) s.box(back,.688,cz+j*.084,.026,.479,.043,walnut,TIMBER);
  });
}
