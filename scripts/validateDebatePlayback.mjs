// Offline media integrity and deterministic visitor controls. Run in a separate
// process so the simulated browser clock never enters a real Museum visit.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createServer} from 'vite';

const server=await createServer({configFile:false,appType:'custom',logLevel:'error',
  server:{middlewareMode:true,watch:null,hmr:false,ws:false},optimizeDeps:{noDiscovery:true,include:[]}});
const stage=await server.ssrLoadModule('/src/components/MuseumGallery/auditorium/debatePlayback.ts');
const {performances,initialPerformance,speakerAt,moderatorSide}=await server.ssrLoadModule('/src/data/museum/museumRehearsal.ts');
await server.close();
assert.equal(initialPerformance(null),performances[0]);
assert.equal(initialPerformance('unknown'),performances[0]);
assert.equal(new Set(performances.map(p=>p.id)).size,performances.length);

const frames=new Map();
let next=0,media,contexts=0;
globalThis.requestAnimationFrame=fn=>{frames.set(++next,fn);return next};
globalThis.cancelAnimationFrame=id=>frames.delete(id);
const tick=()=>{
  assert.equal(frames.size,1);
  const [fn]=frames.values();
  frames.clear();
  fn();
};
globalThis.Audio=class {
  currentTime=0;
  muted=false;
  paused=true;
  constructor(){media=this}
  async play(){this.paused=false}
  pause(){this.paused=true}
  removeAttribute(key){delete this[key]}
  load(){assert(!this.src && this.paused)}
};
globalThis.AudioContext=class {
  constructor(){contexts++}
  createStereoPanner(){return {connect(){},disconnect(){},pan:{setTargetAtTime(){}}}}
  createMediaElementSource(a){assert.equal(a,media);return {connect:p=>p}}
  async resume(){}
  async close(){contexts--}
};

function checkRecording(show){
  const {score,recording,id}=show;
  const {lines,chapters,duration}=score;
  assert.equal(show.cast.length,2);
  assert.equal(moderatorSide,2);
  assert.equal(speakerAt(show,moderatorSide),show.moderator);
  assert.equal(new Set([...show.cast,show.moderator].map(s=>s.name)).size,3);
  assert(approvedUrl(recording));
  const raw=execFileSync('ffmpeg',['-v','error','-xerror','-i',recording.slice(1),'-ac','1','-ar','24000','-f','s16le','-'],{maxBuffer:120e6});
  const samples=new Int16Array(raw.buffer,raw.byteOffset,raw.length/2);
  assert(Math.abs(samples.length/24000-duration)<.002);
  const scripts=JSON.parse(readFileSync('scripts/debates/the-long-argument.score.json','utf8'))
    .flatMap(act=>act.lines.filter(row=>!row.skip)).sort((a,b)=>a.turn-b.turn);
  assert.equal(lines.length,scripts.length);
  assert.equal(chapters[0].turn,0);
  assert.deepEqual(chapters,scripts.filter(l=>l.chapter).map(l=>({
    title:l.chapter,turn:l.turn-1,at:lines[l.turn-1].at,
  })));
  assert(Object.keys(show.directions).every(n=>+n>0 && +n<=lines.length));
  assert.deepEqual(new Set(lines.map(l=>l.side)),new Set([0,1,moderatorSide]));
  assert.equal(lines[0].side,moderatorSide);
  assert.equal(lines.at(-1).side,moderatorSide);
  const reading=readFileSync('docs/debates/the-long-argument/Script.md','utf8').replaceAll('\r','')
    .split(/^### \d+:\d+ · /m).slice(1).map(section=>{
      const [name,...paragraphs]=section.split('\n');
      return {name,text:paragraphs.filter(p=>p&&!p.startsWith('*')&&!p.startsWith('## '))
        .join(' ').replace(/\[([^\]]+)\]\(Sources\.md#passage-\d+\)/g,'$1').trim()};
    });
  assert.equal(reading.length,39);
  assert.equal(lines.length,reading.length);
  let ticks=0,delta=0,cues=0;
  for(const [index,line] of lines.entries()){
    const row=scripts[index];
    const end=lines[index+1]?.at??duration;
    assert.equal(row.turn,index+1);
    assert.equal(row.who,'KNM'[line.side]);
    assert.equal(speakerAt(show,line.side).name,reading[index].name);
    assert.equal(row.t,reading[index].text,'script mismatch at turn '+row.turn);
    assert(line.duration>0 && line.at+line.duration<=end);
    assert.equal(line.cues[0].at,0);
    assert.equal(row.t,line.cues.map(c=>c.text).join(' '));
    assert.match(line.mouth,/^[0-9a-f]+$/);
    assert(Math.abs(line.duration-line.mouth.length/20)<.051);
    for(const [j,cue] of line.cues.entries()){
      assert(cue.text.trim().length && cue.text.length<=79);
      assert(cue.at<line.duration && (!j||cue.at>line.cues[j-1].at));
      assert.equal(stage.indexAt(line.cues,cue.at),j);
      cues++;
    }
    assert.equal(stage.indexAt(lines,line.at),index);
    const start=Math.round(line.at*24000);
    let loud=0;
    for(let j=0;j<line.mouth.length;j++){
      let sum=0;
      const lo=start+1200*j,hi=Math.min(lo+1200,start+Math.round(line.duration*24000));
      if(hi-lo<240)continue;
      for(let k=lo;k<hi;k++)sum+=samples[k]*samples[k];
      const rms=Math.sqrt(sum/(hi-lo));
      loud=Math.max(loud,rms);
      const jaw=Math.min(1,Math.max(0,(rms-135)/4200)**.65);
      delta+=Math.abs(parseInt(line.mouth[j],16)/15-jaw);
      ticks++;
    }
    assert(loud>800,'silent line '+(index+1));
  }
  assert(delta/ticks<.045,'mouth does not follow the decoded recording');
  console.log(id,duration,'seconds,',lines.length,'voiced turns,',cues,'captions,',chapters.length,'chapters. Mean decoded mouth error',+(delta/ticks).toFixed(4));
}

function approvedUrl(path){
  return /^\/src\/assets\/museum\/voices\/debates\/[\w-]+\.mp3$/.test(path);
}

for(const show of performances){
  assert.equal(initialPerformance(show.id),show);
  checkRecording(show);
  for(const quiet of [false,true])for(const unavailable of [false,true]){
    const player=new stage.DebatePlayback(show,quiet);
    player.prime();
    await Promise.resolve();
    assert(media.muted&&media.paused&&player.get().phase==='ready');
    if(unavailable)media.onerror();
    player.setActive(true);
    assert.equal(player.get().phase,'playing');
    assert.equal(media.paused,unavailable);
    if(!unavailable)assert.equal(media.muted,quiet);
    player.toggleCaptions();
    const midway=show.score.chapters.at(-1);
    player.seek(midway.at);
    tick();
    assert.equal(player.get().turn,midway.turn);
    assert.equal(player.get().identifyUntil,midway.at+10);
    player.setActive(false);
    assert(media.paused && !frames.size);
    player.setActive(true);
    assert(player.get().captions);
    assert.equal(player.get().phase,'playing');
    player.toggle();
    player.setActive(false);
    player.setActive(true);
    player.seek(-15);
    assert.equal(player.time,0);
    assert(player.get().phase==='paused' && media.paused);
    player.setQuiet(!quiet);
    player.toggle();
    player.seek(player.duration+15);
    tick();
    assert.equal(player.get().phase,'ended');
    assert(!frames.size && media.paused);
    player.toggle();
    assert.equal(player.get().turn,0);
    assert.equal(player.get().phase,'playing');
    player.dispose();
    assert(!frames.size && !contexts && media.paused && !media.onerror && !media.src);
  }
}
console.log('Priming, menu hold, visitor pause, captions, seeking, end, replay and teardown passed with sound, quiet and unavailable media.');
