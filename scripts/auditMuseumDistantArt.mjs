// Check both sides of all installation swaps, without requiring an image encoder.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Euler, Vector3} from 'three';
import {createServer} from 'vite';

const atlas = JSON.parse(readFileSync('src/data/museum/distantArt.json', 'utf8'));
const sheet = readFileSync('src/data/museum/distantArt.webp');
assert.equal(sheet.toString('ascii', 8, 16), 'WEBPVP8L');
const dimensions = sheet.readUInt32LE(21);
assert.equal((dimensions & 16383) + 1, atlas.side);
assert.equal(((dimensions >>> 14) & 16383) + 1, atlas.side);
assert.equal(atlas.side, 512, 'Review the permanent decoded texture budget');
const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {middlewareMode: true, watch: null, hmr: false, ws: false},
});
try {
  const {MUSEUM_WORLD_DEFINITIONS: halls} = await server.ssrLoadModule('/src/data/museum/museumWorldDefinitions.ts');
  const {MUSEUM_SCENE_IMAGE_PLANE_Z: z, museumPrintArea} = await server.ssrLoadModule('/src/data/museum/museumMediaPolicy.ts');
  const {MUSEUM_FORUM_SUPPLEMENTAL_VISUAL_SCALE: scale} = await server.ssrLoadModule('/src/data/museum/museumCoherentPilot.ts');
  const {createDistantArtBatch, distantArtUv} = await server.ssrLoadModule('/src/components/MuseumGallery/museumDistantGeometry.ts');
  // Test the entire sheet. Overlapping images in separate galleries would
  // go unnoticed by the individual geometry checks below.
  const occupied = new Uint8Array(atlas.side ** 2);
  occupied[occupied.length - 1] = 1; // solid white for the frames
  for (const key of Object.keys(atlas.overrides)) assert(atlas.ids.includes(key), key);
  for (const id of atlas.ids) {
    const [u, v, du, dv] = distantArtUv(id);
    const x = u * atlas.side - .5, y = (1 - v - dv) * atlas.side - .5;
    const w = du * atlas.side + 1, h = dv * atlas.side + 1;
    assert([x, y, w, h].every(Number.isInteger));
    assert(x >= 0 && y >= 0 && x + w <= atlas.side && y + h <= atlas.side);
    assert(w >= 20 && h >= 20);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const pixel = j * atlas.side + i;
      assert(!occupied[pixel], 'Overlapping preview at ' + id);
      occupied[pixel] = 1;
    }
  }
  const assets = new Set();
  let displays = 0, vertices = 0, fitted = 0;
  for (const hall of halls) {
    const batch = createDistantArtBatch(hall);
    const {geometry, sync} = batch;
    const {position, uv} = geometry.attributes;
    assert(position.count < 65536, 'Preview no longer fits a 16-bit index');
    vertices += position.count;
    assert(sync(new Set()));
    const all = geometry.index.array.slice();
    const covered = new Set();
    const placements = [
      ...hall.layout.exhibits.map(layout => ['primary:' + layout.id, layout, layout.scene.mediaMounts]),
      ...hall.layout.supplementalExhibits.map(layout => ['supplemental:' + layout.assetId, layout, [layout.mediaMount]]),
    ];
    for (const [key, layout, mounts] of placements) {
      assert(!covered.has(key), 'Duplicate installation key ' + key);
      covered.add(key);
      for (const mount of mounts) {
        const id = mount.assetId;
        assets.add(id);
        const [u, v, du, dv] = distantArtUv(id);
        assert(u > 0 && v > 0 && u + du < 1 && v + dv < 1);
        const matches = [];
        for (let i = 0; i < uv.count; i++) {
          if (uv.getX(i) >= u && uv.getX(i) <= u + du && uv.getY(i) >= v && uv.getY(i) <= v + dv) matches.push(i);
        }
        assert.equal(matches.length, 4, 'Missing or duplicate image ' + id);
        const print = museumPrintArea(mount, layout.label);
        const offset = print.offsetY;
        if (print.height !== mount.height || print.width !== mount.width || offset) {
          fitted++;
          assert(key.startsWith('supplemental:'), id);
          assert(print.height > mount.height * .65 && print.width <= mount.width, id);
          assert(Math.abs(print.width / print.height - mount.width / mount.height) < 1e-9, 'Distorted print ' + id);
          assert(Math.abs(offset) + print.height / 2 <= mount.height / 2, 'Print outside frame ' + id);
        }
        if (key.startsWith('supplemental:')) {
          const y = mount.position[1] + offset;
          const edge = layout.label.position[1] - layout.label.height / 2 - .06;
          assert(y + print.height / 2 <= edge - .049, 'Print behind plaque ' + id);
          assert(y - print.height / 2 >= .259, 'Print behind plinth ' + id);
        }
        for (const i of matches) {
          const expected = new Vector3(
            ((uv.getX(i) - u) / du - .5) * print.width,
            ((uv.getY(i) - v) / dv - .5) * print.height + offset,
            z,
          ).applyEuler(new Euler(...mount.rotation)).add(new Vector3(...mount.position));
          if (hall.id === 'core-questions-forum' && key.startsWith('supplemental:')) expected.multiplyScalar(scale);
          expected.applyAxisAngle(new Vector3(0, 1, 0), layout.rotationY).add(new Vector3(layout.position.x, 0, layout.position.z));
          assert(expected.distanceTo(new Vector3().fromBufferAttribute(position, i)) < .00001, 'Displaced preview ' + id);
        }
        sync(new Set([key]));
        const remaining = geometry.index.array.subarray(0, geometry.drawRange.count);
        assert(matches.every(i => !remaining.includes(i)), 'Detailed display doubled ' + id);
      }
    }
    displays += covered.size;
    assert.equal(sync(covered), false, 'A full hall must have no preview geometry');
    assert.equal(geometry.drawRange.count, 0);
    assert(sync(new Set()));
    assert.deepEqual(geometry.index.array, all, 'Backtracking changed the installation order');
    geometry.dispose();
  }
  assert.deepEqual([...assets].sort(), atlas.ids, 'Re-run node scripts/packMuseumDistantArt.mjs');
  console.log({halls: halls.length, displays, images: assets.size, fitted, vertices, decodedBytes: atlas.side ** 2 * 4});
} finally {
  await server.close();
}
