// Offline only. Raw takes stay outside the distribution. Requires FFmpeg.
import {readFileSync,writeFileSync,mkdirSync,unlinkSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';

const [input,studio,out] = process.argv.slice(2);
const acts=JSON.parse(readFileSync(input,'utf8'));
const rate=24000, tick=rate/200, buffers=[], lines=[], chapters=[];
let frames=0;
mkdirSync(dirname(out),{recursive:true});
const ff=args=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error',...args],{maxBuffer:64e6});
const round=n=>+n.toFixed(3);
// The première uses the guests' initials. Later edit lists use the same
// slots, with A and B identifying the left and right lecterns respectively.
const sideOf=who=>({K:0,N:1,A:0,B:1,M:2})[who]??-1;
const rms=(data,a,b)=>{
  let s=0;
  for(let i=a;i<b;i++)s+=data[i]**2;
  return Math.sqrt(s/Math.max(1,b-a));
};
const silence=s=>{
  let n=Math.round(s*rate);
  buffers.push(Buffer.alloc(n*2));
  frames+=n;
};
function extract(file,rows,cuts={}){
  const raw=ff(['-i',join(studio,file+'.wav'),'-af','highpass=f=65','-ar',String(rate),'-ac','1','-f','s16le','-']);
  const pcm=new Int16Array(raw.buffer,raw.byteOffset,raw.byteLength/2);
  const env=Array.from({length:Math.floor(pcm.length/tick)},(_,i)=>rms(pcm,i*tick,(i+1)*tick));
  const quant=(a,q)=>a.slice().sort((a,b)=>a-b)[Math.floor(a.length*q)];
  let clock=.22;
  const places=rows.map(row=>{
    const start=clock;clock+=row.d+.87;
    return start;
  });
  const single=rows.length===1 && Number.isFinite(rows[0].seconds);
  const expected=single ? rows[0].seconds : clock-.22;
  if(!Number.isFinite(expected)||Math.abs(expected-pcm.length/rate)>(single ? .005 : .15)) throw Error('Take duration mismatch '+file);
  // Find the quietest cut near each requested break. Preserve breaths.
  const bounds=places.map((at,i)=>{
    if(!i)return 0;
    if(cuts[i])return Math.round(cuts[i]*200);
    const ideal=Math.round((at-.435)*200);
    let best=Infinity,cut;
    for(let j=ideal-123;j<=ideal+123;j++){
      const cost=rms(env,j-16,j+16)+Math.abs(j-ideal)*.32;
      if(cost<best){cut=j;best=cost}
    }
    if(best>60)console.warn('Check splice',file,i,round(cut/200),Math.round(best));
    return cut;
  });
  bounds.push(env.length);
  return rows.map((row,i)=>{
    let l=bounds[i],h=bounds[i+1];
    const q=quant(env.slice(l,h),.85);
    const floor=Math.max(15,q*.024);
    while(env[l]<floor && l<h)l++;
    while(env[h-1]<floor && h>l)h--;
    if(!(h>l))throw Error('Empty '+file+' '+i);
    const a=Math.max(bounds[i],l-11),b=Math.min(bounds[i+1],h+20);
    const gain= Math.min(5,3200/quant(env.slice(l,h),.84));
    const clip=pcm.slice(a*tick,b*tick);
    let peak=0;
    for(let j=0;j<clip.length;j++){
      const amplitude=clip[j]*gain*Math.min(1,j/240,(clip.length-j)/360);
      peak=Math.max(peak,Math.abs(amplitude));
      clip[j]=Math.round(29000*Math.tanh(amplitude/29000));
    }
    if(Math.abs(places[i]-l/200)>.55 || peak>36000 || q<400)console.warn('Inspect',file,i,'attack',round(l/200-places[i]),'peak',Math.round(peak),'gain',round(gain));
    return {clip,a:round(a/200),b:round(b/200),file};
  });
}
// Place short caption groups at nearby speech pauses.
function captions(text,clip,anchors,trim=0,edit){
  const words=text.split(' '),sizes=words.map(w=>2+w.length+(/[.!?…”]$/.test(w)?3:/[,—]$/.test(w)?1.3:0));
  const total=sizes.reduce((a,b)=>a+b,0);
  let used=0;
  const starts=[0];
  while(words.slice(starts.at(-1)).join(' ').length>78){
    const left=starts.at(-1);
    let best=Infinity,end=left;
    for(let j=left+1;j<words.length;j++){
      const count=words.slice(left,j).join(' ').length;
      if(count>79)break;
      const dangling=/^(?:the|a|an|of|in|at|on|to|and|i|his|her|my|that|for|is|him|by|with|she|he|you|had|it's|some|every|are|was|i'd|you've|very|your)$/i.test(words[j-1]);
      const cost=Math.abs(55-count)+(/[.?!][”"]?$/.test(words[j-1])?0:/[,—]$/.test(words[j-1])?5:dangling?62:26)+(words.length-j<4?26:0);
      if(cost<best){best=cost;end=j}
    }
    if(end===left)throw Error('Unbreakable caption');
    starts.push(end);
  }
  return starts.map((start,i)=>{
    const end=starts[i+1]??words.length;
    let t=used/total*clip.length;
    // Use the time of the surrounding transcript chunks on long speeches.
    // Each anchor is [word index, seconds in the untrimmed take].
    if(start && anchors){
      const right=anchors.findIndex(([word])=>word>start);
      if(right<=0)throw Error('Caption is outside the recorded transcript');
      const [first,from]=anchors[right-1], [last,to]=anchors[right];
      const portion=sizes.slice(first,start).reduce((a,b)=>a+b,0)/sizes.slice(first,last).reduce((a,b)=>a+b,0);
      const rawTime=from+(to-from)*portion;
      const extra=(edit?.pauses??[]).reduce((s,[at,seconds])=>s+(at<rawTime?seconds:0),0);
      t=(rawTime+extra-trim)*rate/(edit?.pace??1);
    }
    let at=t,best=Infinity;
    if(start){
      for(let j=Math.round(t)-12600;j<t+12600;j+=240){
        if(j<2400||j>=clip.length-2400)continue;
        const cost=rms(clip,j-850,j+850)+Math.abs(t-j)*.009;
        if(cost<best){best=cost;at=j}
      }
    }
    used+=sizes.slice(start,end).reduce((a,b)=>a+b,0);
    return {at:round(at/rate),text:words.slice(start,end).join(' ')};
  });
}
silence(.37);
const clips=new Map();
for(const act of acts){
  // Record each voice separately, then restore the playing order.
  for(const [i,name] of act.takes.entries()){
    if(!name)continue;
    const rows=act.lines.filter(l=>sideOf(l.who)===i&&!l.insert);
    extract(name,rows,act.cuts?.[i]).forEach((clip,j)=>clips.set(rows[j],clip));
  }
}
const script=acts.flatMap(act=>act.lines.filter(l=>!l.skip).map(row=>({act,row})));
script.sort((a,b)=>a.row.turn-b.row.turn);
for(const {act,row} of script){
  if(row.turn!==lines.length+1)throw Error('Nonsequential cue '+row.turn);
  if(row.chapter)chapters.push({title:row.chapter,at:round(frames/rate),turn:lines.length});
  const side=sideOf(row.who);
  if(side<0)throw Error('Unknown speaker '+row.who);
  let {clip,a,b,file}=clips.get(row)??{};
  const edit=row.edit;
  if(edit?.source){
    const pcm=ff(['-ss',String(edit.from),'-t',String(edit.length),'-i',join(studio,edit.source+'.wav'),'-af','highpass=f=65','-ar',String(rate),'-ac','1','-f','s16le','-']);
    clip=new Int16Array(pcm.buffer,pcm.byteOffset,pcm.length/2);
  }
  // Trim extra breaths or remove an internal false start. Times in
  // this edit list are in the extracted clip, before speed correction.
  if(edit?.keep){
    const parts=edit.keep.map(([from,to])=>{
      const part=clip.slice(Math.round(from*rate),to==null?clip.length:Math.round(to*rate));
      for(let i=0;i<part.length;i++)part[i]*=Math.min(1,i/150,(part.length-i)/180);
      return part;
    });
    clip=new Int16Array(parts.reduce((n,p)=>n+p.length,0));
    let offset=0;
    for(const p of parts){clip.set(p,offset);offset+=p.length}
  }
  if(!clip?.length)throw Error('Missing recording for '+row.t);
  // Insert space for a welcome or a held reply at a quiet point in the raw take.
  for(const [when,seconds] of [...(edit?.pauses??[])].reverse()){
    const cut=Math.round((when-a)*rate);
    if(cut<240 || cut+240>clip.length || rms(clip,cut-240,cut+240)>145)
      throw Error('Pause interrupts speech at turn '+row.turn);
    const samples=Math.round(seconds*rate);
    const extended=new Int16Array(clip.length+samples);
    extended.set(clip.subarray(0,cut));
    extended.set(clip.subarray(cut),cut+samples);
    clip=extended;
  }
  const pitch=edit?.pitch??act.pitch?.[side]??1;
  if(pitch!==1||edit?.filter||edit?.pace){
    const filter=['asetrate='+Math.round(rate*pitch),'aresample='+rate,'atempo='+((edit?.pace??1)/pitch),edit?.filter].filter(Boolean).join(',');
    const raw=execFileSync('ffmpeg',['-loglevel','error','-f','s16le','-ar',String(rate),'-ac','1','-i','-','-af',filter,'-f','s16le','-'],{input:clip,maxBuffer:8e6});
    clip=new Int16Array(raw.buffer,raw.byteOffset,raw.length/2);
  }
  const at=round(frames/rate), duration=round(clip.length/rate);
  let mouth='';
  for(let j=0;j<clip.length;j+=1200){
    const v=rms(clip,j,Math.min(j+1200,clip.length));
    mouth+=Math.round(15*Math.min(1,Math.max(0,(v-135)/4200)**.65)).toString(16);
  }
  lines.push({side,at,duration,cues:captions(row.t,clip,row.anchors,a,edit),mouth});
  if(process.env.CUTS)console.log(lines.length,file,a,b,at,duration,row.t.slice(0,21));
  buffers.push(Buffer.from(clip.buffer,clip.byteOffset,clip.byteLength));frames+=clip.length;
  silence(row.g);
}
silence(1.4);
const dry=out+'.pcm';
writeFileSync(dry,Buffer.concat(buffers));
ff(['-y','-f','s16le','-ar',String(rate),'-ac','1','-i',dry,out+'.wav']);
unlinkSync(dry);
// Encode MPEG-1 at 48 kHz. Verify the decoded duration and mouth track
// against the 24 kHz edit, including the delay at the head of the file.
ff(['-y','-i',out+'.wav','-ar','48000','-codec:a','libmp3lame','-q:a','2',out+'.mp3']);
writeFileSync(out+'.json',JSON.stringify({duration:round(frames/rate),chapters,lines})+'\n');
console.log(out,round(frames/rate),'seconds',lines.length,'lines');
