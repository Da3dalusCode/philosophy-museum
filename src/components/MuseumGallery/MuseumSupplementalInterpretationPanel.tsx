import {ArrowLeft, ArrowRight, ExternalLink, X} from 'lucide-react';
import {useId, useLayoutEffect, useRef, type KeyboardEvent} from 'react';
import {getMuseumAsset} from '../../data/museum/museumAssets';
import type {MuseumSupplementalExhibit} from '../../data/museum/platoSupplementalExhibits';
import type {RouteHref} from '../../routing/routes';
import {MuseumAssetImage, MuseumSourceDetails, MuseumWorkingCredit} from './MuseumAssetPresentation';
import type {MuseumExitTrigger} from './museumVisitState';

const focusableSelector = 'a[href],button:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';

const visibleFocusable = (root: HTMLElement): HTMLElement[] => [...root.querySelectorAll<HTMLElement>(focusableSelector)]
  .filter((item) => !item.closest('[inert],[aria-hidden="true"],[hidden]') && Boolean(item.offsetWidth || item.offsetHeight || item.getClientRects().length));

export function MuseumSupplementalInterpretationPanel({
  exhibit,
  href,
  guided,
  exhibitIndex,
  exhibitCount,
  guidedNextIsFinal,
  continueLabel,
  onClose,
  onArticleIntent,
  onGuidedPrevious,
  onGuidedNext,
}: {
  exhibit: MuseumSupplementalExhibit;
  href: RouteHref;
  guided: boolean;
  exhibitIndex: number;
  exhibitCount: number;
  guidedNextIsFinal?: boolean;
  continueLabel: string;
  onClose: (trigger: MuseumExitTrigger) => void;
  onArticleIntent: () => void;
  onGuidedPrevious: () => void;
  onGuidedNext: () => void;
}) {
  const panelRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const asset = getMuseumAsset(exhibit.panelAssetId);
  const presentation = exhibit.presentation ?? {
    panelKicker: 'Supplemental Plato work exhibit',
    proximityKicker: 'Supplemental Plato work',
    factRows: [
      {label: 'Author', value: 'Plato'},
      {label: 'Work', value: exhibit.workLabel},
      {label: 'Museum status', value: 'Supplemental work-and-idea installation; not a new primary assignment'},
      {label: 'Primary route', value: 'Plato’s full Atlas profile'},
    ],
    articleActionLabel: 'Open Plato’s full Atlas article',
    entityKind: 'philosopher' as const,
  };
  // Supplemental records predate route-order public numbering. Their canonical
  // hall is supplied by the scene, not stored on the record, so avoid exposing
  // a stale number while retaining the visitor-facing exhibit role.
  const publicPanelKicker = presentation.panelKicker.replace(/^Gallery \d{2}\s+/, '');
  const objectLed = presentation.exhibitLayout === 'object-led';
  const principalFigure = <figure className="museum-object-hero">
    <MuseumWorkingCredit id={exhibit.id}/>
    <MuseumAssetImage asset={asset} priority/>
    <figcaption><strong>{asset.caption}</strong><span>{exhibit.objectInterpretation ?? asset.historicalNote}</span></figcaption>
  </figure>;
  const structuredInterpretation = exhibit.visitorGuide?.length ? <div
    className="museum-visitor-guide"
    aria-label={`Structured interpretation for ${exhibit.displayName}`}
  >
    {exhibit.visitorGuide.map((section) => <section key={section.heading}>
      <h3>{section.heading}</h3>
      <ul>{section.items.map((item, index) => <li key={`${item.label}:${index}`}>
        <strong>{item.label}</strong><span>{item.description}</span>
      </li>)}</ul>
    </section>)}
  </div> : null;
  const interpretationBody = <div className="museum-interpretive-sections" data-body-layout={objectLed ? 'prose' : 'sections'}>
    {objectLed ? <section>
      {exhibit.sections.flatMap((section) => section.paragraphs).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </section> : exhibit.sections.map((section, index) => <section key={section.heading || index}>
      {section.heading && <h3>{section.heading}</h3>}
      {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      {section.points && <ul>{section.points.map((point) => <li key={point}>{point}</li>)}</ul>}
    </section>)}
  </div>;

  useLayoutEffect(() => {
    // Escape is handled inside the panel. Focus it before the first visible
    // frame so a quick dismissal cannot land on the previous scene instead.
    document.getElementById(titleId)?.focus({preventScroll: true});
  }, [titleId]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onClose('gesture');
      return;
    }
    if (event.key !== 'Tab' || !panelRef.current) return;
    const focusable = visibleFocusable(panelRef.current);
    if (!focusable.length) {
      event.preventDefault();
      panelRef.current.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable.at(-1)!;
    if (!focusable.includes(document.activeElement as HTMLElement)) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return <div className="museum-interpretation-layer" role="presentation" onMouseDown={(event) => {
    if (event.target === event.currentTarget) onClose('gesture');
  }}>
    <article
      ref={panelRef}
      className="museum-interpretation-panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={objectLed ? undefined : descriptionId}
      tabIndex={-1}
      data-entity-kind={presentation.entityKind}
      data-supplemental-id={exhibit.id}
      data-exhibit-layout={presentation.exhibitLayout ?? 'default'}
      onKeyDown={handleKeyDown}
    >
      <header className="museum-panel-header">
        <div>
          {!objectLed && <p className="museum-panel-kicker">{publicPanelKicker} · {exhibit.dateLabel}</p>}
          <h2 id={titleId} tabIndex={-1}>{exhibit.displayName}</h2>
        </div>
        <button className="museum-icon-button" type="button" onClick={() => onClose('gesture')} aria-label={`Close ${exhibit.displayName} exhibit`}><X/></button>
      </header>

      <div className="museum-panel-scroll">
        {objectLed ? <div className="museum-primary-flow">
          <aside className="museum-primary-reference" aria-label={`Object and structured interpretation for ${exhibit.displayName}`}>
            {principalFigure}
            {structuredInterpretation}
          </aside>
          {interpretationBody}
        </div> : <>
          <section className="museum-panel-opening" data-has-object="true">
            {principalFigure}
            <div className="museum-panel-opening-copy">
              <p className="museum-exhibit-question" id={descriptionId}>{exhibit.question}</p>
              <p className="museum-panel-lead">{exhibit.lead}</p>
            </div>
          </section>

          <dl className="museum-fact-grid">
            {presentation.factRows.map(({label, value}) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>

          <div className="museum-idea-grid">
            <section><p className="museum-object-role">{presentation.keyIdeasLabel ?? 'Argument map'}</p><ul>{exhibit.keyIdeas.map((idea) => <li key={idea}>{idea}</li>)}</ul></section>
            <section><p className="museum-object-role">{presentation.cautionsLabel ?? 'Historical cautions'}</p><ul>{exhibit.cautions.map((caution) => <li key={caution}>{caution}</li>)}</ul></section>
          </div>

          {interpretationBody}
        </>}

        <MuseumSourceDetails asset={asset}/>

        <details className="museum-interpretation-sources">
          <summary>Sources for this interpretation</summary>
          <ul>{exhibit.sources.map((source) => <li key={source.url}>
            <a href={source.url} target="_blank" rel="noreferrer">{source.label} <ExternalLink size={13}/></a>
            <span>{source.kind.replace('-', ' ')}</span>
          </li>)}</ul>
        </details>
      </div>

      <footer className="museum-panel-actions">
        {guided && <div className="museum-guided-controls" aria-label="Guided exhibit navigation">
          <button type="button" disabled={exhibitIndex <= 0} onClick={onGuidedPrevious}><ArrowLeft size={15}/> Previous</button>
          <span>{exhibitIndex + 1} / {exhibitCount}</span>
          <button type="button" onClick={onGuidedNext}>
            {guidedNextIsFinal ? 'Final Return' : 'Next'} <ArrowRight size={15}/>
          </button>
        </div>}
        <div>
          {exhibit.articleRoute && <a className="btn btn-primary" href={href(exhibit.articleRoute)} onClick={onArticleIntent}>{presentation.articleActionLabel}</a>}
          <button className="btn" type="button" onClick={() => onClose('gesture')}>{continueLabel}</button>
        </div>
      </footer>
    </article>
  </div>;
}

