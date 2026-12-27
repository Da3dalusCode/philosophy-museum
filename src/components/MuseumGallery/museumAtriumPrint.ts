import {
  MUSEUM_VISITOR_MAP_DOORWAYS, MUSEUM_VISITOR_MAP_NODE_PROJECTIONS,
  MUSEUM_VISITOR_MAP_KIOSK_MARKER, MUSEUM_VISITOR_MAP_RESERVATIONS,
  MUSEUM_VISITOR_MAP_VIEWBOX, projectWorldPoint, type MuseumVisitorMapPoint,
} from '../../data/museum/museumVisitorMapProjection';
import {MUSEUM_ROUTE_INLAY} from '../../data/museum/museumRouteInlay';
import {getMuseumAsset} from '../../data/museum/museumAssets';

type Pen = CanvasRenderingContext2D;
const cream = '#fff3d9', gold = '#e9be7d', green = '#17332f';

function enamel(ctx: Pen, w: number, h: number) {
  const bg = ctx.createRadialGradient(w*.48,0,0,w*.43,h*.23,w*.75);
  bg.addColorStop(0,'#264642');
  bg.addColorStop(.64,'#142f2f');
  bg.addColorStop(1,'#0b1e20');
  ctx.fillStyle = bg;
  ctx.fillRect(0,0,w,h);
  ctx.textBaseline = 'middle';
}

function rule(ctx: Pen, x: number, y: number, w: number) {
  ctx.fillStyle = gold;
  ctx.fillRect(x,y,w,2);
}

function compass(ctx: Pen, x: number, y: number, r: number) {
  ctx.save();
  ctx.translate(x,y);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0,0,r*.73,0,2*Math.PI);
  ctx.stroke();
  for (let i=0; i<8; i++) {
    ctx.beginPath();
    ctx.moveTo(-r*.14,0);
    ctx.lineTo(0,-r*(i%2 ? .56 : 1));
    ctx.lineTo(r*.14,0);
    ctx.fillStyle = i%2 ? '#b48a57' : gold;
    ctx.fill();
    ctx.rotate(Math.PI/4);
  }
  ctx.restore();
}

export function drawAtriumIntroduction(ctx: Pen) {
  enamel(ctx,1024,512);
  ctx.fillStyle = gold;
  ctx.font = '600 26px system-ui, sans-serif';
  ctx.letterSpacing = '5px';
  ctx.fillText('GALLERY 01',52,77);
  rule(ctx,294,76,163);
  compass(ctx,485,77,20);

  ctx.fillStyle = cream;
  ctx.font = '400 55px Georgia, serif';
  ctx.letterSpacing = '-1px';
  ctx.fillText('From Nature to',50,167,451);
  ctx.fillText('the Examined Life',50,227,455);
  ctx.letterSpacing = '0px';
  rule(ctx,53,286,72);
  ctx.fillStyle = '#fae7c6';
  ctx.font = '400 26px system-ui, sans-serif';
  ctx.fillText('What is the world made of?',52,344,451);
  ctx.fillText('What makes a life worth living?',52,386,451);

  const art = getMuseumAsset('plato-school-of-athens');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ecd6ad';
  ctx.font = '500 17px system-ui, sans-serif';
  ctx.fillText(art.creator + '  ·  ' + art.title + '  ·  ' + art.objectDate,757,450,430);
}

/** A standing visitor needs orientation first. The interactive map carries
 * the full directory and travel options. Both faces use the live north-up
 * footprint and the actual brass paths, including their interior bends. */
export function drawAtriumKiosk(ctx: Pen) {
  const {width:w,height:h} = ctx.canvas;
  enamel(ctx,w,h);
  ctx.textAlign = 'center';
  ctx.font = '400 88px Georgia, serif';
  ctx.fillStyle = cream;
  ctx.fillText('Museum Map',w/2,82);
  rule(ctx,64,84,222);
  rule(ctx,914,84,222);

  const view = MUSEUM_VISITOR_MAP_VIEWBOX;
  const scale = 2.64;
  const project = ({x,y}: MuseumVisitorMapPoint) => ({
    x: w/2 + (x-view.minX-view.width/2)*scale,
    y: 455 + (y-view.minY-view.height/2)*scale,
  });
  function fill(points: readonly MuseumVisitorMapPoint[], color: string) {
    ctx.beginPath();
    for (const p of points) {
      const {x,y} = project(p);
      ctx.lineTo(x,y);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  compass(ctx,112,246,52);
  ctx.font = '600 26px system-ui, sans-serif';
  ctx.fillStyle = cream;
  ctx.fillText('N',112,160);
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  for (const node of MUSEUM_VISITOR_MAP_NODE_PROJECTIONS) {
    const entrance = node.id === MUSEUM_VISITOR_MAP_KIOSK_MARKER.nodeId;
    const paper = entrance ? '#e9ceb0' : node.kind === 'auditorium' ? '#e7ab92'
      : node.kind === 'hall' ? '#ffefd3' : '#b6c3b4';
    for (const cell of node.cells) fill(cell.points,paper);
    ctx.beginPath();
    for (const side of node.outline) {
      const a = project(side.start), b = project(side.end);
      ctx.moveTo(a.x,a.y);
      ctx.lineTo(b.x,b.y);
    }
    ctx.strokeStyle = green;
    ctx.stroke();
  }
  for (const reserve of MUSEUM_VISITOR_MAP_RESERVATIONS) {
    fill(reserve.points,'#334c49');
    ctx.strokeStyle = '#c5b38d';
    ctx.setLineDash([7,6]);
    ctx.stroke();
    ctx.setLineDash([]);
    const p = project(reserve.labelPoint);
    ctx.fillStyle = cream;
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText('CLOSED',p.x,p.y);
  }
  const main = '#bd7830', crosscut = '#2b7778';
  for (const kind of ['main','crosscut'] as const) {
    ctx.lineWidth = 8;
    ctx.strokeStyle = kind === 'main' ? main : crosscut;
    ctx.setLineDash(kind === 'main' ? [] : [13,8]);
    ctx.beginPath();
    for (const {from,to} of MUSEUM_ROUTE_INLAY[kind].segments) {
      const a = project(projectWorldPoint(from)), b = project(projectWorldPoint(to));
      ctx.moveTo(a.x,a.y);
      ctx.lineTo(b.x,b.y);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const node of MUSEUM_VISITOR_MAP_NODE_PROJECTIONS) {
    if (node.kind === 'auditorium') {
      // An opening in the outline, separate from the numbered brass route.
      const door = MUSEUM_VISITOR_MAP_DOORWAYS.find(({nodeId}) => nodeId === node.id);
      if (door) {
        const a = project(door.start), b = project(door.end);
        ctx.beginPath();
        ctx.moveTo(a.x,a.y);
        ctx.lineTo(b.x,b.y);
        ctx.strokeStyle = cream;
        ctx.lineWidth = 6;
        ctx.stroke();
      }
      const p = project(node.labelPoint);
      ctx.fillStyle = green;
      ctx.font = '700 21px system-ui, sans-serif';
      const words = node.label.split(' ');
      words.forEach((word,i) => ctx.fillText(word,p.x,p.y + (i - (words.length-1)/2)*24,122));
    }
    if (!node.publicGalleryNumber) continue;
    const p = project(node.labelPoint);
    ctx.beginPath();
    ctx.arc(p.x,p.y,28,0,Math.PI*2);
    ctx.fillStyle = green;
    ctx.fill();
    ctx.fillStyle = cream;
    ctx.font = '700 30px system-ui, sans-serif';
    ctx.fillText(String(node.publicGalleryNumber).padStart(2,'0'),p.x,p.y+.5);
  }
  const here = project(MUSEUM_VISITOR_MAP_KIOSK_MARKER.point);
  ctx.strokeStyle = '#ec895e';
  ctx.beginPath();
  ctx.moveTo(here.x,here.y);
  ctx.lineTo(here.x-64,here.y+64);
  ctx.lineTo(216,here.y+64);
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(here.x,here.y,17,0,Math.PI*2);
  ctx.fillStyle = '#be492a';
  ctx.fill();
  ctx.strokeStyle = cream;
  ctx.stroke();
  ctx.font = '600 29px system-ui, sans-serif';
  ctx.fillStyle = cream;
  ctx.fillText('You are here',112,here.y+64,182);
  for (const [i,label] of ['Gallery route','Crosscut'].entries()) {
    ctx.fillStyle = i ? '#85c8c5' : gold;
    if (i) {
      for (let j=0;j<5;j++) ctx.fillRect(991+j*20,635+i*73,12,7);
    } else ctx.fillRect(991,635,91,7);
    ctx.fillStyle = cream;
    ctx.font = '500 25px system-ui, sans-serif';
    ctx.fillText(label,1037,667+i*73);
  }
  rule(ctx,57,791,w-114);
  ctx.font = '600 40px system-ui, sans-serif';
  ctx.fillStyle = cream;
  ctx.fillText('Press E or tap to open the full map',w/2,850);
}
