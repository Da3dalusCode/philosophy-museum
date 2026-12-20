import {BookOpen, CheckCircle2, RefreshCw, Scale, SearchCheck} from 'lucide-react';
import {PUBLIC_COLLECTION_COUNTS} from '../../data/generated/publicCollectionCounts';

const statuses = [
  ['Editorial review not started', 'No claim-level source review is recorded. The page may still be useful as an atlas draft.'],
  ['Bibliography available', 'References are present, but they are not mapped to the claims they might support.'],
  ['Sources mapped to claims', 'Citations point from claims to source records, but a complete editorial claim review is not recorded.'],
  ['Claim review current', 'The page received the documented claim review and its current claim-bearing content matches the stored review lock.'],
  ['Claim review needs renewal', 'The content, citation, or cited-source metadata changed after review. The current badge is withdrawn automatically.'],
] as const;

export function EditorialMethodology() {
  const {canonicalArticles, primaryExhibits, supplementalExhibits, museumStops} = PUBLIC_COLLECTION_COUNTS;
  return <div className="page methodology-page">
    <header className="methodology-hero">
      <div className="eyebrow"><SearchCheck size={16}/> About & editorial credibility</div>
      <h1>About Philosophy Atlas</h1>
      <p>Philosophy Atlas is a free, browser-based Museum and educational atlas for exploring how philosophical questions, arguments, schools, thinkers, and works develop across time and cultures. It is an independent project, not a peer-reviewed journal or an independently reviewed academic publication.</p>
    </header>

    <section className="methodology-section prose-stack">
      <h2>The collection today</h2>
      <p>The Atlas contains {canonicalArticles.total} canonical full articles: {canonicalArticles.philosophers} philosopher profiles and {canonicalArticles.philosophies} articles on philosophies, branches, schools, traditions, movements, methods, and frameworks. All meet the project’s 2,000-word depth floor. The walkable Museum presents {primaryExhibits.total} primary exhibits and {supplementalExhibits.total} supplemental exhibits across 26 galleries, for {museumStops}/{museumStops} current Museum stops interpreted.</p>
      <p>Depth, claim review, and Museum exhibit review are separate milestones. Currently, {canonicalArticles.currentClaimReviewed} of {canonicalArticles.total} canonical articles have claim review, and {primaryExhibits.standardCompliant} of {primaryExhibits.total} primary Museum exhibits have completed the separate standard-compliant exhibit review. Of the supplementals, {supplementalExhibits.reviewed}/{supplementalExhibits.total} are reviewed, with {supplementalExhibits.backlog === 0 ? 'zero backlog' : `${supplementalExhibits.backlog} in explicit backlog`}. These are internal, AI-assisted editorial review states, not independent fact-checking or independent academic or peer review.</p>
    </section>

    <section className="methodology-grid" aria-label="Editorial method overview">
      <article><BookOpen/><h2>Evidence is separated from reading</h2><p>Numbered citations identify sources actually used for a nearby claim. “Further reading” is a recommendation list and does not count as evidence in the coverage report.</p></article>
      <article><Scale/><h2>Disagreement stays visible</h2><p>When evidence permits competing interpretations, the page names the disagreement and attributes positions. It does not convert one reconstruction into consensus.</p></article>
      <article><RefreshCw/><h2>Reviews can become stale</h2><p>A deterministic lock covers claim-bearing prose, structured facts, citations, and cited-source metadata. A mismatch changes the public status until the page is reviewed again.</p></article>
      <article><CheckCircle2/><h2>Depth is required, not proof</h2><p>Every canonical full article has a hard 2,000-word substantive-prose floor. Meeting it is required for completeness but does not establish accuracy, sourcing, or review status.</p></article>
    </section>

    <section className="methodology-section">
      <h2>What the statuses mean</h2>
      <div className="methodology-status-list">{statuses.map(([label, explanation]) => <article key={label}><CheckCircle2/><div><h3>{label}</h3><p>{explanation}</p></div></article>)}</div>
    </section>

    <section className="methodology-section prose-stack">
      <h2>Review method and limits</h2>
      <p>A claim review checks the visitor-facing article, structured profile facts, classifications, dates, works, influence statements, reading recommendations, and the reused atlas descriptions included in the recorded scope. Reviewers prefer primary texts in recognized editions or translations, specialist reference works, university-press scholarship, peer-reviewed research, and stable institutional archives. Exact locators use durable divisions such as dialogue sections, chapters, verses, or article sections whenever possible.</p>
      <p>“Claim review current” means the recorded scope was checked against the listed evidence on the recorded date. It does not mean the page is exhaustive, permanently correct, independently peer reviewed, or free from interpretive judgment. Automated checks validate structure, coverage, identifiers, locators, and review freshness; they cannot decide whether a philosophical interpretation is fair or whether scholarship has reached consensus.</p>
      <p>Dates may be approximate, traditional biographies may exceed what historical evidence can establish, translations can encode interpretation, and categories such as “school,” “founder,” or “influence” may be retrospective. Cross-cultural pages therefore distinguish textual evidence, later tradition, and modern scholarly reconstruction, and they avoid presenting one modern taxonomy as a culture’s own uncontested scheme.</p>
      <p>Factual claims must be supported by the cited sources. AI tools assist with research and writing for articles and exhibits. Their output cannot serve as evidence or replace human editorial judgment. Review notes record corrections, disagreements, and open questions.</p>
      <p>The depth audit counts only canonical article-section paragraph prose. It excludes headings, metadata, quotations stored outside that prose, citations, sources, reading lists, image data, short Museum or timeline copy, and duplicated rendering. The 2,000-word floor is a Philosophy Atlas product-depth policy, not an academic standard. It has no exemptions, but it must be met with useful argument, context, interpretation, criticism, and reception—not filler, repetition, generic biography, or excessive quotation. A page below the floor cannot be marked “Claim review current.”</p>
    </section>

    <section className="methodology-section">
      <h2>Phased review</h2>
      <p>The atlas contains a large local corpus. The universal depth migration and the current canonical claim-review pass are complete, but neither is a claim of permanent correctness or external academic validation. The current supplemental state is {supplementalExhibits.reviewed}/{supplementalExhibits.total} reviewed with {supplementalExhibits.backlog === 0 ? 'zero backlog' : `${supplementalExhibits.backlog} in backlog`}. Review continues through stale-lock maintenance, corrections, and evidence checks for future changes, with high-risk biography, quotation, chronology, influence, origin, and cross-cultural claims prioritized. The public status on each page—not the presence of polished or lengthy prose—indicates the recorded review state.</p>
    </section>

    <section className="methodology-section prose-stack">
      <h2>Licensing &amp; credits</h2>
      <p>The museum is free to visit and share by link. The <a href={`${import.meta.env.BASE_URL}credits/terms.txt`}>project license</a> covers personal study, private modifications and noncommercial teaching.</p>
      <p>The tours and audio plays use AI-generated voices. Individual works and software retain their own terms. See the <a href={`${import.meta.env.BASE_URL}credits/artwork.txt`}>artwork credits</a> for image sources and rights, and the <a href={`${import.meta.env.BASE_URL}credits/notices.txt`}>third-party notices</a> for software and other media.</p>
    </section>
  </div>;
}
