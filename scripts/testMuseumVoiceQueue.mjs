// Run under Node with type stripping. No speaker, microphone, or network.
import assert from 'node:assert/strict';
import {setImmediate as tick} from 'node:timers/promises';
import {DocentVoice} from '../src/components/MuseumGallery/museumDocentVoice.ts';

const requests = [], decoded = [], played = [], stopped = [];
let clock = 0;
globalThis.AudioContext = class {
  get currentTime(){return clock;}
  state = 'running';
  destination = {};
  async resume(){}
  async close(){}
  async decodeAudioData(data){
    const name = new TextDecoder().decode(data);
    decoded.push(name);
    return {name, duration:360};
  }
  createGain(){
    return {connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){}}};
  }
  createBufferSource(){
    return {
      start(_when,offset,duration){played.push([this.buffer.name,offset,duration]);},
      stop(){stopped.push(this.buffer.name);},
      connect(node){return node;},disconnect(){},
    };
  }
};
globalThis.fetch = async (src,{signal,priority})=>{
  requests.push({src,signal,priority});
  if (src === 'missing' || src === 'retry' && priority === 'low') return new Response(null,{status:404});
  if (src === 'slow') return new Promise((_,reject)=>{
    signal.addEventListener('abort',()=>reject(new Error('cancelled')),{once:true});
  });
  return new Response(src);
};
const clip = src=>({src,duration:30});
const [intro,talk,answer,skip,retry,missing] = ['intro','talk','answer','skip','retry','missing'].map(clip);
const voice = new DocentVoice();
voice.prepare(intro);
voice.anticipate(talk);
assert.equal(voice.advance(2,.1),2.1);
assert.equal(requests.length,0);
voice.enable();
await tick();
voice.anticipate(talk);
voice.anticipate(talk);
await tick();
assert.deepEqual(decoded,['intro']);
assert.deepEqual(requests.map(r=>r.src),['intro','talk']);
voice.advance(0,.1);
clock = 3;
assert.equal(voice.advance(0,.1),3);
voice.prepare(talk);
await tick();
assert.deepEqual(stopped,['intro']);
assert.deepEqual(decoded,['intro','talk']);
assert.equal(requests.length,2);
voice.advance(1,.1);
voice.answer(answer);
await tick();
voice.advance(0,.1);
voice.prepare(talk);
voice.advance(5,.1,6.5);
assert.deepEqual(played.at(-1),['talk',5,1.5]);
assert.deepEqual(decoded,['intro','talk','answer']);
voice.anticipate(skip);
voice.anticipate(retry);
assert(requests.find(r=>r.src==='skip').signal.aborted);
voice.prepare(retry);
await tick();
assert.equal(requests.filter(r=>r.src==='retry').length,2);
assert.equal(decoded.at(-1),'retry');
voice.anticipate(skip);
voice.mute();
assert(requests.at(-1).signal.aborted);
voice.enable();
voice.prepare(missing);
await tick();
assert.equal(voice.unavailable,true);
assert.equal(voice.advance(9,.25),9.25);
voice.prepare({src:'slow',duration:358});
await tick();
assert.equal(voice.advance(0,3),0);
assert.equal(voice.unavailable,false);
voice.advance(0,5);
assert.equal(voice.unavailable,true);
voice.prepare(intro);
await tick();
voice.advance(2,.1);
assert.equal(played.at(-1)[0],'intro');
assert(!voice.unavailable);
voice.dispose();
console.log('Voice clock, silent entry, one-track prefetch, interruptions, cancellation, retry, timeout and recovery passed.');
