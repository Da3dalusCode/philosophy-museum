// node scripts/validateMuseumDocentAudio.mjs [--decode]
// Optional FFmpeg pass reads raw samples from stdout. No playback device.
import assert from 'node:assert/strict';
import {readdirSync, statSync} from 'node:fs';
import {createServer} from 'vite';
import {checkMuseumRecording} from './checkMuseumRecording.mjs';

const decode = process.argv.includes('--decode');
const directory = 'src/assets/museum';
const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'error',
  server: {watch: null, middlewareMode: true, hmr: false, ws: false},
  optimizeDeps: {noDiscovery: true, include: []},
});

try {
  const {museumDocentScript: script, museumDocentQuestions: questions} =
    await server.ssrLoadModule('/src/data/museum/museumDocentScript.ts');
  const {museumDocentTours: shortTours} = await server.ssrLoadModule('/src/data/museum/museumDocentTours.ts');
  const {museumWitnessTour: witness, witnessChapters} =
    await server.ssrLoadModule('/src/data/museum/museumWitnessTour.ts');
  const tours = [...shortTours,witness];
  const stops = tours.flatMap(tour => tour.stops.map(stop =>
    tour.continuous ? tour.id+'-'+stop.id : stop.id));
  const intros = tours.map(tour => 'intro-'+tour.id);
  const walks = witnessChapters.map(({first}) => 'walk-'+witness.id+'-'+witness.stops[first-1].id);
  assert.deepEqual(Object.keys(script).sort(), [...new Set([...intros,...stops,...walks])].sort());
  assert.deepEqual(Object.keys(questions).sort(), [...new Set(stops)].sort());
  for (const id of walks) assert(script[id].duration < 11, id+' continues too far into the walk');
  // Losing the cast metadata would leave the guide mouthing a guest's words.
  for (const id of ['intro-'+witness.id, ...witness.stops.map(stop => witness.id+'-'+stop.id)]) {
    const turns = script[id].speakers;
    assert(turns?.[0]?.actor === 0 && turns.some(turn => turn.actor !== 0), id+' missing conversation');
  }
  const tracks = new Map();
  for (const [id, track] of Object.entries(script)) tracks.set('docent/'+id, track);
  for (const [id, {question, answer}] of Object.entries(questions)) {
    assert(question.trim().endsWith('?'), id+' missing visitor question');
    tracks.set('docent/answer-'+id, answer);
  }
  const {museumListeningPlays: plays} = await server.ssrLoadModule('/src/data/museum/museumListeningPlays.ts');
  assert.equal(new Set(plays.map(play => play.id)).size, plays.length);
  for (const {id,title,premise,cast,opening,choices,readings} of plays) {
    assert(title && premise && cast.length === 2 && cast.every(actor => actor.name && actor.position), id+' cast');
    assert.equal(choices.length, 2);
    assert.notEqual(choices[0].question, choices[1].question);
    assert(readings.length && readings.every(book => book.title && new URL(book.url).protocol === 'https:'));
    function scene(part, lines) {
      assert.deepEqual([...new Set(lines.map(line => line.side))].sort(), [0,1], id+' '+part+' speakers');
      for (const [index, {voice}] of lines.entries()) {
        const number = String(index+1).padStart(2,'0');
        tracks.set('listening/'+id+'-'+part+'-'+number, voice);
      }
      return lines.reduce((sum,line) => sum+line.voice.duration, 0);
    }
    const start = scene('open', opening);
    const runs = choices.map(({question, reply}, index) => {
      assert(question.trim().endsWith('?'), id+' missing question');
      return start+scene(index ? 'b' : 'a', reply);
    });
    console.log(title+' runs for '+runs.map(seconds => seconds.toFixed(2)).join(' or ')+' s');
  }
  const files = ['docent','listening'].flatMap(folder =>
    readdirSync(directory+'/'+folder).filter(file => file.endsWith('.mp3')).map(file => folder+'/'+file));
  assert.deepEqual(files.sort(), [...tracks.keys()].map(id => id+'.mp3').sort());
  let seconds = 0, bytes = 0, captions = 0;
  for (const [id, recording] of tracks) {
    const {src, duration, cues} = recording;
    checkMuseumRecording(id, recording, decode);
    seconds += duration;
    bytes += statSync(src.slice(1)).size;
    captions += cues.length;
  }

  // The demonstrations need space to sound and to be seen without speech.
  function quiet(id, from, to) {
    const frames = script[id].mouth.slice(Math.ceil(from*20), Math.floor(to*20));
    assert(frames.length && frames.every(value => value === 0), id+' silent interval '+from+'–'+to);
  }
  quiet('hume-causation-billiard-table', 1.45, 1.65);
  quiet('hume-causation-billiard-table', 4.45, 7.3);
  quiet('hume-causation-billiard-table', 11.3, 11.55);
  quiet('camus-absurd-revolt', 6.1, 7.3);
  quiet('husserl-time-consciousness', 1.7, 8.6);
  quiet('husserl-time-consciousness', 12.65, 13);
  quiet('witness-zeno-elea', 9.8, 13.1);
  quiet('witness-zeno-elea', 18, 21.4);
  quiet('witness-plato-cave-book-vii', 4.55, 7.1);
  quiet('witness-augustine-confessions-memory-time', 22.65, 23.65);
  quiet('witness-patanjali-yogasutra-manuscript', 4.2, 5.5);
  quiet('witness-jainism', 18.6, 22.25);
  quiet('witness-jainism', 46, 50.7);
  quiet('witness-jainism', 54.75, 56.9);
  assert.deepEqual(script['witness-jainism'].speakers.slice(0,6).map(turn=>turn.actor),
    [0,1,0,2,1,0], 'The two witnesses must trade answers before both shadows appear');
  console.log(tours.length+' tours, '+plays.length+' plays, '+tracks.size+' recordings, '+captions+
    ' captions, '+seconds.toFixed(2)+' s, '+bytes+' bytes'+(decode ? ' (decoded)' : ''));
} finally {
  await server.close();
}
