// Offline stage mix. Input is the uncompressed 24 kHz mono master from
// assembleDebate and its matching score. Set AUDITORIUM_APPLAUSE to
// the local CC0 theatre recording documented in docs/debates/Audience.md.
// node scripts/finishDebate.mjs <id> <master.wav> <score.json> <output-prefix>
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Listen for the *welcome*, not the first mention in a biography. All marks
// are seconds on the original master. Cut in a breath following each name.
// The third mark is Mercer's last invitation to take the floor.
const marks={
  'meaning':[41.25,68.98,79.18],
  'purpose':[39.28,60.99,66.45],
  'purpose-accessible':[12.86,28.18,41.25],
  'anger':[26.62,44.25,47.92],
  'anger-accessible':[20.46,33.57,33.87],
  'conscience':[33.13,51.98,52.39],
  'conscience-accessible':[29.28,44.94,45.38],
  'truth':[28.14,47.77,48.3],
  'truth-accessible':[29.65,44.32,44.76],
  'society':[31.81,50.84,51.37],
  'society-accessible':[26.98,29.74,44.24],
  'reason':[33.78,52.96,58.15],
  'reason-accessible':[25.68,41.86,42.22],
};
const rate=24000;
const round=n=>+n.toFixed(3);
const frame=t=>Math.round(t*rate);

// Use the scattered first claps for one entrance and the quieter end of
// the recording for the other. Each edition has its own entrance timing.
function welcome(pcm,length,first) {
  const n=frame(length);
  const at=first ? frame(2.275) : frame(122.31)-n;
  const clip=pcm.subarray(at,at+n);
  assert.equal(clip.length,n);
  const rise=frame(first ? .081 : Math.min(.68,.245*length));
  const fall=frame(Math.min(first ? 1.63 : 2.51,length*(first ? .48 : .405)));
  const fade=t=>t>=1?1:.5-.5*Math.cos(Math.PI*t);
  // One gain per take leaves individual hand transients intact.
  const gain=first ? .402 : .568;
  return Buffer.from(Int16Array.from(clip,(x,i)=>
    Math.round(gain*x*fade(i/rise)*fade((n-1-i)/fall))).buffer);
}

const [id,wav,source,out]=process.argv.slice(2);
const score=JSON.parse(readFileSync(source,'utf8'));
const ff=(args,input)=>execFileSync('ffmpeg',['-v','error','-xerror',...args],{input,maxBuffer:120e6});
assert(marks[id] && !score.entrance,'Expected an uncut assembly for a known show');
assert(process.env.AUDITORIUM_APPLAUSE,'Set AUDITORIUM_APPLAUSE as described in docs/debates/Audience.md');
const recording=readFileSync(process.env.AUDITORIUM_APPLAUSE);
assert.equal(createHash('sha256').update(recording).digest('hex'),
  'f8e9ea4b97955fba8f0c6d120bec79671964c684fcac69575f31ab4bc4c3adaf','Expected Freesound 795933 HQ');
const room=ff(['-i','-','-ar',String(rate),'-ac','1','-f','s16le','-'],recording);
const claps=new Int16Array(room.buffer,room.byteOffset,room.length/2);
const dry=ff(['-i',wav,'-ar',String(rate),'-ac','1','-f','s16le','-']);
assert(Math.abs(dry.length/2-frame(score.duration))<24);
const [one,two,call]=marks[id];
const first=id==='meaning'?1.75:3.6;
const second=Math.max(id==='purpose-accessible'?1.85:3.55,Math.ceil((11.7-call+two)*20)/20);
const shift=round(first+second);
// The premiere already had two long gaps. Fill the existing silence too,
// so the audience response lasts for the walk without slowing the show.
const fill=id==='meaning'?2:0;
const breaks=[{at:one,duration:first+fill},{at:round(two+first),duration:second+fill}];
const guests=breaks.map(c=>round(c.at-1.08));
if(score.lines[1].side===1)guests.reverse();
score.entrance={guests,breaks,returnAt:round(two+first+5),handoff:round(call+shift)};
const cuts=[one,two].map(t=>2*frame(t));
const mixed=Buffer.concat([dry.subarray(0,cuts[0]),welcome(claps,first+fill,true),
  dry.subarray(cuts[0]+2*frame(fill),cuts[1]),welcome(claps,second+fill,false),
  dry.subarray(cuts[1]+2*frame(fill))]);

// Apply the existing debate master gain. Reserve intersample headroom
// for the lossy encoder and compensate for lookahead before placing cues.
const pcm=ff(['-f','s16le','-ar',String(rate),'-ac','1','-i','-','-af',
  'volume=5.5dB,alimiter=limit=0.645:level=false:attack=5:release=100:latency=1','-f','s16le','-'],mixed);
assert.equal(pcm.length,mixed.length);
ff(['-y','-f','s16le','-ar',String(rate),'-ac','1','-i','-',out+'.wav'],pcm);
ff(['-y','-i',out+'.wav','-ar','48000','-codec:a','libmp3lame','-q:a','2',out+'.mp3']);
const samples=new Int16Array(pcm.buffer,pcm.byteOffset,pcm.length/2);
const intro=score.lines[0];
const words=intro.cues.map(c=>c.text).join(' ');
const ends={
  meaning:['Nietzsche.','Kierkegaard.'],purpose:['Frankl.','Sartre.'],
  'purpose-accessible':['Sartre.','Frankl,'],anger:['Aristotle.','Seneca.'],
  'anger-accessible':['Seneca.','Aristotle.'],conscience:['Elisabeth.','Descartes.'],
  'conscience-accessible':['Descartes.','Bohemia.'],truth:['Mill.','Kant.'],
  'truth-accessible':['Kant.','Mill.'],society:['Hobbes.','Rousseau.'],
  'society-accessible':['Rousseau.','Hobbes.'],reason:['Hume.','Aquinas.'],
  'reason-accessible':['Aquinas.','Hume.'],
};
for(const [i,{at,duration}] of breaks.entries()){
  const name=ends[id][i];
  const index=intro.cues.findLastIndex(c=>c.text.includes(name) && c.at+intro.at<at);
  assert(index>=0,id+' '+name);
  const cue=intro.cues[index];
  const split=cue.text.lastIndexOf(name)+name.length;
  const rest=cue.text.slice(split).trim();
  cue.text=cue.text.slice(0,split);
  for(const c of intro.cues.slice(index+1))c.at=round(c.at+duration-fill);
  if(rest)intro.cues.splice(index+1,0,{at:0,text:rest});
  intro.cues[index+1].at=round(at+duration-intro.at);
}
assert.equal(intro.cues.map(c=>c.text).join(' '),words);
intro.duration=round(intro.duration+shift);
score.duration=round(score.duration+shift);
for(const line of score.lines){
  if(line!==intro)line.at=round(line.at+shift);
  line.mouth='';
  const start=frame(line.at),stop=start+frame(line.duration);
  for(let lo=start;lo<stop;lo+=1200){
    let sum=0;
    const hi=Math.min(lo+1200,stop);
    if(line!==intro || !breaks.some(b=>lo<frame(b.at+b.duration) && hi>frame(b.at))){
      for(let j=lo;j<hi;j++)sum+=samples[j]**2;
    }
    const jaw=Math.min(1,Math.max(0,(Math.sqrt(sum/(hi-lo))-135)/4200)**.65);
    line.mouth+=Math.round(15*jaw).toString(16);
  }
}
for(const chapter of score.chapters)chapter.at=score.lines[chapter.turn].at;
writeFileSync(out+'.json',JSON.stringify(score)+'\n');
console.log(id,score.duration,score.entrance);
