import {useId, useState} from 'react';
import {ArrowRight, X} from 'lucide-react';
import type {MuseumPublicHallId, MuseumExhibitId} from '../../data/museumCatalog';
import {MuseumReadingRoom} from './MuseumReadingRoom';
import {MUSEUM_INSTRUMENT_VISITS, MUSEUM_MEANING_VISITS, type MuseumTrailStop} from '../../data/museum/museumVisitGuide';
import {formatMuseumPublicGalleryNumber} from '../../data/museum/museumPublicRoute';
import type {RouteHref} from '../../routing/routes';
import {MuseumModal} from './MuseumModal';
import './museumVisitGuide.css';

export function MuseumVisitGuide({panel, initialShelf, href, onClose, onMap, onGuide, onVisit, onBook, returnFocus}: {
  panel: 'bookshop' | 'tour' | 'reception';
  initialShelf: number;
  href: RouteHref;
  onClose: () => void;
  onMap: () => void;
  onGuide: () => void;
  onVisit: (visit: MuseumTrailStop) => void;
  onBook: (hall: MuseumPublicHallId, exhibit: MuseumExhibitId) => void;
  returnFocus?: HTMLElement | null;
}) {
  const titleId = useId();
  const books = panel === 'bookshop';
  const [experiments, setExperiments] = useState(false);
  const stops = experiments ? MUSEUM_INSTRUMENT_VISITS : MUSEUM_MEANING_VISITS;
  return <MuseumModal labelledBy={titleId} returnFocus={returnFocus} onClose={onClose} panelClassName="museum-visit-guide">
    <div className="museum-overlay-head">
      <div>
        <p className="eyebrow">{books ? 'Museum bookshop' : panel === 'tour' ? 'Tour meeting point' : 'Reception'}</p>
        <h2 id={titleId}>{books ? 'Books & reading lounge' : 'Choose your visit'}</h2>
      </div>
      <button className="museum-icon-button" type="button" onClick={onClose} aria-label="Close guide"><X/></button>
    </div>
    {books ? <MuseumReadingRoom initial={initialShelf} href={href} onBook={onBook}/> : <>
      <nav className="museum-guide-tabs" aria-label="Short visits">
        <button type="button" aria-pressed={!experiments} onClick={() => setExperiments(false)}>Existentialism &amp; meaning</button>
        <button type="button" aria-pressed={experiments} onClick={() => setExperiments(true)}>Working exhibits</button>
      </nav>
      <h3>{experiments ? 'What do you expect to happen?' : 'Would you live this life again?'}</h3>
      <p>{experiments ? 'Try a sculpture, a hidden collision, a music box and a choice behind a veil.' :
        'Three stops about suffering, repetition and the possibility of saying yes to life.'} Choose a stop to begin.</p>
      {stops.map(visit => <button key={visit.id} type="button" className="museum-visit-stop" onClick={() => onVisit(visit)}>
        <span className="eyebrow">{formatMuseumPublicGalleryNumber(visit.hallId)}</span>
        <span><strong>{visit.title}</strong>{visit.invitation}</span>
        <ArrowRight aria-hidden size={19}/>
      </button>)}
      <div className="museum-visit-intro">
        <div>
          <h3>Full museum visit</h3>
          <p>Begin in Gallery 01 with a guide, or follow the brass line at your own pace.</p>
        </div>
        <div>
          <button className="btn btn-primary" type="button" onClick={onGuide}>Start guided visit</button>
          <button className="btn" type="button" onClick={onMap}>View museum map</button>
        </div>
      </div>
    </>}
  </MuseumModal>;
}
