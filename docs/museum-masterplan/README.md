# Philosophy Atlas Museum masterplan

**Status:** the 26-gallery intellectual program and the dimensioned single-level **Continuous Enfilade** are implemented together. [Accepted Decision 0001](../decisions/0001-museum-structure.md) locks the Continuous Enfilade as the permanent physical architecture unless the owner explicitly opens a new architecture redesign; the earlier Ring is superseded planning history. The production runtime contains all 26 galleries curated/open, all 105 named rooms, and two closed expansion reserves. Its live directory contains 192 primary exhibits and 411 supplemental/context installations, for 603 interpreted stops. The halls expose 261 primary-record capacity with 69 reserve slots. Compatibility routing retains all 48 carried legacy exhibit routes with no displaced-record handoff.

## Program and building

- [Classification](classification-principles.md), [program](recommended-program.md), [difficult placements](difficult-placements.md), [philosopher assignments](philosopher-assignments.csv) and [branch assignments](branch-assignments.csv) describe the 10 wings and primary homes.
- [Hall program](hall-program.json), [control plan](single-level-building-plan.md), [geometry](single-level-building-plan.json) and [dimensioned drawing](diagrams/continuous-enfilade-single-level.svg) specify the building. The nine Forum routes share four physical bays. This accounts for 105 named spaces across 100 physical cells.
- [Wall standard](exhibit-wall-standard.md), [implementation lessons](implementation-lessons.md) and [change control](migration-plan.md) cover placement, wayfinding, collision, visibility and regression checks.

## Working with the plan

The [compiled manifest](../../src/data/museum/museumContinuousEnfiladeManifest.json) supplies the through-route. [Public numbers](../../src/data/museum/museumPublicRoute.ts) follow that route. Stable hall IDs preserve saved visits and links. The validator also reads `building-manifest.example.json` and earlier compatibility data.

Run `npm run check:museum-building`, `npm run validate:museum-masterplan` and `npm run validate:museum-building-plan`. Use `npm run compile:museum-building` only to regenerate the manifest after an authorized plan change.

## Research and accessibility anchors

The classification review uses original summaries and stable scholarly references rather than copied passages. Especially important checks include the Stanford Encyclopedia of Philosophy entries on [Dharmakīrti](https://plato.stanford.edu/entries/dharmakiirti/), [Indian epistemology](https://plato.stanford.edu/entries/epistemology-india/), [Greek sources in Arabic and Islamic philosophy](https://plato.stanford.edu/entries/arabic-islamic-greek/), [Arabic and Islamic influence on the Latin West](https://plato.stanford.edu/entries/arabic-islamic-influence/), [Camus](https://plato.stanford.edu/entries/camus/), [Foucault](https://plato.stanford.edu/entries/foucault/), [Wittgenstein](https://plato.stanford.edu/entries/wittgenstein/), and [Kant](https://plato.stanford.edu/entries/kant/).

The template contract treats accessibility as geometry, not decoration. Detailed design should be checked against the [U.S. Access Board ADA Standards](https://www.access-board.gov/ada/) and the Smithsonian’s [Accessible Exhibition Design Guidelines](https://www.sifacilities.si.edu/sites/default/files/Files/Accessibility/accessible-exhibition-design1.pdf), with project targets that exceed bare minimum circulation where practical.
