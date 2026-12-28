import {DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat} from 'three';
import {MUSEUM_TEXTURE_SPECS} from '../../data/museum/museumTexturePolicy';
import {MUSEUM_PUBLIC_ROUTE_HALL_IDS as route} from '../../data/museum/museumPublicRoute';

// One plate for the six vertical banners, meeting point, model labels and
// gallery numerals. The ink coverage is shared by silk, enamel and brass.
export const banners = [
  {hall: 'mediterranean-beginnings-classical', title: ['Plato’s', 'Cave'], dye: 0x683229},
  {hall: 'core-questions-forum', title: ['Core', 'Questions'], dye: 0x154944},
  {hall: 'empiricism-science-political-order', title: ['Cause and', 'Effect'], dye: 0x233853},
  {hall: 'faith-pessimism-life-value', title: ['Eternal', 'Return'], dye: 0x76412e},
  {hall: 'phenomenology-existence-embodiment', title: ['Hearing', 'Time'], dye: 0x1b4545},
  {hall: 'justice-democratic-reason', title: ['The Veil of', 'Ignorance'], dye: 0x45293a},
] as const;

export type Block = [number, number, number, number];
export const bannerBlock = (i: number): Block => [168 * (i % 3), 320 * Math.floor(i / 3), 168, 320];
export const signBlock: Block = [504, 0, 264, 300];
export const plateBlock: Block = [504, 300, 264, 84];
// A shared type case occupies the old 26 numerals' space. Keeping the
// engraving at 33 × 42 per letter makes names sharp even on short cards.
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&, ';
export const glyphBlock = (letter: string): Block => {
  const i = letters.indexOf(letter);
  return [504 + (i % 8) * 33, 384 + Math.floor(i / 8) * 42, 33, 42];
};
export const northBlock: Block = [556, 594, 39, 46];
export const scaleBlock: Block = [595, 594, 173, 46];

type Pen = CanvasRenderingContext2D;
const tau = 2 * Math.PI;
const ink = '#fff', pale = '#aaa', dark = '#555';
function line(c: Pen, x: number, y: number, a: number, b: number, color = ink, weight = 1.4) {
  c.strokeStyle = color;
  c.lineWidth = weight;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(a, b);
  c.stroke();
}
function oval(c: Pen, x: number, y: number, r: number, h = r, fill = ink, weight = 0, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, r, h, angle, 0, tau);
  if (weight) {c.lineWidth = weight; c.strokeStyle = fill; c.stroke();}
  else {c.fillStyle = fill; c.fill();}
}
function type(c: Pen, text: string, x: number, y: number, width: number, size: number, spacing = 0, serif = false) {
  c.letterSpacing = spacing + 'px';
  c.fillStyle = ink;
  c.font = serif ? size + 'px Georgia,serif' : '600 ' + size + 'px system-ui,sans-serif';
  c.fillText(text, x + spacing / 2, y, width);
}

function device(c: Pen, i: number) {
  // Original, circular line engravings. Each figure occupies a 132 px seal.
  oval(c, 0, 0, 66, 66, pale, 1);
  oval(c, 0, 0, 62, 62, ink, 1.8);
  c.beginPath();
  c.arc(0, 0, 60, 0, tau);
  c.clip();
  if (i === 0) {
    // Successive openings toward the light.
    oval(c, 9, -9, 17);
    for (let j = 0; j < 8; j++) {
      c.lineWidth = 2.6;
      c.strokeStyle = j % 3 === 0 ? ink : pale;
      c.beginPath();
      const r = 27 + j * 5.5;
      c.arc(9, -9, r, Math.PI, 0);
      c.lineTo(9 + r, 40);
      c.lineTo(80, 40);
      c.moveTo(9 - r, -9);
      c.lineTo(9 - r, 40);
      c.stroke();
      line(c, -65, 16 + 6 * j, 65, 16 + 6 * j, ink, 2.5);
    }
  } else if (i === 1) {
    for (let j = 0; j < 7; j++) oval(c, 0, 0, 20, 54, j % 3 === 0 ? ink : pale, 1.7, tau * j / 14);
    oval(c, 0, 0, 11);
    oval(c, 0, 0, 6, 6, '#222');
  } else if (i === 2) {
    for (let j = 0; j < 4; j++) oval(c, 8 - j * 18, -6 + j * 13, 15, 15, j === 0 ? ink : pale, j === 0 ? 0 : 1.3);
    oval(c, 33, -24, 13.5);
    for (let j = 0; j < 6; j++) {
      line(c, 18 + 12 * j, 0, 21 + 12 * j, 0, pale);
      line(c, -3, -17 - 10 * j, -3, -21 - 10 * j, ink);
    }
    line(c, 23, 17, 49, 36, ink, 2.4);
    line(c, 35, 35, 49, 36);
    line(c, 44, 23, 49, 36);
  } else if (i === 3) {
    // Nietzsche's hourglass turning again, surrounded by two returning arcs.
    for (let j = 0; j < 2; j++) {
      c.rotate(Math.PI);
      c.beginPath();
      c.arc(0, 0, 52, -1.4, 1.38);
      c.strokeStyle = ink;
      c.lineWidth = 3;
      c.stroke();
      c.fillStyle = ink;
      c.fill(new Path2D('M1 52 L17 43 L20 55 Z'));
      line(c, -26, -32, 26, -32, ink, 4);
      c.stroke(new Path2D('M-19 -29 C-19 -7 -3 -11 -2 0 M19 -29 C19 -7 3 -11 2 0'));
    }
    c.fill(new Path2D('M-13 -20 Q-12 -14 0 -8 Q12 -14 13 -20 Z M-17 28 Q0 13 17 28 Z'));
    for (const y of [3, 9, 15]) oval(c, 0, y, 1.4);
  } else if (i === 4) {
    // A line between a spent note and the note to come.
    for (let j = -12; j <= 12; j++) {
      const r = 5 + Math.abs(Math.sin(j * .6 + .3)) * Math.sqrt(33 ** 2 - (j * 2.7) ** 2);
      line(c, j * 4, -r, j * 4, r, j < 1 ? ink : dark, 2);
    }
    line(c, 0, -60, 0, 60, ink, 2);
    oval(c, 0, -43, 3.5);
    oval(c, 0, 43, 3.5);
  } else {
    for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1);
      line(c, 0, -15, 35, -15, ink, 3);
      line(c, 30, -15, 12, 19);
      line(c, 30, -15, 48, 19);
      c.fillStyle = ink;
      c.beginPath();
      c.arc(30, 19, 18, 0, Math.PI);
      c.fill();
      c.restore();
    }
    line(c, 0, -41, 0, 43, ink, 3);
    line(c, -17, 43, 17, 43, ink, 3);
    oval(c, 0, -17, 5);
    oval(c, 0, -41, 4);
  }
}

const {width, height, mipmaps} = MUSEUM_TEXTURE_SPECS.orientationPrint;
function engrave() {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const c = canvas.getContext('2d', {willReadFrequently: true})!;
  c.fillStyle = 'black';
  c.fillRect(0, 0, width, height);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  banners.forEach(({hall, title}, i) => {
    const [x, y] = bannerBlock(i);
    c.save();
    c.translate(x + 84, y);
    c.strokeStyle = pale;
    c.lineWidth = 1.4;
    c.strokeRect(-76, 9, 152, 302);
    type(c, 'GALLERY ' + String(route.indexOf(hall) + 1).padStart(2, '0'), 0, 36, 125, 11, 1.7);
    line(c, -23, 53, 23, 53);
    type(c, title[0], 0, 83, 137, 24, 0, true);
    type(c, title[1], 0, 111, 137, 24, 0, true);
    line(c, 0, 134, 0, 146, pale);
    line(c, 0, 278, 0, 296, pale);
    oval(c, 0, 295, 2.7);
    c.translate(0, 212);
    device(c, i);
    c.restore();
  });
  const [x, y] = signBlock;
  c.save();
  c.translate(x + 132, y);
  c.lineWidth = 1.4;
  c.strokeStyle = pale;
  c.strokeRect(-121, 10, 242, 280);
  type(c, 'GUIDED VISITS', 0, 43, 212, 19, 3);
  line(c, -87, 67, -12, 67, pale); line(c, 12, 67, 87, 67, pale);
  oval(c, 0, 67, 4);
  type(c, 'Meeting', 0, 112, 210, 41, 0, true);
  type(c, 'point', 0, 152, 210, 41, 0, true);
  type(c, 'Through the galleries', 0, 195, 218, 19, 0, true);
  line(c, -55, 215, 55, 215, pale);
  type(c, 'Begin in Gallery 01', 0, 241, 217, 17);
  type(c, 'Follow the brass line', 0, 264, 215, 14);
  c.restore();
  type(c, 'Museum plan', 636, 330, 229, 32, 0, true);
  type(c, 'SCALE  1 : 65', 636, 363, 224, 15, 2.7);
  for (const glyph of letters) {
    const [a, b] = glyphBlock(glyph);
    type(c, glyph, a + 16.5, b + 22, 29, 36);
  }
  type(c, 'N', 576, 617, 31, 32, 0, true);
  type(c, '0', 612, 617, 29, 22);
  type(c, '25', 682, 617, 45, 22);
  type(c, '50 m', 737, 617, 52, 20);
  const pixels = new Uint8Array(width * height);
  const data = c.getImageData(0, 0, width, height).data;
  for (let i = 0; i < pixels.length; i++) pixels[i] = data[i * 4];
  return pixels;
}

let engraving: Uint8Array | undefined;
export function orientationPrint() {
  engraving ??= engrave();
  const map = new DataTexture(engraving, width, height, RedFormat);
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = mipmaps;
  map.anisotropy = 4;
  map.name = 'museum-orientation-engraving';
  map.needsUpdate = true;
  return map;
}
