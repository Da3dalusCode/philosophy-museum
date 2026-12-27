import type {Line, ListeningPlay} from '../../data/museum/museumListeningPlays';

export type ListeningPhase = 'ready' | 'playing' | 'paused' | 'question' | 'finished';
type PerformanceState = {
  phase: ListeningPhase;
  reply?: number;
  turn: number;
  cue: number;
  seconds: number;
  duration: number;
  muted: boolean;
  unavailable: boolean;
};
type Recording = {request: AbortController; audio?: AudioBuffer; failed?: boolean};

const durationOf = (lines: Line[]) => lines.reduce((sum, line) => sum + line.voice.duration, 0);
const now = () => performance.now() / 1000;

/** A visitor hears the opening, chooses one question, then hears its reply.
 * Progress refers to the current part. The unused ending is never fetched. */
export class ListeningPlayback {
  private readonly listeners = new Set<() => void>();
  private readonly recordings = new Map<string, Recording>();
  private context?: AudioContext;
  private source?: AudioBufferSourceNode;
  private pan?: StereoPannerNode;
  private state: PerformanceState;
  private frame = 0;
  private offset = 0;
  private startedAt?: number;
  private waitingSince = 0;
  private elapsedBeforeTurn = 0;
  private soundDenied = false;

  /** Animate the meter independently of React and the Museum's WebGL loop. */
  onMeter?: (progress: number, volume: number) => void;

  constructor(private readonly play: ListeningPlay, public quiet: boolean, private readonly onStage = false) {
    this.state = {
      phase: 'ready', turn: 0, cue: 0, seconds: 0, duration: durationOf(play.opening),
      muted: quiet, unavailable: false,
    };
  }

  get = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  private get lines() {
    return this.state.reply === undefined ? this.play.opening : this.play.choices[this.state.reply].reply;
  }

  private update(changes: Partial<PerformanceState>) {
    this.state = {...this.state, ...changes};
    this.listeners.forEach(listener => listener());
  }

  private prepare(line?: Line) {
    const context = this.context;
    const url = line?.voice.src;
    if (!context || !url) return;
    const existing = this.recordings.get(url);
    if (existing) return existing;
    const load: Recording = {request: new AbortController()};
    this.recordings.set(url, load);
    const {signal} = load.request;
    void fetch(url, {signal}).then(response => {
      if (!response.ok) throw new Error('Missing audio');
      return response.arrayBuffer();
    }).then(data => {
      if (!signal.aborted) return context.decodeAudioData(data);
    }).then(buffer => { load.audio = buffer; })
      .catch(() => { load.failed = true; });
    return load;
  }

  private clearRecordings() {
    this.recordings.forEach(load => load.request.abort());
    this.recordings.clear();
  }

  private stopSource() {
    this.source?.stop();
    this.source?.disconnect();
    this.pan?.disconnect();
    this.source = undefined;
    this.pan = undefined;
  }

  private useCaptions() {
    this.stopSource();
    this.clearRecordings();
    this.startedAt = now() - this.offset;
    this.update({unavailable: true});
  }

  get lineTime() { return this.offset; }

  // The seating position stays fixed but the listener can turn freely.
  faceStage(bearing: number) {
    if (!this.pan || !this.context) return;
    this.pan.pan.setTargetAtTime(.76 * Math.max(-1,Math.min(1,bearing)),this.context.currentTime,.03);
  }

  setQuiet(quiet: boolean) {
    if (this.quiet === quiet) return;
    this.quiet = quiet;
    const playing = this.state.phase === 'playing';
    this.pause();
    this.clearRecordings();
    this.update({muted:quiet, unavailable:false});
    if (playing) this.start();
  }

  private startSound() {
    const context = this.context;
    const line = this.lines[this.state.turn];
    const recording = this.prepare(line);
    if (!context || this.soundDenied || !recording || recording.failed || now() - this.waitingSince >= 3) {
      this.useCaptions();
      return;
    }
    if (!recording.audio || context.state !== 'running') return;
    try {
      const pan = this.pan = context.createStereoPanner();
      const source = context.createBufferSource();
      source.buffer = recording.audio;
      pan.pan.value = line.side === 0 ? -.22 : .22;
      source.connect(pan).connect(context.destination);
      if (this.onStage) {
        // A small pair of hall reflections below the direct sound.
        const wall = context.createBiquadFilter();
        wall.frequency.value = 3200;
        pan.connect(wall);
        for (const [delay,level] of [[.034,.105],[.079,.062]]) {
          const path = context.createDelay(.1);
          path.delayTime.value = delay;
          const send = context.createGain();
          send.gain.value = level;
          wall.connect(path).connect(send).connect(context.destination);
        }
      }
      this.startedAt = context.currentTime - this.offset;
      source.start(0, this.offset);
      this.source = source;
      this.prepare(this.lines[this.state.turn + 1]);
    } catch {
      this.useCaptions();
    }
  }

  private beginTurn() {
    this.startedAt = this.state.muted || this.state.unavailable ? now() - this.offset : undefined;
    this.waitingSince = now();
    this.frame = requestAnimationFrame(this.advance);
  }

  private advance = () => {
    if (this.state.phase !== 'playing') return;
    if (this.startedAt === undefined) this.startSound();
    if (this.startedAt === undefined) {
      this.frame = requestAnimationFrame(this.advance);
      return;
    }
    // The recording and the caption use the same clock. Quiet visits and
    // unavailable audio run the same score against the performance clock.
    if (this.source && this.context?.state !== 'running') this.useCaptions();
    const clock = this.source && this.context ? this.context.currentTime : now();
    this.offset = Math.max(0, clock - this.startedAt);
    const {turn, duration, reply} = this.state;
    const {voice} = this.lines[turn];
    if (this.offset >= voice.duration) {
      this.stopSource();
      this.recordings.delete(voice.src);
      this.elapsedBeforeTurn += voice.duration;
      this.offset = 0;
      if (turn + 1 === this.lines.length) {
        this.onMeter?.(1, 0);
        this.update({phase: reply === undefined ? 'question' : 'finished', seconds: Math.round(duration)});
        return;
      }
      this.update({turn: turn + 1, cue: 0});
      this.beginTurn();
      return;
    }
    const seconds = this.elapsedBeforeTurn + this.offset;
    const volume = voice.mouth?.[Math.floor(this.offset * 20)] ?? 0;
    this.onMeter?.(seconds / duration, volume);
    let cue = this.state.cue;
    while (voice.cues[cue + 1]?.at <= this.offset) cue++;
    if (cue !== this.state.cue || Math.floor(seconds) !== this.state.seconds) {
      this.update({cue, seconds: Math.floor(seconds)});
    }
    this.frame = requestAnimationFrame(this.advance);
  };

  // A seat gesture can unlock audio before the physical curtain rises.
  prime() {
    if (!this.state.muted && !this.state.unavailable) {
      // Unlock from a visitor gesture, including taking a seat.
      this.soundDenied = false;
      try {
        const context = this.context ??= new AudioContext();
        void context.resume().catch(() => { if (this.context === context) this.soundDenied = true; });
      } catch { this.soundDenied = true; }
      this.prepare(this.lines[this.state.turn]);
    }
  }

  private start() {
    this.prime();
    this.update({phase: 'playing'});
    this.beginTurn();
  }

  pause = () => {
    if (this.state.phase !== 'playing') return;
    cancelAnimationFrame(this.frame);
    this.stopSource();
    this.update({phase: 'paused'});
    this.onMeter?.((this.elapsedBeforeTurn + this.offset) / this.state.duration, 0);
  };

  toggle = () => {
    if (this.state.phase === 'playing') this.pause();
    else if (this.state.phase === 'finished') this.replay();
    else if (this.state.phase !== 'question') this.start();
  };

  toggleSound = () => {
    if (this.quiet) return;
    const resume = this.state.phase === 'playing';
    this.pause();
    this.clearRecordings();
    this.update({muted: !this.state.unavailable && !this.state.muted, unavailable: false});
    if (resume) this.start();
  };

  private perform(lines: Line[], reply?: number) {
    this.pause();
    this.clearRecordings();
    this.elapsedBeforeTurn = this.offset = 0;
    this.onMeter?.(0, 0);
    this.update({reply, turn: 0, cue: 0, seconds: 0, duration: durationOf(lines)});
    this.start();
  }

  replay = () => this.perform(this.play.opening);

  choose = (question: number) => {
    if ((this.state.phase !== 'question' && this.state.phase !== 'finished') || !this.play.choices[question]) return;
    this.perform(this.play.choices[question].reply, question);
  };

  dispose() {
    cancelAnimationFrame(this.frame);
    this.stopSource();
    this.clearRecordings();
    void this.context?.close().catch(() => undefined);
    this.context = undefined;
    this.onMeter = undefined;
  }
}
