# The Long Argument

[Can we find meaning without God?](debates/the-long-argument/Script.md) brings Søren Kierkegaard and Friedrich Nietzsche to the Grand Auditorium for an imagined debate. Daniel Mercer, a fictional moderator, introduces them from offstage. The [reading companion](debates/the-long-argument/Sources.md) identifies quotations, translations, adaptations and dramatic inventions.

[Join row 9](https://da3daluscode.github.io/philosophy-museum/?debate=meaning&row=9#/museum) or [start in the front row](https://da3daluscode.github.io/philosophy-museum/?debate=meaning#/museum). Choose **Resume Visit** and press **E** or choose **Take seat**. The performance runs 22 minutes and 49 seconds.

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

The [seat](../src/components/MuseumGallery/auditorium/rehearsalSeat.ts) normally moves for 2.38 seconds and settles for another 0.68. [House state](../src/components/MuseumGallery/auditorium/useHouseCurtain.ts) waits for a settled visitor and two loaded performers, then raises the curtain. Only the fully open signal releases the [player](../src/components/MuseumGallery/auditorium/debatePlayback.ts). The audio element supplies time for speech, captions, gaze, hands and the listener's reactions. The direction of the current speaker relative to the camera drives a restrained stereo pan. Once the first seat settles, the curtain can finish rising even if the visitor stands. The same player serves both seats and the aisles. An explicit pause survives changing seats and opening museum menus. Leaving the auditorium releases the audio element and context.

## Recording and timing

All three voices are AI-generated with the OpenAI Realtime API using `gpt-realtime-2.1`. The roles use Ash for Kierkegaard, Cedar for Nietzsche and Verse for Mercer. The actors use the [museum models](../src/assets/museum/people/models/README.md) and [motion library](../src/assets/museum/people/motion/README.md). The [MP3](../src/assets/museum/voices/debates/meaning.mp3) and [timed performance](../src/data/museum/debates/meaning.json) ship together. Playback uses no external service.

The [edit list](../scripts/debates/the-long-argument.score.json) has one recording per turn. Each take occupies its speaker’s slot in the order K, N, M. Each row gives the text, source duration in seconds and gap after the turn. Pairs in `anchors` give a zero-based word index and its approximate time in the source. The assembler adjusts these positions for pauses and tempo, then moves caption breaks toward nearby gaps in speech. Mouth movements follow the amplitude of the final edit at 20 samples per second. The [direction sheet](../src/data/museum/debates/meaningDirections.ts) places gestures and listener reactions against phrases in those captions.

Use Node.js and FFmpeg to check the performance.

```sh
node scripts/checkSpokenDialogue.mjs --debate scripts/debates/the-long-argument.score.json
node scripts/validateDebatePlayback.mjs
node scripts/validateAuditoriumActors.mjs
node scripts/validateAuditoriumRehearsal.mjs
node scripts/validateMuseumAuditorium.mjs
```

The [assembler](../scripts/assembleDebate.mjs) takes the edit list, a directory of original WAV takes and an output prefix. The production build needs only the finished recording and performance data. Keep raw takes and service credentials private.

Verify changes from both rows. Check the curtain, speaker labels, captions, programme, chapter jumps, pause and replay. Stand during the opening exchange and walk to the other row. Check that speech continues, then pause and sit down again. The same words and time should remain on screen. Walk out through the doors during playback and check for silence in the lobby.
