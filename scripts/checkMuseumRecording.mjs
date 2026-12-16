// Shared format and decode checks for both guided visits and independent listening.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';

const directory = 'src/assets/museum';

function checkSamples(id, {duration, mouth}) {
  const rate = 24000;
  const samples = execFileSync('ffmpeg', [
    '-hide_banner', '-nostdin', '-v', 'error', '-xerror', '-i', directory+'/'+id+'.mp3',
    '-ac', '1', '-ar', String(rate), '-f', 'f32le', 'pipe:1',
  // A long stop can exceed three minutes. Allow a second of rounding
  // overhead for mono float32, then verify the decoded length as before.
  ], {maxBuffer: Math.ceil(duration+1) * rate * 4, windowsHide: true});
  const length = samples.length/4;
  assert(Math.abs(length/rate-duration) < .005, id+' decoded duration');

  // Recompute the 50 ms speech gate from the final compressed recording.
  // Compare against the stored, slightly anticipated four-bit animation.
  const block = rate/20;
  const energy = mouth.map((_, i) => {
    let sum = 0;
    for (let j = i*block; j < Math.min((i+1)*block, length); j++) {
      sum += samples.readFloatLE(4*j)**2;
    }
    const rms = Math.sqrt(sum/block);
    const gate = .0075**.7;
    return Math.min(1, Math.max(0, (rms**.7-gate)/(.14**.7-gate)));
  });
  const error = mouth.reduce((total, value, i) =>
    total+Math.abs(value-(.68*energy[i]+.32*(energy[i+1] ?? 0))), 0) / mouth.length;
  assert(error < 1/15, id+' voice and lip timing mismatch');
}

export function checkMuseumRecording(id, recording, decode) {
  const {src, duration, cues, mouth, speakers} = recording;
  assert.equal(src, '/'+directory+'/'+id+'.mp3');
  assert(duration > 0 && Number.isFinite(duration), id+' duration');
  assert.equal(cues[0]?.at, 0, id+' missing first caption');
  for (const [i, {at, text}] of cues.entries()) {
    assert(at > (cues[i-1]?.at ?? -1) && at < duration, id+' caption order');
    assert(text.trim() && !text.includes('|'), id+' incomplete caption');
  }
  assert(mouth?.every(x => x >= 0 && x <= 1) && mouth.some(x => x > 0), id+' speech');
  assert(Math.abs(mouth.length/20-duration) < .051, id+' animation duration');
  assert(mouth[0] === 0 && mouth.at(-1) === 0, id+' start and end at rest');
  if (speakers) {
    assert.equal(speakers[0]?.at, 0, id+' missing initial speaker');
    for (const [i, {at,actor}] of speakers.entries()) {
      assert(at > (speakers[i-1]?.at ?? -1) && cues.some(cue=>cue.at===at), id+' voice and caption disagree');
      assert([0,1,2].includes(actor) && actor!==speakers[i-1]?.actor, id+' invalid speaker change');
      const end = speakers[i+1]?.at ?? duration;
      const from = Math.floor(at*20);
      assert.equal(mouth[from],0,id+' voice changes mid-word at '+at);
      assert(mouth.slice(from,Math.floor(end*20)).some(v=>v>0),id+' silent speaker at '+at);
    }
  }
  if (decode) checkSamples(id, recording);
}
