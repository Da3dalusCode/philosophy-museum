# Visiting with the tour guide

Anna leads both tours with eight guests. Choose **Guided tours** at the entrance or open the programme with **T**. Choose narration and captions or captions alone. Each long visit has its own chapters and bookmark.

## Two introductions

- **[A First Walk Through Philosophy](./museum-first-visit.md)** takes about 43 minutes. Walk with the group through the sixteen rooms of Galleries 01–04. Follow the fresco’s sightlines, watch a shadow move and decide when you know the kiln is lit. [Floor guide and sources](./museum-first-visit-notes.md).
- **[The Giants of Philosophy](./museum-giants.md)** takes about 49 minutes. Walk seven short passages and travel directly between distant galleries. Test Plato’s rings, Avicenna’s floating person and Descartes’ doubt. Return to the billiard table in thought when you meet Kant. [Floor guide and sources](./museum-giants-notes.md).

Use **Ask** for a recorded answer at any of the 50 stops. **Room** offers neighboring works and keeps the group waiting. The book opens the full interpretation. [Staging, timing, chapter entries and checks](./museum-tour-production.md) · [Recording notes](./museum-long-voice.md).


## Navigation

Choose **Meet at reception** or open a chapter or individual stop. Press **P** to pause and resume, **N** to advance, **Q** to preview a question and **Q** again to ask it. Use **B** for nearby works, **G** to rejoin and **T** for the programme. A bookmark belongs to the current browser and site address.

## How the group works

[Tour availability](../src/data/museum/museumTourAvailability.ts) controls the two entries. [Visit definitions](../src/data/museum/museumLongVisits.ts), [directions](../src/data/museum/museumLongVisitDirections.ts) and [party paths](../src/data/museum/museumLongVisitPartyPaths.ts) coordinate each stop. [The session](../src/components/MuseumGallery/museumDocentSession.ts) manages playback and the [motion controller](../src/components/MuseumGallery/museumDocentMotion.ts) applies cues against the playing recording. Ambient visitors follow [their own routes](../src/data/museum/museumVisitorRoutes.ts) during a pause.

Anna's visible model is `src/assets/museum/guide/guide.glb`. [The model loader](../src/components/MuseumGallery/museumPersonModel.ts) retains a hidden driver skeleton. The [guide modules](../src/components/MuseumGallery/guide/) bind the visible rig, hands, stance, shoes, speech and gestures. `timing.json`, `reach.json` and `shade.json` belong with that model. The reception pass samples the face at higher resolution. Check the entrance, the turn toward the building model, departure and first exhibit at normal viewing distance.

[Visitor models](../src/assets/museum/people/models/README.md), [motion](../src/assets/museum/people/motion/README.md) and [ambient sound](../src/assets/museum/people/audio/README.md) are local. Working exhibits and audio plays have separate programme tabs. Older tour data remains available for saved places and regression checks.
