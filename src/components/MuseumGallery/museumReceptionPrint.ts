import {DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat} from 'three';
import {MUSEUM_TEXTURE_SPECS} from '../../data/museum/museumTexturePolicy';

type Pen = CanvasRenderingContext2D;
type Panel = [number, number, number, number];

export const pages: Panel[] = [[0,0,252,360], [252,0,252,360]];
export const covers: Panel[] = [[504,0,132,256], [636,0,132,256], [504,256,132,256]];

// A repeatable pen stroke, without inventing visitor names or quotations.
function flourish(ctx: Pen, seed: number, x: number, y: number, length: number) {
  const random = () => ((seed = Math.imul(seed,1664525) + 1013904223 | 0) >>> 0) / 4294967296;
  ctx.save();
  ctx.translate(x,y);
  ctx.transform(1,(random()-.5)*.052,-.32,1,0,0);
  ctx.lineWidth = .85 + .59*random();
  ctx.beginPath();
  ctx.moveTo(-4,0);
  let u = 0;
  while (u < length-10) {
    const high = !u || random() < .18;
    const h = high ? 10+8*random() : 3+5*random();
    const w = high ? 7 : 3+3*random();
    ctx.bezierCurveTo(u+8,-h*1.4, u-4,-h, u+1,2*random());
    ctx.quadraticCurveTo(u+w*.6,-6,u+w,.6-random()*2);
    u += w;
    if (random() < .19) ctx.moveTo(u+=5,0);
  }
  ctx.quadraticCurveTo(u+4,-3,u+12,-4);
  ctx.stroke();
  ctx.restore();
}

function register(ctx: Pen, i: number) {
  ctx.save();
  ctx.translate(pages[i][0],0);
  ctx.fillStyle = '#fff';
  ctx.font = i ? 'italic 20px Georgia, serif' : '24px Georgia, serif';
  ctx.fillText(i ? 'Philosophy Atlas' : 'Guestbook',126,39);
  ctx.fillStyle = '#888';
  ctx.fillRect(22,54,208,1.5);
  ctx.fillRect(22,58,208,.8);
  ctx.fillStyle = '#505050';
  ctx.fillRect(151,58,1,260);
  for (let line=0;line<11;line++) {
    const y = 88+line*23;
    ctx.fillStyle = '#646464';
    ctx.fillRect(22,y,208,1);
    if (i && line > 3) continue;
    const n = line + i*11 + 1;
    ctx.strokeStyle = n%3 === 1 ? '#b8b8b8' : '#fff';
    flourish(ctx,n,28,y-4,58+(n*17)%63);
    if (n%4) flourish(ctx,n*111,167,y-4,35+(n*13)%25);
  }
  ctx.restore();
}

function brochure(ctx: Pen, i: number) {
  const [x,y] = covers[i];
  ctx.save();
  ctx.translate(x,y);
  ctx.fillStyle = ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.3;
  ctx.strokeRect(7,7,118,242);
  ctx.font = '600 8px system-ui, sans-serif';
  ctx.fillText('PHILOSOPHY ATLAS',66,27);
  ctx.fillRect(46,37,40,1);
  ctx.font = '24px Georgia, serif';
  ctx.fillText(['Museum','Gallery','Questions'][i],66,68,107);
  ctx.fillText(['Map','Guide','Forum'][i],66,94);
  ctx.translate(66,160);
  ctx.rotate([-.52,.16,.65][i]);
  for (let j=0;j<5;j++) {
    ctx.beginPath();
    ctx.ellipse(0,0,44,8+j*9,i===2 ? j*.62 : 0,0,Math.PI*2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0,0,6,0,Math.PI*2);
  ctx.fill();
  ctx.restore();
}

function printPixels(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', {willReadFrequently: true})!;
  ctx.fillStyle = '#000';
  ctx.fillRect(0,0,width,height);
  ctx.textAlign = 'center';
  pages.forEach((_,i) => register(ctx,i));
  covers.forEach((_,i) => brochure(ctx,i));
  // One ink channel for every printed face. Keep no canvas on a revisit.
  const {data} = ctx.getImageData(0,0,width,height);
  const pixels = new Uint8Array(width*height);
  for (let i=0;i<pixels.length;i++) pixels[i] = data[i*4];
  return pixels;
}

let pixels: Uint8Array | undefined;
export function makeReceptionPrint() {
  const {width,height,mipmaps} = MUSEUM_TEXTURE_SPECS.receptionPrint;
  pixels ??= printPixels(width,height);
  const texture = new DataTexture(pixels,width,height,RedFormat);
  texture.name = 'museum-reception-print';
  texture.generateMipmaps = mipmaps;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
