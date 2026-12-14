# Walkable Museum · December 12, 2026 release

For the later inhabitants, working exhibits, bookshop, exhibit framing and Final Return, see the [Museum rendering field guide](./museum-rendering-field-guide.md). The evidence below describes the December 12 release.

Austin approved the walkthrough for publication. [GitHub Pages deployed](https://github.com/Da3dalusCode/philosophy-museum/actions/runs/48945029257) the [five Museum commits through `9008b0d`](https://github.com/Da3dalusCode/philosophy-museum/compare/0d85c10...9008b0d) from `main`. Start at the [Grand Entrance](https://da3daluscode.github.io/philosophy-museum/#/museum) or [Gallery 11 · Core Questions Forum](https://da3daluscode.github.io/philosophy-museum/#/museum/core-questions-forum). Earlier local studies used opt-in flags and temporary ports. Use the ordinary public route as the visual baseline.

## What shipped

- **Arrival and galleries.** The glazed entrance, centered reception bay, map kiosk and brass inlay lead into galleries with textured plaster, honed stone, ivory display tracks and two-way signs. Some galleries also use luminous ceiling panels.
- **Central corridor and turns.** Lanterns, wood trim, wall reliefs and doorway signs finish the connecting spaces. The [crosscut rules](../src/data/museum/museumCrosscut.ts) open the sightline through six full-width connections while keeping the side-door headers. The [passage structure](../src/components/MuseumGallery/MuseumBuildingArchitecture.tsx) keeps both faces of the suspended Forum signs visible even when the gallery content unloads. [Light spill](../src/components/MuseumGallery/MuseumForumSpill.tsx) softens both approaches to Gallery 11.
- **Startup.** [Guided walks](../src/data/museum/canonicalMuseumHalls.ts) skip distant obstacles once per segment and retain the 5 cm clearance samples for nearby obstacles. The 26-gallery, 105-room [Continuous Enfilade](./decisions/0001-museum-structure.md) and visitor route are unchanged.

## Release evidence

The full Pages workflow passed on Node 22. The Museum audit passed 57 groups, including 574 crossing trajectories across 43 physical seams. The production bundle met its initial size budgets and included all 47 lighting packs. After publication, the entrance and Forum rendered in a browser without console errors. The public entry script, Museum page, hall architecture and both Forum lighting files matched the clean local build byte for byte.

The same data initialization check took **919 ms** on GitHub, **2,248 and 2,069 ms** on local Node 22, and **1,878 ms** on local Node 26. The limit remains 2,000 ms. [The audit](../scripts/auditMuseum.mjs) times encoding and importing the bundled Museum data in Node. Measure the time until a visitor can walk separately in a browser.

## Reproducing the release

The public entry is `/philosophy-museum/#/museum`. A normal visit uses the glazed atrium, the brass floor route, two-way gallery signs, track lighting and per-room finishes throughout the 26 galleries. Direct gallery links use the same renderer. The app remains a static site. No runtime service or manual lighting bake is needed to build it.

For a local production preview, use Node 22 and run `npm ci`, `npm run build`, `npm run report:bundle`, then `npm run preview`. Append `#/museum` to the printed base URL. To compare the previous renderer, open `/philosophy-museum/?museumProof=legacy#/museum` in a fresh page. The physical entrance layout is resolved at module load. Use `?museumProof=coherent&museumLamps=original` for the earlier lighting study.

## Performance and verification

The same Canvas survives physical crossings. The active hall has priority, then the approached doorway and finally a recent hall if it fits. Never count a hidden installation as free. The 92 MiB admission threshold and 96 MiB policy ceiling apply to modeled decoded textures. Browser memory, transient image decoding, render targets and driver allocations are additional costs.

Visibility checks can try a previously successful blocking wall first. Each rejection still requires the current camera and all four projected edge tests. The display and frame caches store bounded CPU geometry templates. Every installed display owns its own geometry, finish, lighting atlas and disposal. The text cache holds at most 96 layouts and no canvases.

Run the [Pages checks](../.github/workflows/deploy.yml) before publishing. The bundle report checks the packed files against the production output, including files that would otherwise silently fall back to base lighting. The following focused checks cover the renderer.

| Area | Commands |
| --- | --- |
| Doorways and texture costs | `node scripts/auditMuseumResidency.mjs` and `node scripts/auditMuseumResidency.mjs --ordinary` for the legacy comparison |
| Visibility, media and frame construction | `node scripts/auditMuseumVisibility.mjs`, `node scripts/auditMuseumSceneImages.mjs`, `node scripts/auditMuseumFrameAssembly.mjs --timing` |
| Atrium, signs and route | `node scripts/validateMuseumAtrium.mjs`, `node scripts/validateMuseumGallerySigns.mjs`, `node scripts/auditMuseumRouteInlay.mjs`, `node scripts/auditMuseumWayfinding.mjs` |
| Light coverage and installation meshes | `node scripts/validateMuseumFixtureOptics.mjs`, `node scripts/validateMuseumCollectionTracks.mjs`, `node scripts/auditMuseumLightingCollection.mjs`, `node scripts/auditMuseumLightingStudies.mjs`, `node scripts/auditMuseumInstallationLighting.mjs` |

In a browser, walk into Galleries 01, 02, 11 and 21, reverse through the same doorway and return. Check the crosscut in Gallery 11, the Gallery 02–03 connector, the physical map, and both kinds of exhibit. Compare the frame interval at the gallery crossing separately from ordinary walking. Test a failed lighting request on an isolated preview. The gallery must remain accessible. A narrow desktop viewport exercises layout only. Validate sustained performance on real mobile hardware separately.

### Local browser results before the final corridor and Forum changes

The comparison used the prior atrium preview with collection lighting enabled and the new production build without render options. Both used an Intel Iris Xe and a 1280 × 720 browser frame. The two runs reversed the order of the builds. Each value measures the interval between the last rendered frame outside the destination gallery and the first frame inside it. For Gallery 21 this is the end of the connector.

| Gallery | Previous build, ms | Checkpoint, ms |
| --- | --- | --- |
| 01 | 105.0, 73.9 | 116.8, 50.7 |
| 02 | 55.1, 53.8 | 48.2, 48.8 |
| 11 | 74.8, 68.2 | 47.5, 50.2 |
| 21 | 57.7, 112.6 | 53.5, 65.0 |

The median fell from 71.1 to 50.4 ms. A separate walk through each gallery, including backtracking and revisits, recorded 5,252 frame intervals. The median was 16.7 ms, the 95th percentile was 17.4 ms and 13 intervals exceeded 50 ms. These are short local runs with real rendering, controlled input and pointer lock and fullscreen disabled. Network delays and other devices can produce different results.

## Rebuilding the lighting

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

## Where to resume

- **Performance.** For a fresh baseline, record a cold visit through the entrance, walk the Gallery 02–03 connector and cross both Forum thresholds in both directions. Track time to first movement, frame intervals during crossings and texture residency on return. Repeat on a physical phone before making mobile performance claims. The desktop figures above describe an earlier build from the same day.

- **Gallery 01 north exit.** The separate `node scripts/auditGallery01Placement.mjs` check flags the Republic and Cave plinths. Each extends 28.5 cm into the reserved landing. The walking path stays clear. The lights aim at the plinth centers. One candidate fix is to move both centers outward by 46 cm to ±5.885 m, adjust the lights, then verify the adjacent wall lighting in Galleries 01 and 02. Keep the clearance check intact.

### Auditorium concept

Austin's idea is to choose two philosophers or philosophical traditions at an interactive sign outside the auditorium, then walk in and hear two independently AI-driven speakers debate with distinct voices. Today [the doors to the right of reception](../src/components/MuseumGallery/MuseumAtriumReception.tsx) are closed. There is no playable room, map destination, debate engine or speech service.

One possible first experiment is a short scripted exchange with a transcript and replay controls, clearly labeled as a dramatization. That would let Austin judge the pacing and educational value before choosing a voice or model provider. Changing the floor plan would require Austin to reopen [the building decision](./decisions/0001-museum-structure.md). Live generation, speech services, costs and credential handling remain open design questions for the static, local-first site.
