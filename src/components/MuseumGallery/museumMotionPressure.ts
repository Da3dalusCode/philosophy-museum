type MotionBudget = {
  moving:boolean;
  until:number;
  samples:number;
  slow:number;
  late:number;
  guided:boolean;
  timer?:number;
};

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
