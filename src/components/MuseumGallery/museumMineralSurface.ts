import {DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat, RepeatWrapping} from 'three';
import {MUSEUM_PLASTER_TEXTURE_SIZE} from '../../data/museum/museumSurfacePilot';

// Seamless value noise. The same low-frequency mineral grain works at the
// scale of lime plaster and as a faint, larger sediment pattern in the stone.
// Cache only the source pixels. Each committed material owns its GPU lifetime.
let mineral: Uint8Array | undefined;
function mineralPixels() {
  if (mineral) return mineral;
  const n = MUSEUM_PLASTER_TEXTURE_SIZE;
  let seed = 3571;
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
  const values = new Float32Array(n * n);
  const smooth = (v: number) => v * v * (3 - 2 * v);
  for (const [period, amplitude] of [[4, 5], [8, 4], [16, 3], [32, 3], [64, 4], [128, 6], [256, 15]]) {
    const grid = Float32Array.from({length: period * period}, () => (random() - .5) * amplitude * 2);
    for (let y = 0; y < n; y++) {
      const v = y * period / n, y0 = Math.floor(v);
      const a = y0 * period, b = (y0 + 1) % period * period, fy = smooth(v - y0);
      for (let x = 0; x < n; x++) {
        const u = x * period / n, x0 = Math.floor(u), x1 = (x0 + 1) % period, fx = smooth(u - x0);
        const top = grid[a + x0] * (1 - fx) + grid[a + x1] * fx;
        const bottom = grid[b + x0] * (1 - fx) + grid[b + x1] * fx;
        values[y * n + x] += top * (1 - fy) + bottom * fy;
      }
    }
  }
  mineral = new Uint8Array(n * n * 4);
  for (let j = 0; j < values.length; j++) {
    const value = Math.min(255, Math.round(234 + values[j] - (random() < .035 ? 24 : 0)));
    const i = j * 4;
    mineral[i] = mineral[i + 1] = mineral[i + 2] = value;
    mineral[i + 3] = 255;
  }
  return mineral;
}

let plaster: Uint8Array | undefined;
export function makeMuseumPlasterTexture() {
  const n = MUSEUM_PLASTER_TEXTURE_SIZE;
  // All three channels use the same grain. Canvas compositing still needs RGBA.
  const source = mineralPixels();
  plaster ??= Uint8Array.from({length: n * n}, (_, i) => source[i * 4]);
  const map = new DataTexture(plaster, n, n, RedFormat);
  map.name = 'coherent-plaster';
  map.wrapS = map.wrapT = RepeatWrapping;
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

/** The fine and coarse layers are composited into the existing albedo once. */
export function addMuseumStoneGrain(context: CanvasRenderingContext2D, metersX: number, metersZ: number) {
  const n = MUSEUM_PLASTER_TEXTURE_SIZE;
  const tile = document.createElement('canvas');
  tile.width = tile.height = n;
  const ctx = tile.getContext('2d')!;
  const image = ctx.createImageData(n, n);
  image.data.set(mineralPixels());
  ctx.putImageData(image, 0, 0);
  const pattern = context.createPattern(tile, 'repeat')!;
  context.save();
  context.globalCompositeOperation = 'multiply';
  context.globalAlpha = .78;
  context.fillStyle = pattern;
  const {width, height} = context.canvas;
  for (const [size, aspect] of [[4, 1], [8, .52]]) {
    pattern.setTransform(new DOMMatrix().scale(width * size / (metersX * n), height * size * aspect / (metersZ * n)));
    context.fillRect(0, 0, width, height);
    context.globalAlpha *= .6;
  }
  context.restore();
}
