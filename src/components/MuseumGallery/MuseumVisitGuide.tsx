import {useId, useState} from 'react';
import {ArrowRight, Landmark, Map, Route, X} from 'lucide-react';
import type {MuseumPublicHallId, MuseumExhibitId} from '../../data/museumCatalog';
import {shipyard} from '../../data/museum/museumShipyard';
import {MuseumReadingRoom} from './MuseumReadingRoom';
import {MUSEUM_WORKING_VISITS, MUSEUM_MEANING_VISITS, type MuseumTrailStop} from '../../data/museum/museumVisitGuide';
import {formatMuseumPublicGalleryNumber} from '../../data/museum/museumPublicRoute';
import type {RouteHref} from '../../routing/routes';
import {MuseumModal} from './MuseumModal';
import {MuseumTourList} from './MuseumDocent';
import type {DocentTour} from '../../data/museum/museumDocentTours';
import './museumVisitGuide.css';

export function MuseumVisitGuide({panel, initialShelf, href, onClose, onMap, onGuide, onVisit, onBook, returnFocus,
  onJoin, onListen, onShipyard, quiet, reduced}: {
  onShipyard: () => void;
  onListen: () => void;
  panel: 'bookshop' | 'tour' | 'reception' | 'experiments';
  onJoin: (tour: DocentTour, narration: boolean, start?: number) => void;
  quiet: boolean;
  reduced: boolean;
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
  const [tab, setTab] = useState<'docent' | 'meaning' | 'experiments'>(panel === 'experiments' ? 'experiments' : 'docent');
  const experiments = tab === 'experiments';
  const stops = experiments ? MUSEUM_WORKING_VISITS : MUSEUM_MEANING_VISITS;
  return <MuseumModal labelledBy={titleId} returnFocus={returnFocus} onClose={onClose}
    panelClassName={books ? 'museum-visit-guide' : 'museum-visit-guide museum-experiences'}>
    <div className="museum-overlay-head">
      <div>
        <p className="eyebrow">{!books && <Landmark size={15} aria-hidden="true"/>}
          {books ? 'Museum bookshop' : panel === 'reception' ? 'Reception' : 'Philosophy Museum'}</p>
        <h2 id={titleId}>{books ? 'Books & reading lounge' : 'Tours & experiences'}</h2>
      </div>
      {!books && <nav className="museum-guide-tabs" aria-label="Visit options">
        <button type="button" aria-pressed={tab === 'docent'} onClick={() => setTab('docent')}>Guided tours</button>
        <button type="button" aria-pressed={experiments} onClick={() => setTab('experiments')}>Working exhibits</button>
        <button type="button" aria-pressed={tab === 'meaning'} onClick={() => setTab('meaning')}>Existentialism &amp; meaning</button>
        <button type="button" onClick={onListen}>Audio plays <ArrowRight size={14}/></button>
      </nav>}
      <button className="museum-icon-button" type="button" onClick={onClose} aria-label="Close guide"><X/></button>
    </div>
    {books ? <MuseumReadingRoom initial={initialShelf} href={href} onBook={onBook}/> : <>
      {tab === 'docent' ? <MuseumTourList quiet={quiet} reduced={reduced} onJoin={onJoin}/> : <>
      <h3>{experiments ? 'What do you expect to happen?' : 'Would you live this life again?'}</h3>
      <p>{experiments ? 'Cast two shadows from one bronze, ring a bell or cross the room with Zeno. Each work puts a question in your hands.' :
        'Three stops about suffering, repetition and the possibility of saying yes to life.'} Choose a stop to begin.</p>
      {experiments && <button type="button" data-shipyard className="museum-visit-stop" onClick={onShipyard}>
        <span className="eyebrow">Grand Entrance</span>
        <span><strong>{shipyard.title}</strong>{shipyard.prompt}</span>
        <ArrowRight aria-hidden size={19}/>
      </button>}
      {stops.map(visit => <button key={visit.id} type="button" className="museum-visit-stop" onClick={() => onVisit(visit)}>
        <span className="eyebrow">{formatMuseumPublicGalleryNumber(visit.hallId)}</span>
        <span><strong>{visit.title}</strong>{visit.invitation}</span>
        <ArrowRight aria-hidden size={19}/>
      </button>)}
      </>}
      <div className="museum-visit-intro">
        <div>
          <h3>Explore at your own pace</h3>
          <p>Start in Gallery 01 or find your way through all 26 galleries.</p>
        </div>
        <div>
          <button className="btn" type="button" onClick={onGuide}><Route size={17} aria-hidden="true"/> Self-guided route</button>
          <button className="btn" type="button" onClick={onMap}><Map size={17} aria-hidden="true"/> View museum map</button>
        </div>
      </div>
    </>}
  </MuseumModal>;
}
