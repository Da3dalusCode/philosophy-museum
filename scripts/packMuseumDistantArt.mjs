// Offline only. Run after changing a gallery mount or its scene variant.
// FFmpeg downsamples the existing licensed scene images in a single pass.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {build} from 'vite';

const entry = 'virtual:museum-distant-art';
const bundle = await build({
  configFile: false, logLevel: 'silent', ssr: {noExternal: true},
  plugins: [{
    name: 'museum-distant-art', resolveId: id => id === entry ? '\0' + id : undefined,
    load: id => id === '\0' + entry ? `
      export {MUSEUM_WORLD_DEFINITIONS} from '/src/data/museum/museumWorldDefinitions.ts';
      export {getMuseumAsset} from '/src/data/museum/museumAssets.ts';
    ` : undefined,
  }],
  build: {ssr: true, write: false, rollupOptions: {input: entry, output: {codeSplitting: false}}},
});
const {MUSEUM_WORLD_DEFINITIONS, getMuseumAsset} = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.output[0].code).toString('base64')
);
const ids = [...new Set(MUSEUM_WORLD_DEFINITIONS.flatMap(({layout}) => [
  ...layout.exhibits.flatMap(({scene}) => scene.mediaMounts.map(mount => mount.assetId)),
  ...(layout.supplementalExhibits ?? []).map(({mediaMount}) => mediaMount.assetId),
]))].sort();
const side = 512, columns = 25, tile = Math.floor(side / columns);
assert(ids.length <= columns ** 2, 'Increase atlas capacity and revise texture accounting');
const run = (input, args) => {
  const result = spawnSync('ffmpeg', ['-v', 'error', '-threads', '1', ...args, 'pipe:1'], {
    input, windowsHide: true, maxBuffer: 4 * 1024 ** 2,
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, result.stderr.toString());
  return result.stdout;
};
const sources = ids.map(id => readFileSync(join('public', getMuseumAsset(id).variants.scene.path)));
// Runtime stretches each UV rectangle back onto the exact physical mount.
const pixels = run(Buffer.concat(sources), [
  '-f', 'image2pipe', '-vcodec', 'webp', '-i', 'pipe:0', '-filter_threads', '1',
  '-vf', `scale=${tile}:${tile}:flags=area`, '-pix_fmt', 'rgb24', '-f', 'rawvideo',
]);
const stride = tile * 3;
assert.equal(pixels.length, ids.length * tile * stride, 'One tile required per source image');
const sheet = Buffer.alloc(side * side * 3, 255); // white corner for untextured faces
for (let i = 0; i < ids.length; i++) {
  const x = (i % columns) * tile, y = Math.floor(i / columns) * tile;
  for (let j = 0; j < tile; j++) {
    const start = (i * tile + j) * stride;
    pixels.copy(sheet, ((y + j) * side + x) * 3, start, start + stride);
  }
}
const webp = run(sheet, [
  '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${side}x${side}`, '-i', 'pipe:0',
  '-frames:v', '1', '-c:v', 'libwebp', '-lossless', '1', '-f', 'webp',
]);
const base = 'src/data/museum/distantArt';
writeFileSync(base + '.webp', webp);
writeFileSync(base + '.json', JSON.stringify({side, columns, ids}, null, 2) + '\n');
console.log(`Packed ${ids.length} scene images into ${webp.length} bytes (${side * side * 4} decoded)`);
