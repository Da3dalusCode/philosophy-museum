# Current implementation and milestones

The repository root contains the application, including Anna’s [model](../src/assets/museum/guide/guide.glb) and [animation code](../src/components/MuseumGallery/guide/). See [Build and validation](README.md) for setup and testing.

| Date in 2026 | Milestone |
| --- | --- |
| June–August | Atlas chronology and profiles grew into a walkable museum. The [Continuous Enfilade](decisions/0001-museum-structure.md) fixed the visitor route and building. |
| September–December 12 | Gallery materials, lighting, the Forum, crosscuts and distant displays were refined. See the [rendering guide](museum-rendering-field-guide.md) for approach and return checks. |
| December 13–16 | Reception, visitors, working exhibits and recorded walks entered the main build through `588aa4a3`. |
| December 20 | Anna welcomes visitors at reception and leads both tours. The 22-stop Giants tour includes seven narrated walks and direct transfers between galleries. |
| December 20 | v1.1.1 adds a [license for personal and educational use](../LICENSE) and credits on the About page. Local checks verified all three links at desktop and mobile widths. The build compares the credits with 661 image records and 14 bundled packages. Reuse rights still depend on each source. <!-- Model family GPT-6 --> |
| December 21 | On `main`, Anna moves at the meeting point during self-guided visits. The [motion check](../scripts/testMuseumGuideMotion.mjs) covers her full loop and return from a tour. The entrance prioritizes people in view, though the first walk can still pause briefly. Matched views showed softer shadows on the face of the visitor in the white shirt. Brave restored mouse look after fast travel and closing exhibits. When a test simulated a browser refusal, one click on Resume Visit restored mouse look in place. <!-- Model family GPT-6 --> |

## Maintenance

The [tour menu](../src/data/museum/museumTourAvailability.ts) enables First Walk and Giants. Their narration, staging, motion and facial timing are local. Keep the scripts and recordings in sync. When reviewing later changes, check visibility past the group at departure, frame pacing during direct transfers and fine artwork in portrait views. A successful route check cannot show whether an exhibit was visible during the approach.

Use the [content roadmap](content-roadmap.md) for ongoing editorial work.
