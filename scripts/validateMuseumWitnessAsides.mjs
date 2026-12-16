// node scripts/validateMuseumWitnessAsides.mjs [--decode]
// Verify the optional room guide against the works actually installed.
import assert from 'node:assert/strict';
import {readdirSync, statSync} from 'node:fs';
import {createServer} from 'vite';
import {checkMuseumRecording} from './checkMuseumRecording.mjs';

const decode = process.argv.includes('--decode');
const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {watch: null, middlewareMode: true, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true, include: []},
});
const data = name => server.ssrLoadModule('/src/data/museum/'+name+'.ts');

try {
  globalThis.window = {location: {search: ''}};
  const {getMuseumRuntimeHallNode: hall} = await data('museumBuildingRuntime');
  const {museumWitnessTour: tour} = await data('museumWitnessTour');
  const {witnessAsides} = await data('museumWitnessAsides');
  const {witnessRoom} = await server.ssrLoadModule('/src/components/MuseumGallery/museumWitnessRooms.ts');
  const halls = new Set(tour.stops.map(stop => stop.hallId));
  const installed = [...halls].flatMap(id => {
    const {exhibits, supplementalExhibits} = hall(id).layout;
    return [...exhibits, ...supplementalExhibits];
  });
  const anchors = new Set(tour.stops.map(stop => stop.id));
  const works = installed.filter(item => !anchors.has(item.id));
  assert.equal(installed.length, 100, 'Check the coverage of the four galleries');
  assert.equal(anchors.size, 16, 'Check the main stops');
  const expected = works.map(item => item.id).sort();
  assert.deepEqual(Object.keys(witnessAsides).sort(), expected, 'Room guide differs from installed works');
  const files = readdirSync('src/assets/museum/asides').filter(file => file.endsWith('.mp3'));
  assert.deepEqual(files.sort(), expected.map(id => id+'.mp3').sort(), 'Missing or spare audio files');

  const visited = new Set();
  const lines = new Set();
  let duration = 0, bytes = 0, captions = 0;
  for (const stop of tour.stops) {
    const room = witnessRoom(stop, witnessAsides);
    assert(room?.works.length, stop.id+' has no extra works');
    const fallback = witnessRoom(stop);
    assert.deepEqual(fallback.works.map(item => item.id), room.works.map(item => item.id));
    assert(fallback.works.every(item => item.question && !item.recording), stop.id+' reading fallback');
    const anchor = installed.find(item => item.id === stop.id);
    for (const {id, asset, recording} of room.works) {
      const work = works.find(item => item.id === id);
      assert(work && !visited.has(id), id+' appears twice or is a main stop');
      visited.add(id);
      assert.equal(work.zoneId, anchor.zoneId, id+' belongs to another room');
      assert.equal(asset?.id, work.assetId ?? work.scene.mediaMounts[0].assetId, id+' mismatched image');
      assert.equal(recording, witnessAsides[id], id+' mismatched recording');
      checkMuseumRecording('asides/'+id, recording, decode);
      assert(recording.duration < 12, id+' check the length of this observation');
      const text = recording.cues.map(cue => cue.text).join(' ');
      assert(!lines.has(text), id+' duplicates another observation');
      lines.add(text);
      const size = statSync(recording.src.slice(1)).size;
      assert(size > 0, id+' empty recording');
      duration += recording.duration;
      bytes += size;
      captions += recording.cues.length;
    }
  }
  assert.deepEqual([...visited].sort(), expected, 'Every work must be reachable from its room');
  console.log(anchors.size+' rooms, '+visited.size+' individual observations, '+captions+' captions, '+
    duration.toFixed(2)+' s, '+bytes+' bytes'+(decode ? ' (decoded)' : ''));
} finally {
  await server.close();
}
