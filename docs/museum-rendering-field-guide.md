# Museum rendering field guide

Working notes for visual changes. The [standards](./standards/README.md), [building decision](./decisions/0001-museum-structure.md) and executable checks govern releases.

## Start from a reproducible walk

1. Save the unmodified **local** production build, including uncommitted assets. A published version can be a useful extra control. It may lack the most recent performance fixes. Build a candidate into a different output directory and use the same base path, camera poses, speed, initial scale and atmosphere. Use a clean browser profile for cold start. Keep timing runs separate from screenshots, recording and GPU diagnostics.
2. On this machine the owner usually holds Shift in Firefox. Confirm movement near 9 m/s on an unobstructed straight leg. Walk under the dome in both directions, through 01 and 02, turn into the long corridor toward 11, then cross the doors of 06 and 07. Reverse, revisit, and enter both side doors. For a new destination, start outside its loading range and repeat from both sides. Compare Chrome on the same hardware. A narrow desktop viewport tests layout only.
3. Record first populated view, time to control, median, p95, count over 50 ms, worst interval and **where** it occurred. Separate moving from stationary cost, record the actual drawing buffer and check that full detail returns after stopping. Repeat noisy results. Compare default visitors, Visitors + sound with output muted, and Empty & quiet. Inspect the same view paused, reading, on the map, in reduced motion and facing a blank wall.
4. Compare pixels as well as counters. From 12 m out, 6 m, on the seam and inside, check the distant wall, actual pictures, plaques, signs, feet, shadows and floor. Look sideways, double back and visit the unmarked side bays. The December 12 waiting-image count was zero while a whole gallery was absent. An asset that was never requested cannot show up as pending.

## Diagnose the expensive frame

| Symptom | First comparison | Evidence and next action |
| --- | --- | --- |
| A stall at the same doorway with an empty museum | Record the frame where the previous room releases materials. Compare program count, compilation capability and a graphics trace. | In the Forum approach, the last owners of three programs disappeared before the next room used them. Keeping detached material descriptors available reduced one matched Firefox approach from 347 to 43 ms. Inspect [render preparation](../src/components/MuseumGallery/MuseumRenderPreparation.tsx) before changing art or removing people. |
| Stutters even in the open entrance | Compare camera motion with shader preparation, light counts and buffer dimensions. | On the tested Firefox renderer, speculative linking while moving and changing light counts were expensive. Preserve the zero-intensity kiosk light and capability-based scheduling. The tested Chrome renderer supports parallel compilation. Measure each. |
| Faster frame times but less readable art | Record resolution changes alongside timing and compare full-size stills after stopping. | Temporary scaling during slow movement can conceal a regression. Compare how often it engages and how long it takes to recover. |
| Jerky second visit | Inspect requests, model parsing, buffer uploads and object disposal per crossing. | Reusing detached rigs eliminated five repeated downloads on a matched December 13 walk. Keeping every close texture would exhaust the budget. Separate reusable CPU work from active GPU ownership. |
| High idle cost | Check who requests the next frame, including visible neighbors and audio. | The dome pair can be seen from 01. A genuine blank wall is a different control. Use the [shared demand clock](../src/components/MuseumGallery/museumAtriumMotion.tsx) for visible motion. Check both offscreen and paused states. |
| Discontinuity with all art present | Compare lighting, surface normals, floor joins and structure ownership separately. | The Forum needed a separate floor-lighting correction after distant art was fixed. A better crossing time alone did not fix the seam. |

## Add physical detail efficiently

- Spend detail on silhouettes, contact, construction, local material response and readable lettering at actual viewing distances. Compare a frontal view with a grazing one. Use one-channel ink masks where the surface already supplies its color. Share static geometry and materials, and measure draw calls, texture bytes and triangles separately.
- Distinguish the 92 MiB decoded-texture admission threshold from the 96 MiB policy ceiling. Neither is a measurement of all GPU memory. Account for mipmaps, fallback images, skeleton textures, maps kept for returns, and both sides of a portal. Release hidden resources in the renderer **and** model the same lifetime in [the budget](../src/data/museum/museumTextureBudget.ts). Test the reverse view before declaring something hidden.
- Furnishings use local metres and a collision footprint. Walking characters use world coordinates. Convert through the owning node. Check approach paths to tables and exhibits from all sides, including visitors off the brass route. Inspect eye line, hand contact and shoe height in motion.
- A cache or visibility assumption can depend on this exact building. [Entrance visibility](../src/data/museum/museumEntranceVisibility.ts) ties the sightline proof to the plan hash and falls back to keeping the entrance when the proof is no longer valid.

## Visual regression checks

| Visitor experience | Implementation and a useful regression check |
| --- | --- |
| More people without a wall of downloads | [Opening people](../src/components/MuseumGallery/museumOpeningPeople.ts) requests just three visible figures and their two motion files. [The cast budget](../src/data/museum/museumPeopleBudget.ts) and [live scene](../src/components/MuseumGallery/MuseumPeople.tsx) share the list of reachable routes. Count the nearby figures across an open doorway, then check whether the close face maps retire after a turn. |
| Books without blocking the auditorium | Inspect the first view from the entrance, then the shelves at reading distance. The low film and games tables preserve a route through the room. Test E from each edge, save a book, and try a different table. The real test is whether the right section opens and the saved book is still there. |
| Readable exhibit arrivals | The old study points centered the image and cut off the top of 322 displays in a vertical field-of-view check. [Arrival framing](../src/components/MuseumGallery/museumExhibitArrival.ts) steps backward in increments up to 12 cm while testing clearance, then pitches toward the title in tight spaces. A temporary interaction target preserves E from farther away. Verify it releases when walking or turning. Portrait screens also need individual reviews for lateral cropping. |
| Working objects | [The demonstrations](../src/components/MuseumGallery/MuseumInstruments.tsx) reuse the museum clock. Approach from outside, watch the reveal, turn away, and revisit. Check reduced motion, pauses and silence separately. For the fin sculpture, move sideways. Rotating in place cannot reveal its second image. |
| Room sound | Keep both [reflection delays](../src/components/MuseumGallery/museumRoomSound.ts) fixed and change send levels. Changing a delay while a sound is playing bends the pitch. Check the same footfall in the entrance, a gallery and the Forum. Check that quiet mode never requests visitor audio. |
| A visible ending | Follow the inlay through Gallery 26. In a matched Chrome view the merged [Final Return](../src/components/MuseumGallery/MuseumFinalReturn.tsx) added one draw call and 27,360 triangles with no new texture or program. Check the approach through the doorway as well as the inside view. Verify the map home button preserves the saved gallery. The postcard counts distinct galleries during the current visit and only draws the print copy when downloaded. |

## Repeatable repository checks

Run the relevant [validation matrix](./standards/validation-matrix.md) and the [full Pages gate](../.github/workflows/deploy.yml) for release. Focused diagnostics include `node scripts/auditMuseumResidency.mjs`, its `--ordinary` control, `node scripts/auditMuseumVisibility.mjs`, `node scripts/validateMuseumAtrium.mjs`, `node scripts/validateMuseumVisitorRoutes.mjs` and `node scripts/validateMuseumPeople.mjs`. These check deterministic contracts. Use browser walks to verify the resulting experience.

Run `node scripts/validateMuseumWelcome.mjs` for arrival framing, book links and interactions. Run `node scripts/validateMuseumInstruments.mjs` for the working exhibits. Verify that a visitor can see the object at the instant the guide names it.

## Rebuilding baked lighting

Keep all three indexes, the binary files and `sharedWalls.json` together under `src/data/museum/lighting`. The selected collection uses 17 collection files, two Gallery 02 study files including the Gallery 01 wall owner, and seven base files. Only resident owners request their files. The earlier three-gallery vertex data loads only on its dedicated comparison route.

The following commands regenerate assets when the underlying lighting or geometry changes. They replace the corresponding checked-in packs. Run from the project root and review the resulting diff.

```sh
node scripts/bakeMuseumWallContact.mjs --museum --out artifacts/bake/base.json --evidence artifacts/bake/base
node scripts/packMuseumLighting.mjs artifacts/bake/base.json
node scripts/bakeMuseumWallContact.mjs --museum --study track --hall hellenistic-roman-ways --out artifacts/bake/track.json --evidence artifacts/bake/track
node scripts/bakeMuseumWallContact.mjs --museum --study daylight --hall hellenistic-roman-ways --out artifacts/bake/daylight.json --evidence artifacts/bake/daylight
node scripts/bakeMuseumWallContact.mjs --museum --study track --hall mediterranean-beginnings-classical --out artifacts/bake/adjacent-track.json --evidence artifacts/bake/adjacent-track
node scripts/bakeMuseumWallContact.mjs --museum --study daylight --hall mediterranean-beginnings-classical --out artifacts/bake/adjacent-daylight.json --evidence artifacts/bake/adjacent-daylight
node scripts/packMuseumLighting.mjs --studies artifacts/bake/track.json artifacts/bake/daylight.json artifacts/bake/adjacent-track.json artifacts/bake/adjacent-daylight.json
node scripts/bakeMuseumWallContact.mjs --museum --collection --out artifacts/bake/collection.json --evidence artifacts/bake/collection
node scripts/packMuseumLighting.mjs --collection artifacts/bake/collection.json
```

For each generated archive, run `node scripts/auditMuseumBakedLighting.mjs --input artifacts/bake/base.json --packed src/data/museum/lighting` with the matching input path, then run the focused checks above.
