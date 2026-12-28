import {BufferGeometry, DataTexture, Float32BufferAttribute, LinearFilter, LinearMipmapLinearFilter, RedFormat} from 'three';
import {MUSEUM_BOOKSHOP_BOOKS as books, shopSections, shopSpotlight} from '../../data/museum/museumBookshop';
import {cultureShelves} from '../../data/museum/museumCultureShelves';
import {modernShelves} from '../../data/museum/museumBookRecommendations';
import {MUSEUM_TEXTURE_SPECS} from '../../data/museum/museumTexturePolicy';
import type {Point} from './museumAtriumSurface';

// One ink plate shared by the gilded lettering, dust jackets and spines.
const {width, height} = MUSEUM_TEXTURE_SPECS.bookshopPrint;
type Rect = [x: number, y: number, width: number, height: number];
export const masthead: Rect = [0, 0, 512, 68];
export const selection: Rect = [0, 68, 300, 38];
export const lounge: Rect[] = [[300, 68, 106, 38], [406, 68, 106, 38]];
export const emblem: Rect = [424, 430, 88, 88];
const shelved = [...books, ...shopSections.map((section, i) => [section.books[0], modernShelves[i].books[0]]).flat()];
export const spotlightStart = shelved.length;
export const genreStart = spotlightStart + shopSpotlight.length;
const editions = [...shelved, ...shopSpotlight, ...cultureShelves.map(shelf => shelf.books.slice(0,3)).flat()];
// The largest jackets are reserved for the two books presented upright
// at the front of the shop. The other panels share the space around them.
const genreCovers: Rect[] = [
  [0,798,128,164], [256,798,85,128], [341,798,85,128],
  [128,798,128,164], [426,798,85,128], [420,520,92,139],
];
export const covers = editions.map((_, i): Rect => {
  if (i < books.length) return [114 * (i%3), 106 + 162 * Math.floor(i/3), 114, 162];
  if (i < genreStart) return [84 * ((i-6)%5), 430 + 122 * Math.floor((i-6)/5), 84, 122];
  return genreCovers[i-genreStart];
});
export const spines = shelved.map((_, i): Rect => [342 + (i%6)*28, 106 + Math.floor(i/6)*108, 28, 108]);
export const sections = shopSections.map((_, i): Rect => [256 + (i%2)*128, 926 + Math.floor(i/2)*32, 128, 32]);
export const genres = cultureShelves.map((_, i): Rect => [0,962+i*31,256,31]);

function jacketTitle(title: string) {
  const lines: string[] = [];
  for (const word of title.split(' ')) {
    const last = lines.length - 1;
    if (last < 0 || lines[last].length + word.length > 14) lines.push(word);
    else lines[last] += ' ' + word;
  }
  return lines;
}

function makeInk() {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext('2d', {willReadFrequently: true})!;
  pen.fillStyle = '#000';
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = pen.strokeStyle = '#fff';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  function line(text: string, cx: number, y: number, max: number, size: number, spacing = 0, serif = true) {
    pen.font = serif ? size + 'px Georgia, serif' : '600 ' + size + 'px system-ui, sans-serif';
    pen.letterSpacing = spacing + 'px';
    pen.fillText(text, cx, y, max);
  }
  line('MUSEUM BOOKSHOP', 256, 35, 493, 46, 3.1);
  line('CURATOR’S SELECTION', 150, 88, 284, 20, 2.2, false);
  line('READING', 353, 88, 98, 19, 1.45, false);
  line('LOUNGE', 459, 88, 98, 19, 1.45, false);

  // The armillary signature, repeated on the paper bags.
  function orbit(x: number, y: number, r: number, index: number) {
    pen.save();
    pen.translate(x, y);
    pen.lineWidth = 1.55;
    for (let i = 0; i < 4 + index; i++) {
      pen.rotate(Math.PI / (4 + index));
      pen.beginPath();
      pen.ellipse(0, 0, r, r * .44, 0, 0, Math.PI * 2);
      pen.stroke();
    }
    pen.beginPath();
    pen.arc(0, 0, r * .18, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  }
  orbit(468, 474, 38, 1);
  shopSections.forEach(({name},i) => {
    const [x,y] = sections[i];
    line(name.toUpperCase(),x+64,y+17,121,23,2);
  });
  cultureShelves.forEach(({name},i) => {
    const [x,y] = genres[i];
    line(name.toUpperCase(),x+128,y+16,243,26,2.8);
  });
  editions.forEach(({title, author}, i) => {
    const [x, y, w, h] = covers[i];
    pen.save();
    pen.translate(x, y);
    pen.scale(w / 140,h / 202);
    pen.lineWidth = 1.65;
    pen.strokeRect(7, 7, 126, 188);
    pen.lineWidth = .8;
    pen.strokeRect(10, 10, 120, 182);
    if (author !== title) line(author.toUpperCase(), 70, 31, 110, i < 6 ? 11 : 13, .85, false);
    const main = title.split(':')[0];
    if (i>=genreStart && (i-genreStart)%3===0) {
      const words = main.split(' and ');
      const subject = words[0].split(' ');
      line(subject.slice(0,-1).join(' '),70,56,110,19);
      line(subject.at(-1)!,70,82,110,32,1.1);
      line('and Philosophy',70,107,110,17);
      // Original geometric cover motif, a sequence of nested frames.
      pen.translate(70,148);
      pen.lineWidth=1.25;
      for(let k=0;k<7;k++) {
        pen.rotate(.16);
        const r=23-k*2.8;
        pen.strokeRect(-r,-r,r*2,r*2);
      }
    } else {
      const lines = jacketTitle(main);
      lines.forEach((t, j) => line(t, 70, 73 + (j - (lines.length - 1) / 2) * 19, 108, lines.length === 1 ? 23 : 17));
      orbit(70, 143, 25, i % 6);
    }
    pen.restore();
    if (i>=spines.length) return;
    const [sx, sy, sw, sh] = spines[i];
    pen.save();
    pen.translate(sx, sy);
    pen.scale(sw/30,sh/157);
    for (const top of [5, 10, 143, 148]) pen.fillRect(1, top, 28, 2);
    pen.translate(15, 78.5);
    pen.rotate(Math.PI / 2);
    line(author.toUpperCase(), 0, 0, 114, 12, 1.45, false);
    pen.restore();
  });
  const {data} = pen.getImageData(0, 0, width, height);
  const pixels = new Uint8Array(width * height);
  for (let i = 0; i < pixels.length; i++) pixels[i] = data[i * 4];
  return pixels;
}

let ink: Uint8Array | undefined;
let distantInk: Uint8Array | undefined;

// Gallery 01 sees the shop only across the atrium. Reuse the first mip
// in that room and retain the original artwork for the walk back.
function firstMip(source: Uint8Array) {
  const pixels = new Uint8Array(width*height/4);
  let k=0;
  for (let y=0;y<height;y+=2) for (let x=0;x<width;x+=2) {
    const i = y*width+x;
    pixels[k++] = (source[i]+source[i+1]+source[i+width]+source[i+width+1]+2) >> 2;
  }
  return pixels;
}

export function bookshopPrint(acrossDoor: boolean) {
  ink ??= makeInk();
  const spec = acrossDoor ? MUSEUM_TEXTURE_SPECS.bookshopAcrossDoor : MUSEUM_TEXTURE_SPECS.bookshopPrint;
  const pixels = acrossDoor ? distantInk ??= firstMip(ink) : ink;
  const texture = new DataTexture(pixels, spec.width, spec.height, RedFormat);
  texture.name = 'museum-bookshop-print';
  texture.generateMipmaps = spec.mipmaps;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export class BookshopLetters {
  private coords: number[] = [];
  private uv: number[] = [];
  private indices: number[] = [];

  // Bottom left, bottom right, upper right, upper left as viewed by a reader.
  face([x, y, w, h]: Rect, a: Point, b: Point, c: Point, d: Point) {
    const i = this.coords.length / 3;
    this.coords.push(...a, ...b, ...c, ...d);
    const l = x / width, r = (x + w) / width, top = y / height, bottom = (y + h) / height;
    this.uv.push(l, bottom, r, bottom, r, top, l, top);
    this.indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }

  label(rect: Rect, x: number, y: number, z: number, w: number, h: number) {
    const l = x - w / 2, r = x + w / 2, top = y + h / 2, bottom = y - h / 2;
    this.face(rect, [l, bottom, z], [r, bottom, z], [r, top, z], [l, top, z]);
  }

  geometry() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(this.coords, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(this.uv, 2));
    geometry.setIndex(this.indices);
    geometry.computeBoundingSphere();
    return geometry;
  }
}
