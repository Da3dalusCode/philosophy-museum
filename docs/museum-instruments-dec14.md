# Three working exhibits

December 14, 2026 · Local development · Galleries 14 and 21

Open **Tours → Working exhibits** to visit independently. Use **X** or the visible button to pause, resume, reveal the result or replay. **E** opens the associated catalogue entry. Reduced motion offers a sequence of deliberate stills. A solo visit holds indefinitely at the question. Mira’s tours also have automatic cues.

## What to watch

* **Berkeley · The red door** sits on the left of the historic photograph. The moving door doubles its distance from the brass eye, so the projection on the ivory rule halves in height. A smaller door then rises between those same rays at half the distance. What lets someone tell how far to reach? The distinction between projection and learned perception follows [Berkeley’s Essay, §§2–3, 12–13, 45, 54–56 and 64](https://www.gutenberg.org/files/4722/4722-h/4722-h.htm). The miniature is an original museum demonstration. The [existing photograph](https://commons.wikimedia.org/wiki/File:Perspektive_Zeichenger%C3%A4t.jpg) shows a perspective instrument by [Jobst Bürgi](https://www.deutsche-biographie.de/sfz6379.html), long before Berkeley.
* **Hume · The hidden collision** brings the billiard table out of the painting. Two contacts teach the eye a pattern. The brass shutter conceals the third. A fourth lets you watch the exchange in the open. The question comes from [Hume’s Enquiry IV](https://davidhume.org/texts/e/4) and [VII](https://davidhume.org/texts/e/7). What does repeated observation add to a single impact?
* **Husserl · The missing note** gives the bells pitch order and the lamps time order. Fading lamps preserve a trace of the phrase. The last hammer hangs in the air on the repeat. The phrase was written for this demonstration, independently of Beethoven’s manuscript beside it. See [Husserl on retention and anticipation](https://plato.stanford.edu/entries/husserl/#TimeSelfCons). Use **B** to hear just the bells in a silent crowd. After the phrase, press **1–6** or touch the bells. Empty & quiet keeps the light sequence and suppresses sound.

## Maintenance and evidence

The first tour moves toward the projection at 4.65 seconds. The door mechanism starts at 7.30 seconds and reveals the second door at 15.13. Hume’s third contact lands at 11.43. Husserl’s first bell sounds at 1.80 and the withheld bell at 12.75. Replay resets the local mechanism. A paused tour, question or modal suspends its clock.

The models use vertex colours and the museum’s existing surface shader. Contact shadows, the woven rug and the painted backcloth need no image downloads. Hume’s frame and table share a single obstacle. The other two fit inside the wall clearance. The cabinet geometry is split by moving assembly. Only the carillon’s lamp and collar colours change on each strike.

Run `node scripts/validateMuseumInstruments.mjs` after changing poses, dimensions or timing. It checks the projected endpoints in seven viewport shapes, swept clearances, sight-line ratios, shutter cover and reveal, all twelve attacks, pause and release. A cloth ray caught a wood layer protruding five millimetres above the baize despite passing collision checks. Keep the visual test as well.

The local production preview passed those checks plus the welcome, visitor route and atrium validations. Muted Chrome recorded the final guide bell at about 12.74 seconds. Native Firefox 162 covered Shift movement away and back, turning out and back, replay controls, six bell clicks and reading. Audio verification counted scheduled oscillator starts under output mute. The audible balance with speech remains a listening check.

In short Firefox captures, the first direct Berkeley arrival included a 167 ms browser frame interval on repeat testing and 317 ms with local checks running concurrently. The matched turn back peaked at 33 ms. These are browser animation-frame samples during loading, with no attribution to a specific draw. Chrome’s simulated iPhone 13 registered all six separate taps after the twelve-note performance.
