# Philosophy Atlas agent guide

## Project summary

Philosophy Atlas is a local-first Vite + React + TypeScript educational web app. It teaches philosophy through branches, schools, thinkers, historical timelines, relationships, comparisons, and guided learning paths.

The app has no backend, database, authentication, or runtime API requirement. All core content lives in local TypeScript data files under `src/data`. The static production site is deployed through the existing GitHub Pages workflow in `.github/workflows/deploy.yml` when `main` is updated.

## Core product goal

The product is not a generic encyclopedia and not a dashboard.

It should feel like an interactive museum/atlas of philosophical development:

* branches and schools emerge over time
* philosophers enter and redirect the conversation
* major works change the debate
* later traditions inherit, revive, oppose, or transform earlier ones
* users can explore both historical sequence and conceptual structure

The central visual metaphor is a dense interactive philosophy wall chart:

* time runs left to right
* school/branch bands persist across active periods
* philosopher markers sit near their lifetimes or active years
* major works appear as dated landmarks
* influence/development/reaction/overlap lines show relationships
* clicking items opens useful detail drawers

## Working project

Work from this repository root. Run `npm ci` and `npm run dev` here. Start with the [documentation map](docs/README.md) and [current implementation](docs/development-history.md). Anna guides both tours. The working application uses the files in `src` and `public` directly.

## Mandatory third-party review

Before adopting any external asset or dependency or doing substantial integration work, follow the [third-party standard](docs/standards/third-party-materials.md). Establish the original source, permission, modification and redistribution rights, public web and GitHub use, attribution and notices, restrictions, costs, other obligations and compatibility with the intended public release. **STOP** if attribution or a notice is required, restrictions or obligations apply, costs arise, or permission is unclear. Explain the impact and practical alternatives in plain language and obtain the owner's explicit acknowledgment before proceeding. A public or free download gives no assurance of permission.

## Mandatory standards workflow

Before planning or editing, read [`docs/standards/README.md`](./docs/standards/README.md), the linked standard relevant to the request, and any accepted decision it references.

Classify every task as one or more of:

1. content depth;
2. claim review;
3. shared code/UI;
4. Museum geometry/visual;
5. integration/deployment;
6. docs/governance.

Use the matching level in [`docs/standards/validation-matrix.md`](./docs/standards/validation-matrix.md). For mixed work, use the union of the relevant focused checks or split the work when risks are independent.

Repository standards and accepted decisions are authoritative unless the current owner prompt explicitly names the conflicting standard and intentionally overrides it. Without that explicit override, stop before implementation and report the requested action, conflict, why it matters, safest path, and approval needed. Never infer a standard from one suggestion or one-off instruction. Never change standards unless standards maintenance is explicitly in scope.

## Ownership of substantial improvements

* Start from the experience the user wants. Inspect the current build, relevant checkpoints and [development history](./docs/development-history.md). Treat earlier technical limits as hypotheses to retest when tools, models or evidence change. Preserve accepted decisions and the user's scope.
* Check primary sources before relying on unfamiliar, changing or consequential behavior. Test a risky assumption on a small, representative case before expanding it. Record evidence that would change the decision.
* Exercise the affected journey independently. For Museum visuals and performance, walk from far enough away to see detail appear, cross, turn back and revisit. Compare matched views and frame times on first entry and return. Check what should be visible, including content the renderer never requested. A passing counter can miss an empty gallery.
* Before recommending a checkpoint, name the biggest remaining problem a visitor can see or feel. Pursue a credible fix within the authorized task and time budget, then verify it. If it must wait, explain the impact and the next decisive test. Keep reviews and proposals read-only unless changes are requested.
* For substantial implementation milestones, update the history with the date, verified model or unknown, outcome, evidence, remaining uncertainty and local or published status. Base estimates on comparable elapsed sessions. Distinguish a working example from a full rollout and allow time for verification and missing assets.

## Commands

Use these commands from the repo root:

```bash
npm ci
npm run dev
npm run build
npm run preview
```

If a browser/dev-server check is requested and possible, run:

```bash
npm run dev
```

Then verify the local URL returns HTTP 200.

## Coding conventions

* Prefer small readable React components.
* Prefer TypeScript types over loose objects.
* Keep data in `src/data`.
* Keep shared types in `src/types`.
* Keep visual style in `src/styles/global.css` unless a component-specific style is clearly better.
* Do not introduce a backend, database, auth, external runtime API, paid service, or additional hosting/deployment system unless explicitly requested. Preserve the existing GitHub Pages production path.
* Do not add heavy dependencies without a strong reason.
* Do not invent exact quotes, citations, sources, images, or command output.
* Use approximate dates when exact dates are uncertain.
* Keep explanations beginner-friendly but not shallow.

## UI and visualization quality bar

For major UI or visualization changes, do not make a shallow pass.

Before editing:

* Inspect the relevant components, data files, and CSS.
* Identify the current visual model.
* Identify why that model fails the user’s stated goal.
* Define the target artifact in plain English.
* Create a concrete implementation checklist before coding.

During editing:

* Prefer one deep, coherent redesign over many small unrelated tweaks.
* Do not preserve a layout merely because it already exists.
* If the current layout is the wrong model, replace it.
* Do not stop after making the page only “somewhat better.”
* Keep working until the acceptance checklist is implemented or a specific technical blocker is reached.

For visualization work:

* The view must communicate structure before the user clicks anything.
* Time, direction, grouping, color meaning, and line meaning must be visually obvious.
* Dense information is acceptable if it is organized.
* Avoid generic card dashboards.
* Avoid decorative graphs that require long explanation.
* Every clickable element must have a visible purpose and working handler.
* Static labels must not look clickable.
* Drawers/modals should explain why the selected thing matters, not just repeat data.

## Philosophy Wall expectations

The Philosophy Wall is the central artifact.

When working on Big History or Philosophy Map:

* Preserve the wall-chart model unless explicitly asked to replace it.
* Prefer improving readability, density controls, zoom, panning, legends, and detail drawers over another conceptual rewrite.
* Big History should emphasize the historical sweep and philosopher/work/school development.
* Philosophy Map should emphasize school/branch genealogy, influence, overlap, opposition, and transformation.
* Use modes to change emphasis rather than duplicating unrelated visualizations.
* The chart should be readable at 1920x1080.
* It should also remain usable at smaller widths through scrolling, zooming, or compact controls.

## Interaction rules

* If something opens a drawer, it should look clickable.
* If something navigates, it should look like a button/link.
* If something is only a label, it should not have hover/click styling.
* No dead “open,” “explore,” or arrow controls.
* Filtering must not leave stale drawers open.
* Search should include visible names and labels, not only IDs.
* Reset controls should clear all active filters and return the view to a sensible default.

## Data/content rules

For branches:

* Include central question, historical origin, key concepts, disagreements, related branches, modern examples, and specific reading recommendations where practical.

For philosophers:

* Include dates, schools/branches, main contribution, major works, influenced-by/influenced, and beginner explanation where practical.

For readings:

* Recommend specific books, essays, dialogues, or works.
* Do not fabricate page numbers or citations.

For images:

* Use fallback medallions when no reliable image is available.
* Do not invent image sources or licenses.

## Verification

Before final response:

* Run the validation level selected from the standards matrix and every command explicitly required by the prompt.
* For interaction work, inspect relevant handlers and navigation callbacks directly and verify named user flows.
* If browser automation fails because of the Windows process sandbox, say so clearly.
* Do not use browser automation failure as an excuse to leave obvious click handlers broken.

## Final response expectations

Lead with the result. Include relevant changes, verification and limitations. Give local test steps when they help the owner check the outcome. Suggest a next prompt only for a useful separate task or a genuine handoff. Omit empty sections and routine command transcripts.

## Content depth expectations

For content-expansion tasks, do not add shallow encyclopedia blurbs.

Deep philosopher profiles should include:
- historical context
- life story
- major questions
- main ideas
- key works
- relationship to earlier philosophers
- influence on later philosophers
- branch/school connections
- controversies or interpretive tensions
- beginner explanation
- recommended reading path
- image metadata when reliable

Deep branch/school pages should include:
- central question
- origin story
- historical development
- major philosophers
- major works
- key concepts
- internal disagreements
- rival schools
- modern relevance
- common misunderstandings
- suggested reading path
- links to related timeline/wall items

For image work:
- Prefer Wikimedia Commons or other clearly reusable/public-domain sources.
- Do not invent image URLs, authors, credits, or licenses.
- Store image source URL, credit, and license text in data.
- Use fallback medallions when reliable image metadata is unavailable.
- The UI should show attribution/source information where practical.

For source/reference work:
- Prefer source links to SEP, IEP, Wikipedia, Wikidata, Internet Archive, Project Gutenberg, Perseus, or public-domain primary texts.
- Do not copy long passages.
- Use original summaries.
- Do not fabricate page numbers or exact citations.
