import type {MuseumDocentRecording} from '../../data/museum/museumDocentScript';

// One local, gesture-unlocked voice for a single tour. Silence and captions
// work without an AudioContext or an audio request. Keep only the current
// clip decoded, plus the interrupted sentence during an optional answer.
// The walk to the next object covers that clip's preparation.
export class DocentVoice {
  private context?: AudioContext;
  private source?: AudioBufferSourceNode;
  // Keep at most one upcoming MP3 compressed. Decoding the entire six
  // minutes in Athens early would hold a second full-size PCM buffer.
  private upcoming?: {
    clip: MuseumDocentRecording;
    load: AbortController;
    bytes: Promise<ArrayBuffer | undefined>;
  };
  private loading?: AbortController;
  private recording?: MuseumDocentRecording;
  private buffer?: AudioBuffer;
  private suspendedClip?: {recording: MuseumDocentRecording; buffer: AudioBuffer};
  private startTime = 0;
  private failed = false;
  private wait = 0;
  muted = true;

  get unavailable() {
    return !this.muted && this.failed;
  }

  // Always called directly by a visitor action, including the Join button.
  enable() {
    this.muted = false;
    this.failed = false;
    this.wait = 0;
    try {
      const context = this.context ??= new AudioContext();
      void context.resume().catch(() => { if (this.context === context) this.failed = true; });
      if (this.recording && !this.buffer) this.load(this.recording);
    } catch {
      this.failed = true;
    }
  }

  anticipate(clip?: MuseumDocentRecording) {
    if (!clip?.src || this.muted || this.failed || !this.context ||
        this.upcoming?.clip===clip || this.recording===clip) return;
    this.upcoming?.load.abort();
    const load = new AbortController();
    const bytes = fetch(clip.src, {signal:load.signal,priority:'low'})
      .then(r=>r.ok ? r.arrayBuffer() : undefined)
      .catch(()=>undefined);
    this.upcoming = {clip,load,bytes};
  }

  private load(recording: MuseumDocentRecording) {
    const context = this.context;
    if (!context || !recording.src) return;
    this.loading?.abort();
    const next = this.upcoming?.clip===recording ? this.upcoming : undefined;
    if (next) this.upcoming = undefined;
    const load = this.loading = next?.load ?? new AbortController();
    // A failed speculative fetch still gets a normal attempt on arrival.
    void Promise.resolve(next?.bytes)
      .then(async bytes => {
        if (bytes) return bytes;
        const response = await fetch(recording.src,{signal:load.signal});
        if (!response.ok) throw new Error('Narration unavailable');
        return response.arrayBuffer();
      })
      .then(bytes => context.decodeAudioData(bytes))
      .then(buffer => { if (!load.signal.aborted) this.buffer = buffer; })
      .catch(() => { if (!load.signal.aborted) this.failed = true; });
  }

  prepare(recording: MuseumDocentRecording, keepSuspended = false) {
    this.stop();
    if (this.recording === recording) return;
    this.loading?.abort();
    this.buffer = this.suspendedClip?.recording === recording ? this.suspendedClip.buffer : undefined;
    if (!keepSuspended) this.suspendedClip = undefined;
    this.recording = recording;
    this.wait = 0;
    this.failed = !this.muted && !this.context;
    if (!this.muted && !this.buffer) this.load(recording);
  }

  answer(recording: MuseumDocentRecording) {
    const saved = this.recording && this.buffer ? {recording:this.recording,buffer:this.buffer} : undefined;
    this.prepare(recording);
    this.suspendedClip = saved;
  }

  // Use the audio clock for captions and the face. If a browser denies
  // playback or a file is missing, never hold the group there indefinitely.
  advance(seconds: number, dt: number, until?: number) {
    const context = this.context;
    if (this.muted || this.failed || !context) return seconds+dt;
    if (!this.buffer || context.state !== 'running') {
      this.wait += dt;
      if (this.wait >= (context.state==='running' && this.recording && this.recording.duration>180 ? 8 : 2.5)) {
        this.stop();
        this.failed = true;
      }
      return seconds;
    }
    if (!this.source) {
      if (seconds >= this.buffer.duration) return seconds + dt;
      const source = context.createBufferSource();
      source.buffer = this.buffer;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0, context.currentTime);
      gain.gain.linearRampToValueAtTime(.76, context.currentTime+.012);
      source.connect(gain).connect(context.destination);
      this.startTime = context.currentTime-seconds;
      // A walking line may wait for the visitor to round a corner. Stop
      // on the audio clock even if the next animation frame arrives late.
      if (until===undefined) source.start(0,seconds);
      else source.start(0,seconds,until-seconds);
      this.source = source;
    }
    return Math.max(seconds, context.currentTime-this.startTime);
  }

  stop() {
    this.source?.stop();
    this.source?.disconnect();
    this.source = undefined;
  }

  mute() {
    this.muted = true;
    this.stop();
    this.loading?.abort();
    this.upcoming?.load.abort();
    this.upcoming = undefined;
  }

  dispose() {
    this.mute();
    this.buffer = undefined;
    this.suspendedClip = undefined;
    void this.context?.close().catch(() => undefined);
    this.context = undefined;
  }
}
