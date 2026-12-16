import {BRASS} from './museumAtriumSurface';
import {mechanism} from './museumInstrumentCabinet';
import {gilt, ground, ink, ivory, rail, red, Relief, run, zenoRelief} from './museumZenoRelief';
import {makeRunner} from './museumZenoRunner';

// Use a continuous glide to the line. The marks describe the distance
// travelled, so they remain exact even when the demonstration slows down.
export const zenoCrossingSeconds = 11.6;
export function zenoProgress(seconds: number) {
  const t = Math.min(1,Math.max(0,seconds/zenoCrossingSeconds));
  return t*(2-t);
}

function pointer() {
  const p = new Relief();
  p.cut(.172,ink,[[-.04,.041],[0,ground-rail],[.04,.041],[.04,-.041],[0,-.062],[-.04,-.041]]);
  p.cut(.173,ivory,[[-.024,.035],[0,.083],[.024,.035],[0,.01]]);
  p.disc(0,0,.174,.049,.049,ink,BRASS,32);
  p.disc(0,0,.176,.042,.042,gilt,BRASS,32);
  p.disc(0,0,.178,.034,.034,red,BRASS,32);
  p.rosette(0,0,.181,.031,ivory);
  p.disc(0,0,.185,.009,.009,ivory);
  return p;
}

/** A black-figure automaton on a frieze. The museum owns cueing, pause,
 * visibility and replay. Sample takes absolute seconds and owns no clock. */
export function makeZeno() {
  const {group,part,dispose} = mechanism();
  part('Zeno · the course',zenoRelief());
  const pose = makeRunner(part);
  const lamp = part('Zeno · cursor',pointer(),0,rail);
  const fill = new Relief();
  fill.quad([0,-.032,.142],[1,-.032,.142],[1,.032,.142],[0,.032,.142],0xb45119,0xf3ab42);
  fill.quad([0,.009,.144],[1,.009,.144],[1,.019,.144],[0,.019,.144],gilt,ivory);
  const trail = part('Zeno · distance traversed',fill,-run/2,rail);
  const next = new Relief();
  next.quad([0,-.032,.138],[1,-.032,.138],[1,.032,.138],[0,.032,.138],0xe09335,ivory);
  const light = part('Zeno · next half',next,0,rail);
  function sample(seconds: number) {
    const u = zenoProgress(seconds);
    pose(u);
    trail.scale.x = run*u;
    trail.visible = u>0;
    lamp.position.x = run*(u-.5);
    // Each lit interval is exactly half of what remained at its start.
    // Keep the ellipsis visible as the interval shrinks below one pixel.
    light.visible = u<1;
    if (light.visible) {
      const remaining = 2**Math.ceil(Math.log2(1-u));
      light.position.x = run*(.5-remaining);
      light.scale.x = run*remaining/2;
    }
  }
  sample(0);
  return {group, duration:13.2, sample, dispose};
}
