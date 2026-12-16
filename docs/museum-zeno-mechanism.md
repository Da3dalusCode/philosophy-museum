# Zeno's runner

In Gallery 01 the bronze frieze beside the Picart print is an original demonstration. It illustrates the version of the puzzle in Mira’s narration, drawn from the Museum’s existing interpretation of Aristotle’s report in *Physics* VI.9. The image and the runner’s pace are modern choices. The puzzle concerns dividing the path. No particular law of motion is required.

The engraved fractions indicate lengths of successive intervals. The moving marker measures cumulative travel. After travelling half the course, the runner must cover a quarter of the whole course to reach the next mark. The next interval is an eighth, and the pattern continues. The ellipsis leaves the division open even though the figure crosses the line.

## Timing and rendering

The sample takes absolute seconds. Each frame uses the same fraction of the course for the hips, cursor and illuminated trail. The artist’s slow finish follows `u = t(2 − t)`, where `t` is elapsed time divided by 11.6 seconds and clamped to the unit interval. The first three marks occur at 3.40, 5.80 and 7.50 seconds. The last pose holds until 13.2 seconds. Keep reduced-motion stepping and the tour cue in sync if these times change.

The same five meshes serve the whole sequence. Only the runner’s position buffer changes. Each plate rotates about a joint with fixed link lengths. The planted sandal pivots at the heel or toe while the lifted foot follows a separate recovery arc. The frame and the moving leaves share the existing cabinet finish and require no texture allocation. `MuseumGreekCases.tsx` owns placement, the wall shadow, playback, reduced motion and visibility.

Run `node scripts/validateMuseumZeno.mjs` for the full sweep, including the first six divisions, wall bounds, ground contact, draw count and disposal. In a muted browser, check **Tours → Working exhibits → Zeno**, pause, resume and open the adjacent print. On the Athens tour watch the second stop through the halfway cue and ask Mira the follow-up. The numerical test cannot check whether the viewer can see the marks.
