type MotionBudget = {
  moving:boolean;
  until:number;
  samples:number;
  slow:number;
  late:number;
  guided:boolean;
  timer?:number;
};

// Only the next useFrame callback can confirm that Three submitted a draw.
// Include time up to the submitted frame, excluding the interval after it.
export function createMuseumRenderClock() {
  let previous: number | undefined;
  let elapsed = 0;
  return (frame: number, delta: number) => {
    const submitted = previous !== undefined && frame !== previous;
    const interval = elapsed;
    previous = frame;
    elapsed = submitted ? delta : elapsed + delta;
    return submitted ? interval : undefined;
  };
}

// A demand-rendered tour has three clocks. The voice supplies the time,
// the director can deliberately wait between poses, and the GPU can miss a
// frame. Only a run of missed frames should authorize a smaller buffer.
export function needsMotionScaling(state:MotionBudget, now:number, delta:number, guided:boolean,
  continuousDraw:boolean) {
  if (guided && !continuousDraw) {
    state.moving=false;
    return false;
  }
  const continuous=state.moving && state.guided===guided && now<state.until;
  state.guided=guided;
  state.moving=true;
  state.until=now+500;
  if (state.timer!==undefined) return false;
  if (!continuous || state.samples>=12) state.samples=state.late=state.slow=0;
  if (!continuous) return false;
  state.samples++;
  if (delta>(guided ? .045 : .034)) state.slow++;
  if (guided) return state.slow>=8;
  if (delta<=.023) return false;
  return ++state.late>=3;
}
