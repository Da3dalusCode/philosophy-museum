# Maintaining Philosophy Atlas

Use the repository root containing `package.json`, `src` and `public`. The [implementation history](development-history.md) describes the current version. The [project guide](../AGENTS.md), [standards](standards/README.md), [accepted decisions](decisions/README.md) and [validation matrix](standards/validation-matrix.md) govern changes. Review [third-party materials](standards/third-party-materials.md) before adoption or substantial integration.

## Build and check

Use Node.js 22 and npm. Run `npm ci`, then `npm run dev`. Open the printed `/philosophy-museum/` URL. Use `#/museum` for the museum and `?first-walk&tours#/museum` for the tour menu. Run `npm run build` and `npm run preview` to test `dist`. The app loads from local files. Previous builds, recordings in progress and browser test profiles are unnecessary.

The [Pages workflow](../.github/workflows/deploy.yml) lists the release checks in execution order. For tours, run `npm run test:museum-visits` or `npm run test:museum-visits -- --decode --timings` with FFmpeg. Check the cast with `node scripts/validateMuseumPeople.mjs` and `node scripts/validateMuseumEscortCast.mjs`. Use the [tour rehearsal guide](museum-tour-production.md) for visual and playback checks.

For debates, see the [Grand Auditorium guide](grand-auditorium-production.md) for the stage and playback checks. The [season index](debates/README.md) links the scripts and source notes for every performance.

## Publishing credits

The [project license](../LICENSE), [supplementary notices](../licenses/), local media records and licenses from Vite’s production bundle supply the [published credits](../public/credits/). After a change to those sources, run `npm run compile:credits`, review the diff and commit the updated text files. The production build checks the copies in `dist/credits/` against the bundle and source records.

Review embedded software in [bundled-code.txt](../licenses/bundled-code.txt) when upgrading Three.js, React Three Fiber, Vite or Rolldown. The [Fiber license](../licenses/react-three-fiber-9.6.1.txt) comes from the [matching source tag](https://github.com/pmndrs/react-three-fiber/blob/v9.6.1/LICENSE). Check [media notices](../licenses/media.txt) when changing icons, sounds, models or detail views. Generating credits does not establish permission to use a work.

## Source map

| Area | Start here |
| --- | --- |
| Atlas | [Components](../src/components), [collection and routes](../src/data), [shared types](../src/types), [styles](../src/styles/global.css) |
| Museum | [Visitor controls and scene](../src/components/MuseumGallery/MuseumPage.tsx), [masterplan](museum-masterplan/README.md), [public route](../src/data/museum/museumPublicRoute.ts), [rendering](museum-rendering-field-guide.md), [resident geometry](museum-structural-residency.md) |
| Tours | [Anna and the group](museum-guided-visits.md), [scripts and timing](museum-long-voice.md), [recording maintenance](museum-voice-production.md), [listening room](museum-docent-voice.md) |
| Working exhibits | [Zeno](museum-zeno-mechanism.md), [ship of Theseus](museum-shipyard.md), [bronze](museum-one-bronze.md), [Nyāya](museum-over-the-ridge.md), [mechanisms](museum-instruments-dec14.md), [Hume and Husserl](museum-instruments-dec15.md) |
| Media | [Exhibit registry](../src/data/museum/museumAssets.ts), [images](../public/assets/museum), [local figures, motion and audio](../src/assets/museum), [asset records](museum-asset-provenance.md) |
| Editorial | [Roadmap](content-roadmap.md), [data model](editorial/editorial-model.md), [depth](editorial/article-depth-inventory.md), [review coverage](editorial/editorial-coverage-report.md), [primary](editorial/exhibit-review-ledger.md) and [supplemental](editorial/supplemental-exhibit-review-ledger.md) ledgers |

The lighting validator reads `artifacts/museum-lighting-rollout/phase-1/installation-manifest.json`. Review images in `visual-validation` support the editorial ledgers.

The Museum contains 26 galleries, 105 rooms and 192 primary exhibits, with **411/411 supplemental exhibits reviewed with zero backlog** and **603/603 current Museum stops interpreted**. These internal, AI-assisted editorial review states do not constitute independent academic or peer review.
