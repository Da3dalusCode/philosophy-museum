# Maintaining recorded visits

The application plays local MP3s. Building, testing and visiting require no recording service. Anna uses Gleam, Jon uses Meridian and Kit uses Willow. The listening room uses Pearl for Ada, Vesper for Julian, Willow for Lena and Stone for Tom.

## Files that travel together

- Keep the [First Walk](museum-first-visit.md) and [Giants](museum-giants.md) scripts aligned with the [questions](../src/data/museum/museumLongVisitQuestions.json), [chapter introductions](../src/data/museum/museumLongVisitPickups.json), `src/assets/museum/voices/long-visits/` and [caption and mouth samples](../src/data/museum/museumLongVisitRecordings.ts).
- The [recording table](museum-long-voice.md) covers 96 First Walk and 52 Giants files. The speaker changes share a clock with the guide. Each direction uses seconds from the actual take. Pausing should hold the group, gestures and demonstration.
- In `src/components/MuseumGallery/guide/timing.json`, 146 entries are keyed by recording. The welcome `first-00` and walk `walk-first-01` use the opening performance, with a 40-second offset for the walk in `museumDocentMotion.ts`. Review lip motion on the speaking actor as well as the captions.
- The [listening room and earlier visits](museum-docent-voice.md) use the `listening`, `docent` and `asides` directories alongside `voices`. Keep the recording IDs stable.

## Checking an edit

Run `npm run test:museum-visits -- --decode --timings` with FFmpeg installed. For the other recordings use `node scripts/validateMuseumDocentAudio.mjs --decode`, `node scripts/validateMuseumWitnessAsides.mjs --decode` and `node scripts/validateMuseumListeningRoom.mjs`. Listen in context at the previous and following cues, then try pausing, skipping an approach and starting at the stop.
