# Museum structural residency

## Permanent world, lazy content

All 26 canonical halls now keep their authored low-cost physical truth mounted:

- floors, ceilings, perimeter walls, partitions, doorway jambs, and lintels;
- template interfaces, with exactly one owner at every shared threshold;
- tracks and fixture bodies;
- benches and other low-cost furnishings;
- primary-installation plinths and backing silhouettes; and
- sign bodies.

High-resolution exhibit media, interpretation faces, supplemental
installations, interaction meshes, generated sign faces, and exhibit
spotlights remain lazy. The two visually approved pilot halls retain their
generated sign faces in the permanent layer; the other 24 halls mount those
faces only while their content is resident.

The [runtime](../src/components/MuseumGallery/museumRuntime.ts) selects content for the active gallery and nearby approaches. It can prepare an approach before the six-metre threshold. The [texture budget](../src/data/museum/museumTextureBudget.ts) limits optional admissions at 92 MiB within the 96 MiB policy. Check actual first entry, turn and return views alongside the [rendering diagnostics](museum-rendering-field-guide.md).

## Ownership and geometry

`museumStructuralResidency.ts` defines the permanent/resident mount policy.
`MuseumPermanentHallStructure.tsx` renders the permanent world outside lazy
hall registration. `CanonicalMuseumHallScene.tsx` supplies only the lazy
complement, so no resident subtree can draw a second shell.

Permanent wall and portal ownership follows physical building-manifest order,
not configurable activation order. `museumWallGeometry.ts` is the shared
production and audit implementation for transformed wall planes, subtraction,
overlap measurement, and fragment reconstruction. It respects arbitrary
rotation and render overrides while preserving collision geometry.

The compiled production plan covers 105 named program rooms or zones through
100 physical spatial cells and all 39 hall-touching physical connections. The
Core Questions Forum's nine semantic routes share four physical question bays;
every other gallery keeps a one-to-one room/zone-to-cell mapping. Automated probes verify open apertures,
single-owner jambs and lintels, one threshold owner, and closure of all 64
inactive hall slots. Pairwise world-plane checks reject coplanar duplicates.

## Automated guardrails

The Museum audits cover:

- exact 26-hall structural membership and the two-hall permanent sign-face
  exception;
- invariant structure across every active and directed-approach residency
  state;
- zero permanent media ownership and zero resident duplicate shells;
- physical-order ownership at every shared wall and portal;
- all hall-touching apertures, jambs, lintels, and thresholds;
- all inactive portal closures and all authored-wall coverage;
- preservation of special baffles, crosscuts, and render-only lintels;
- decoded-texture admission under 96 MiB; and
- a Vite module-graph check that excludes canonical content scenes,
  supplemental renderers, and scene media from the permanent closure.
