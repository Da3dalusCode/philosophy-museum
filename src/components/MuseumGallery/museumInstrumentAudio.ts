// No decoded sample or library. Model a short case knock or the longer
// partials of a weighted bell. Each strike starts on its actual contact
// frame, so pausing cannot leave a queued phrase playing in the gallery.
type PartialTone = [ratio: number, level: number, decay: number];
const bell: PartialTone[] = [[1,1,1.16],[2.003,.26,.79],[3.014,.11,.46],[4.81,.065,.16]];
const click: PartialTone[] = [[1,1,.095],[1.71,.66,.063],[2.89,.3,.048]];
const cushion: PartialTone[] = [[1,1,.124],[2.51,.52,.067]];

function ring(output: GainNode, music: boolean, event: number, pan: number, distance: number) {
  const context = output.context;
  if (context.state !== 'running') return;
  const panner = context.createStereoPanner();
  const impact = event===1;
  const edge = music || impact ? 0 : Math.sign(event)*.31;
  panner.pan.value = Math.max(-.95,Math.min(.95,pan+edge));
  panner.connect(output);
  const now = context.currentTime;
  const volume = (music ? .027 : impact ? .023 : .014)/(1+(distance/3.2)**2);
  const root = music ? event : impact ? 1090 : 254;
  const tones = music ? bell : impact ? click : cushion;
  const attack = music ? .006 : .0015;
  tones.forEach(([ratio, level, decay],index) => {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.frequency.value = root*ratio;
    if (!music) osc.frequency.exponentialRampToValueAtTime(root*ratio*.76,now+decay);
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(volume*level,now+attack);
    gain.gain.exponentialRampToValueAtTime(.000001,now+decay);
    osc.connect(gain).connect(panner);
    osc.start(now);
    osc.stop(now+decay+.012);
    if (index===0) osc.onended = () => panner.disconnect();
  });
}

/**
 * Visitors + sound shares the room's output. A visitor who chose a silent
 * crowd may still opt in to just these bells with a user gesture or on a
 * spoken tour. This path never starts footsteps, speech or ambient files.
 */
export function createInstrumentAudio() {
  let standalone: AudioContext | undefined;
  let parent: AudioNode | undefined;
  let gate: GainNode | undefined;
  let level = 0;
  let expiry: number | undefined;

  function connect(room?: GainNode) {
    try {
      if (!room && !standalone) standalone = new AudioContext();
      const next = room ?? standalone?.destination;
      if (!next) return;
      if (parent !== next) {
        gate?.disconnect();
        if (room && standalone) {
          void standalone.close().catch(() => {});
          standalone = undefined;
        }
        parent = next;
        gate = next.context.createGain();
        gate.connect(next);
        gate.gain.value = level;
      }
      if (!room && standalone?.state === 'suspended') void standalone.resume().catch(() => {});
      return gate;
    } catch {
      return;
    }
  }

  function play(on: boolean) {
    if (level===Number(on)) return;
    level = on ? 1 : 0;
    window.clearTimeout(expiry);
    if (!gate) return;
    gate.gain.setTargetAtTime(level,gate.context.currentTime,.009);
    if (standalone) {
      if (on) connect();
      else expiry = window.setTimeout(() => {
        void standalone?.suspend().catch(() => {});
      }, 100);
    }
  }

  function dispose() {
    window.clearTimeout(expiry);
    gate?.disconnect();
    gate = undefined;
    parent = undefined;
    if (standalone) void standalone.close().catch(() => {});
    standalone = undefined;
    level = 0;
  }

  function strike(music: boolean, event: number, pan: number, distance: number, room?: GainNode) {
    const output = connect(room);
    if (output) ring(output,music,event,pan,distance);
  }

  return {connect, play, strike, dispose};
}
