# Visiting with the tour guide

December 16, 2026 · Choose **Guided tours** at the entrance or open the programme with **T**. Choose narration and captions or captions alone. Each long visit has its own chapters and bookmark.

## Two introductions

- **[A First Walk Through Philosophy](./museum-first-visit.md)** takes about 44 minutes. Walk with the group through the sixteen rooms of Galleries 01–04. Follow the fresco’s sightlines, watch a shadow move and decide when you know the kiln is lit. [Floor guide and sources](./museum-first-visit-notes.md).
- **[The Giants of Philosophy](./museum-giants.md)** takes about 41 minutes. Travel directly between distant galleries and walk four shorter passages. Test Plato’s rings, Avicenna’s floating person and Descartes’ doubt. Return to the billiard table in thought when you meet Kant. [Floor guide and sources](./museum-giants-notes.md).

Use **Ask** for a recorded answer at any of the 46 stops. **Room** offers neighboring works and keeps the group waiting. The book opens the full interpretation. [Staging, timing, chapter entries and checks](./museum-tour-production.md) · [Recording notes](./museum-long-voice.md).

## What did you see?

Join this group at reception. Keep an eye on the patch of blue in Raphael’s painting and remember how sure you were about the little brass horse in the Cave. One of the guests will accuse the museum of changing something.

This walk takes about 17 minutes from reception to the lion capital. The tour guide, Jon, Kit and four fellow visitors walk with you. **T** opens the programme anywhere. Expand **Start at a chapter or a particular work** to enter at one of sixteen conversations. A bookmark in this browser returns you to the beginning of the last stop you reached. Finishing the walk clears the bookmark. You can still pick any stop.

| Chapter | Look for |
| --- | --- |
| 01 · What did you see? | The patch of blue beyond Raphael’s arches, an interruption at Zeno, a red garment in the crowd, then the shadow theatre. |
| 02 · What can you believe? | Turn towards Kit when she talks about her brother. Carry the question about a message through to the ship in the storm. |
| 03 · What belongs together? | Compare the pages of a manuscript. Wait for a sound that never comes. Test the horse against a branching tree. |
| 04 · What did you miss? | Start with a manuscript, then consider what you can tell from smoke. At **Jainism**, give the guests time to cross. Finish at the lion capital in the next room. |

**B** opens a room guide at each stop. Choose a work to stand in front of it. **N** takes you round the walls. **Visit all** plays the observations in order, leaves a little time to look and returns you to the group. Use **E** to read the work, **P** to pause and **G** to go back early. The main conversation resumes at the interruption. The eighty-four shorter observations cover every remaining primary and supplemental work in these rooms.

**Q** previews one question at each main stop. Press it again to ask. There are sixteen recorded answers. [The script and timing notes](./museum-witness-voice.md) distinguish the length of all the speech from the length of a visit. The automatic walk, every answer and the sixteen complete room visits add up to roughly 35 minutes before reading or experimenting. A shorter visit can begin at **Jainism** alone.

If the 3D hall cannot open, browse all 26 galleries in the directory or choose **Retry 3D hall**.

## Five shorter walks

Each of these starts in its own gallery with the guide and two guests. Stay and explore on foot after the last stop.

| Walk | What to try |
| --- | --- |
| **Before the second ball moves** | In Gallery 14, watch the red door shrink on the projection rule. At the table, decide which ball will come out before the shutter opens. Ask the tour guide what the laws of physics add. |
| **The space between notes** | Watch the descent at Camus and the guide’s own badge at Sartre. Try to finish the tune at Husserl before the last bell rings. Play the six bells yourself after the demonstration. |
| **A horse, a cook, a butterfly** | Compare what it takes to recognize a white horse, find a gap between joints and see a sleeper. Move sideways for the second image in the pleated bronze. |
| **Out of the cave** | Start in Raphael’s imagined gathering. Follow Zeno’s runner, find the figure in red below Socrates and move the flame under the little horse at Plato. |
| **Would you live it again?** | Choose one moment before the walk starts. Carry it through Dostoevsky, Nietzsche’s writing ball and the final question. |

The two **Audio plays** are a separate experience. Select one at the entrance or use the Auditorium sign by reception. In *Erase the tape*, an archivist promised to erase the last rehearsal of a village choir. Twelve singers have come to hear it. In *Two violins*, two instruments arrive for an exhibition with a claim to the same catalogue number. Pick a question at the break. The speakers answer it and you can try the other ending. The transcript includes both paths and readings. The sign serves the listening room from the existing entrance. The architectural door remains closed.

## Controls

- **Begin Museum Visit** starts free exploration with continuous mouse look on a supported desktop. Move the mouse to turn, use **WASD** or arrows to walk, and hold **Shift** for 9 m/s. Pause close to a painting or page and the detail sharpens when a better image is available. For more magnification, hold **Z** and release to pull back. **L** switches to a free cursor for dragging to turn, clicking a work or walking to a spot on the floor. Tours start with the cursor free. Use **L** there too.
- Face an exhibit and press **E**. Close reading with **Escape**. If the browser needs a gesture to restore control, select the centered **Resume Visit**. **/** searches all 603 primary and supplemental exhibits. **M** opens the map.
- **P** pauses, **N** advances or skips a walk, **G** rejoins the waiting group. Move away with **WASD** to explore independently. Leaving a tour’s galleries and their connecting route ends that tour. Use the bookmark to return.
- **Working exhibits** takes you straight to the installations. Try [the ship of Theseus](./museum-shipyard.md) by the auditorium, [the bronze](./museum-one-bronze.md) in Gallery 04 or [the billiards and bells](./museum-instruments-dec15.md). Follow the changing action beside **X**. On solo visits the billiards and bells wait at the question. On tour the guide gives you time to look, then continues.
- On touchscreens use the two thumb circles, the top controls and **Interact**. Reduced motion takes you directly to each stop. Choose **Captions only** before joining for a silent narration. **Empty & quiet** also silences the surroundings. Joining explicitly still brings in the touring party.

## Implementation notes for What did you see? and the shorter visits

[The long walk](../src/data/museum/museumWitnessTour.ts) uses world coordinates across six spaces. [The five short walks](../src/data/museum/museumDocentTours.ts) use each gallery’s local axes. [The path builder](../src/components/MuseumGallery/museumDocentPath.ts) rounds corners and samples by distance. [The procession](../src/components/MuseumGallery/museumProcession.ts) makes space at doors and choreographs the exchange of places at the bronze. [The camera and the cast](../src/components/MuseumGallery/museumDocentMotion.ts) follow the timing of the words and the viewpoint of the current speaker.

On an ordinary walk the camera goes through the same signed thresholds as an independent visitor. A door that is still loading holds the session. Direct entry, deliberate skips, rejoining and reduced motion can cut to a work. After a cut, the old renderer must leave the arrival in the new room’s coordinates. [The session](../src/components/MuseumGallery/museumDocentSession.ts) waits for that room before advancing. If a skipped chapter is still loading, a chapter plate lasts until the existing readiness signal.

The [room guide](../src/components/MuseumGallery/museumWitnessRooms.ts) follows the installed layout clockwise. Ten study points are offset to give the other visitors room. A recording list is loaded on first use. [The player](../src/components/MuseumGallery/museumDocentVoice.ts) requests one clip at a time and keeps the interrupted one for resuming. A blocked clip falls back to captions after a bounded wait. Muting the output while keeping the audio clock running allows synchronization tests.

The [Cave theatre](../src/components/MuseumGallery/museumCaveMechanism.ts) reuses each brass figure’s outline for the corresponding shadow. A ray from the moving flame through the cutout intersects the rear screen. Moving the source makes both projections slide in the opposite direction. The result needs no new shadow maps, dynamic lights or streamed image. The horse and jar are original interpretive choices for [Plato’s Republic, VII, 514a–517a](https://www.gutenberg.org/files/1497/1497-h/1497-h.htm). The companion [Zeno relief](./museum-zeno-mechanism.md) takes its starting point from [Aristotle’s Physics, VI.9](https://classics.mit.edu/Aristotle/physics.6.vi.html).

See [the installations](./museum-instruments-dec14.md) for the model and timing tests, and [the voice production notes](./museum-docent-voice.md) for sources, local voice generation, credits, caption cues and file sizes.

## Repeating the checks

Run the production build and bundle report, then the relevant checks in the [validation matrix](./standards/validation-matrix.md). In addition to the existing Museum audits, these target the new work.

```powershell
node scripts/validateMuseumWitness.mjs
node scripts/validateMuseumWitnessAsides.mjs --decode
node scripts/validateMuseumBronze.mjs
node scripts/validateMuseumShipyard.mjs
node scripts/validateMuseumDocentTours.mjs
node scripts/validateMuseumEscortCast.mjs
node scripts/validateMuseumDocentAudio.mjs --decode
node scripts/validateMuseumListeningRoom.mjs
node scripts/validateMuseumFloorWalk.mjs
node scripts/validateMuseumInstruments.mjs
node scripts/validateMuseumZeno.mjs
```

The long-walk check samples desktop, portrait, reduced motion and direct starts. It also checks the eighty-four additional sightlines, interruption and return, and delayed chapter jumps. Review the actual pictures. A correctly targeted work can still be behind somebody's head.

For performance, use the [rendering field guide](./museum-rendering-field-guide.md). Test real capture, denial, actual blur and visibility changes. Keep screenshots, recording and timing in separate passes. Confirm silent visits with a request log and voice timing with a muted output.
