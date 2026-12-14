import {DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat} from 'three';
import {designs, type Design} from '../../data/museum/museumGalleryTextiles';
import {MUSEUM_TEXTURE_SPECS} from '../../data/museum/museumTexturePolicy';

const turn = 2 * Math.PI;

// Work in a 192 × 384 loom centred on the main device. The single
// coverage channel describes the fraction of gold thread in the weave.
function draw(ctx: CanvasRenderingContext2D, design: Design) {
  const gold = '#fffae0', bronze = '#a7834b', low = '#593d28';
  function ellipse(x: number, y: number, r: number, h = r, color = gold, weight = 1.5, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, h, angle, 0, turn);
    if (!weight) {ctx.fillStyle = color; ctx.fill();}
    else {ctx.strokeStyle = color; ctx.lineWidth = weight; ctx.stroke();}
  }
  function rule(x: number, y: number, x2: number, y2: number, color = gold, weight = 1) {
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x2,y2);
    ctx.lineWidth = weight;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function repeat(n: number, mark: (i: number) => void) {
    for (let i=0; i<n; i++) {
      ctx.save();
      ctx.rotate(i * turn / n);
      mark(i);
      ctx.restore();
    }
  }
  function rays(n: number, start: number, end: number) {
    repeat(n, i => rule(0, start, 0, i % 3 ? end - 4 : end, i % 3 ? bronze : gold, i % 3 ? 1 : 1.7));
  }
  function lozenge(x: number, y: number, r: number, color: string) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn / 8);
    ctx.fillStyle = color;
    ctx.fillRect(-r,-r,2*r,2*r);
    ctx.restore();
  }

  // Selvedges and knotted end bands.
  for (const inset of [8,12,17]) {
    ctx.strokeStyle = inset === 12 ? gold : bronze;
    ctx.lineWidth = inset === 12 ? 1.8 : 1;
    ctx.strokeRect(inset-96,inset-192,192-2*inset,384-2*inset);
  }
  repeat(2, () => {
    for (let i=-5; i<=5; i++) lozenge(13*i, 164, i%2 ? 2 : 4, i%2 ? bronze : gold);
    rule(-79,154,79,154,bronze,2);
    for (const s of [-1,1]) {
      rule(0,114,s*79,76,bronze);
      rule(0,120,s*79,82,bronze);
      rule(0,126,s*79,88,low);
      ellipse(s*58,131,7,7,bronze,1);
      ellipse(s*58,131,2,2,gold,0);
    }
    lozenge(0,115,5,gold);
    rule(0,76,0,149,gold);
    ellipse(0,136,4,4,gold,0);
  });
  ellipse(0,0,72,72,bronze,1);
  ellipse(0,0,68,68,gold,2);
  switch (design) {
    case 'orrery':
      rays(72,57,65);
      for (let i=0; i<3; i++) ellipse(0,0,22,55,gold,1.8,i*turn/6);
      repeat(3, () => ellipse(0,-54,4.5,4.5,gold,0));
      ellipse(0,0,12,12,bronze);
      ellipse(0,0,8,8,gold,0);
      break;
    case 'laurel':
    case 'branch':
      for (const s of [-1,1]) {
        ctx.save();
        ctx.scale(s,1);
        ctx.beginPath();
        ctx.moveTo(-10,60);
        ctx.bezierCurveTo(54,40,63,-15,21,-53);
        ctx.strokeStyle = bronze;
        ctx.lineWidth = 2;
        ctx.stroke();
        for (let i=0; i<11; i++) {
          const t = i/11, a = t*2.32 - 1;
          const x = 44*Math.cos(a), y = 54*Math.sin(a);
          ellipse(x,y,4,10,gold,0,a+.56);
          ellipse(x-9*Math.cos(a),y-9*Math.sin(a),3.5,9,bronze,0,a-.62);
        }
        ctx.restore();
      }
      if (design === 'branch') {
        rule(0,-59,0,50,gold,2);
        for (let i=0;i<8;i++) {
          const s = i%2 ? -1 : 1;
          ellipse(10*s,31-i*10,5,13,gold,0,s*.79);
        }
      } else {
        rays(24,14,30);
        ellipse(0,0,10,10,gold,0);
      }
      break;
    case 'rose':
      repeat(12, () => {
        ellipse(0,32,13,29,gold,1.6);
        ellipse(0,42,4,11,bronze,0);
      });
      ellipse(0,0,8,8,gold,0);
      break;
    case 'horizon':
      ctx.save();
      ctx.beginPath();
      ctx.arc(0,0,63,0,turn);
      ctx.clip();
      ellipse(5,-17,21,21,gold,0);
      for (let j=0; j<15; j++) {
        ctx.beginPath();
        for (let x=-64; x<=64; x+=2) ctx.lineTo(x,11+4*j+10*Math.sin(x*.051+j*.17));
        ctx.strokeStyle = j%4 ? bronze : gold;
        ctx.lineWidth = j%4 ? 1.3 : 2;
        ctx.stroke();
      }
      ctx.restore();
      break;
    case 'fan':
      repeat(3, () => {
        for (let i=-6; i<=6; i++) ellipse(0,30,10,32,i%3 ? bronze : gold,1.4,i*.13);
      });
      ellipse(0,0,11,11,gold,0);
      break;
    case 'lattice':
      repeat(8, () => {
        rule(0,64,64,0,gold,2);
        rule(0,57,57,0,bronze);
        lozenge(0,34,3,gold);
      });
      ctx.save();
      ctx.strokeStyle = gold;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-19,-19,38,38);
      ctx.rotate(turn/8);
      ctx.strokeRect(-19,-19,38,38);
      ctx.restore();
      lozenge(0,0,7,gold);
      break;
    case 'spiral':
      repeat(18, i => ellipse(17,0,44,22,i%3 ? bronze : gold,1.4));
      break;
  }
}

// Eight panels share a single mipmapped red channel. The border on each
// tile contains the filter footprint at ordinary inspection distances.
export function galleryWeave() {
  const {width, height, mipmaps} = MUSEUM_TEXTURE_SPECS.galleryWeave;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  context.fillStyle = 'black';
  context.fillRect(0,0,width,height);
  designs.forEach((design,i) => {
    context.save();
    context.translate((i%4+.5)*width/4, (Math.floor(i/4)+.5)*height/2);
    context.scale(width/768,height/768);
    draw(context,design);
    context.restore();
  });
  const {data} = context.getImageData(0,0,width,height);
  const pixels = new Uint8Array(width*height);
  for (let i=0;i<pixels.length;i++) pixels[i] = data[i*4];
  const map = new DataTexture(pixels,width,height,RedFormat);
  map.generateMipmaps = mipmaps;
  map.minFilter = LinearMipmapLinearFilter;
  map.magFilter = LinearFilter;
  map.anisotropy = 4;
  map.name = 'gallery-weave';
  map.needsUpdate = true;
  return map;
}
