# Museum asset provenance

The current inventory comes from `src/data/museum/museumAssets.ts` and `npm run audit:museum-assets`.

The current Museum registry contains **661 provenance records** and **1,322 committed local WebP derivatives**, with scene and panel variants for every registered source object. The complete 26-gallery Museum records **411/411 supplemental exhibits reviewed with zero backlog** and **603/603 current Museum stops interpreted**—192 primary exhibits plus 411 supplemental/context exhibits—and resolves **619 live media placements**. The authoritative on-disk census contains **12 preparation manifests**, **646 unique manifest assets**, and **1,292 exact derivative hash locks**.

Typed records are assembled by `src/data/museum/museumAssets.ts` from the Ancient, modern, expansion, canonical, and gallery-specific registries. They preserve titles, creators, object dates, institutions, exact source pages, rights terms, attribution, transformation notices, dimensions, alt text, captions, focal points, and likeness cautions.

Human review establishes provenance and interpretive suitability. These are internal, AI-assisted editorial review states, not independent fact-checking or independent academic or peer review. The deterministic audit verifies committed records and files without pretending to re-verify remote collection metadata.

## Curatorial and technical policy

- Runtime media is local and Vite-base-aware; the Museum never hotlinks source images.
- Scene derivatives have a maximum dimension of 640 px. Panel derivatives have a maximum dimension of 1280 px and load with the selected exhibit.
- Portraits are labeled as lifetime, posthumous, attributed, copied, imagined, or uncertain. A face never substitutes for historical evidence.
- Where practical, a philosopher exhibit pairs an identity or contextual anchor with a primary text, manuscript, document, or other material witness.
- Public-domain and CC0 sources are preferred. Follow the [third-party adoption standard](./standards/third-party-materials.md) before integrating any new material.
- Downloaded originals are not committed. Exact source pages, selected download URLs, derivative dimensions, byte counts, and hashes are retained in the relevant preparation manifests.
- Repository-held generation-derived media is identified as a “repository-pinned display derivative,” with the raw generation-output status disclosed as unknown; the Levinas installation is separately identified as a repository source-art input. No record claims that an original image or illustration was retained. Immutable repository references and exact local hashes protect the installed bytes, and mutable branch URLs fail the asset audit.

## Current registry and lock pipeline

The asset registry composes gallery-specific typed records while preparation scripts under `scripts/` verify the managed source sets. Those sets include the modern and Mediterranean foundations, the Gallery 12 supplemental lock, successor galleries, Galleries 13 and 16, Galleries 17 and 18, paired later-gallery releases, and the Gallery 25 and 26 releases. The audit enumerates all matching manifest files rather than trusting a prose list; the current 12-manifest census accounts for **646 unique assets** and **1,292 exact hash locks**.

Preparation scripts download originals only into temporary workspaces, apply orientation and bounded resizing, write optimized WebP candidates, and compare generated files with the committed lock metadata. `--refresh-locks` is an explicit curatorial operation; ordinary verification must not silently rewrite the corpus.

Runtime media is served from `public/assets/museum/` through Vite-base-aware paths. Source pages remain metadata links for attribution and review; the 3D scene never hotlinks the remote originals.

## Current Gallery 01 · corrected visual-curation source set

Gallery 01 gives every exhibit a reviewed, provenance-backed image. The corrected set favors visually legible works with real interpretive value while labeling later portraits and reception scenes honestly; none is presented as an authenticated ancient likeness.

| Exhibit | Local source object | Essential caveat |
| --- | --- | --- |
| Ancient Greek Philosophy | Modern map of Archaic Greek settlement networks | A schematic geographic orientation, not an ancient map or fixed cultural border. |
| Thales | 1553 portrait from Rouillé’s *Promptuarii Iconum Insigniorum* | A Renaissance conventional portrait, produced roughly two millennia after Thales. |
| Anaximander | Modern reconstruction of the lost world map | Hypothetical reconstruction assembled from later reports, not Anaximander’s drawing. |
| Anaximenes | Later conventional portrait in the Bibliothèque nationale de France | No authenticated likeness survives; the print records later reception. |
| Pythagoras | Raphael’s Pythagoras with ratio tablet | Renaissance reception art and an imagined figure, not a portrait or classroom record. |
| Philolaus | 1492 woodcut of Pythagoras and Philolaus with musical pipes | A Renaissance reception scene, not an ancient experiment or likeness. |
| Parmenides | Figure traditionally identified in Raphael’s *School of Athens* | The identification is conventional and disputed; the figure is imagined. |
| Zeno of Elea | Bernard Picart’s 1699 portrait print | A much later conventional portrait, not an authenticated likeness. |
| Leucippus | Luca Giordano’s 1652–1653 painting | Baroque reception portraiture, not evidence for Leucippus’s appearance. |
| Democritus | Velázquez’s *Democritus* | A Baroque interpretation of the “laughing philosopher” tradition. |
| Heraclitus | Eighteenth-century Venetian bust in the V&A | A later traditional representation, not an ancient portrait. |
| Empedocles | René Boyvin’s sixteenth-century Etna print | Visualizes a legendary death story rather than a documented event. |
| Anaxagoras | Jusepe de Ribera’s 1636 painting | A Baroque imagined philosopher portrait. |
| Protagoras | Jusepe de Ribera’s 1637 painting | A Baroque imagined philosopher portrait, not a likeness made from life. |
| Prodicus of Ceos | Thomas Sully’s 1819 *Choice of Hercules* | Later reception of the ethical allegory attributed to Prodicus, not an ancient scene or likeness. |
| Hippias of Elis | Greek bronze strigil, 5th–4th century BCE | A contemporary example of an object class named in Plato’s Olympia account, not Hippias’s own property. |
| Gorgias | 1818 illustration from *Biografia degli Uomini Illustri della Sicilia* | Records later Sicilian commemoration, not Gorgias’s appearance. |
| Platonism | Roman mosaic conventionally called Plato’s Academy | A later reception image with a conventional identification, not a literal view of the Academy. |
| Aristotelianism | Persian manuscript image of Aristotle teaching | A long afterlife of Aristotle in Persianate visual culture, not his historical classroom. |

## Rights categories represented

- Public Domain Mark 1.0 and collection-specific public-domain determinations
- CC0 1.0 public-domain dedication
- CC BY 2.0, 3.0, and 4.0
- CC BY-SA 2.0, 3.0, and 4.0
- Commons public-domain templates for anonymous European works, Portugal, and U.S. press material

Run `npm run audit:museum-assets` to compute and verify the current **661 records**, **1,322 local derivatives**, **1,292 exact hash locks across 12 manifests and 646 unique manifest assets**, **619 live media placements**, and media resolution across all **603/603 current interpreted stops**. The audit also checks local path safety and case, WebP dimensions, rights-kind and license-URL consistency, derivative notices, attribution, alt text, likeness classification, complete on-disk manifest coverage including Gallery 12, manifest-to-typed-record agreement, byte and SHA-256 locks, immutable generated-asset provenance, runtime hotlink prevention, visual-diversity rules, and unexpected missing or orphaned files. It performs no network requests.
