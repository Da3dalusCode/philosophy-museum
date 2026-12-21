# The two long visits in the Philosophy Museum

[Guided visits](./museum-guided-visits.md) · [Voice and performance](./museum-long-voice.md) · 21 December 2026

| Join at reception | Floor guide, timing and scholarship | Continuous visit | Other ways in |
| --- | --- | --- | --- |
| [A First Walk Through Philosophy](./museum-first-visit.md) | [Galleries 01–04](./museum-first-visit-notes.md) | About 43 minutes, 28 stops in all sixteen rooms | Four gallery chapters, 28 individual starts |
| [The Giants of Philosophy](./museum-giants.md) | [Fifteen galleries](./museum-giants-notes.md) | About 49 minutes, 22 stops | Four chapters, 22 individual starts |

Both tours play narration locally from packaged MP3s. The [listening room and earlier visits](museum-docent-voice.md) use separate recordings.

## In the building

- Choose **Guided tours** at the entrance. Join at reception, a chapter or an individual stop. Select voice and captions or captions alone.
- First Walk follows the gold line through Galleries 01–04. Giants takes seven walks, from Confucius to Laozi, the Buddha to Nāgārjuna, Descartes to Spinoza, Kant to Rousseau, Schopenhauer to Kierkegaard, Kierkegaard to Nietzsche and Heidegger to Camus. The other fifteen arrivals go directly to the next gallery.
- **Q** previews a question. Press **Q** again for the recorded answer. **B** holds the group while the visitor explores other works in the room. Press **T** for chapters.
- Bookmarks store exhibit IDs. Each Giants stop can stand alone. First Walk restores a missing premise with a [brief introduction](../src/data/museum/museumLongVisitPickups.json) at fifteen selected starts.
- The voice clock drives gestures, captions and mechanisms. Pause holds the group and the guided demonstration. Other visitors remain independent. A detour keeps your place while you explore.

## Staging and sightlines

Listeners gather around the visitor with a clear view of Anna and the work. They follow her indications, look at details she names, then return their attention to the speaker. In a narrow bay, leave the aisle clear even if the group falls outside the frame. At Plato, compare the two listeners on the left in a wide view with the single listener visible on a phone.

Use **B** to visit a nearby work while the group waits. The [room check](../scripts/validateMuseumLongVisitRooms.mjs) tests each view against Anna and all eight listeners. Check the whole painting on a narrow screen as well, particularly the dogs around Diogenes during First Walk.

These are the opening marks in world metres, rounded to two decimals. Guests are the two speaking visitors. The [other listeners and walking paths](../src/data/museum/museumLongVisitPartyPaths.ts) use the same clock. A floor position gives X and Z. An aim also includes height. Visitor gives the position at 16∶9. The last column describes the 390 × 844 portrait view.

| Visit | Guide | Guests | Visitor | Aim at work | Portrait visitor |
| --- | --- | --- | --- | --- | --- |
| first-01 | 80.10, -60.30 | 80.67, -62.39 / 83.33, -62.58 | 82.00, -62.98 | 82.00, 1.71, -59.15 | 82.00, -63.00 |
| first-02 | 78.61, -78.17 | 80.70, -77.03 / 79.56, -77.41 | 79.94, -75.89 | 76.12, 2.05, -75.89 | 83.16, -75.89 |
| first-03 | 63.73, -59.92 | 66.01, -64.29 / 68.48, -62.58 | 66.20, -61.63 | 66.20, 1.71, -59.15 | 66.20, -63.00 |
| first-04 | 63.73, -59.92 | 66.01, -64.29 / 68.48, -62.58 | 64.68, -61.64 | 61.18, 1.74, -61.64 | 65.55, -61.64 |
| first-05 | 62.60, -79.70 | 63.17, -77.42 / 65.83, -77.42 | 64.50, -77.01 | 64.50, 1.71, -80.85 | 64.50, -77.00 |
| first-06 | 50.42, -77.78 | 52.89, -77.02 / 51.75, -77.21 | 51.94, -75.89 | 48.12, 2.05, -75.89 | 54.81, -75.89 |
| first-07 | 35.58, -58.85 | 37.29, -59.42 / 38.24, -62.46 | 36.53, -60.56 | 33.18, 1.83, -60.56 | 39.71, -60.56 |
| first-08 | 38.29, -79.24 | 38.29, -76.96 / 41.33, -76.96 | 40.00, -77.91 | 40.00, 1.84, -80.85 | 40.00, -75.40 |
| first-09 | 30.40, -76.40 | 27.12, -79.72 / 27.31, -78.58 | 28.26, -77.25 | 31.80, 2.09, -77.25 | 26.35, -77.25 |
| first-10 | 19.79, -79.29 | 17.51, -82.33 / 17.32, -79.67 | 18.46, -81.00 | 22.00, 2.09, -81.00 | 17.06, -81.00 |
| first-11 | 26.91, -62.92 | 26.91, -60.26 / 25.77, -60.83 | 30.00, -60.93 | 30.00, 2.12, -64.80 | 30.00, -59.34 |
| first-12 | 29.65, -59.00 | 26.91, -60.26 / 25.77, -60.83 | 28.00, -60.74 | 28.00, 2.09, -57.20 | 28.00, -62.65 |
| first-13 | 8.48, -62.66 | 10.38, -63.42 / 9.62, -62.47 | 11.38, -61.00 | 6.20, 2.09, -61.00 | 11.65, -61.00 |
| first-14 | 11.89, -60.46 | 10.38, -63.42 / 9.62, -62.47 | 10.26, -59.00 | 13.80, 2.09, -59.00 | 8.35, -59.00 |
| first-15 | 10.09, -70.84 | 6.86, -68.37 / 9.14, -67.99 | 8.00, -68.34 | 8.00, 2.12, -73.00 | 8.00, -67.98 |
| first-16 | -15.90, -79.63 | -16.27, -76.79 / -17.41, -76.79 | -14.33, -75.75 | -14.33, 2.16, -80.85 | -14.33, -74.15 |
| first-17 | -18.55, -77.74 | -16.27, -76.79 / -17.41, -76.79 | -17.45, -75.55 | -22.55, 2.16, -75.55 | -15.85, -75.55 |
| first-18 | -28.36, -62.55 | -30.26, -66.35 / -29.50, -63.12 | -30.34, -64.45 | -24.78, 2.16, -64.45 | -31.48, -64.45 |
| first-19 | -44.79, -81.08 | -46.50, -80.70 / -47.26, -77.66 | -45.93, -79.56 | -42.43, 2.14, -79.56 | -49.06, -79.39 |
| first-20 | -53.38, -77.98 | -53.95, -75.89 / -50.34, -75.70 | -51.67, -76.65 | -51.67, 2.12, -80.85 | -51.67, -74.52 |
| first-21 | -68.31, -77.98 | -67.93, -75.70 / -65.08, -75.89 | -66.60, -75.85 | -66.60, 2.12, -80.85 | -66.60, -74.52 |
| first-22 | -68.21, -66.16 | -65.55, -65.78 / -65.93, -63.12 | -66.88, -64.45 | -71.08, 2.12, -64.45 | -64.75, -64.45 |
| first-23 | -75.67, -62.55 | -77.95, -63.31 / -76.81, -63.12 | -77.19, -64.45 | -73.32, 2.12, -64.45 | -80.02, -64.45 |
| first-24 | -85.70, -81.18 | -89.31, -78.14 / -88.36, -77.38 | -86.84, -79.66 | -83.34, 2.11, -79.66 | -90.17, -79.66 |
| first-25 | -86.68, -66.54 | -89.15, -63.31 / -88.01, -63.12 | -88.39, -64.45 | -84.52, 2.12, -64.45 | -91.22, -64.45 |
| first-26 | -103.55, -62.33 | -100.51, -61.95 / -99.37, -61.95 | -102.22, -60.81 | -105.68, 1.88, -60.29 | -98.76, -60.66 |
| first-27 | -102.33, -77.45 | -99.86, -76.69 / -101.00, -76.88 | -100.81, -75.55 | -104.68, 2.12, -75.55 | -97.98, -75.55 |
| first-28 | -114.03, -62.55 | -112.89, -65.97 / -112.51, -63.12 | -112.51, -64.45 | -116.38, 2.12, -64.45 | -112.51, -64.45 |
| giants-01 | 36.12, -77.48 | 39.54, -73.47 / 42.26, -77.74 | 41.66, -75.42 | 34.15, 2.15, -75.42 | 41.84, -75.42 |
| giants-02 | -28.10, -40.65 | -28.03, -43.92 / -31.74, -43.91 | -30.00, -43.02 | -30.00, 1.84, -39.00 | -30.00, -44.14 |
| giants-03 | -17.84, -51.29 | -21.11, -50.53 / -21.04, -51.76 | -20.02, -53.00 | -16.00, 1.84, -53.00 | -21.14, -53.00 |
| giants-04 | 30.09, -79.14 | 25.55, -78.49 / 25.55, -76.01 | 27.41, -77.25 | 31.80, 2.09, -77.25 | 26.35, -77.25 |
| giants-05 | -62.36, -4.85 | -62.41, -8.32 / -58.68, -8.77 | -60.67, -8.55 | -60.67, 1.84, -3.15 | -60.67, -8.60 |
| giants-06 | -85.30, -50.17 | -81.23, -47.80 / -85.61, -47.56 | -83.40, -47.80 | -83.40, 2.12, -52.85 | -83.40, -46.52 |
| giants-07 | -74.33, -34.55 | -70.28, -39.02 / -71.65, -38.93 | -70.53, -36.45 | -76.68, 2.12, -36.45 | -69.98, -36.45 |
| giants-08 | 75.67, -34.55 | 80.11, -33.33 / 78.89, -33.16 | 80.33, -36.45 | 73.32, 2.12, -36.45 | 80.52, -36.45 |
| giants-09 | -112.03, -21.45 | -116.93, -19.06 / -114.71, -18.00 | -114.40, -19.55 | -108.45, 2.16, -19.55 | -115.15, -19.55 |
| giants-10 | -102.45, -10.16 | -98.69, -7.09 / -99.96, -6.59 | -100.27, -8.45 | -106.22, 2.16, -8.45 | -99.52, -8.45 |
| giants-11 | -102.90, 21.75 | -97.47, 20.82 / -99.93, 16.37 | -98.52, 19.66 | -105.03, 0.90, 19.52 | -97.21, 19.55 |
| giants-12 | -76.71, 24.26 | -73.14, 21.68 / -77.11, 21.65 | -75.00, 22.08 | -75.00, 2.12, 26.80 | -75.00, 21.34 |
| giants-13 | -87.70, 13.54 | -81.92, 16.41 / -83.29, 16.88 | -86.00, 15.72 | -86.00, 2.12, 11.00 | -86.00, 16.02 |
| giants-14 | -29.48, 17.41 | -24.42, 20.83 / -24.91, 17.48 | -24.04, 19.55 | -31.88, 2.16, 19.55 | -23.58, 19.55 |
| giants-15 | 42.49, 17.46 | 41.06, 21.82 / 40.60, 17.90 | 39.93, 19.55 | 45.88, 2.16, 19.55 | 39.18, 19.55 |
| giants-16 | 71.81, 22.40 | 67.99, 19.86 / 70.81, 16.94 | 70.33, 19.80 | 70.33, 2.12, 24.85 | 70.33, 18.52 |
| giants-17 | 94.67, 17.84 | 90.88, 22.02 / 89.89, 18.52 | 92.49, 19.55 | 97.21, 2.12, 19.55 | 90.52, 19.55 |
| giants-18 | 102.00, 17.84 | 103.33, 22.16 / 103.60, 17.35 | 105.27, 19.55 | 99.45, 2.12, 19.55 | 106.15, 19.55 |
| giants-19 | 35.44, 34.74 | 31.05, 34.04 / 32.30, 33.61 | 31.03, 36.45 | 37.98, 2.12, 36.45 | 30.99, 36.45 |
| giants-20 | -41.76, 45.84 | -44.28, 49.79 / -44.56, 45.65 | -45.17, 47.55 | -39.22, 2.12, 47.55 | -45.92, 47.55 |
| giants-21 | -23.51, 49.98 | -19.18, 46.56 / -20.87, 45.72 | -21.80, 47.80 | -21.80, 2.12, 52.85 | -21.80, 46.52 |
| giants-22 | 8.10, 59.55 | 12.24, 62.08 / 7.55, 61.95 | 10.00, 61.92 | 10.00, 2.12, 57.20 | 10.00, 62.66 |

### Direction and performance

Let the visitor stay with Anna and the work while she speaks. Reserve a change of view for a detail, a demonstration or someone taking a turn in the conversation. The [camera check](../scripts/checkVisitCamera.mjs) counts substantial turns and zooms in both tours. At each Giants stop, allow up to four changes and hold Anna and the complete work together for most of the talk. At Plato, check that both credits stay clear of the controls and captions as the view settles on the city.

Follow the named detail before the guide refers to it. At First Walk 02, hold the paired hands and books in focus through the explanation. Let a visitor turn to look elsewhere, then recover the subject without changing drawing resolution. At Giants 01, test the square, the original wider print and the return to the guide. On low-memory devices an unavailable detail leaves the complete scene print visible.

At Giants 03 the listeners face the empty space with the guide. At 10 watch her raise her own hand. At 11 the brass screen follows the numbered recording even when the visitor chooses silence. At 15 let the visitor at the mill finish her question before returning to the guide. At 22 leave time for the laundress and the final words.

## Production dependencies

- [Stop list](../src/data/museum/museumLongVisits.ts), [authored shots](../src/data/museum/museumGiantsStaging.ts), [walking paths](../src/data/museum/museumLongVisitPaths.ts) and [spoken cues](../src/data/museum/museumSpokenCue.ts).
- [Voice preparation](../src/components/MuseumGallery/museumDocentVoice.ts) retains at most one compressed upcoming track. An interrupted recording stays decoded during an answer. Missing audio falls back to the caption clock.
- Keep captions, gesture cues and mouth samples synchronized with the [recordings](museum-voice-production.md). Recheck the affected gallery and both neighboring transitions whenever the spoken words or timing change.

## Rehearsal

Make one uninterrupted run with audio and no skips. Record any place where a visitor must guess what the guide means. Review the actual image and sound before marking it checked. Sampled camera and motion checks cannot tell a doorway from a recess or recognize a mispronounced word.

Run a separate sequence with pause, resume, mute, answers, bookmarks, rapid skips during walks, free look, detours and a return. Repeat representative exhibits in portrait and with reduced motion. Measure frame intervals in a third pass with no captures or other graphics tasks. Compare the first arrival, a turn away, the return and doorway crossings at the same display size.

### Check the first few words

On the walks to Laozi, Nāgārjuna and Spinoza, take a picture when the guide names the exhibit, then a second when she describes its detail. Check what is visible past the partition at both instants. Repeat a direct start and a skipped approach with reduced motion. The next stop can be correct even when the walk showed the wrong object.

At Plato, open the stop from reception and leave the next doorway loaded. Look for the people around the fountain when the guide imagines walking into the houses. Compare the image with [the original city](../src/assets/museum/ideal-city-detail.md). Check that the high-resolution mesh is actually mounted and visible. Receiving the file over HTTP proves only that it was requested. A texture can lose its place when the adjacent gallery comes into memory.

At the Iron Rolling Mill, check the workers eating near the bottom edge with captions on. At the billiard table, check the red ball, then the returning white one. At Raphael, turn away during the close view of the hands. When you return, the camera should pick up the current subject, even if the guide is already talking about the books.

## Repeatable checks

Run the following from the repository root with the project dependencies installed. The first command checks both tours without rendering. The second also uses FFmpeg to decode every recording and prints the timeline. The third exercises the character rigs.

```text
npm run test:museum-visits
npm run test:museum-visits -- --decode --timings
node scripts/validateMuseumPeople.mjs
```
