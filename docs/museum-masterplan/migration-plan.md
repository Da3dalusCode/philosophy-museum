# Continuous Enfilade change control

## Current production contract

The taxonomy, permanent programs, exact-once assignments, compatibility rules, and [Continuous Enfilade control geometry](./single-level-building-plan.json) are locked in production. Do not add or move a gallery, connector, shortcut, side doorway, entrance, or reserve outside the control plan. If later implementation discovers a measured conflict, amend and revalidate the control plan before changing runtime geometry.

## Migration invariants

Every implementation phase must preserve these rules:

1. **The map never leads construction.** It may show only geometry, doors, corridors, levels, and status present in the approved physical manifest. Closed reserves stay outside the visitor route.
2. **One connection has one source record.** Runtime directions, prefetch adjacency, collision openings, and map edges derive from that record.
3. **A philosophical record has one primary home.** A secondary appearance is a cross-reference, study-wall record, or deliberately reduced interpretation—not a duplicate anchor claiming a second primary home.
4. **Compatibility survives the building cutover.** Hall, room, and exhibit-qualified routes remain stable. The public directory, map, sessions, search, and guided routes resolve through stable IDs rather than old world coordinates.
5. **Construction and curatorial cutover are separate.** A target hall can be built and tested before an installation moves; an installation moves only after its target hall, route, interpretation, collision, and map state are live together.
6. **Accessibility is physical.** Fast travel does not excuse a blocked walking route, an unsafe landing, a color-only sign, or an inaccessible map.

## Construction and expansion triggers

| Decision | Required trigger |
| --- | --- |
| Open a reserved portal | target hall is content-complete; compatible doorway and corridor are built; both arrival poses are collision-safe; walking and fallback routes pass; residency/readiness pass; map and route status publish atomically |
| Move a current primary exhibit | its assigned primary hall is live and reviewed; the destination presentation is at least equivalent in depth and accessibility; any remaining source treatment is explicitly secondary |
| Convert a prototype shell to its successor title | every source exhibit has an approved live primary, explicitly secondary treatment, or compatibility handoff; no saved route or guided walk depends on the composite title without an alias |
| Commission a local wing-capacity review | assigned or approved projected records consume more than 85% of reviewed wing capacity, or a compressed tradition cannot be interpreted responsibly in reserve space |
| Add a hall inside an existing wing | the capacity review demonstrates a stable independent room program that cannot be handled by responsible tiering, rotation, or existing reserve space, and an accessible reserved connection is approved |
| Add a new wing | the content has a distinct cultural-historical or methodological setting spanning a stable multi-hall program, and placing it under an existing wing would be materially misleading |
| Build a full single-level expansion bay | the new program has stable IDs, one 56 × 28 m crosscut-fed reserve fits its reviewed template, the public threshold and accessible return route are approved, and the new room program cannot be absorbed responsibly within the approved 26 galleries |
| Compare a multi-level design | the circulation-only single-level prototype demonstrates an unacceptable footprint or walking problem and the owner requests a measured alternative; the comparison must include redundant lift/stair cores, level-aware maps, collision, sessions, fallback routes, and an explicit walking-distance benefit |

## Visitor-startup performance boundary

Scene residency and media budgets do not cover synchronous TypeScript module initialization. Canonical hall definitions, collision geometry, and guided routes therefore have a separate visitor-startup contract:

- do not run exhaustive authoring-time layout or circulation searches for every hall when the Museum route is imported;
- keep specialized route candidates scoped to the room template that needs them, and stop after the shortest collision-free candidate is found;
- precompute repeated collider bounds instead of rebuilding them at every sampled path point;
- keep canonical-data initialization below the audited 2,000 ms ceiling, and verify a cold production-browser Museum route before release;
- move any future search that cannot remain comfortably inside that ceiling to an authoring/build artifact or defer it to the active hall without changing route safety.

## Verification at every release

Before a phase is called complete:

- run the production build and the full Museum, asset, routing, integrity, content, and masterplan validations;
- run `npm run validate:museum-building-plan` and require runtime positions, portals, states, and route lengths to match the control JSON;
- run the canonical-data startup-budget audit and cold-load the production Museum route;
- validate every public connection in both directions and both expansion reserves as non-crossable;
- inspect collision, portal alignment, 4 × 4 m landings, 1.8–2 m routes, and turning pockets;
- verify direct routes, Back/Forward, directory travel, guided viewpoints, saved-session fallback, Pointer Lock release/resume, fullscreen continuity, and non-WebGL access;
- verify the map at 1920 × 1080 without scrolling and at narrow widths from every curated gallery, turn court, and crosscut intersection;
- compare the live hall, connection, and exhibit counts with the phase manifest;
- have a historical/cultural reviewer approve any primary-to-secondary change before it reaches production.

If browser automation is blocked by the Windows process sandbox, record that limitation, complete deterministic and direct handler checks, and perform the named manual walk before release. Browser-tool failure is not permission to ship a dead doorway or a fictional map edge.
