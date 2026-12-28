# The Long Argument

[Can we find meaning without God?](debates/the-long-argument/Script.md) brings Søren Kierkegaard and Friedrich Nietzsche to the Grand Auditorium for an imagined debate. Daniel Mercer, a fictional moderator, welcomes each guest from the front of his desk. The [reading companion](debates/the-long-argument/Sources.md) identifies quotations, translations, adaptations and dramatic inventions.

[Join row 9](https://da3daluscode.github.io/philosophy-museum/?debate=meaning&row=9#/museum) or [start in the front row](https://da3daluscode.github.io/philosophy-museum/?debate=meaning#/museum). Choose **Resume Visit** and press **E** or choose **Take seat**. The performance runs 22 minutes and 55 seconds.

## Programme

The [season index](debates/README.md) links all six further questions, twelve scripts and their reading notes. The opening debate retains the original spoken takes. Each new pair has an Academic and a Plain English performance. **Programme** lets a visitor preview the cast, duration, numbered dialogue, chapter list and reading notes. The visitor chooses **Attend debate** at the entrance or **Play from start** for a new recording during a visit.

For a direct invitation, use the folder name from the index as the debate parameter. Append `-accessible` to hear Plain English. For example, `?debate=anger-accessible&staging=desk&row=9#/museum` starts the shorter Aristotle and Seneca debate with Mercer at a desk. The premiere uses `meaning`. Choose **Resume Visit**, then **Take seat**.

All thirteen performances support five ways to stage the chair. Changing only this choice keeps the current clock.

| Staging | What to look for |
| --- | --- |
| `chair` · Standing welcome, then seated | The default. Mercer stands at the front with a handheld microphone. Each guest walks from the wings on their welcome. Once both guests arrive, Mercer rounds the desk, sits and gives the floor to the first speaker. |
| `walk` · Walk-on with mic | Mercer introduces both guests, moves into the wing, returns for longer interventions and closes the debate. Brief cues come from the wing. |
| `desk` · At a desk | He follows the exchange from his writing desk between the lecterns. |
| `floor` · In the stalls | He turns from the audience to the speakers. Compare the foreground in both rows. Step away if you are standing on his mark. |
| `voice` · Offstage voice | Mercer speaks from the wings, as in the original premiere. |

## Visit

Start with the ordinary `#/museum` entrance. Approach the screen left of the Grand Auditorium doors. Attend, move right through the open doors, follow the bend to the center aisle, then take row 9 or continue to the front row. For direct tests put `?debate=meaning` or `?debate=meaning&row=9` before `#/museum`. Add `&audience=0` to hear the voices with no spectators. The older `?rehearsal` shortcut now goes to the same house.

| Action | Result |
| --- | --- |
| E or Enter near a seat | Move into the third seat on the left. Look input stays live through the move. |
| Z | Toggle magnification while seated. The view follows the visitor. |
| P | Pause, resume or replay at the end. |
| V | Toggle captions. A Quiet visit or recording failure always shows text. |
| L or click with mouse look locked while seated | Free the cursor for controls. |
| Programme | Pause, choose a chapter to play, browse sources or read the full text. Closing the programme leaves playback paused. |
| E or Stand up | Return to the aisle. Walk around or change rows while the debate continues. P and V still work. |
| Leave the auditorium | End the performance. On the next visit, sit down to start from the beginning. |

The [seat](../src/components/MuseumGallery/auditorium/rehearsalSeat.ts) normally moves for 2.38 seconds and settles for another 0.68. [House state](../src/components/MuseumGallery/auditorium/useHouseCurtain.ts) waits for a settled visitor and the three loaded performers, then raises the curtain. Only the fully open signal releases the [player](../src/components/MuseumGallery/auditorium/debatePlayback.ts). The audio element supplies time for speech, captions, gaze, hands and the listener's reactions. The direction of the current speaker relative to the camera drives a restrained stereo pan. Once the first seat settles, the curtain can finish rising even if the visitor stands. The same player serves both seats and the aisles. An explicit pause survives changing seats and opening museum menus. Leaving the auditorium releases the audio element and context.

## Light, movement and sound

The house lights fall with the curtain rise. Each guest picks up a pool of light on the way in. The speaking light follows turns in the recording and the house comes back up after the closing remarks. **Steady lighting** fixes the light levels for the visit. Reduced motion also fixes the lights and places the guests on their marks as they are welcomed. Zoom remains under the visitor’s control.

**Debate volume** changes only the stage mix during the visit. The museum’s Quiet setting still mutes the performance and displays captions. Use `&audience=0` on a direct invitation for an empty-house comparison. The applause is part of the recording.

The [seat plan](../src/components/MuseumGallery/auditorium/crowdSeating.ts) leaves the two arrival routes and views to the stage open. The [offline packer](../scripts/compileAuditoriumCrowd.mjs) uses the existing museum actors and motion library. The house shares the packed seated poses, draws them in batches and uses simpler meshes at distance. Turn around in the front row to inspect faces, hands and responses to the two introductions.

## Casting

Each guest has an individual [portrait model](../src/components/MuseumGallery/auditorium/portraits.ts) shared by that guest’s two recordings. The museum’s adult models supply the animation skeletons and facial maps. The stage fits the jaw, cheeks, nose, crown and chin once at loading, before rendering. [Hair and facial hair](../src/components/MuseumGallery/auditorium/stageHair.ts) follow the skull. Frankl and Sartre have separately fitted [spectacles](../src/components/MuseumGallery/auditorium/spectacles.ts). The audience excludes the guest donors. The [actor check](../scripts/validateAuditoriumActors.mjs) rejects reuse of a role or identical head geometry across different philosophers. Review the faces together and in profile as well. Identifiers and vertex counts alone cannot establish that they look different.

The production uses mature stage interpretations with modern dress. Portrait references informed individual choices. Compare the hairlines and profiles in [Kant’s portrait catalogue](https://www.kant.uni-mainz.de/ikonographie/gemaelde.html), the [Ramsay portrait of Hume](https://www.nationalgalleries.org/art-and-artists/2775), [Crivelli’s Aquinas](https://www.nationalgallery.org.uk/paintings/carlo-crivelli-saint-thomas-aquinas), [Descartes](https://collections.louvre.fr/en/ark%3A/53355/cl010062106), [Rousseau](https://collections.louvre.fr/en/ark%3A/53355/cl020111518), [Hobbes](https://www.npg.org.uk/collections/search/person/mp02204/thomas-hobbes), [Mill](https://www.npg.org.uk/collections/search/person/mp03080/john-stuart-mill), [Elisabeth](https://projectvox.org/princess-elisabeth-1618-1680/) and [Frankl](https://www.viktorfrankl.org/lifeandwork.html). Some references were made after the sitter’s death. No portrait image is embedded in the actors.

## Recording and timing

All three voices are AI-generated with the OpenAI Realtime API using `gpt-realtime-2.1`. The roles use Ash for Kierkegaard, Cedar for Nietzsche and Verse for Mercer. The actors use the [museum models](../src/assets/museum/people/models/README.md) and [motion library](../src/assets/museum/people/motion/README.md). The [MP3](../src/assets/museum/voices/debates/meaning.mp3) and [timed performance](../src/data/museum/debates/meaning.json) ship together. Playback uses no external service.

The [opening edit list](../scripts/debates/the-long-argument.score.json) has one recording per turn. Each take occupies its speaker’s slot in the order K, N, M. The other [edit lists](../scripts/debates) use A, B, M for the left guest, right guest and chair. Each row gives the text, source duration in seconds and gap after the turn. Pairs in `anchors` give a zero-based word index and its approximate time in the source. The assembler adjusts these positions for pauses and tempo, then moves caption breaks toward nearby gaps in speech. Mouth movements follow the amplitude of the final edit at 20 samples per second. The [opening direction sheet](../src/data/museum/debates/meaningDirections.ts) and the other [productions](../src/data/museum/debates) place gestures and listener reactions against phrases in those captions.

The same stock voice service supplied the new recordings. Verse returns as Mercer. Marin plays Elisabeth opposite Ash as Descartes. Cedar plays Aristotle opposite Ash as Seneca. In the other pairs, Ash takes the left lectern and Cedar the right. The stage, cast and gestures use existing Museum resources. The synthetic voice disclosure accompanies each performance.

Use Node.js and FFmpeg to check the performance.

```sh
node scripts/checkSpokenDialogue.mjs --debate scripts/debates/the-long-argument.score.json
node scripts/validateDebatePlayback.mjs
node scripts/validateAuditoriumActors.mjs
node scripts/validateAuditoriumRehearsal.mjs
node scripts/validateAuditoriumLighting.mjs
node scripts/validateAuditoriumCrowd.mjs
node scripts/validateMuseumAuditorium.mjs
```

The [assembler](../scripts/assembleDebate.mjs) takes the edit list, a directory of original WAV takes and an output prefix. Set `AUDITORIUM_APPLAUSE` to the local [CC0 audience recording](debates/Audience.md) and run `node scripts/finishDebate.mjs <id> <master.wav> <score.json> <output-prefix>`. The [mix script](../scripts/finishDebate.mjs) uses the two recorded welcomes and invitation to speak as time marks. It inserts two different passages of recorded applause, raises the mix by 5.5 dB with a lookahead limiter and writes a new MP3 and matching JSON. It retimes the chapter starts, separates the captions around the welcomes and keeps mouth motion silent through the applause. Check the script timestamps against the new score before publishing. The production build needs only the finished recording and performance data. Keep raw takes and service credentials private.

Verify changes from both rows. Check the curtain, speaker labels, captions, programme, chapter jumps, pause and replay. Stand during the opening exchange and walk to the other row. Check that speech continues, then pause and sit down again. The same words and time should remain on screen. Walk out through the doors during playback and check for silence in the lobby.
