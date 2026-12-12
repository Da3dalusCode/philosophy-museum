import {getMuseumRuntimeNode, getMuseumNodeConnections} from '../../data/museum/museumBuildingRuntime';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type {MuseumRuntimeNodeDefinition, MuseumSpatialCell} from '../../data/museum/museumWorldTypes';
import {AtriumSurface, BRASS, STONE, TIMBER, tint} from './museumAtriumSurface';

const bronze = 0x59412c, brass = 0xd1a568, walnut = 0x74462c;
// All uprights land on the same cap, including those beside an opening.
const capHeight = .038, capCenter = .427;
const sill = capCenter + capHeight / 2, head = 5.29 - capHeight / 2;

function upright(s: AtriumSurface, x: number, width: number) {
  s.box(x,(head+sill)/2,.043,width,head-sill,.065,walnut,TIMBER);
}

const skies = [
  [0x819fa5, 0xffdfaa, 0xb99b7d, 0x536e70, 0x1b353d],
  [0x526f86, 0xf0c7b3, 0xc28d77, 0x745c62, 0x292d42],
  [0x567d82, 0xffedc6, 0xadb199, 0x51756c, 0x193735],
  [0x374b69, 0xecd4ad, 0xa49a91, 0x4c6276, 0x172536],
  [0xb3896d, 0xffe9b1, 0xd69e67, 0x8c5741, 0x392a2a],
];

// A cut-paper landscape in shallow relief. Each ridge has its own silhouette
// and fades into the next. Use the same opaque surface as the surrounding stone.
function landscape(s: AtriumSurface, x: number, seed: number) {
  const [sky, haze, far, middle, near] = skies[seed % skies.length];
  const width = 5.64, y = 1.03, height = 3.36;
  const left = x - width / 2;
  s.box(x,2.69,.058,width+.26,height+.26,.09,0x37271e,TIMBER);
  s.box(x,2.71,.11,width+.1,height+.1,.032,brass,BRASS);
  s.grid(1,1,STONE,(u,v) => [[left+width*u,y+height*v,.129],v ? sky : haze]);
  const sun = x + Math.sin(seed*2.4+1)*1.33;
  s.grid(36,1,0,(u,v) => [[sun+.39*v*Math.sin(u*Math.PI*2),3.27+.39*v*Math.cos(u*Math.PI*2),.133],0xfff1bf]);
  for (let i=0; i<5; i++) {
    const ink = [far,tint(middle).lerp(tint(far),.48),middle,tint(near).lerp(tint(middle),.44),near][i];
    const phase = seed*5.3+i*3.6;
    s.grid(72,1,STONE,(u,v) => {
      const a = u*7 + phase;
      const ridge = 1.67-i*.292 + Math.sin(a)*.29 + Math.sin(a*2.6)*.13
        + Math.sin(a*6.7)*.049 + Math.sin(a*23)*.026 + Math.abs(u-.5)*.65;
      return [[left+u*width, y+v*Math.max(.04,ridge), .139+i*.005],
        v ? ink : tint(ink).lerp(tint(haze), i===4 ? 0 : .45)];
    });
  }
  // Fine gilded dividers read as a single triptych from the preceding room.
  for (const side of [-1,1]) s.box(x+side*width/6,2.71,.165,.027,height+.02,.022,brass,BRASS);
}

function lining(s: AtriumSurface, center: number, span: number, picture?: number, sign = false) {
  const count = Math.max(1,Math.round(span/4));
  const bay = span/count;
  for (let i=0; i<count; i++) {
    const x = center + (i+.5-count/2)*bay;
    // Wall wash and soft contact above the stone plinth. Leave the masonry
    // behind the joints, and the sign face clear of the finish.
    s.grid(6,7,STONE,(u,v) => {
      const beam = Math.sin(u*Math.PI)**2;
      const diffuse = .62 + .31*Math.sin(v*Math.PI) + .54*beam*Math.exp(-((v-.77)**2)*10);
      return [[x+(u-.5)*(bay-.014),.14+v*5.52,.009],tint(0xcbbba3,diffuse)];
    });
    if (picture === undefined && !sign && span>=6 && i%2===0) {
      upright(s,x,.38);
      s.box(x,2.79,.088,.22,2.2,.053,bronze,BRASS);
      s.box(x,2.79,.126,.138,1.83,.044,0xffe4a9);
    }
  }
  const base = sill-capHeight;
  s.box(center,base/2,.037,span-.002,base,.068,0x70614e,STONE);
  s.box(center,capCenter,.043,span-.002,capHeight,.074,brass,BRASS);
  s.box(center,5.48,.065,span-.012,.36,.12,walnut,TIMBER);
  s.box(center,5.29,.072,span-.002,capHeight,.14,brass,BRASS);
  if (picture!==undefined) landscape(s,center,picture);
}

function portal(wall: AtriumSurface) {
  wall.grid(1,1,STONE,(u,v) => [[(u-.5)*4,3.24+v*2.56,.012],v ? 0x938676 : 0xd4c7b2]);
  wall.box(0,5.48,.065,4,.36,.12,walnut,TIMBER);
  wall.box(0,5.29,.072,4,capHeight,.14,brass,BRASS);
  wall.box(0,3.34,.058,4.16,.15,.102,walnut,TIMBER);
  for (const dir of [-1,1]) {
    upright(wall,dir*2.12,.2);
    wall.box(dir*2.025,(head+sill)/2,.077,.042,head-sill,.026,brass,BRASS);
  }
}

function lantern(width: number, length: number, ceiling: number) {
  const s = new AtriumSurface();
  const count = Math.max(1,Math.round(length/6));
  const step = length/count;
  const w = width*.48;
  s.grid(8,Math.max(1,count*2),0,(u,v) => [[(u-.5)*width,ceiling,(v-.5)*length],
    tint(0xe4d7be,.47+.55*Math.sin(Math.PI*u))]);
  for(let i=0;i<count;i++) {
    const z = (i+.5-count/2)*step;
    s.box(0,ceiling-.071,z,w+.32,.14,step-.57,bronze,BRASS);
    s.grid(6,6,0,(u,v) => [[(u-.5)*w,ceiling-.148,z+(v-.5)*(step-.87)],
      tint(0xfff4d9,.78+.39*Math.sin(Math.PI*u)*Math.sin(Math.PI*v))]);
    for(const side of [-1,1]) {
      s.box(side*(w/2+.028),ceiling-.16,z,.075,.12,step-.77,brass,BRASS);
      s.box(0,ceiling-.16,z+side*(step-.825)/2,w,.12,.075,brass,BRASS);
      s.box(0,ceiling-.17,z+side*(step-.87)/6,w,.065,.041,0x867664);
    }
    s.box(0,ceiling-.17,z,.046,.06,step-.87,0x867664);
  }
  return s;
}

/** Local elevations face into the passage. Shared gallery shells continue
 * to own every opening. The thin lining only covers the passage side. */
export function passageFinish(node: MuseumRuntimeNodeDefinition, cell: MuseumSpatialCell) {
  const {minX,maxX,minZ,maxZ} = cell.renderBounds ?? cell.bounds;
  const x=(minX+maxX)/2, z=(minZ+maxZ)/2, width=maxX-minX, depth=maxZ-minZ;
  const arm = cell.guidanceAxis==='x';
  const roof = lantern(arm ? depth : width,arm ? width : depth,cell.ceilingHeight);
  const parts = [roof.geometry().rotateY(arm ? Math.PI/2 : 0).translate(x,0,z)];
  const elevation = (s: AtriumSurface, cx: number, cz: number, yaw: number) =>
    parts.push(s.geometry().rotateY(yaw).translate(cx,0,cz));
  const turn = node.kind==='court';
  const seed = Math.round((z+node.worldTransform.z+70)/28);
  const halfWall=.18;
  let forumEnd = 0;
  for (const side of [-1,1]) {
    const end = new AtriumSurface();
    if (arm || turn) {
      lining(end,0,width,turn && !arm && side===1 ? seed+1 : undefined);
      elevation(end,x,z+side*(depth/2-halfWall),side===1 ? Math.PI : 0);
    } else {
      const closed = node.architectureWalls?.some(w => w.center.z===side*depth/2 && !w.bottom && w.rotation===0);
      if (closed) {
        lining(end,0,width,side<0 ? 2 : 4);
        elevation(end,x,z+side*(depth/2-halfWall),side===1 ? Math.PI : 0);
      } else {
        // Equal ceilings meet flush. At the Forum close only the step
        // between the two roofs, with a bronze lip on the underside.
        const slot = node.entrances.find(door => door.inwardNormal.z === -side);
        const link = getMuseumNodeConnections(node.id).find(c => c.localEntranceId === slot?.id);
        const next = link && getMuseumRuntimeNode(link.targetNodeId);
        const roofHeight = cell.ceilingHeight;
        const rise = (next?.layout.spatialCells[0]?.ceilingHeight ?? roofHeight) - roofHeight;
        if (rise > 0) {
          forumEnd = side;
          end.box(0,roofHeight+rise/2,0,width,rise,halfWall*2,walnut,TIMBER);
          end.box(0,roofHeight-.034,0,width,.068,halfWall*2+.028,brass,BRASS);
          elevation(end,x,z+side*depth/2,0);
        }
      }
    }
    if (arm) continue;
    const wall = new AtriumSurface();
    if (turn) {
      // The inner wall connects the two open arms. The outer wall catches
      // the sightline of visitors leaving the previous gallery.
      const outside = side===Math.sign(x);
      lining(wall,0,depth-2*width);
      if (outside) {
        lining(wall,-side*(depth-width)/2,width,seed);
        lining(wall,side*(depth-width)/2,width);
      }
    } else if (node.pilotRole==='crosscut-intersection') {
      portal(wall);
      for (const dir of [-1,1]) {
        lining(wall,dir*(depth/4+1),depth/2-2,dir===1 ? seed+(side===1 ? 1 : 3) : undefined);
      }
    } else {
      lining(wall,0,depth,undefined,true);
    }
    elevation(wall,x+side*(width/2-halfWall),z,-side*Math.PI/2);
  }
  // Most arms end at a gallery. At the third bend one door opens directly
  // off the spine. Only the cell containing its threshold owns this facing.
  if (turn) for (const door of node.entrances) {
    const {position: p, inwardNormal: n} = door;
    if (p.z<=minZ || p.z>=maxZ || Math.abs(p.x-(n.x>0 ? minX : maxX))>.001) continue;
    const wall = new AtriumSurface();
    portal(wall);
    for (const dir of [-1,1]) lining(wall,dir*3,2);
    elevation(wall,p.x+n.x*halfWall,p.z,n.x*Math.PI/2);
  }
  const finish = mergeGeometries(parts);
  // Soften the last two bays towards the lower exposure in the Forum.
  if (forumEnd) {
    const {position, color} = finish.attributes;
    for (let i=0; i<position.count; i++) {
      const distance = depth/2 - forumEnd*(position.getZ(i)-z);
      const t = Math.min(1, Math.max(0, distance/10));
      const gain = .68 + .32*t*t*(3-2*t);
      color.setXYZ(i,color.getX(i)*gain,color.getY(i)*gain,color.getZ(i)*gain);
    }
  }
  return finish;
}
