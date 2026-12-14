// Offline authoring only. Orthographic view from below a periodic cloud layer.
// March downward, advecting optical depth from the sunward side of each slice.
// R is opacity, G is premultiplied irradiance. No volume march in the browser.
import {spawnSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';

const side = 896, layers = 72;
const count = side * side;
const opacity = new Float32Array(count);
const light = new Float32Array(count);
let depth = new Float32Array(count), next = new Float32Array(count);

let seed = 823;
const field = Float32Array.from({length: 128 ** 3}, () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296 - .5;
});
const smooth = x => x*x*(3 - 2*x);
const mix = (a,b,t) => a+t*(b-a);
function noise(x,z,h,frequency) {
  const mask = Math.min(128,frequency) - 1;
  const u = x*frequency, v = z*frequency, w = h*frequency;
  const i = Math.floor(u), j = Math.floor(v), k = Math.floor(w);
  const a = i & mask, b = (i+1) & mask;
  const c = (j & mask)*128, d = ((j+1) & mask)*128;
  const e = (k & 127)*16384, f = ((k+1) & 127)*16384;
  const s = smooth(u-i), t = smooth(v-j);
  return mix(
    mix(mix(field[a+c+e],field[b+c+e],s),mix(field[a+d+e],field[b+d+e],s),t),
    mix(mix(field[a+c+f],field[b+c+f],s),mix(field[a+d+f],field[b+d+f],s),t),
    smooth(w-k));
}

for (let layer = 0; layer < layers; layer++) {
  const y = layer/layers;
  // Rounded heads and a flatter evaporating base. One texel of sunward
  // travel per layer, at a horizontal slope of 7/18 on each axis.
  const h = .38 + y*layers*18/(7*side);
  const threshold = .13 + .44*(1-y)**4 + .52*y**10;
  for (let j = 0; j < side; j++) {
    const z = j/side, row = (j+1)%side*side;
    for (let i = 0; i < side; i++) {
      const x = i/side, p = j*side+i;
      const above = depth[row + (i || side)-1];
      const warp = .022 * noise(x+.19,z+.67,h,16) + .008 * noise(x,z,h,64);
      const u = x + warp, w = z - warp;
      const v = noise(u,w,h,4)*.37 + noise(u+.71,w+.31,h,8)*.58
        + noise(u+.22,w+.65,h,16)*.40 + noise(u+.4,w,h,32)*.26
        + noise(x,z+.52,h,64)*.175 + noise(x+.26,z+.3,h,128)*.128
        + noise(x+.23,z,h,256)*.10 + noise(x,z,h,512)*.05;
      const density = Math.max(0, v-threshold);
      next[p] = above + density*1.45;
      if (!density) continue;
      const a = 1 - Math.exp(-density*1.1);
      const scatter = .56 + .31*Math.exp(-above*.38) + .45*Math.exp(-above*2.2);
      light[p] = mix(light[p], scatter, a);
      opacity[p] = mix(opacity[p], 1, a);
    }
  }
  [depth,next] = [next,depth];
}
const rgb = Buffer.alloc(count*3);
for (let i = 0; i < count; i++) {
  rgb[i*3] = Math.round(255*opacity[i]);
  rgb[i*3+1] = rgb[i*3+2] = Math.round(255*light[i]/1.32);
}
const result = spawnSync('ffmpeg', ['-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',side+'x'+side,
  '-i','pipe:0','-frames:v','1','-c:v','libwebp','-quality','95','-f','webp','pipe:1'],
  {input:rgb,windowsHide:true,maxBuffer:4*count});
if (result.error) throw result.error;
if (result.status) throw Error(result.stderr.toString());
writeFileSync('src/data/museum/atriumClouds.webp',result.stdout);
console.log(side, 'square,',result.stdout.length,'bytes, mean cover',opacity.reduce((a,b)=>a+b)/count);
