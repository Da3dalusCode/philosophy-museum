# Two experiments to try from across the room

Galleries 14 and 21 · Local development · December 14 in Chicago, December 15 UTC

Choose **The hidden collision** or **The missing note** under **Working exhibits**. Back away along the central aisle and look again. The [original experiments and reading notes](./museum-instruments-dec14.md) describe the argument, sources and controls. Both experiments keep their original audio and timings.

## Hume

Find the lights above the table in Chardin’s painting. Follow them out into the room. Two stained-glass shades now hang from the cue racks. Their green and gold reappear on the real cushions, baize and carpet below. Four ivory and red beads keep score on the wall.

Watch two contacts. The brass eye rises in front of the third. Decide which ball you expect to see before pressing **X**. Try putting the reason for your confidence into words. What can the open view of the fourth contact add?

The shades are original museum additions. The painting provides a point of departure for a contemporary demonstration of Hume’s question about necessary connection.

## Husserl

Watch the six opals in the arch. A full moon appears as a hammer touches the rim of a bell. The moon wanes over 1.95 seconds. A thin gold ring remembers which notes have sounded in this phrase. On the second pass, five rings remain bright and the last hammer hangs in the air. Wait before ringing the last bell.

The bells run from low to high. The moons follow the order of the melody. Press **1–6** or touch the bells after the performance to find out which moon belongs to which bell. In **Visitors** mode **B** switches on the tune. **Empty & quiet** keeps the experiment silent. Reduced motion lets you build it a note at a time.

The museum’s original six notes illustrate the experience of a melody. They are independent of Beethoven’s manuscript beside the cabinet.

## Maintenance

Run `node scripts/validateMuseumInstruments.mjs`. In addition to the original checks, it now verifies actual hammer contact, the phases and memory of the six lights, the five lit rims at the hold, manual key order, the undersides of both lamps, and 539 sightlines to Chardin across seven screen shapes. Pay attention to the pause after the fifth ring and the camera near the wall. A mechanism can fit inside a collision margin yet still come through the camera’s near plane.

Both use the existing vertex finish. The new colour changes share the original single dynamic buffer for the lights. There are no additional texture downloads or draw calls.

| Object | Original triangles | Revised triangles | Meshes |
| --- | ---: | ---: | ---: |
| Billiard table, carpet and fittings | 32,908 | 32,172 | 15 |
| Celestial carillon | 29,732 | 28,150 | 14 |

The first portrait test clipped the two projecting lamps. After moving the portrait viewpoint back and looking slightly higher, the 390 × 844 touch view shows the full width of the table, the lights and Chardin’s title below the controls. A separate projection check across 200 screen shapes from 0.425 to 2.415 in width-to-height ratio found every lamp vertex inside 93% of the half width. The 4∶3 and 16∶9 positions stay unchanged.

## Local observations

Open `artifacts/dec15-bronze/review.html` for the original and revised approaches and details. The `*-dpath` runs walk from the aisle, pause for each mechanism, turn away, walk back and return. The `*-oldpath` runs repeat that route on the original build. The `*-strikes.json` files contain oscillator starts from the muted checks. These local records may be absent from a fresh checkout.

In Chrome and Firefox, both full performances produced four billiard impacts and two matching phrases of six notes. The six individual keys and six physical bell targets also emitted the expected low-to-high sequence. The quiet portrait run produced no note events. Automated output remained muted. These checks verify timing and note choice. Listening quality still needs a human ear.

At the viewing positions, the first 1.55 seconds of watching each mechanism had median frame intervals near 18 ms in Chrome and 16.5 ms in Firefox on this machine. Turning away and walking were less consistent, especially in Firefox. A long interval of 539 ms occurred as the camera swung away from the table toward Gallery 15. Chrome recorded 467 ms while walking away from the bells. Keep the reverse leg and a pause in future checks, even when the whole performance runs smoothly.
