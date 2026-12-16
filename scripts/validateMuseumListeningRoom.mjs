import assert from 'node:assert/strict';
import {stat} from 'node:fs/promises';
import {createServer} from 'vite';

const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {watch: null, middlewareMode: true, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true, include: []},
});
const [plays, playback] = await Promise.all([
  server.ssrLoadModule('/src/data/museum/museumListeningPlays.ts'),
  server.ssrLoadModule('/src/components/MuseumGallery/museumListeningPlayback.ts'),
]).finally(() => server.close());
const {museumListeningPlays} = plays;
const {ListeningPlayback} = playback;
const recordings = new Set();
assert(museumListeningPlays.length >= 2);
for (const play of museumListeningPlays) {
  assert.equal(play.cast.length, 2);
  assert.equal(play.choices.length, 2);
  assert.equal(new Set(play.choices.map(option => option.question)).size, 2);
  for (const part of [play.opening, ...play.choices.map(option => option.reply)]) {
    assert.deepEqual(new Set(part.map(line => line.side)), new Set([0, 1]));
    for (const {voice} of part) {
      assert(voice.duration > 0 && voice.cues.length && voice.cues[0].at === 0);
      let previous = -1;
      for (const cue of voice.cues) {
        assert(cue.at > previous && cue.at < voice.duration && cue.text.trim());
        previous = cue.at;
      }
      assert(Math.abs(voice.mouth.length / 20 - voice.duration) < .1, voice.src);
      assert(voice.mouth.every(sample => sample >= 0 && sample <= 1));
      assert.match(voice.src, /^\/src\/assets\/museum\/listening\/[\w-]+\.mp3$/);
      const path = new URL('..' + voice.src, import.meta.url);
      assert((await stat(path)).size > 0);
      recordings.add(voice.src);
    }
  }
}

// Run the actual transport on a virtual clock, without speakers or network.
let clock = 0, frameId = 0, attempts = 0;
const frames = new Map();
globalThis.performance = {now: () => clock};
globalThis.requestAnimationFrame = callback => { frames.set(++frameId, callback); return frameId; };
globalThis.cancelAnimationFrame = id => frames.delete(id);
globalThis.AudioContext = class { constructor() { attempts++; throw new Error('Audio disabled'); } };
globalThis.fetch = () => { throw new Error('Unexpected audio request'); };
function advance() {
  assert.equal(frames.size, 1);
  const [id, callback] = frames.entries().next().value;
  frames.delete(id);
  callback(clock += 50);
}
function finishPart(player, lines, expected) {
  const seen = new Set();
  for (let frame = 0; frame < 3000 && player.get().phase === 'playing'; frame++) {
    const {turn, cue} = player.get();
    seen.add(turn + '/' + cue);
    advance();
  }
  assert.equal(seen.size, lines.reduce((n, line) => n + line.voice.cues.length, 0));
  assert.equal(player.get().phase, expected);
  assert.equal(frames.size, 0);
}
for (const play of museumListeningPlays) {
  const player = new ListeningPlayback(play, true);
  assert.equal(player.get().phase, 'ready');
  player.toggleSound();
  assert(player.get().muted);
  player.toggle();
  advance();
  player.pause();
  assert.equal(frames.size, 0);
  assert.equal(player.get().phase, 'paused');
  clock += 12000;
  player.toggle();
  finishPart(player, play.opening, 'question');
  for (const [index, option] of play.choices.entries()) {
    player.choose(index);
    assert.equal(player.get().reply, index);
    finishPart(player, option.reply, 'finished');
  }
  player.replay();
  assert.equal(player.get().reply, undefined);
  assert.equal(player.get().turn, 0);
  advance();
  player.dispose();
  assert.equal(frames.size, 0);
}
assert.equal(attempts, 0, 'quiet visits must not open an audio context');
const unavailable = new ListeningPlayback(museumListeningPlays[0], false);
assert.equal(attempts, 0, 'opening a programme must not open an audio context');
unavailable.toggle();
finishPart(unavailable, museumListeningPlays[0].opening, 'question');
assert.equal(attempts, 1);
assert(unavailable.get().unavailable);
unavailable.dispose();
console.log(`Checked ${recordings.size} local recordings, both endings for each play, quiet visits, replay and blocked audio.`);
