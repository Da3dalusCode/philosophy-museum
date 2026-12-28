import type {Performance} from '../../../data/museum/museumRehearsal';

type Phase='ready'|'playing'|'paused'|'ended';
type Snapshot={phase:Phase; applause:boolean; turn:number; cue:number; second:number; identifyUntil:number; unavailable:boolean; muted:boolean; captions:boolean};

export function indexAt(entries:readonly {at:number}[],time:number) {
  let lo=0,hi=entries.length;
  while(lo+1<hi){
    const middle=(lo+hi)>>1;
    if(entries[middle].at<=time)lo=middle;
    else hi=middle;
  }
  return lo;
}

// One seekable local recording, streamed by the browser. Its clock also
// drives both actors. Only a failed recording needs a substitute clock.
export class DebatePlayback {
  private audio=new Audio();
  private context?:AudioContext;
  private pan?:StereoPannerNode;
  private gain?:GainNode;
  private listeners=new Set<()=>void>();
  private state:Snapshot;
  private frame=0;
  private disposed=false;
  private held=false;
  private suspended=true;
  private offset=0;
  private anchor=0;
  private attempt=0;
  readonly show:Performance;

  constructor(show:Performance,quiet:boolean) {
    this.show=show;
    this.state={phase:'ready',applause:false,turn:0,cue:0,second:0,identifyUntil:22,unavailable:false,muted:quiet,captions:false};
  }
  get=()=>this.state;
  subscribe=(listener:()=>void)=>{
    this.listeners.add(listener);
    return ()=>{this.listeners.delete(listener)};
  };
  private update(next:Partial<Snapshot>){
    if(this.disposed)return;
    this.state={...this.state,...next};
    this.listeners.forEach(f=>f());
  }
  get duration(){return this.show.score.duration}
  get time(){
    if(this.state.phase==='ended')return this.duration;
    if(this.state.phase==='ready')return 0;
    if(this.state.unavailable)return this.offset+(this.state.phase==='playing'?(performance.now()-this.anchor)/1000:0);
    return this.audio.currentTime;
  }
  get line(){return this.show.score.lines[this.state.turn]}
  get lineTime(){return Math.max(0,this.time-this.line.at)}

  prime(){
    const a=this.audio;
    a.preload='auto';
    a.muted=true;
    a.onerror=this.fallback;
    a.onended=this.finish;
    // Speech can advance while WebGL is waiting for the next frame.
    // Read the same media clock without starting a second animation loop.
    a.ontimeupdate=()=>{
      if(this.state.phase==='playing' && !this.state.unavailable)this.sync();
    };
    a.src=this.show.recording;
    try {
      const context=this.context=new AudioContext();
      const pan=this.pan=context.createStereoPanner();
      const gain=this.gain=context.createGain();
      context.createMediaElementSource(a).connect(pan).connect(gain).connect(context.destination);
      void context.resume().catch(()=>this.fallback());
    } catch {
      // Browsers without a panner can still play the element directly.
      this.pan=undefined;
    }
    const id=++this.attempt;
    void a.play().then(()=>{
      if(this.disposed||id!==this.attempt)return;
      a.pause();
      a.currentTime=0;
    }).catch(()=>{ /* Try audible playback once the curtain is open. */ });
  }
  faceStage(bearing:number){
    if(this.pan && this.context)this.pan.pan.setTargetAtTime(Math.max(-.34,Math.min(.34,bearing*.48)),this.context.currentTime,.09);
  }
  toggleCaptions=()=>this.update({captions:!this.state.captions});
  setLevel(percent:number){
    const level=Math.max(0,Math.min(percent/100,1));
    if(this.gain && this.context)this.gain.gain.setTargetAtTime(level,this.context.currentTime,.018);
    else this.audio.volume=level;
  }
  setQuiet(quiet:boolean){
    if(quiet===this.state.muted)return;
    this.audio.muted=quiet||this.state.phase==='ready';
    this.update({muted:quiet});
  }
  private fallback=()=>{
    if(this.disposed||this.state.unavailable)return;
    this.offset=this.time;
    this.anchor=performance.now();
    this.audio.pause();
    this.update({unavailable:true});
  };
  private sync=()=>{
    const t=Math.min(this.duration,this.time);
    const turn=indexAt(this.show.score.lines,t);
    const line=this.show.score.lines[turn];
    const cue=indexAt(line.cues,t-line.at);
    const second=Math.floor(t);
    const applause=turn===0 && this.show.score.entrance.breaks.some(b=>t>=b.at && t<b.at+b.duration);
    if(turn!==this.state.turn||cue!==this.state.cue||second!==this.state.second||applause!==this.state.applause)
      this.update({turn,cue,second,applause});
  };
  private tick=()=>{
    if(this.disposed||this.state.phase!=='playing')return;
    if(this.time>=this.duration)return this.finish();
    this.sync();
    this.frame=requestAnimationFrame(this.tick);
  };
  private finish=()=>{
    if(this.state.phase!=='playing')return;
    cancelAnimationFrame(this.frame);
    this.audio.pause();
    this.update({phase:'ended'});
    this.sync();
  };
  private reconcile(){
    if(this.disposed||this.state.phase==='ended')return;
    if(this.suspended||this.held){
      if(this.state.phase!=='playing')return;
      ++this.attempt;
      this.offset=this.time;
      this.audio.pause();
      cancelAnimationFrame(this.frame);
      this.update({phase:'paused'});
      return;
    }
    if(this.state.phase==='playing')return;
    const id=++this.attempt;
    const a=this.audio;
    if(!this.state.unavailable){
      if(this.state.phase==='ready')a.currentTime=0;
      a.muted=this.state.muted;
      void a.play().catch(()=>{if(id===this.attempt)this.fallback()});
    }
    this.anchor=performance.now();
    this.update({phase:'playing'});
    this.tick();
  }
  // A menu can temporarily suspend a performance the visitor already paused.
  setActive(active:boolean){
    this.suspended=!active;
    this.reconcile();
  }
  toggle=()=>{
    if(this.state.phase==='ended')return this.replay();
    this.held=!this.held;
    this.reconcile();
  };
  seek=(to:number)=>{
    if(this.disposed||this.state.phase==='ready')return;
    const time=Math.min(this.duration,Math.max(0,to));
    this.update({phase:this.state.phase==='ended'?'paused':this.state.phase,identifyUntil:time+10});
    this.offset=time;
    this.anchor=performance.now();
    if(!this.state.unavailable)this.audio.currentTime=time;
    this.sync();
    this.reconcile();
  };
  replay=()=>{
    this.held=false;
    this.seek(0);
  };
  dispose(){
    this.disposed=true;
    this.attempt++;
    cancelAnimationFrame(this.frame);
    this.audio.onended=this.audio.onerror=this.audio.ontimeupdate=null;
    this.audio.pause();
    this.audio.removeAttribute('src');
    this.audio.load();
    this.pan?.disconnect();
    this.gain?.disconnect();
    void this.context?.close();
    this.listeners.clear();
  }
}
