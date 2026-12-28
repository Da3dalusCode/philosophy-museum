import firstFrame from '../../assets/museum/grand-entrance.webp?url';
import './museumReception.css';
import {
  DoorOpen,
  Footprints,
  Headphones,
  MousePointer2,
  Pause,
  Search,
  Settings2,
  ArrowRight,
  Map as MapIcon,
  MapPinned,
  Maximize2,
  Minimize2,
  RotateCcw,
  Scan,
  X,
} from 'lucide-react';
import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type MouseEvent,
  type ReactNode,
} from 'react';
import type {
  MuseumDirectedConnection,
  MuseumEntranceStop,
  MuseumExhibitRef,
  MuseumPose,
  MuseumRuntimeNodeDefinition,
  MuseumSupplementalExhibitId,
  MuseumSupplementalExhibitRef,
} from '../../data/museum/museumWorldTypes';
import {
  getMuseumConnectionTargetHallId,
  getMuseumRuntimeHallNode,
  getMuseumRuntimeNode,
} from '../../data/museum/museumBuildingRuntime';
import {MUSEUM_BUILDING_MANIFEST} from '../../data/museum/museumBuildingManifest';
import {isMuseumCoherentPilotEnabled, museumCollectionStudy} from '../../data/museum/museumCoherentPilot';
import type {MuseumAtmosphere, MuseumQuality} from './museumRuntime';
import {unlockMuseumPeopleAudio} from './museumPeopleAudio';
import {getMuseumPublicGalleryNumber} from '../../data/museum/museumPublicRoute';
import {MUSEUM_PERMANENT_STRUCTURAL_HALL_IDS} from '../../data/museum/museumStructuralResidency';
import {
  findMuseumSupplementalExhibit,
  getMuseumSupplementalExhibitsForHall,
  MUSEUM_SUPPLEMENTAL_EXHIBITS,
  type MuseumSupplementalExhibitEntry,
} from '../../data/museum/museumSupplementalExhibits';
import {
  getMuseumVisitorMapNode,
  MUSEUM_VISITOR_MAP_KIOSK,
  resolveMuseumVisitorMapDestination,
} from '../../data/museum/museumVisitorMap';
import {
  getMuseumExhibitCatalog,
  getMuseumHallCatalog,
  MUSEUM_HALLS,
  MUSEUM_PLANNED_HALL_TITLES,
  type MuseumExhibitCatalog,
  type MuseumExhibitId,
  type MuseumPublicHallId as MuseumHallId,
} from '../../data/museumCatalog';
import type {
  MuseumRoute,
  NavigableAppRoute,
  RouteHref,
  RouteNavigator,
} from '../../routing/routes';
import {isRouteLoadError} from '../../routing/routeLoadErrors';
import {MuseumSupplementalInterpretationPanel} from './MuseumSupplementalInterpretationPanel';
import {MuseumModal, MuseumPendingDialog} from './MuseumModal';
import {MuseumTouchControls} from './MuseumTouchControls';
import {auditoriumId} from '../../data/museum/museumAuditorium';
import {rehearsalStart} from './auditorium/rehearsalSeat';
import {RehearsalPrompt} from './auditorium/RehearsalPrompt';
import {HouseProgramme} from './auditorium/HouseProgramme';
import {debates,editionLabel,runningTime} from './auditorium/programme';
import {CurtainContext, useHouseCurtain} from './auditorium/useHouseCurtain';
import {DoorContext, useHouseDoors} from './auditorium/useHouseDoors';
import {MuseumLocation} from './MuseumLocation';
import {MuseumVisitorMap} from './MuseumVisitorMap';
import {MuseumVisitGuide} from './MuseumVisitGuide';
import {MuseumDocentControls} from './MuseumDocent';
import {MuseumWitnessPrint} from './MuseumWitnessPrint';
import {witnessChapters} from '../../data/museum/museumWitnessTour';
import {MuseumWitnessRoom} from './MuseumWitnessRoom';
import type {RoomVisit} from './museumWitnessRooms';
import {MuseumDirectorySearch} from './MuseumDirectorySearch';
import type {DirectoryDestination} from './museumDirectoryIndex';
import {MuseumInstrumentControls} from './MuseumInstrumentControls';
import {createDocentSession, type DocentSession} from './museumDocentSession';
import {canKeepTourSession, localTourView, tourNode, type TourArrival} from './museumDocentRoute';
import type {DocentTour} from '../../data/museum/museumDocentTours';
import {museumInstrumentPose} from '../../data/museum/museumInstrumentGeometry';
import {greekCaseView} from '../../data/museum/museumGreekCases';
import {
  MUSEUM_WELCOME_STOPS, bookshopPrompt, shelfForFurniture, savedShelf, type MuseumTrailStop,
  MUSEUM_MEANING_VISITS, MUSEUM_WORKING_VISITS,
} from '../../data/museum/museumVisitGuide';
import {isMuseumTourAvailable} from '../../data/museum/museumTourAvailability';
import type {MuseumWalkingPace} from './museumMovement';
import {
  loadMuseumLastVisit,
  loadMuseumSession,
  removeMuseumSession,
  saveMuseumSession,
} from './museumSession';
import {useMuseumControls, type MuseumControls} from './useMuseumControls';
import {useMuseumExperienceMode} from './useMuseumExperienceMode';
import {useMuseumControlScheme} from './museumControlScheme';
import {resolveMuseumHallResidency} from './museumResidency';
import {warmMuseumOpeningImages} from './museumOpeningImages';
import {prepareGuide, warmMuseumOpeningPeople} from './museumOpeningPeople';
import {getCommittedMuseumPoseOwner} from './museumRouteSync';
import {museumRouteViewpoint} from './museumExhibitArrival';
import {
  getMuseumBuildingGuidedHallStartIndex,
  getMuseumBuildingGuidedStopIndex,
  MUSEUM_BUILDING_GUIDED_FINAL_HALL_ID,
  MUSEUM_BUILDING_GUIDED_STOPS,
} from './museumGuidedRoute';

import {
  museumHallEntryReadinessKey,
  museumHallReadinessKeyBelongsTo,
  resolveMuseumHallApproachAtPose,
  type MuseumHallApproach,
  type MuseumHallLoadStatus,
  type MuseumNodeTransition,
  type MuseumNodeTransitionBlockReason,
} from './museumRuntime';
import {
  getMuseumHallRegistration,
  MUSEUM_WORLD_REGISTRY,
  prefetchMuseumHallEntry,
  prefetchMuseumHallRemainder,
} from './museumWorldRegistry';
import {museumPoseFromWorld} from './museumWorldTransform';
import {
  installMuseumPilotDebugApi,
  museumPilotDebugEnabled,
  readMuseumPilotSceneTelemetry,
  requestMuseumPilotPerformanceSample,
  requestMuseumPilotSceneRender,
  type MuseumPilotCameraRequest,
  type MuseumPilotPageTelemetry,
} from './museumPilotDebug';
import {
  createMuseumHallTravelContext,
  createMuseumExhibitVisitContext,
  createMuseumGuidedVisitContext,
  directMuseumVisitContext,
  museumHistoryStateWithHallTravelContext,
  museumHistoryStateWithGuidedVisitContext,
  museumHistoryStateWithVisitContext,
  museumPhaseHasActiveIntent,
  parseMuseumGuidedVisitContext,
  parseMuseumHallTravelContext,
  parseMuseumExhibitVisitContext,
  resolveMuseumExitPolicy,
  shouldShowMuseumResumeVisit,
  transitionMuseumVisitPhase,
  type MuseumExhibitOrigin,
  type MuseumExhibitVisitContext,
  type MuseumExitTrigger,
  type MuseumVisitPhase,
} from './museumVisitState';
import './museum.css';
import './museumIllustratedVisit.css';
import './museumNavigation.css';

const createLazyMuseumWorldScene = () => lazy(() => import('./MuseumWorldScene').then(
  ({MuseumWorldScene}) => ({default: MuseumWorldScene}),
));

const loadMuseumPrimaryRuntimeContent = () => import('./MuseumPrimaryRuntimeContent');
const LazyMuseumListeningRoom = lazy(() => import('./MuseumListeningRoom').then(
  ({MuseumListeningRoom}) => ({default: MuseumListeningRoom}),
));
const LazyMuseumPrimaryDirectorySummary = lazy(() => loadMuseumPrimaryRuntimeContent().then(
  ({MuseumPrimaryDirectorySummary}) => ({default: MuseumPrimaryDirectorySummary}),
));
const LazyMuseumPrimaryProximityCard = lazy(() => loadMuseumPrimaryRuntimeContent().then(
  ({MuseumPrimaryProximityCard}) => ({default: MuseumPrimaryProximityCard}),
));
const LazyMuseumPrimaryInterpretationModal = lazy(() => loadMuseumPrimaryRuntimeContent().then(
  ({MuseumPrimaryInterpretationModal}) => ({default: MuseumPrimaryInterpretationModal}),
));

type WelcomePoint = MuseumEntranceStop | 'kiosk';
type WelcomePanel = 'visitor-map' | 'bookshop' | 'tour' | 'reception' | 'experiments' | 'listening' | 'auditorium';
type Overlay = 'room' | 'directory' | 'find' | 'help' | WelcomePanel | null;

// Walking into the auditorium leaves the entrance URL in place. A direct
// transfer to Gallery 01 must still commit the gallery URL, even on a tour.
function usesEntranceRoute(node: MuseumRuntimeNodeDefinition) {
  return node.id === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId || node.kind === 'auditorium';
}

const MUSEUM_HALLS_IN_ROUTE_ORDER = [...MUSEUM_HALLS].sort((first, second) =>
  getMuseumPublicGalleryNumber(first.id) - getMuseumPublicGalleryNumber(second.id));

const MUSEUM_PILOT_CAMERA_KEYS: Readonly<Record<string, MuseumPilotCameraRequest>> = {
  '1': {position: [97, 1.7, -70], target: [89, 1.7, -70]},
  '2': {position: [94.5, 1.7, -70], target: [89, 1.7, -70]},
  '3': {position: [41, 1.7, -70], target: [33, 1.7, -70]},
  '4': {position: [38.5, 1.7, -70], target: [33, 1.7, -70]},
  // Museum-wide rollout probes: sequence→sequence, sequence→crossroads,
  // and crossroads→sequence seams that were outside the original pilot.
  '5': {position: [-53, 1.7, -70], target: [-61, 1.7, -70]},
  '6': {position: [-55.5, 1.7, -70], target: [-61, 1.7, -70]},
  '7': {position: [-41, 1.7, -42], target: [-33, 1.7, -42]},
  '8': {position: [-38.5, 1.7, -42], target: [-33, 1.7, -42]},
  '9': {position: [-6, 1.7, -14], target: [-14, 1.7, -14]},
  '0': {position: [-8.5, 1.7, -14], target: [-14, 1.7, -14]},
  '[': {position: [-153, 1.7, 14], target: [-145, 1.7, 14]},
  ']': {position: [-150.5, 1.7, 14], target: [-145, 1.7, 14]},
};

class MuseumHallResidencyError extends Error {
  constructor(hallId: MuseumHallId) {
    super(`Museum hall ${hallId} left the resident world before it finished rendering.`);
    this.name = 'MuseumHallResidencyError';
  }
}

type HallRenderWaiter = {
  promise: Promise<void>;
  resolve: () => void;
  reject: (error: unknown) => void;
};

const articleRoute = (exhibit: MuseumExhibitCatalog): NavigableAppRoute =>
  exhibit.entityKind === 'philosopher'
    ? {kind: 'philosopher', philosopherId: exhibit.entityId}
    : {kind: 'branch', branchId: exhibit.entityId};

const isOrdinaryActivation = (event: MouseEvent<HTMLAnchorElement>): boolean =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

const withoutMuseumGuidedVisit = (state: unknown): ReturnType<typeof museumHistoryStateWithGuidedVisitContext> =>
  museumHistoryStateWithGuidedVisitContext(state, undefined);

// React can retry the initial render while Museum data loads. Reuse a
// successful capability probe instead of opening a context on every retry.
let webGLDetected = false;
const hasWebGL = (): boolean => {
  if (webGLDetected) return true;
  try {
    const canvas = document.createElement('canvas');
    webGLDetected = Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
    return webGLDetected;
  } catch {
    return false;
  }
};

const useReducedMotion = (): boolean => {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
};

class MuseumSceneBoundary extends Component<{
  children: ReactNode;
  onError: (error: unknown) => void;
  resetKey: number;
}, {error: unknown; resetKey: number}> {
  state = {error: null, resetKey: this.props.resetKey};
  static getDerivedStateFromError(error: unknown) { return {error}; }
  static getDerivedStateFromProps(props: {resetKey: number}, state: {resetKey: number}) {
    return props.resetKey === state.resetKey ? null : {error: null, resetKey: props.resetKey};
  }
  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('The walkable Museum scene could not be rendered.', error, info.componentStack);
    this.props.onError(error);
  }
  render() { return this.state.error ? null : this.props.children; }
}

function ExhibitRouteLink({route, exhibit, href, push, origin, className = 'btn btn-primary', onActivate, current, children}: {
  route: MuseumRoute;
  exhibit: MuseumExhibitCatalog;
  href: RouteHref;
  push: RouteNavigator;
  origin: MuseumExhibitOrigin;
  className?: string;
  onActivate?: (exhibit: MuseumExhibitCatalog, hallId: MuseumHallId) => void;
  current?: boolean;
  children: ReactNode;
}) {
  const target = {kind: 'museum' as const, hallId: route.hallId, exhibitId: exhibit.id};
  return <a className={className} href={href(target)} aria-current={current ? 'page' : undefined} onClick={(event) => {
    if (!isOrdinaryActivation(event)) return;
    event.preventDefault();
    onActivate?.(exhibit, route.hallId);
    push(target, {state: withoutMuseumGuidedVisit(museumHistoryStateWithVisitContext(
      window.history.state,
      createMuseumExhibitVisitContext(route.hallId, origin),
    ))});
  }}>{children}</a>;
}

function SupplementalExhibitRouteLink({route, entry, href, push, origin, onActivate, current, children}: {
  route: MuseumRoute;
  entry: MuseumSupplementalExhibitEntry;
  href: RouteHref;
  push: RouteNavigator;
  origin: MuseumExhibitOrigin;
  onActivate?: (reference: MuseumSupplementalExhibitRef) => void;
  current?: boolean;
  children: ReactNode;
}) {
  const target = {kind: 'museum' as const, hallId: route.hallId, exhibitId: entry.exhibit.id};
  return <a className="btn btn-primary" href={href(target)} aria-current={current ? 'page' : undefined} onClick={(event) => {
    if (!isOrdinaryActivation(event)) return;
    event.preventDefault();
    onActivate?.({hallId: route.hallId, supplementalExhibitId: entry.exhibit.id});
    push(target, {state: withoutMuseumGuidedVisit(museumHistoryStateWithVisitContext(
      window.history.state,
      createMuseumExhibitVisitContext(route.hallId, origin),
    ))});
  }}>{children}</a>;
}

function DirectoryContents({route, hallId = route.hallId, href, push, onExhibitActivate, onSupplementalActivate, onZoneActivate, showSummaries = false, exhibitOrigin = 'direct'}: {
  route: MuseumRoute;
  hallId?: MuseumHallId;
  href: RouteHref;
  push: RouteNavigator;
  onExhibitActivate?: (reference: MuseumExhibitRef) => void;
  onSupplementalActivate?: (reference: MuseumSupplementalExhibitRef) => void;
  onZoneActivate?: (hallId: MuseumHallId, zoneId: string) => void;
  showSummaries?: boolean;
  exhibitOrigin?: MuseumExhibitOrigin;
}) {
  const hall = getMuseumHallCatalog(hallId)!;
  const supplementalEntries = getMuseumSupplementalExhibitsForHall(hallId);
  const hallRoute: MuseumRoute = {kind: 'museum', hallId, exhibitId: route.hallId === hallId ? route.exhibitId : undefined};
  const headingPrefix = useId();
  return <div className="museum-directory-zones">
    {hall.zones.map((zone) => <section key={zone.id} aria-labelledby={`${headingPrefix}-${zone.id}`}>
      <p className="museum-zone-period">{zone.period}</p><h3 id={`${headingPrefix}-${zone.id}`}>{zone.title}</h3><p>{zone.description}</p>
      <ul>{hall.exhibits.filter((item) => item.zoneId === zone.id).map((item) => {
        const current = route.hallId === hallId && route.exhibitId === item.id;
        return <li key={item.id} className={current ? 'is-current' : ''} data-entity-kind={item.entityKind}>
          <div><b>{item.displayName}</b><span>{item.entityKind === 'philosopher' ? 'Philosopher' : 'School / tradition'}</span></div>
          {current && <strong className="museum-current-label">Currently open</strong>}
          {showSummaries
            ? <Suspense fallback={<p>{item.question}</p>}><LazyMuseumPrimaryDirectorySummary hallId={hallId} exhibitId={item.id}/></Suspense>
            : <p>{item.question}</p>}
          <div className="museum-directory-actions">
            <ExhibitRouteLink route={hallRoute} exhibit={item} href={href} push={push} origin={exhibitOrigin} onActivate={(selected, selectedHallId) => onExhibitActivate?.({hallId: selectedHallId, exhibitId: selected.id})} current={current}>View exhibit</ExhibitRouteLink>
            <a className="btn" href={href(articleRoute(item))}>Open full article</a>
          </div>
        </li>;
      })}
      {supplementalEntries.filter(({layout}) => layout.zoneId === zone.id).map((entry) => {
        const {exhibit: item} = entry;
        const current = route.hallId === hallId && route.exhibitId === item.id;
        return <li key={item.id} className={current ? 'is-current' : ''} data-entity-kind={item.presentation?.entityKind ?? 'philosopher'} data-supplemental-id={item.id}>
          <div><b>{item.displayName}</b><span>Work / context exhibit</span></div>
          {current && <strong className="museum-current-label">Currently open</strong>}
          <p>{showSummaries ? item.lead : item.question}</p>
          <div className="museum-directory-actions">
            <SupplementalExhibitRouteLink
              route={hallRoute}
              entry={entry}
              href={href}
              push={push}
              origin={exhibitOrigin}
              onActivate={onSupplementalActivate}
              current={current}
            >View exhibit</SupplementalExhibitRouteLink>
            {item.articleRoute && <a className="btn" href={href(item.articleRoute)}>Open full article</a>}
          </div>
        </li>;
      })}</ul>
      {zone.comparativeLenses && zone.comparativeLenses.length > 0 && <aside className="museum-comparative-lenses" aria-label={`${zone.title} comparative lenses`}>
        <div><p className="eyebrow">Named historical and cultural lenses</p><p>Comparison only: each thinker remains primary in the intellectual world named below.</p></div>
        <ul>{zone.comparativeLenses.map((lens) => <li key={lens.id}>
          <div><b>{lens.displayName}</b><span>{lens.culturalSetting}</span></div>
          <p>{lens.rationale}</p>
          <p className="museum-comparative-lens-route">Primary route: {MUSEUM_PLANNED_HALL_TITLES[lens.primaryHallId]}</p>
          <a className="btn" href={href({kind: 'philosopher', philosopherId: lens.entityId})}>Open Atlas article</a>
        </li>)}</ul>
      </aside>}
      {onZoneActivate && <button className="btn museum-zone-view-button" type="button" onClick={() => onZoneActivate(hallId, zone.id)}>View this room entrance</button>}
    </section>)}
  </div>;
}

function Directory({route, href, push, returnFocus, onClose, onGuidedStart, onVisitGuide, onReadingList, onFind, onHallActivate, onExhibitViewpoint, onSupplementalViewpoint, onZoneViewpoint}: {
  route: MuseumRoute;
  href: RouteHref;
  push: RouteNavigator;
  returnFocus?: HTMLElement | null;
  onClose: () => void;
  onGuidedStart: () => void;
  onVisitGuide: () => void;
  onReadingList: () => void;
  onFind: (destination: DirectoryDestination) => void;
  onHallActivate: (hallId: MuseumHallId) => void;
  onExhibitViewpoint: (reference: MuseumExhibitRef) => void;
  onSupplementalViewpoint: (reference: MuseumSupplementalExhibitRef) => void;
  onZoneViewpoint: (hallId: MuseumHallId, zoneId: string) => void;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const [browsing, setBrowsing] = useState(false);
  const [selectedHallId, setSelectedHallId] = useState<MuseumHallId>(route.hallId);
  const selectedHall = getMuseumHallCatalog(selectedHallId)!;
  const interpretedStopCount = MUSEUM_HALLS_IN_ROUTE_ORDER.reduce((total, hall) => total + hall.exhibits.length, 0)
    + MUSEUM_SUPPLEMENTAL_EXHIBITS.length;
  return <MuseumModal labelledBy={titleId} describedBy={descriptionId} returnFocus={returnFocus} onClose={onClose}>
    <div className="museum-overlay-head">
      <div>
        <p className="eyebrow">Collection guide</p>
        <h2 id={titleId}>Museum directory</h2>
        <p id={descriptionId} className="museum-directory-count">{MUSEUM_HALLS.length} galleries · {interpretedStopCount} exhibits</p>
      </div>
      <button className="museum-icon-button" type="button" onClick={onClose} aria-label="Close Museum directory"><X/></button>
    </div>
    <MuseumDirectorySearch onVisit={onFind}>
    <nav className="museum-collection-links" aria-label="Plan your visit">
      <button className="museum-experiment-link museum-browse-exhibits" type="button" onClick={() => setBrowsing(value => !value)}>
        {browsing ? 'All galleries' : 'Browse exhibits'} <ArrowRight aria-hidden/>
      </button>
      {museumCollectionStudy() && <>
      <button className="museum-experiment-link" type="button" onClick={onVisitGuide}>Tours &amp; working exhibits <ArrowRight/></button>
      <button className="museum-experiment-link" type="button" onClick={onReadingList}>My reading list <ArrowRight/></button>
    </>}
    </nav>
    {!browsing ? <div className="museum-directory-halls" role="group" aria-label="Visit a gallery">
      {MUSEUM_HALLS_IN_ROUTE_ORDER.map(item => <button key={item.id} type="button"
        onClick={() => onHallActivate(item.id)} aria-label={`Visit ${item.galleryNumber} · ${item.title}`}>
        <span>{item.galleryNumber}</span><ArrowRight aria-hidden size={17}/>
        <b>{item.title}</b><small>{item.period}</small>
      </button>)}
    </div> : <>
    <div className="museum-directory-overview">
      <label className="museum-directory-filter">
        <span>Exhibits in</span>
        <select
          value={selectedHallId}
          onChange={(event) => setSelectedHallId(event.currentTarget.value as MuseumHallId)}
        >
          {MUSEUM_HALLS_IN_ROUTE_ORDER.map((item) => <option key={item.id} value={item.id}>{item.galleryNumber} · {item.title}</option>)}
        </select>
      </label>
      <section className="museum-directory-hall-intro">
        <div><p className="eyebrow">{selectedHall.galleryNumber} · {selectedHall.period}</p><h3>{selectedHall.title}</h3><p>{selectedHall.description}</p><p className="museum-directory-sweep">{selectedHall.sweep.join(' → ')}</p></div>
        <div className="museum-directory-hall-actions">
          <button className="btn btn-primary" type="button" onClick={() => onHallActivate(selectedHallId)}>{route.hallId === selectedHallId ? 'Return to this hall' : `Go to ${selectedHall.title}`}</button>
          {selectedHallId === route.hallId && <button className="btn" type="button" onClick={onGuidedStart}>Self-guided route from here</button>}
        </div>
      </section>
    </div>
    <DirectoryContents route={route} hallId={selectedHallId} href={href} push={push} exhibitOrigin="directory" onZoneActivate={onZoneViewpoint} onExhibitActivate={(reference) => {
      onExhibitViewpoint(reference);
      onClose();
    }} onSupplementalActivate={(reference) => {
      onSupplementalViewpoint(reference);
      onClose();
    }}/>
    </>}
    </MuseumDirectorySearch>
  </MuseumModal>;
}

const atmosphereKey = 'philosophy-atlas.museum.atmosphere';
const qualityKey = 'philosophy-atlas.museum.quality';

function savedQuality(): MuseumQuality {
  try {
    const value = localStorage.getItem(qualityKey);
    if (value === 'low' || value === 'high') return value;
  } catch { /* Private browsing can disable storage. */ }
  return 'auto';
}

function Quality({value, onChange}: {value: MuseumQuality; onChange: (mode: MuseumQuality) => void}) {
  return <fieldset className="museum-quality">
    <legend>Quality</legend>
    {([['auto', 'Auto', 'Adapt to this device'], ['low', 'Low', 'Lower resolution and no soft shadows'],
      ['high', 'High', 'Full detail while walking']] as const).map(([mode, label, hint]) =>
      <label key={mode} title={hint}>
        <input name="museum-quality" type="radio" value={mode} checked={value === mode} onChange={() => onChange(mode)}/>
        {label}
      </label>)}
  </fieldset>;
}

function savedAtmosphere(): MuseumAtmosphere | undefined {
  try {
    const stored = localStorage.getItem(atmosphereKey);
    if (stored === 'empty' || stored === 'sound' || stored === 'visitors') return stored;
  } catch { /* The visit also works with browser storage disabled. */ }
}

function Atmosphere({value, onChange}: {value: MuseumAtmosphere; onChange: (mode: MuseumAtmosphere) => void}) {
  if (!museumCollectionStudy()) return null;
  return <fieldset className="museum-atmosphere">
    <legend>Atmosphere throughout the Museum</legend>
    <div>
      {([['visitors', 'Visitors'], ['sound', 'Visitors + sound'], ['empty', 'Empty & quiet']] as const).map(([mode, title]) =>
        <label key={mode}>
          <input type="radio" name="museum-atmosphere" value={mode} checked={mode === value} onChange={() => onChange(mode)}/>
          {title}
        </label>)}
    </div>
  </fieldset>;
}

function Help({returnFocus, onClose, walkingPace, onWalkingPaceChange, atmosphere}: {
  atmosphere: ReactNode;
  returnFocus?: HTMLElement | null;
  onClose: () => void;
  walkingPace: MuseumWalkingPace;
  onWalkingPaceChange: (pace: MuseumWalkingPace) => void;
}) {
  const titleId = useId();
  return <MuseumModal labelledBy={titleId} returnFocus={returnFocus} onClose={onClose}>
    <div className="museum-overlay-head"><div><p className="eyebrow">Controls & access</p><h2 id={titleId}>Explore at your pace</h2></div><button className="museum-icon-button" type="button" onClick={onClose} aria-label="Close Museum help"><X/></button></div>
    <div className="museum-help-grid">
      {atmosphere}
      <section><h3>Move & look</h3><p>Walk with WASD or the arrow keys. Hold Shift to go faster. Move the mouse to turn, or use the comma and period keys. When seated in the auditorium, press Z to toggle zoom. While walking, hold Z to zoom in. Press L to switch between mouse look and a free cursor. With a free cursor, drag to turn or click the floor to walk.</p></section>
      <section><h3>Explore</h3><p>Click an exhibit or press E to read it. Press M for the map or / to find any exhibit. X operates a working exhibit when prompted. In the Grand Auditorium, follow the center aisle to the marked row. Press E to take the third seat on the left or stand up.</p></section>
      <section><h3>Guided tours</h3><p>Press T for tours. A tour starts with a free cursor. Press P to pause, N to advance or G to rejoin the group. At a stop, press Q to see a question and Q again to ask the tour guide. On the long walk, press B to explore the other works in the room. Choose one or visit them all.</p></section>
      <section><h3>Touch</h3><p>Drag the left circle to walk and the right one to look. Tap Interact when a label appears. The map and directory can take you straight to a gallery or an exhibit.</p></section>
      <section><h3>More controls</h3><p>Escape frees the cursor. With the cursor free, press Escape to pause and open the menu. F toggles fullscreen. R resets your position. Space jumps and C or Ctrl slides. Jump during a slide for a running leap.</p></section>
      <fieldset className="museum-walking-pace">
        <legend>Preferred walking speed</legend>
        <label><input type="radio" name="museum-walking-pace" value="standard" checked={walkingPace === 'standard'} onChange={() => onWalkingPaceChange('standard')}/> Standard</label>
        <label><input type="radio" name="museum-walking-pace" value="fast" checked={walkingPace === 'fast'} onChange={() => onWalkingPaceChange('fast')}/> Fast</label>
        <p>Fast is useful for long corridors and remains bounded by the same collision checks. Shift temporarily uses Fast on desktop.</p>
      </fieldset>
    </div>
  </MuseumModal>;
}

function MuseumFallback({route, href, push, onRetry, onReload, immersive, fullscreen, onToggleImmersive, onToggleFullscreen}: {
  route: MuseumRoute;
  href: RouteHref;
  push: RouteNavigator;
  onRetry: () => void;
  onReload: () => void;
  immersive: boolean;
  fullscreen: boolean;
  onToggleImmersive: () => void;
  onToggleFullscreen: () => void;
}) {
  // The optional illustrated edition travels with its own film, guide and book.
  // Ordinary builds must never request a companion file they do not ship.
  const illustrated = Boolean(document.querySelector('meta[name="museum-illustrated-edition"]'));
  return <div className="museum-fallback" role="region" aria-labelledby="museum-fallback-title">
    <section className="museum-illustrated">
      <div>
        <p className="eyebrow">The Philosophy Museum · Galleries 01–04</p>
        <h2 id="museum-fallback-title" tabIndex={-1}>One bronze, two shadows</h2>
        <p>One bronze casts two shadows. From one side you see a horse, from the other a jar. Find the sculpture in Gallery 04.</p>
        {illustrated && <div className="museum-fallback-actions">
            <a href="./first-visit.html" className="btn">First visit</a>
            <a href="./reading-copy.html" className="btn">Read the tour</a>
        </div>}
      </div>
      {illustrated ? <figure>
        <video controls muted playsInline preload="none" poster="./meeting.jpg" src="./in-the-room.mp4"
          aria-label="The group meets at reception, walks to the painting and trades places at the bronze"/>
        <figcaption>A minute in the museum · Silent film with captions</figcaption>
      </figure> : <MuseumWitnessPrint/>}
    </section>
    <p className="museum-illustrated-note">The 3D hall couldn’t open in this browser. You can still explore every work in the directory below.</p>
    <div className="museum-fallback-actions">
      <button className="btn btn-primary" type="button" onClick={onRetry}>Retry 3D hall</button>
      <button className="btn" type="button" onClick={onReload}>Reload atlas</button>
      {immersive && <button className="btn" type="button" onClick={onToggleImmersive}>Exit immersive</button>}
      {fullscreen && <button className="btn" type="button" onClick={onToggleFullscreen}>Exit fullscreen</button>}
      <a className="btn" href={href({kind: 'history'})}>Return to Big History</a>
    </div>
    <div className="museum-fallback-halls">{MUSEUM_HALLS_IN_ROUTE_ORDER.map((hall) => <section key={hall.id}>
      <p className="eyebrow">{hall.galleryNumber} · {hall.period}</p><h2>{hall.title}</h2><p>{hall.description}</p>
      <DirectoryContents route={route} hallId={hall.id} href={href} push={push} showSummaries exhibitOrigin="paused-hall"/>
    </section>)}</div>
  </div>;
}

export function MuseumPage({route, href, push, replace}: {
  route: MuseumRoute;
  href: RouteHref;
  push: RouteNavigator;
  replace: RouteNavigator;
}) {
  const initialGuidedVisit = parseMuseumGuidedVisitContext(window.history.state, route.hallId);
  const [activeHallId, setActiveHallId] = useState<MuseumHallId>(route.hallId);
  const [activeNodeId, setActiveNodeId] = useState(() => route.entry === 'entrance'
    ? (['debate','rehearsal'].some(key=>new URLSearchParams(window.location.search).has(key)) ? auditoriumId : MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId)
    : !route.exhibitId && initialGuidedVisit?.phase === 'final-return'
      ? MUSEUM_BUILDING_MANIFEST.finalThresholdNodeId
    : getMuseumRuntimeHallNode(route.hallId)?.id ?? '');
  const activeNode = getMuseumRuntimeNode(activeNodeId);
  if (!activeNode) throw new Error(`Museum physical node ${activeNodeId || route.hallId} is not registered in the building manifest.`);
  const registration = getMuseumHallRegistration(activeHallId);
  if (!registration) throw new Error(`Museum hall ${route.hallId} is not registered in the persistent world.`);
  const hall = getMuseumHallCatalog(activeHallId)!;
  const definition = registration.definition;
  const layout = definition.layout;
  const exhibit = route.hallId === activeHallId && route.exhibitId ? getMuseumExhibitCatalog(activeHallId, route.exhibitId) : undefined;
  const supplementalExhibit = route.hallId === activeHallId && route.exhibitId
    ? findMuseumSupplementalExhibit(activeHallId, route.exhibitId)
    : undefined;
  const atCuratedHall = activeNode.publicHallId === activeHallId;
  const atGrandEntrance = activeNode.id === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId;
  const atFinalThreshold = activeNode.id === MUSEUM_BUILDING_MANIFEST.finalThresholdNodeId;
  const [visitedGalleries, setVisitedGalleries] = useState<MuseumHallId[]>([]);
  const visitedGalleryNumbers = useMemo(() => visitedGalleries.map(id => getMuseumPublicGalleryNumber(id)), [visitedGalleries]);
  useEffect(() => {
    const id = activeNode.publicHallId;
    if (id) setVisitedGalleries(previous => [...previous.filter(hallId => hallId !== id), id]);
  }, [activeNode.publicHallId]);
  const sceneLocationLabel = activeNode.publicHallId ? hall.title : activeNode.mapLabel;
  const visitContext = route.hallId === activeHallId && route.exhibitId
    ? parseMuseumExhibitVisitContext(window.history.state, route.hallId) ?? directMuseumVisitContext(route.hallId)
    : undefined;
  const guidedVisitContext = parseMuseumGuidedVisitContext(window.history.state, route.hallId);
  const guidedStopIndex = getMuseumBuildingGuidedStopIndex(route.hallId, route.exhibitId);
  const guided = visitContext?.origin === 'guided'
    && guidedStopIndex >= 0
    && (
      !guidedVisitContext
      || (
        guidedVisitContext.phase === 'stop'
        && guidedVisitContext.stepIndex === guidedStopIndex
      )
    );
  const guidedAtFinalReturn = atFinalThreshold
    && guidedVisitContext?.phase === 'final-return'
    && guidedVisitContext.hallId === MUSEUM_BUILDING_GUIDED_FINAL_HALL_ID;
  const experienceRootRef = useRef<HTMLDivElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);
  const sceneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const arrivalAspect = useCallback(() => {
    const canvas = sceneCanvasRef.current;
    if (canvas?.clientHeight) return canvas.clientWidth / canvas.clientHeight;
    // A direct link can stage a reading before WebGL has mounted.
    const header = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
    return window.innerWidth / Math.max(1, window.innerHeight - header);
  }, []);
  const overlayOpenerRef = useRef<HTMLElement | null>(null);
  const beginVisitButtonRef = useRef<HTMLButtonElement | null>(null);
  const resumeButtonRef = useRef<HTMLButtonElement | null>(null);
  const overlayReturnFocusPendingRef = useRef(false);
  const welcomeResumeRef = useRef(false);
  const controlsRef = useRef<MuseumControls | null>(null);
  const poseRef = useRef<MuseumPose>((() => {
    if (route.entry === 'entrance') return {...(activeNode.kind==='auditorium' ? rehearsalStart : activeNode.layout.spawn)};
    if (activeNode.id === MUSEUM_BUILDING_MANIFEST.finalThresholdNodeId) {
      return {...activeNode.layout.spawn};
    }
    const session = loadMuseumSession(layout);
    const marker = parseMuseumExhibitVisitContext(window.history.state, route.hallId);
    if (session && (!route.exhibitId || marker)) {
      return {x: session.x, z: session.z, yaw: session.yaw, pitch: session.pitch};
    }
    const directViewpoint = museumRouteViewpoint(layout, route.exhibitId, arrivalAspect());
    return {...(directViewpoint ?? layout.spawn)};
  })());
  const activeHallIdRef = useRef<MuseumHallId>(activeHallId);
  const activeNodeIdRef = useRef(activeNode.id);
  const activeNodeRef = useRef(activeNode);
  const activeDefinitionRef = useRef(definition);
  activeHallIdRef.current = activeHallId;
  activeNodeIdRef.current = activeNode.id;
  activeNodeRef.current = activeNode;
  activeDefinitionRef.current = definition;
  const nearbyRef = useRef<MuseumExhibitRef | undefined>(undefined);
  const nearbySupplementalRef = useRef<MuseumSupplementalExhibitRef | undefined>(undefined);
  const welcomeRef = useRef<WelcomePoint | undefined>(undefined);
  const lastAnnouncedNearbyRef = useRef<MuseumExhibitRef | undefined>(undefined);
  const lastAnnouncedSupplementalRef = useRef<MuseumSupplementalExhibitRef | undefined>(undefined);
  const lastExhibitContextRef = useRef<MuseumExhibitVisitContext | undefined>(visitContext);
  const pendingCloseRef = useRef<{
    context: MuseumExhibitVisitContext;
    trigger: MuseumExitTrigger;
  } | undefined>(undefined);
  const pendingCrossHallCloseRef = useRef<{
    context: MuseumExhibitVisitContext;
    trigger: MuseumExitTrigger;
  } | undefined>(undefined);
  const previousRouteExhibitRef = useRef(route.exhibitId);
  const previousHallIdRef = useRef(route.hallId);
  const previousEntranceRouteRef = useRef(route.entry);
  const pendingHallTransitionRef = useRef<{sourceHallId: MuseumHallId; targetHallId: MuseumHallId} | undefined>(undefined);
  const pendingHallTravelRef = useRef<{sourceHallId: MuseumHallId; targetHallId: MuseumHallId} | undefined>(undefined);
  const preparedHallEntryKeysRef = useRef<Set<string>>(new Set());
  const renderedHallEntryKeysRef = useRef<Set<string>>(new Set());
  const readyHallEntryKeysRef = useRef<Set<string>>(new Set());
  const readyHallIdsRef = useRef<Set<MuseumHallId>>(new Set());
  const failedHallContentIdsRef = useRef<Set<MuseumHallId>>(new Set());
  const retryingHallIdsRef = useRef<Set<MuseumHallId>>(new Set());
  const hallLoadPromiseRef = useRef<Map<string, Promise<void>>>(new Map());
  const hallRenderWaiterRef = useRef<Map<string, HallRenderWaiter>>(new Map());
  const latestEntranceByHallRef = useRef<Map<MuseumHallId, string>>(new Map());
  const lastSavedHallSignatureRef = useRef<Map<MuseumHallId, string>>(new Map());
  if (visitContext) lastExhibitContextRef.current = visitContext;
  const [nearbyReference, setNearbyReference] = useState<MuseumExhibitRef | undefined>();
  const [nearbySupplementalReference, setNearbySupplementalReference] = useState<MuseumSupplementalExhibitRef | undefined>();
  const [welcome, setWelcome] = useState<WelcomePoint | undefined>();
  const [bookcase, setBookcase] = useState<string>();
  const [modelFocus, setModelFocus] = useState<number>();
  const [mapFocus, setMapFocus] = useState<number>();
  const modelHall = welcome === 'model' && modelFocus
    ? MUSEUM_HALLS.find(h => getMuseumPublicGalleryNumber(h.id) === modelFocus) : undefined;
  const [shelf, setShelf] = useState(0);
  const welcomeStop = welcome && atGrandEntrance ? (welcome === 'bookshop' ? bookshopPrompt(bookcase) : MUSEUM_WELCOME_STOPS[welcome]) : undefined;
  const nearbyId = nearbyReference?.hallId === activeHallId ? nearbyReference.exhibitId : undefined;
  const nearbySupplementalId = nearbySupplementalReference?.hallId === activeHallId
    ? nearbySupplementalReference.supplementalExhibitId
    : undefined;
  const [shortVisit, setShortVisit] = useState<readonly MuseumTrailStop[]>([]);
  const [docent, setDocent] = useState<DocentSession>();
  useEffect(() => () => docent?.dispose(), [docent]);
  useEffect(() => {
    if (docent && !canKeepTourSession(docent.tour,activeNode)) setDocent(undefined);
  }, [docent,activeNode]);
  const shortIndex = shortVisit.findIndex(v => v.id === (nearbySupplementalId ?? nearbyId));
  const nextVisit = shortIndex < 0 ? undefined : shortVisit[shortIndex+1];
  const [readyHallIds, setReadyHallIds] = useState<Set<MuseumHallId>>(() => new Set());
  const [readyHallEntryKeys, setReadyHallEntryKeys] = useState<Set<string>>(() => new Set());
  const [hallLoadStatus, setHallLoadStatus] = useState<Partial<Record<MuseumHallId, MuseumHallLoadStatus>>>({[route.hallId]: 'idle'});
  const [hallEntryLoadStatus, setHallEntryLoadStatus] = useState<Partial<Record<string, MuseumHallLoadStatus>>>({});
  const [hallLoadErrors, setHallLoadErrors] = useState<Partial<Record<MuseumHallId, string>>>({});
  const [hallContentEpochs, setHallContentEpochs] = useState<Partial<Record<MuseumHallId, number>>>({});
  const [approachedHall, setApproachedHall] = useState<MuseumHallApproach | undefined>();
  const [waitingAtDoor, setWaitingAtDoor] = useState<string>();
  const approachedHallId = approachedHall?.hallId;
  const [recentHallId, setRecentHallId] = useState<MuseumHallId | undefined>();
  const residentHallIds = useMemo(() => new Set(resolveMuseumHallResidency({
    activeNodeId: activeNode.id,
    activeHallId: activeNode.publicHallId ? activeHallId : undefined,
    logicalActiveHallId: activeHallId,
    approachedHallId,
    approachedEntranceId: approachedHall?.entranceId,
    recentHallId,
  })), [activeHallId, activeNode.id, activeNode.publicHallId, approachedHall?.entranceId, approachedHallId, recentHallId]);
  const residentHallIdsRef = useRef(residentHallIds);
  residentHallIdsRef.current = residentHallIds;
  const museumPilotPageTelemetryRef = useRef<MuseumPilotPageTelemetry>({
    activeNodeId: activeNode.id,
    activeNodeLabel: activeNode.mapLabel,
    activeHallId,
    ...(activeNode.publicHallId ? {activePhysicalHallId: activeNode.publicHallId} : {}),
    residentHallIds: [...residentHallIds],
    readyHallEntryKeys: [],
    hallLoadStatus: {},
    hallEntryLoadStatus: {},
    hallContentEpochs: {},
    hallStates: {},
  });
  const [announcement, setAnnouncement] = useState('');
  const [visitPhase, setVisitPhase] = useState<MuseumVisitPhase>(() => (
    route.exhibitId
      ? 'explicitly-paused'
      : initialGuidedVisit?.phase === 'final-return'
        ? 'explicitly-paused'
      : parseMuseumHallTravelContext(window.history.state, route.hallId)
        ? 'active'
        : 'unentered'
  ));
  const [overlay, setOverlay] = useState<Overlay>(() => new URLSearchParams(location.search).has('first-walk') ? 'tour' : null);
  const dismissOverlay = useCallback(() => {
    overlayReturnFocusPendingRef.current = true;
    setOverlay(null);
  }, []);
  const [sceneError, setSceneError] = useState<unknown>(() => hasWebGL() ? null : new Error('WebGL is unavailable.'));
  // On a fresh tour menu, let the browser handle the visitor's first
  // click before running any WebGL initialization. Never unmount an active visit.
  const [mountScene,setMountScene]=useState(()=>!(atGrandEntrance && visitPhase==='unentered' &&
    !docent && overlay==='tour' && !sceneError))
  const inMenu=overlay==='tour' && !docent && atGrandEntrance && visitPhase==='unentered' && !sceneError
  useEffect(()=>{
    if(mountScene || inMenu)return
    let id=requestAnimationFrame(()=>{id=requestAnimationFrame(()=>setMountScene(true))})
    return ()=>cancelAnimationFrame(id)
  },[mountScene,inMenu])
  const hadSceneErrorRef = useRef(Boolean(sceneError));
  const previousModalOpenRef = useRef(false);
  const [sceneEpoch, setSceneEpoch] = useState(0);
  const [poseRevision, setPoseRevision] = useState(0);
  const LazyMuseumWorldScene = useMemo(createLazyMuseumWorldScene, [sceneEpoch]);
  const reducedMotion = useReducedMotion();
  const [previousAtmosphere] = useState(savedAtmosphere);
  const [quality, setQuality] = useState(savedQuality);
  const [atmosphere, setAtmosphere] = useState<MuseumAtmosphere>(previousAtmosphere ?? 'visitors');
  // On the first visit give Empty & quiet a chance to avoid all figure
  // requests, even when the canvas is ready behind the welcome panel.
  const awaitingAtmosphere = atGrandEntrance && visitPhase === 'unentered' && !previousAtmosphere;
  const atmosphereControl = <div className="museum-visit-settings">
    <Atmosphere value={atmosphere} onChange={mode => {
      if (mode === 'sound') unlockMuseumPeopleAudio();
      if (mode === 'empty') docent?.mute(true);
      setAtmosphere(mode);
      try { localStorage.setItem(atmosphereKey, mode); } catch { /* Keep the in-memory choice. */ }
    }}/>
    <Quality value={quality} onChange={mode => {
      setQuality(mode);
      try { localStorage.setItem(qualityKey, mode); } catch { /* Use this visit's choice. */ }
    }}/>
  </div>;
  const controlScheme = useMuseumControlScheme();
  const intentionalInterfaceOpen = Boolean(exhibit || supplementalExhibit || overlay);
  const activeHallLoadFailed = Boolean(activeNode.publicHallId) && hallLoadStatus[activeHallId] === 'failed';
  const activeHallLoading = Boolean(activeNode.publicHallId)
    && (hallLoadStatus[activeHallId] === 'idle' || hallLoadStatus[activeHallId] === 'loading');
  const entranceStartOffered = atGrandEntrance
    && visitPhase === 'unentered'
    && !intentionalInterfaceOpen
    && !sceneError
    && !activeHallLoading
    && !activeHallLoadFailed;
  const modalOpen = intentionalInterfaceOpen || entranceStartOffered;
  const blocked = modalOpen || Boolean(sceneError) || activeHallLoading;
  const exploring = visitPhase === 'active';
  const curtain = useHouseCurtain(activeNode, poseRef, reducedMotion, !docent && exploring && !blocked, atmosphere==='empty');
  const doors = useHouseDoors(curtain.definition, reducedMotion, exploring && !blocked);
  const focusSuspended = visitPhase === 'focus-suspended';
  const activeIntent = museumPhaseHasActiveIntent(visitPhase);

  const saveCurrentHallSession = useCallback(() => {
    const currentDefinition = activeDefinitionRef.current;
    if (activeNodeRef.current.publicHallId !== currentDefinition.id) return;
    const currentNearby = nearbyRef.current;
    const pose = poseRef.current;
    const nearbyId = currentNearby?.hallId === currentDefinition.id ? currentNearby.exhibitId : undefined;
    const signature = `${pose.x}|${pose.z}|${pose.yaw}|${pose.pitch}|${nearbyId ?? ''}`;
    if (lastSavedHallSignatureRef.current.get(currentDefinition.id) === signature) return;
    if (saveMuseumSession(
      currentDefinition.layout,
      pose,
      nearbyId,
    )) lastSavedHallSignatureRef.current.set(currentDefinition.id, signature);
  }, []);

  const handleSceneError = useCallback((error: unknown) => {
    controlsRef.current?.blockInput();
    setVisitPhase((phase) => transitionMuseumVisitPhase(phase, 'scene-error'));
    setSceneError(error);
  }, []);

  const waitForHallRender = useCallback((hallId: MuseumHallId, readinessKey: string): Promise<void> => {
    if (renderedHallEntryKeysRef.current.has(readinessKey)) return Promise.resolve();
    const existing = hallRenderWaiterRef.current.get(readinessKey);
    if (existing) return existing.promise;
    let resolve!: () => void;
    let reject!: (error: unknown) => void;
    const promise = new Promise<void>((onResolve, onReject) => {
      resolve = onResolve;
      reject = onReject;
    });
    hallRenderWaiterRef.current.set(readinessKey, {promise, resolve, reject});
    return promise;
  }, []);

  const warmHallRemainder = useCallback((hallId: MuseumHallId) => {
    const warm = () => {
      const connection = (navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}}).connection;
      if (
        activeHallIdRef.current !== hallId
        || document.hidden
        || connection?.saveData
        || connection?.effectiveType === 'slow-2g'
        || connection?.effectiveType === '2g'
      ) return;
      void prefetchMuseumHallRemainder(hallId).catch(() => {
        setAnnouncement(`The ${getMuseumHallCatalog(hallId)?.title ?? 'adjacent gallery'} is open; some object images will use documented fallbacks.`);
      });
    };
    if ('requestIdleCallback' in window) window.requestIdleCallback(warm, {timeout: 2400});
    else globalThis.setTimeout(warm, 250);
  }, []);

  const hallIsResident = useCallback((hallId: MuseumHallId) => {
    return residentHallIdsRef.current.has(hallId);
  }, []);

  const markHallCrossable = useCallback((hallId: MuseumHallId, readinessKey: string) => {
    if (
      failedHallContentIdsRef.current.has(hallId)
      || !preparedHallEntryKeysRef.current.has(readinessKey)
      || !renderedHallEntryKeysRef.current.has(readinessKey)
      || readyHallEntryKeysRef.current.has(readinessKey)
    ) return;
    readyHallEntryKeysRef.current = new Set(readyHallEntryKeysRef.current).add(readinessKey);
    setReadyHallEntryKeys(new Set(readyHallEntryKeysRef.current));
    readyHallIdsRef.current = new Set(readyHallIdsRef.current).add(hallId);
    setReadyHallIds(new Set(readyHallIdsRef.current));
    setHallEntryLoadStatus((current) => ({...current, [readinessKey]: 'ready'}));
    setHallLoadStatus((current) => ({...current, [hallId]: 'ready'}));
    const retried = retryingHallIdsRef.current.delete(hallId);
    setAnnouncement(`${getMuseumHallCatalog(hallId)?.title ?? 'The gallery'} is ready${retried ? ' after retry' : ''}.`);
  }, []);

  const ensureHallEntry = useCallback((hallId: MuseumHallId, entranceId?: string): Promise<void> => {
    const readinessKey = museumHallEntryReadinessKey(hallId, entranceId);
    if (entranceId) latestEntranceByHallRef.current.set(hallId, entranceId);
    if (failedHallContentIdsRef.current.has(hallId)) {
      return Promise.reject(new Error('The gallery renderer must be retried before this hall can reopen.'));
    }
    if (readyHallEntryKeysRef.current.has(readinessKey)) return Promise.resolve();
    const pending = hallLoadPromiseRef.current.get(readinessKey);
    if (pending) return pending;
    const updateHallStatus = entranceId === undefined || hallId !== activeHallIdRef.current;
    setHallEntryLoadStatus((current) => ({...current, [readinessKey]: 'loading'}));
    if (updateHallStatus) {
      setHallLoadStatus((current) => ({...current, [hallId]: 'loading'}));
      setHallLoadErrors((current) => ({...current, [hallId]: undefined}));
    }
    const promise = prefetchMuseumHallEntry(hallId, entranceId).then(() => {
      preparedHallEntryKeysRef.current = new Set(preparedHallEntryKeysRef.current).add(readinessKey);
      if (!hallIsResident(hallId)) throw new MuseumHallResidencyError(hallId);
      return waitForHallRender(hallId, readinessKey);
    }).then(() => {
      if (!preparedHallEntryKeysRef.current.has(readinessKey) || !renderedHallEntryKeysRef.current.has(readinessKey)) {
        throw new MuseumHallResidencyError(hallId);
      }
      markHallCrossable(hallId, readinessKey);
    }).catch((error: unknown) => {
      if (error instanceof MuseumHallResidencyError) {
        setHallEntryLoadStatus((current) => ({...current, [readinessKey]: 'idle'}));
        if (updateHallStatus) setHallLoadStatus((current) => failedHallContentIdsRef.current.has(hallId)
          ? current
          : {...current, [hallId]: 'idle'});
        throw error;
      }
      const message = error instanceof Error ? error.message : 'The gallery could not be prepared.';
      const wasRetrying = retryingHallIdsRef.current.delete(hallId);
      setHallEntryLoadStatus((current) => ({...current, [readinessKey]: 'failed'}));
      if (updateHallStatus) setHallLoadStatus((current) => ({...current, [hallId]: 'failed'}));
      setHallLoadErrors((current) => ({...current, [hallId]: message}));
      if (wasRetrying) setAnnouncement(`${getMuseumHallCatalog(hallId)?.title ?? 'The gallery'} retry failed.`);
      throw error;
    }).finally(() => {
      hallLoadPromiseRef.current.delete(readinessKey);
    });
    hallLoadPromiseRef.current.set(readinessKey, promise);
    return promise;
  }, [hallIsResident, markHallCrossable, waitForHallRender]);

  const handleHallContentReady = useCallback((hallId: MuseumHallId, readinessKey: string) => {
    renderedHallEntryKeysRef.current = new Set(renderedHallEntryKeysRef.current).add(readinessKey);
    const waiter = hallRenderWaiterRef.current.get(readinessKey);
    if (waiter) {
      hallRenderWaiterRef.current.delete(readinessKey);
      waiter.resolve();
    }
    markHallCrossable(hallId, readinessKey);
  }, [markHallCrossable]);

  const handleHallContentUnavailable = useCallback((hallId: MuseumHallId, readinessKey: string) => {
    renderedHallEntryKeysRef.current = new Set([...renderedHallEntryKeysRef.current].filter((key) => key !== readinessKey));
    readyHallEntryKeysRef.current = new Set([...readyHallEntryKeysRef.current].filter((key) => key !== readinessKey));
    setReadyHallEntryKeys(new Set(readyHallEntryKeysRef.current));
    setHallEntryLoadStatus((current) => ({...current, [readinessKey]: 'idle'}));
    const waiter = hallRenderWaiterRef.current.get(readinessKey);
    if (waiter) {
      hallRenderWaiterRef.current.delete(readinessKey);
      waiter.reject(new MuseumHallResidencyError(hallId));
    }
  }, []);

  // A turn away can evict a gallery while its lighting or lazy component
  // is still loading, before any mounted readiness signal has a cleanup.
  useEffect(() => {
    for (const key of hallRenderWaiterRef.current.keys()) {
      const hallId = MUSEUM_WORLD_REGISTRY.find(({definition}) => museumHallReadinessKeyBelongsTo(key, definition.id))?.definition.id;
      if (hallId && !residentHallIds.has(hallId)) handleHallContentUnavailable(hallId, key);
    }
  }, [residentHallIds, handleHallContentUnavailable]);

  const retryHallContent = useCallback((hallId: MuseumHallId) => {
    if (isRouteLoadError(hallLoadErrors[hallId])) {
      saveCurrentHallSession();
      window.location.reload();
      return;
    }
    failedHallContentIdsRef.current.delete(hallId);
    retryingHallIdsRef.current.add(hallId);
    setAnnouncement(`Retrying ${getMuseumHallCatalog(hallId)?.title ?? 'the gallery'}…`);
    const entranceId = activeNodeRef.current.publicHallId === hallId
      ? undefined
      : latestEntranceByHallRef.current.get(hallId);
    const readinessKey = museumHallEntryReadinessKey(hallId, entranceId);
    preparedHallEntryKeysRef.current = new Set([...preparedHallEntryKeysRef.current].filter((key) => !museumHallReadinessKeyBelongsTo(key, hallId)));
    renderedHallEntryKeysRef.current = new Set([...renderedHallEntryKeysRef.current].filter((key) => !museumHallReadinessKeyBelongsTo(key, hallId)));
    readyHallEntryKeysRef.current = new Set([...readyHallEntryKeysRef.current].filter((key) => !museumHallReadinessKeyBelongsTo(key, hallId)));
    readyHallIdsRef.current = new Set([...readyHallIdsRef.current].filter((id) => id !== hallId));
    setReadyHallEntryKeys(new Set(readyHallEntryKeysRef.current));
    setReadyHallIds(new Set(readyHallIdsRef.current));
    setHallContentEpochs((current) => ({...current, [hallId]: (current[hallId] ?? 0) + 1}));
    setHallLoadStatus((current) => ({...current, [hallId]: 'idle'}));
    window.requestAnimationFrame(() => document.getElementById('museum-title')?.focus({preventScroll: true}));
    setHallEntryLoadStatus((current) => ({...current, [readinessKey]: 'idle'}));
    void ensureHallEntry(hallId, entranceId).then(() => {
      if (activeHallIdRef.current === hallId) warmHallRemainder(hallId);
    }).catch(() => undefined);
  }, [ensureHallEntry, hallLoadErrors, saveCurrentHallSession, warmHallRemainder]);

  const handleHallContentError = useCallback((hallId: MuseumHallId, error: unknown) => {
    failedHallContentIdsRef.current.add(hallId);
    readyHallEntryKeysRef.current = new Set([...readyHallEntryKeysRef.current].filter((key) => !museumHallReadinessKeyBelongsTo(key, hallId)));
    renderedHallEntryKeysRef.current = new Set([...renderedHallEntryKeysRef.current].filter((key) => !museumHallReadinessKeyBelongsTo(key, hallId)));
    readyHallIdsRef.current = new Set([...readyHallIdsRef.current].filter((id) => id !== hallId));
    setReadyHallEntryKeys(new Set(readyHallEntryKeysRef.current));
    setReadyHallIds(new Set(readyHallIdsRef.current));
    setHallLoadStatus((current) => ({...current, [hallId]: 'failed'}));
    setHallLoadErrors((current) => ({...current, [hallId]: error instanceof Error ? error.message : 'The gallery content could not be rendered.'}));
    for (const [readinessKey, waiter] of hallRenderWaiterRef.current) {
      if (!museumHallReadinessKeyBelongsTo(readinessKey, hallId)) continue;
      hallRenderWaiterRef.current.delete(readinessKey);
      waiter.reject(error);
    }
    if (hallId === activeHallIdRef.current) {
      controlsRef.current?.pauseExploring();
      setVisitPhase((phase) => transitionMuseumVisitPhase(phase, 'scene-error'));
    }
  }, []);

  const promotePreparedEntranceToActive = useCallback((hallId: MuseumHallId, entranceId: string) => {
    const entryKey = museumHallEntryReadinessKey(hallId, entranceId);
    if (!readyHallEntryKeysRef.current.has(entryKey)) return;
    const activeKey = museumHallEntryReadinessKey(hallId);
    preparedHallEntryKeysRef.current = new Set(preparedHallEntryKeysRef.current).add(activeKey);
    renderedHallEntryKeysRef.current = new Set(renderedHallEntryKeysRef.current).add(activeKey);
    readyHallEntryKeysRef.current = new Set(readyHallEntryKeysRef.current).add(activeKey);
    readyHallIdsRef.current = new Set(readyHallIdsRef.current).add(hallId);
    setReadyHallEntryKeys(new Set(readyHallEntryKeysRef.current));
    setReadyHallIds(new Set(readyHallIdsRef.current));
    setHallEntryLoadStatus((current) => ({...current, [activeKey]: 'ready'}));
    setHallLoadStatus((current) => ({...current, [hallId]: 'ready'}));
  }, []);

  const openExhibit = useCallback((id: MuseumExhibitId) => {
    void loadMuseumPrimaryRuntimeContent();
    const origin: MuseumExhibitOrigin = museumPhaseHasActiveIntent(visitPhase) ? 'active-exploration' : 'paused-hall';
    const currentDefinition = activeDefinitionRef.current;
    const context = createMuseumExhibitVisitContext(currentDefinition.id, origin);
    controlsRef.current?.blockInput();
    saveCurrentHallSession();
    lastExhibitContextRef.current = context;
    push({kind: 'museum', hallId: currentDefinition.id, exhibitId: id}, {
      state: withoutMuseumGuidedVisit(
        museumHistoryStateWithVisitContext(window.history.state, context),
      ),
    });
  }, [push, saveCurrentHallSession, visitPhase]);

  const openSupplementalExhibit = useCallback((id: MuseumSupplementalExhibitId) => {
    const record = findMuseumSupplementalExhibit(activeHallIdRef.current, id);
    if (!record) return;
    const origin: MuseumExhibitOrigin = museumPhaseHasActiveIntent(visitPhase) ? 'active-exploration' : 'paused-hall';
    const context = createMuseumExhibitVisitContext(activeHallIdRef.current, origin);
    saveCurrentHallSession();
    controlsRef.current?.blockInput();
    setOverlay(null);
    lastExhibitContextRef.current = context;
    push({kind: 'museum', hallId: activeHallIdRef.current, exhibitId: id}, {
      state: withoutMuseumGuidedVisit(
        museumHistoryStateWithVisitContext(window.history.state, context),
      ),
    });
  }, [push, saveCurrentHallSession, visitPhase]);

  const returnToEntrance = useCallback((mode: 'travel' | 'reset', meeting?: MuseumPose) => {
    if (!meeting) setDocent(undefined);
    setShortVisit([]);
    const targetHallId: MuseumHallId = 'mediterranean-beginnings-classical';
    const targetRegistration = getMuseumHallRegistration(targetHallId);
    const targetNode = getMuseumRuntimeNode(MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId);
    if (!targetRegistration || !targetNode) {
      setAnnouncement('The authored Museum orientation point is unavailable.');
      return;
    }
    const sourceHallId = activeHallIdRef.current;
    if (mode === 'travel') saveCurrentHallSession();
    controlsRef.current?.pauseExploring();
    activeHallIdRef.current = targetHallId;
    activeNodeIdRef.current = targetNode.id;
    activeNodeRef.current = targetNode;
    activeDefinitionRef.current = targetRegistration.definition;
    if (mode === 'reset') [...new Set<MuseumHallId>([sourceHallId, targetHallId])].forEach((hallId) => {
      removeMuseumSession(hallId);
      lastSavedHallSignatureRef.current.delete(hallId);
    });
    pendingHallTravelRef.current = undefined;
    pendingCrossHallCloseRef.current = undefined;
    pendingHallTransitionRef.current = undefined;
    setActiveHallId(targetHallId);
    setActiveNodeId(targetNode.id);
    setApproachedHall(undefined);
    setRecentHallId(undefined);
    residentHallIdsRef.current = new Set();
    poseRef.current = {...(meeting ?? targetNode.layout.reset)};
    nearbyRef.current = undefined;
    setNearbyReference(undefined);
    nearbySupplementalRef.current = undefined;
    setNearbySupplementalReference(undefined);
    welcomeRef.current = undefined;
    setWelcome(undefined);
    welcomeResumeRef.current = false;
    setOverlay(null);
    setVisitPhase(mode === 'reset' ? 'explicitly-paused' : 'active');
    setAnnouncement(mode === 'reset' ? 'Position reset to the Grand Entrance and visitor map.' : 'Returned to the Grand Entrance.');
    setPoseRevision((value) => value + 1);
    const resetHistoryState = museumHistoryStateWithHallTravelContext(
      museumHistoryStateWithGuidedVisitContext(
        museumHistoryStateWithVisitContext(window.history.state, undefined),
        undefined,
      ),
      undefined,
    );
    replace({kind: 'museum', hallId: targetHallId, entry: 'entrance'}, {state: resetHistoryState});
    if (mode === 'travel' && !meeting) controlsRef.current?.restoreTravelLook();
    if (mode === 'travel') window.requestAnimationFrame(() => {
      if (activeNodeIdRef.current === targetNode.id) controlsRef.current?.resumeWithoutGesture();
    });
  }, [replace, saveCurrentHallSession]);
  const resetPosition = useCallback(() => returnToEntrance('reset'), [returnToEntrance]);

  const showWelcome = useCallback((panel: Exclude<Overlay,null>) => {
    overlayOpenerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : sceneCanvasRef.current;
    const resumeOnClose = museumPhaseHasActiveIntent(visitPhase);
    welcomeResumeRef.current = resumeOnClose;
    saveCurrentHallSession();
    if (resumeOnClose) controlsRef.current?.blockInput();
    else {
      controlsRef.current?.pauseExploring();
      setVisitPhase((phase) => transitionMuseumVisitPhase(phase, 'explicit-pause'));
    }
    setOverlay(panel);
  }, [saveCurrentHallSession, visitPhase]);

  const showVisitorMap = useCallback(() => {
    setMapFocus(welcomeRef.current === 'model' ? modelFocus : undefined);
    showWelcome('visitor-map');
  }, [modelFocus, showWelcome]);

  const openVisitorMap = useCallback(() => {
    if (activeNodeIdRef.current !== MUSEUM_VISITOR_MAP_KIOSK.nodeId || welcomeRef.current !== 'kiosk') {
      setAnnouncement('The Museum visitor map is in the Grand Entrance. Move closer to the illuminated kiosk to use it.');
      return;
    }
    showVisitorMap();
  }, [showVisitorMap]);

  const closeWelcome = useCallback(() => {
    const resume = welcomeResumeRef.current && museumPhaseHasActiveIntent(visitPhase);
    welcomeResumeRef.current = false;
    dismissOverlay();
    if (resume) window.requestAnimationFrame(() => controlsRef.current?.resumeWithoutGesture());
  }, [dismissOverlay, visitPhase]);

  const interactNearby = useCallback(() => {
    if (curtain.action) return curtain.toggle();
    const stop = welcomeRef.current;
    if (stop && activeNodeIdRef.current === MUSEUM_VISITOR_MAP_KIOSK.nodeId) {
      if (stop === 'bookshop') setShelf(shelfForFurniture(bookcase));
      if (stop === 'kiosk') openVisitorMap();
      else if (stop === 'model') showVisitorMap();
      else showWelcome(stop);
      return;
    }
    const supplementalReference = nearbySupplementalRef.current;
    if (supplementalReference?.hallId === activeHallIdRef.current) {
      openSupplementalExhibit(supplementalReference.supplementalExhibitId);
      return;
    }
    const reference = nearbyRef.current;
    if (reference?.hallId === activeHallIdRef.current) openExhibit(reference.exhibitId);
  }, [bookcase, curtain.action, curtain.toggle, openExhibit, openSupplementalExhibit, openVisitorMap, showVisitorMap, showWelcome]);

  // A room guide can only move the visitor between works mounted in
  // the current hall. Leave the active visit, history and group in place.
  const visitRoomWork = (destination: RoomVisit) => {
    if (!docent || destination.room.hallId !== activeNodeRef.current.publicHallId) return;
    if (!docent.stepAside(destination)) return;
    controlsRef.current?.clearInput();
    poseRef.current = {...destination.room.works[destination.position].pose};
    setPoseRevision(value=>value+1);
    if (overlay === 'room') closeWelcome();
  };
  const nextOnTour = () => {
    const aside = docent?.get().aside;
    if (!aside) return docent?.next();
    if (aside.position+1 === aside.room.works.length) return docent?.rejoin();
    visitRoomWork({...aside,position:aside.position+1});
  };

  const controls = useMuseumControls({
    active: exploring,
    suspended: focusSuspended,
    blocked: modalOpen || Boolean(sceneError) || activeHallLoadFailed,
    loading: activeHallLoading,
    guided: Boolean(docent),
    surfaceRef: backgroundRef,
    controlScheme,
    seated: curtain.seated,
    canInteract: Boolean(nearbyId || nearbySupplementalId || welcomeStop || curtain.action),
    onInteract: interactNearby,
    onManualInput: docent?.manual,
    onNextStop: docent ? nextOnTour : nextVisit ? () => visitTrailStop(nextVisit) : undefined,
    onReset: resetPosition,
    onOpenVisitorMap: showVisitorMap,
    onOpenTours: museumCollectionStudy() && !museumPilotDebugEnabled() ? () => showWelcome('tour') : undefined,
    onFindExhibit: () => showWelcome('find'),
    onPause: () => setVisitPhase((phase) => transitionMuseumVisitPhase(phase, 'explicit-pause')),
    onSuspend: () => setVisitPhase((phase) => transitionMuseumVisitPhase(phase, 'focus-lost')),
    onReactivate: () => setVisitPhase((phase) => transitionMuseumVisitPhase(phase, 'scene-reactivate')),
  });
  controlsRef.current = controls;

  const experience = useMuseumExperienceMode({
    experienceRootRef,
    shortcutBlocked: blocked,
  });

  const activateHall = useCallback((
    hallId: MuseumHallId,
    pose?: MuseumPose,
    activation: 'paused' | 'resumable' = 'paused',
  ): boolean => {
    const targetRegistration = getMuseumHallRegistration(hallId);
    const targetNode = getMuseumRuntimeHallNode(hallId);
    if (!targetRegistration || !targetNode) return false;
    setDocent(undefined);
    setShortVisit([]);
    const sourceHallId = activeHallIdRef.current;
    if (hallId !== sourceHallId) saveCurrentHallSession();
    const targetLayout = targetRegistration.definition.layout;
    const session = pose ? undefined : loadMuseumSession(targetLayout);
    const targetPose = pose
      ?? (session ? {x: session.x, z: session.z, yaw: session.yaw, pitch: session.pitch} : undefined)
      ?? targetLayout.spawn;
    activeHallIdRef.current = hallId;
    activeNodeIdRef.current = targetNode.id;
    activeNodeRef.current = targetNode;
    activeDefinitionRef.current = targetRegistration.definition;
    setActiveHallId(hallId);
    setActiveNodeId(targetNode.id);
    setApproachedHall(undefined);
    if (hallId !== sourceHallId) setRecentHallId(sourceHallId);
    residentHallIdsRef.current = new Set(resolveMuseumHallResidency({
      activeNodeId: activeNodeRef.current.id,
      activeHallId: hallId,
      recentHallId: hallId === sourceHallId ? recentHallId : sourceHallId,
    }));
    poseRef.current = {...targetPose};
    nearbyRef.current = undefined;
    setNearbyReference(undefined);
    nearbySupplementalRef.current = undefined;
    setNearbySupplementalReference(undefined);
    welcomeRef.current = undefined;
    setWelcome(undefined);
    if (activation === 'paused') {
      controlsRef.current?.pauseExploring();
      setVisitPhase('explicitly-paused');
    } else {
      setVisitPhase((phase) => transitionMuseumVisitPhase(phase, 'resume-active-origin'));
    }
    setOverlay(null);
    setPoseRevision((value) => value + 1);
    void ensureHallEntry(hallId).catch(() => undefined);
    return true;
  }, [ensureHallEntry, recentHallId, saveCurrentHallSession]);

  const resumeTravelWhenReady = useCallback((hallId: MuseumHallId) => {
    void ensureHallEntry(hallId).then(() => {
      if (activeHallIdRef.current !== hallId || !readyHallIdsRef.current.has(hallId)) return;
      // activateHall already resumed this visit. Preserve any subsequent
      // focus loss or denied capture while the destination was loading.
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
        if (activeHallIdRef.current !== hallId) return;
        controlsRef.current?.resumeWithoutGesture();
      }));
    }).catch(() => {
      if (activeHallIdRef.current !== hallId) return;
      controlsRef.current?.pauseExploring();
      setVisitPhase('explicitly-paused');
      setAnnouncement(`${getMuseumHallCatalog(hallId)?.title ?? 'The selected gallery'} could not be prepared. Retry is available.`);
      window.requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('.museum-hall-load-error button')?.focus({preventScroll: true});
      });
    });
  }, [ensureHallEntry]);

  const travelToHall = useCallback((hallId: MuseumHallId, destination: MuseumPose): boolean => {
    const sourceHallId = activeHallIdRef.current;
    const sourceAtGrandEntrance = usesEntranceRoute(activeNodeRef.current);
    const clearedSourceState = museumHistoryStateWithGuidedVisitContext(
      museumHistoryStateWithVisitContext(window.history.state, undefined),
      undefined,
    );
    const sourceHistoryState = museumHistoryStateWithHallTravelContext(
      clearedSourceState,
      sourceAtGrandEntrance ? undefined : createMuseumHallTravelContext(sourceHallId),
    );
    window.history.replaceState(sourceHistoryState, '');
    const targetHistoryState = museumHistoryStateWithHallTravelContext(
      sourceHistoryState,
      createMuseumHallTravelContext(hallId),
    );
    welcomeResumeRef.current = false;
    overlayOpenerRef.current = sceneCanvasRef.current;
    if (!activateHall(hallId, destination, 'resumable')) return false;
    saveMuseumSession(getMuseumHallRegistration(hallId)!.definition.layout, destination);
    if (hallId !== sourceHallId || sourceAtGrandEntrance) {
      pendingHallTravelRef.current = {sourceHallId, targetHallId: hallId};
      push({kind: 'museum', hallId}, {state: targetHistoryState});
    } else {
      window.history.replaceState(targetHistoryState, '');
    }
    resumeTravelWhenReady(hallId);
    return true;
  }, [activateHall, push, resumeTravelWhenReady]);

  const visitHallFromDirectory = useCallback((hallId: MuseumHallId) => {
    const targetRegistration = getMuseumHallRegistration(hallId);
    const node = getMuseumVisitorMapNode(hallId);
    const destination = targetRegistration && node
      ? resolveMuseumVisitorMapDestination(targetRegistration.definition, node)
      : undefined;
    if (!destination || !travelToHall(hallId, destination)) {
      setAnnouncement('That Museum gallery does not have a valid safe arrival.');
      return;
    }
    controlsRef.current?.restoreTravelLook();
    setAnnouncement(`Arrived at ${getMuseumHallCatalog(hallId)?.title ?? 'the selected gallery'}. Continue exploring.`);
  }, [travelToHall]);

  const visitHallFromVisitorMap = useCallback((hallId: MuseumHallId) => {
    const targetRegistration = getMuseumHallRegistration(hallId);
    const node = getMuseumVisitorMapNode(hallId);
    const destination = targetRegistration && node
      ? resolveMuseumVisitorMapDestination(targetRegistration.definition, node)
      : undefined;
    if (!targetRegistration || !destination) {
      setAnnouncement('That Museum gallery does not have a valid visitor-map destination.');
      return;
    }
    if (!travelToHall(hallId, destination)) return;
    controlsRef.current?.restoreTravelLook();
    setAnnouncement(`Arrived at a safe location in ${getMuseumHallCatalog(hallId)?.title ?? 'the selected gallery'}. Continue exploring.`);
  }, [travelToHall]);

  const resumeLastMuseumVisit = useCallback(() => {
    const lastVisit = loadMuseumLastVisit();
    const lastVisitHallId = lastVisit
      && MUSEUM_HALLS.some(({id}) => id === lastVisit.hallId)
      ? lastVisit.hallId as MuseumHallId
      : undefined;
    const targetRegistration = lastVisitHallId ? getMuseumHallRegistration(lastVisitHallId) : undefined;
    const targetMapNode = lastVisitHallId ? getMuseumVisitorMapNode(lastVisitHallId) : undefined;
    const semanticSession = targetRegistration
      ? loadMuseumSession(targetRegistration.definition.layout)
      : undefined;
    const fallbackDestination = targetRegistration && targetMapNode
      ? resolveMuseumVisitorMapDestination(targetRegistration.definition, targetMapNode)
      : undefined;
    const destination = semanticSession
      ? {
          x: semanticSession.x,
          z: semanticSession.z,
          yaw: semanticSession.yaw,
          pitch: semanticSession.pitch,
        }
      : fallbackDestination;
    if (!lastVisitHallId || !targetRegistration || !destination || !travelToHall(lastVisitHallId, destination)) {
      setAnnouncement('No safe saved Museum visit is available yet. Begin the chronological route or choose a curated gallery from the map.');
      return;
    }
    setAnnouncement(`Resumed your last visit in ${getMuseumHallCatalog(lastVisitHallId)?.title ?? 'the saved gallery'}.`);
  }, [travelToHall]);

  const startAtForumCrosscut = useCallback(() => {
    const forumHallId: MuseumHallId = 'core-questions-forum';
    const forumNode = getMuseumRuntimeHallNode(forumHallId);
    const crosscutEntrance = forumNode?.entrances.find(({id}) => id === 'N0')
      ?? forumNode?.entrances.find(({id}) => id === 'S0');
    if (!crosscutEntrance || !travelToHall(forumHallId, crosscutEntrance.arrivalPose)) {
      setAnnouncement('The Forum crosscut arrival could not be prepared.');
      return;
    }
    setAnnouncement('Arrived at the Core Questions Forum on the north–south crosscut.');
  }, [travelToHall]);

  const stageZoneViewpoint = useCallback((hallId: MuseumHallId, zoneId: string) => {
    const targetRegistration = getMuseumHallRegistration(hallId);
    const targetHall = getMuseumHallCatalog(hallId);
    if (!targetRegistration || !targetHall) return;
    const exhibitIds = new Set<string>(targetHall.exhibits.filter((item) => item.zoneId === zoneId).map(({id}) => id));
    getMuseumSupplementalExhibitsForHall(hallId)
      .filter(({layout}) => layout.zoneId === zoneId)
      .forEach(({exhibit}) => exhibitIds.add(exhibit.id));
    const view = targetRegistration.definition.layout.entryViews.find((item) => item.semanticZoneId === zoneId)
      ?? targetRegistration.definition.layout.entryViews.find((item) => item.expectedVisibleExhibitIds.some((id) => exhibitIds.has(id)))
      ?? targetRegistration.definition.layout.entryViews.find((item) => item.spatialCellId === zoneId);
    if (!view) return;
    activateHall(hallId, view.pose);
    saveMuseumSession(targetRegistration.definition.layout, view.pose);
    push(
      {kind: 'museum', hallId},
      {state: withoutMuseumGuidedVisit(
        museumHistoryStateWithVisitContext(window.history.state, undefined),
      )},
    );
  }, [activateHall, push]);

  const handleNodeTransition = useCallback((transition: MuseumNodeTransition | TourArrival) => {
    const {arrival,targetNode} = transition;
    const connection = 'connection' in transition ? transition.connection : undefined;
    const sourcePose = 'crossingPose' in transition ? transition.crossingPose : poseRef.current;
    if (!connection && targetNode.kind === 'entrance') {
      returnToEntrance('travel',arrival);
      return true;
    }
    const source = activeNodeRef.current;
    if (connection && (source.id !== connection.sourceNodeId || targetNode.id !== connection.targetNodeId)) {
      setAnnouncement('The connected doorway changed before the crossing could finish.');
      return false;
    }
    const targetRegistration = targetNode.publicHallId
      ? getMuseumHallRegistration(targetNode.publicHallId)
      : undefined;
    if (targetNode.publicHallId && !targetRegistration) {
      setAnnouncement('The connected gallery is not registered in this Museum build.');
      return false;
    }
    const sourceNearby = nearbyRef.current;
    if (source.publicHallId) {
      const sourceHall = getMuseumHallRegistration(source.publicHallId)?.definition;
      const sourceEntrance = source.entrances.find(({id}) => id === connection?.localEntranceId);
      const safeSourcePose = sourceEntrance
        ? {...sourceEntrance.arrivalPose, yaw: sourcePose.yaw, pitch: sourcePose.pitch}
        : sourcePose;
      if (sourceHall) saveMuseumSession(sourceHall.layout, safeSourcePose, sourceNearby?.hallId === source.publicHallId ? sourceNearby.exhibitId : undefined);
    }
    poseRef.current = arrival;
    activeNodeIdRef.current = targetNode.id;
    activeNodeRef.current = targetNode;
    setActiveNodeId(targetNode.id);
    setApproachedHall(undefined);
    nearbyRef.current = undefined;
    setNearbyReference(undefined);
    nearbySupplementalRef.current = undefined;
    setNearbySupplementalReference(undefined);
    welcomeRef.current = undefined;
    setWelcome(undefined);
    setOverlay(null);
    if (targetNode.publicHallId && targetRegistration) {
      const targetHallId = targetNode.publicHallId;
      const previousHallId = activeHallIdRef.current;
      if (connection) promotePreparedEntranceToActive(targetHallId, connection.targetEntranceId);
      else void ensureHallEntry(targetHallId).catch(() => undefined);
      saveMuseumSession(targetRegistration.definition.layout, arrival);
      if (previousHallId !== targetHallId) {
        // A long aisle may already have released the previous gallery.
        // Don't rebuild it behind the visitor on the first frame inside.
        const keep = !isMuseumCoherentPilotEnabled() || residentHallIdsRef.current.has(previousHallId);
        setRecentHallId(keep ? previousHallId : undefined);
      }
      activeHallIdRef.current = targetHallId;
      activeDefinitionRef.current = targetRegistration.definition;
      setActiveHallId(targetHallId);
      setAnnouncement(`Entered ${getMuseumHallCatalog(targetHallId)?.title}.`);
      const clearsEntranceRoute = usesEntranceRoute(source);
      if (previousHallId !== targetHallId || clearsEntranceRoute) {
        pendingHallTransitionRef.current = {sourceHallId: previousHallId, targetHallId};
        const routeState = museumHistoryStateWithHallTravelContext(
          museumHistoryStateWithGuidedVisitContext(
            museumHistoryStateWithVisitContext(window.history.state, undefined),
            undefined,
          ),
          undefined,
        );
        replace(
          {kind: 'museum', hallId: targetHallId},
          {state: routeState},
        );
      } else {
        pendingHallTransitionRef.current = undefined;
      }
    } else {
      if (source.publicHallId && isMuseumCoherentPilotEnabled()) {
        setRecentHallId(source.publicHallId);
      }
      setAnnouncement(`Entered ${targetNode.mapLabel}.`);
    }
    setPoseRevision((value) => value + 1);
    return true;
  }, [promotePreparedEntranceToActive, replace, ensureHallEntry, returnToEntrance]);

  const handleNodeTransitionBlocked = useCallback((
    connection: MuseumDirectedConnection,
    reason: MuseumNodeTransitionBlockReason,
  ) => {
    if (reason === 'invalid-target') {
      const targetNode = getMuseumRuntimeNode(connection.targetNodeId);
      console.error(
        `[museum] Safety-blocked invalid seam ${connection.id} into ${connection.targetNodeId}.`,
      );
      setAnnouncement(
        `Safety stop: the connection to ${targetNode?.mapLabel ?? 'the adjoining space'} is misaligned. Use Reset position and report this doorway.`,
      );
      return;
    }
    const targetHallId = getMuseumConnectionTargetHallId(connection);
    if (!targetHallId) {
      setAnnouncement('Preparing the adjoining museum space before you cross…');
      return;
    }
    const target = getMuseumHallCatalog(targetHallId);
    const readinessKey = museumHallEntryReadinessKey(targetHallId, connection.targetEntranceId);
    setWaitingAtDoor(readinessKey);
    const status = hallEntryLoadStatus[readinessKey];
    setAnnouncement(status === 'failed'
      ? `${target?.title ?? 'The connected gallery'} could not be prepared. Use the visible Retry control.`
      : `Preparing ${target?.title ?? 'the connected gallery'} before you cross…`);
    void ensureHallEntry(targetHallId, connection.targetEntranceId).catch(() => undefined);
  }, [ensureHallEntry, hallEntryLoadStatus]);

  const handleApproachHall = useCallback((approach: MuseumHallApproach | undefined) => {
    setApproachedHall(approach);
    setWaitingAtDoor(undefined);
    if (!approach) return;
    const {hallId, entranceId} = approach;
    residentHallIdsRef.current = new Set(resolveMuseumHallResidency({
      activeNodeId: activeNodeRef.current.id,
      activeHallId: activeNodeRef.current.publicHallId ? activeHallIdRef.current : undefined,
      logicalActiveHallId: activeHallIdRef.current,
      approachedHallId: hallId,
      approachedEntranceId: entranceId,
      recentHallId,
    }));
    void ensureHallEntry(hallId, entranceId).catch(() => undefined);
  }, [ensureHallEntry, recentHallId]);

  // Start the single visible doorway alongside the lazy scene import. Waiting
  // for the player rig's first effect puts its requests behind shader setup.
  useEffect(() => {
    // Keep the handoff alive if Begin is pressed before the canvas mounts.
    if (!atGrandEntrance || sceneError || sceneCanvasRef.current || !isMuseumCoherentPilotEnabled()) return;
    handleApproachHall(resolveMuseumHallApproachAtPose(activeNode, poseRef.current));
    return warmMuseumOpeningImages();
  }, [activeNode, atGrandEntrance, sceneError, handleApproachHall]);

  const stageExhibitViewpoint = useCallback((reference: MuseumExhibitRef) => {
    const targetRegistration = getMuseumHallRegistration(reference.hallId);
    const targetNode = getMuseumRuntimeHallNode(reference.hallId);
    const viewpoint = targetNode && museumRouteViewpoint(targetNode.layout, reference.exhibitId, arrivalAspect());
    if (!viewpoint) return;
    if (reference.hallId !== activeHallIdRef.current) saveCurrentHallSession();
    if (!targetRegistration || !targetNode) return;
    activeHallIdRef.current = reference.hallId;
    activeNodeIdRef.current = targetNode.id;
    activeNodeRef.current = targetNode;
    activeDefinitionRef.current = targetRegistration.definition;
    setActiveHallId(reference.hallId);
    setActiveNodeId(targetNode.id);
    setApproachedHall(undefined);
    poseRef.current = {...viewpoint};
    nearbyRef.current = reference;
    setNearbyReference(reference);
    nearbySupplementalRef.current = undefined;
    setNearbySupplementalReference(undefined);
    welcomeRef.current = undefined;
    setWelcome(undefined);
    saveMuseumSession(targetRegistration.definition.layout, poseRef.current, reference.exhibitId);
    setPoseRevision((value) => value + 1);
  }, [arrivalAspect, saveCurrentHallSession]);

  const stageSupplementalViewpoint = useCallback((reference: MuseumSupplementalExhibitRef) => {
    const targetRegistration = getMuseumHallRegistration(reference.hallId);
    const targetNode = getMuseumRuntimeHallNode(reference.hallId);
    const viewpoint = targetNode && museumRouteViewpoint(targetNode.layout, reference.supplementalExhibitId, arrivalAspect());
    if (!targetRegistration || !targetNode || !viewpoint) return;
    if (reference.hallId !== activeHallIdRef.current) saveCurrentHallSession();
    activeHallIdRef.current = reference.hallId;
    activeNodeIdRef.current = targetNode.id;
    activeNodeRef.current = targetNode;
    activeDefinitionRef.current = targetRegistration.definition;
    setActiveHallId(reference.hallId);
    setActiveNodeId(targetNode.id);
    setApproachedHall(undefined);
    poseRef.current = {...viewpoint};
    nearbyRef.current = undefined;
    setNearbyReference(undefined);
    nearbySupplementalRef.current = reference;
    setNearbySupplementalReference(reference);
    welcomeRef.current = undefined;
    setWelcome(undefined);
    saveMuseumSession(targetRegistration.definition.layout, poseRef.current);
    setPoseRevision((value) => value + 1);
  }, [arrivalAspect, saveCurrentHallSession]);

  const beginExploring = () => {
    if (
      sceneError
      || (activeNodeRef.current.publicHallId && hallLoadStatus[activeHallId] !== 'ready')
    ) return;
    if (awaitingAtmosphere && atmosphere !== 'empty' && museumCollectionStudy()) warmMuseumOpeningPeople();
    setOverlay(null);
    setVisitPhase((phase) => transitionMuseumVisitPhase(phase, 'enter'));
    controls.beginExploring();
  };
  const preparingHouse = activeNode.kind==='auditorium' && !curtain.roomReady && !curtain.started;
  const resumeVisitOffered = shouldShowMuseumResumeVisit({
    phase: visitPhase,
    controlMode: controls.mode,
    // Physical location is not an open interface. In particular, a focus loss
    // in the Grand Entrance must expose the same centered Resume Visit control
    // as every gallery while the browser and application lock states recover.
    interfaceOpen: modalOpen,
    unavailable: Boolean(sceneError) || activeHallLoading || activeHallLoadFailed,
  });
  const resumeVisit = () => {
    if (focusSuspended || exploring) {
      controls.handleSceneGesture();
      return;
    }
    beginExploring();
  };
  const closeExhibit = (trigger: MuseumExitTrigger) => {
    const context = visitContext ?? directMuseumVisitContext(activeHallId);
    const policy = resolveMuseumExitPolicy(context, trigger);
    pendingCloseRef.current = {context, trigger};
    lastExhibitContextRef.current = context;
    if (policy.navigation === 'back') window.history.back();
    else replace(
      {kind: 'museum', hallId: activeHallId},
      {state: withoutMuseumGuidedVisit(
        museumHistoryStateWithVisitContext(window.history.state, undefined),
      )},
    );
  };

  const finishGuidedVisitAtThreshold = () => {
    if (activeHallIdRef.current !== MUSEUM_BUILDING_GUIDED_FINAL_HALL_ID) {
      setAnnouncement('The guided visit cannot finish before its final gallery.');
      return;
    }
    const targetNode = getMuseumRuntimeNode(MUSEUM_BUILDING_MANIFEST.finalThresholdNodeId);
    const arrival = targetNode?.entrances.find(({id}) => id === 'through-route')?.arrivalPose
      ?? targetNode?.layout.spawn;
    if (!targetNode || !arrival) {
      setAnnouncement('The Final Return threshold could not be prepared.');
      return;
    }
    controls.pauseExploring();
    saveCurrentHallSession();
    activeNodeIdRef.current = targetNode.id;
    activeNodeRef.current = targetNode;
    setActiveNodeId(targetNode.id);
    setApproachedHall(undefined);
    poseRef.current = {...arrival};
    nearbyRef.current = undefined;
    setNearbyReference(undefined);
    nearbySupplementalRef.current = undefined;
    setNearbySupplementalReference(undefined);
    welcomeRef.current = undefined;
    setWelcome(undefined);
    welcomeResumeRef.current = false;
    pendingHallTransitionRef.current = undefined;
    pendingHallTravelRef.current = undefined;
    pendingCloseRef.current = undefined;
    pendingCrossHallCloseRef.current = undefined;
    previousRouteExhibitRef.current = undefined;
    setOverlay(null);
    setVisitPhase('explicitly-paused');
    setPoseRevision((value) => value + 1);
    const finalHallId = MUSEUM_BUILDING_GUIDED_FINAL_HALL_ID;
    const finalState = museumHistoryStateWithHallTravelContext(
      museumHistoryStateWithGuidedVisitContext(
        museumHistoryStateWithVisitContext(
          window.history.state,
          createMuseumExhibitVisitContext(finalHallId, 'guided'),
        ),
        createMuseumGuidedVisitContext(
          finalHallId,
          MUSEUM_BUILDING_GUIDED_STOPS.length,
          'final-return',
        ),
      ),
      undefined,
    );
    replace({kind: 'museum', hallId: finalHallId}, {state: finalState});
    setAnnouncement('Guided visit complete at the Final Return threshold.');
  };

  const goGuided = (index: number, replaceCurrent = false) => {
    if (index === MUSEUM_BUILDING_GUIDED_STOPS.length) {
      finishGuidedVisitAtThreshold();
      return;
    }
    const stop = MUSEUM_BUILDING_GUIDED_STOPS[index];
    if (!stop) return;
    const targetRegistration = getMuseumHallRegistration(stop.hallId);
    const viewpoint = targetRegistration
      ? museumRouteViewpoint(targetRegistration.definition.layout, stop.exhibitId)
      : undefined;
    if (!targetRegistration || !viewpoint) {
      setAnnouncement('That guided Museum stop could not be prepared.');
      return;
    }
    const sourceHallId = activeHallIdRef.current;
    const sourceAtGrandEntrance = usesEntranceRoute(activeNodeRef.current);
    controls.pauseExploring();
    setVisitPhase((phase) => transitionMuseumVisitPhase(phase, 'explicit-pause'));
    if (!activateHall(stop.hallId, viewpoint)) {
      setAnnouncement('That guided Museum stop could not be staged safely.');
      return;
    }
    saveMuseumSession(
      targetRegistration.definition.layout,
      viewpoint,
      stop.kind === 'primary' ? stop.exhibitId : undefined,
    );
    if (sourceAtGrandEntrance) {
      pendingHallTravelRef.current = {
        sourceHallId,
        targetHallId: stop.hallId,
      };
    }
    const target = {kind: 'museum' as const, hallId: stop.hallId, exhibitId: stop.exhibitId};
    const context = createMuseumExhibitVisitContext(stop.hallId, 'guided');
    lastExhibitContextRef.current = context;
    const state = museumHistoryStateWithHallTravelContext(
      museumHistoryStateWithGuidedVisitContext(
        museumHistoryStateWithVisitContext(window.history.state, context),
        createMuseumGuidedVisitContext(stop.hallId, index),
      ),
      undefined,
    );
    if (replaceCurrent) replace(target, {state}); else push(target, {state});
  };

  const beginChronologicalRoute = () => {
    const node = activeNodeRef.current;
    const routeDoor = node.entrances.find(({id}) => id === 'through-route');
    if (node.id !== MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId || !routeDoor) {
      setAnnouncement('Return to the Grand Entrance to begin the chronological route.');
      return;
    }
    const offsetX = routeDoor.position.x - poseRef.current.x;
    const offsetZ = routeDoor.position.z - poseRef.current.z;
    poseRef.current = {
      ...poseRef.current,
      yaw: Math.atan2(-offsetX, -offsetZ),
      pitch: 0,
    };
    setPoseRevision((value) => value + 1);
    setAnnouncement('Chronological route selected. Continue through Gallery 01 and each far threshold.');
    beginExploring();
  };

  const joinTour = (tour: DocentTour, narration: boolean, start = 0) => {
    if (!isMuseumTourAvailable(tour)) return;
    const node = tourNode(tour,start);
    if (!node) return;
    const voice = narration && atmosphere !== 'empty';
    if (voice) unlockMuseumPeopleAudio();
    if (!mountScene && !start && tour.continuous) prepareGuide();
    const session = createDocentSession(tour,node,voice,
      () => controlsRef.current?.inputRef.current.requestFrame?.(),start,handleNodeTransition);
    const view = session.view(start,window.innerWidth/window.innerHeight,0,reducedMotion);
    const pose = tour.continuous ? localTourView(node,view) : view;
    if (!node.publicHallId) returnToEntrance('travel',pose);
    else if (!travelToHall(node.publicHallId,pose)) {
      session.dispose();
      return;
    }
    controls.clearInput();
    setDocent(session);
    setAnnouncement('Joining the tour guide at ' + (tour.stops[start-1]?.title ?? tour.title) + '.');
  };

  const visitWork = (hallId: MuseumHallId, id: string, pose?: MuseumPose) => {
    const hall = getMuseumHallRegistration(hallId)?.definition;
    const viewpoint = hall && (pose ?? museumRouteViewpoint(hall.layout,id,arrivalAspect()));
    const canvas = sceneCanvasRef.current;
    const aspect = canvas?.clientHeight ? canvas.clientWidth/canvas.clientHeight : window.innerWidth/window.innerHeight;
    return Boolean(viewpoint && travelToHall(hallId,greekCaseView(id,aspect) ?? museumInstrumentPose(id,viewpoint,aspect)));
  };

  const visitTrailStop = (visit: MuseumTrailStop) => {
    if (visitWork(visit.hallId,visit.id,visit.pose)) {
      setShortVisit(MUSEUM_MEANING_VISITS.includes(visit) ? MUSEUM_MEANING_VISITS : MUSEUM_WORKING_VISITS);
      setAnnouncement(visit.title + '. ' + visit.invitation);
    }
  };

  const trailButton = nextVisit && <button type="button" className="museum-trail-next" onClick={() => visitTrailStop(nextVisit)}
    aria-label={`Next stop · ${nextVisit.title}`}>
    {controlScheme === 'touch' ? 'Next' : `N · Next stop · ${nextVisit.title}`} →
  </button>;

  const visitSearchResult = ({hallId,id,title}: DirectoryDestination) => {
    if (!id) return visitHallFromDirectory(hallId);
    const authored = [...MUSEUM_WORKING_VISITS,...MUSEUM_MEANING_VISITS].find(stop=>stop.id === id);
    if (visitWork(hallId,id,authored?.pose)) setAnnouncement(title + '. Press E to read about this exhibit.');
  };

  const endGuidedVisitAtThreshold = () => {
    controls.pauseExploring();
    setVisitPhase('explicitly-paused');
    const endedState = museumHistoryStateWithHallTravelContext(
      museumHistoryStateWithGuidedVisitContext(
        museumHistoryStateWithVisitContext(window.history.state, undefined),
        undefined,
      ),
      undefined,
    );
    window.history.replaceState(endedState, '');
    setAnnouncement('Guided visit ended at the Final Return threshold. Return to the entrance or open the collection map.');
  };

  const retryScene = () => {
    setSceneError(null);
    setSceneEpoch((value) => value + 1);
    window.requestAnimationFrame(() => document.getElementById('museum-enter-button')?.focus({preventScroll: true}));
  };

  useEffect(() => {
    sceneCanvasRef.current?.setAttribute('aria-label', `Walkable ${sceneLocationLabel}, connected to the Philosophy Atlas Museum`);
  }, [sceneLocationLabel]);

  useEffect(() => {
    const background = backgroundRef.current;
    const appHeader = document.querySelector<HTMLElement>('.shell-museum > .app-header');
    if (!background) return;
    background.inert = modalOpen;
    if (appHeader) appHeader.inert = modalOpen;
    if (modalOpen) background.setAttribute('aria-hidden', 'true');
    else background.removeAttribute('aria-hidden');
    if (appHeader) {
      if (modalOpen) appHeader.setAttribute('aria-hidden', 'true');
      else appHeader.removeAttribute('aria-hidden');
    }
    return () => {
      background.inert = false;
      background.removeAttribute('aria-hidden');
      if (appHeader) {
        appHeader.inert = false;
        appHeader.removeAttribute('aria-hidden');
      }
    };
  }, [modalOpen]);

  useEffect(() => {
    if (!modalOpen) return;
    experience.clearError();
  }, [experience.clearError, modalOpen]);

  useEffect(() => {
    if (!entranceStartOffered) return;
    const frame = window.requestAnimationFrame(() => beginVisitButtonRef.current?.focus({preventScroll: true}));
    return () => window.cancelAnimationFrame(frame);
  }, [entranceStartOffered]);

  useEffect(() => {
    if (!resumeVisitOffered || preparingHouse) return;
    let frame = 0;
    const focusResume = () => {
      if (document.hidden) return;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => resumeButtonRef.current?.focus({preventScroll: true}));
    };
    focusResume();
    window.addEventListener('focus', focusResume);
    document.addEventListener('visibilitychange', focusResume);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('focus', focusResume);
      document.removeEventListener('visibilitychange', focusResume);
    };
  }, [resumeVisitOffered, preparingHouse]);

  useEffect(() => {
    if (!modalOpen && overlayReturnFocusPendingRef.current) {
      overlayReturnFocusPendingRef.current = false;
      return;
    }
    if (entranceStartOffered || resumeVisitOffered || route.exhibitId || modalOpen || activeIntent || activeHallLoadFailed || previousRouteExhibitRef.current) return;
    const frame = window.requestAnimationFrame(() => {
      const target = sceneError
        ? document.getElementById('museum-fallback-title')
        : document.getElementById('museum-title');
      target?.focus({preventScroll: true});
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeHallLoadFailed, activeIntent, entranceStartOffered, modalOpen, resumeVisitOffered, route.exhibitId, route.hallId, sceneError]);

  useEffect(() => {
    const failed = Boolean(sceneError);
    const shouldFocus = failed
      && !modalOpen
      && (!hadSceneErrorRef.current || previousModalOpenRef.current);
    hadSceneErrorRef.current = failed;
    previousModalOpenRef.current = modalOpen;
    if (!shouldFocus) return;
    const frame = window.requestAnimationFrame(() => document.getElementById('museum-fallback-title')?.focus({preventScroll: true}));
    return () => window.cancelAnimationFrame(frame);
  }, [modalOpen, sceneError]);

  useEffect(() => {
    const previous = previousRouteExhibitRef.current;
    if (previous === route.exhibitId) return;
    previousRouteExhibitRef.current = route.exhibitId;
    if (route.exhibitId) {
      lastExhibitContextRef.current = visitContext ?? directMuseumVisitContext(route.hallId);
      controlsRef.current?.blockInput();
      if (lastExhibitContextRef.current.origin !== 'active-exploration') setVisitPhase('explicitly-paused');
      setOverlay(null);
      const displayName = getMuseumExhibitCatalog(route.hallId, route.exhibitId)?.displayName
        ?? findMuseumSupplementalExhibit(route.hallId, route.exhibitId)?.displayName
        ?? 'Museum exhibit';
      setAnnouncement(`Opened ${displayName} in ${getMuseumHallCatalog(route.hallId)?.title ?? 'the selected gallery'}.`);
      return;
    }
    if (!previous) return;

    const pending = pendingCloseRef.current;
    const context = pending?.context
      ?? lastExhibitContextRef.current
      ?? directMuseumVisitContext(route.hallId);
    pendingCloseRef.current = undefined;
    const trigger = pending?.trigger ?? 'history';
    if (previousHallIdRef.current !== route.hallId) {
      pendingCrossHallCloseRef.current = {context, trigger};
      return;
    }
    const policy = resolveMuseumExitPolicy(context, trigger);
    const returningHallTitle = getMuseumHallCatalog(route.hallId)?.title ?? 'the selected gallery';
    if (policy.resumeExploration) {
      // The controls can already be waiting for a click if the browser
      // refused mouse look synchronously as the exhibit closed.
      setVisitPhase((phase) => phase === 'focus-suspended' ? phase : transitionMuseumVisitPhase(phase, 'resume-active-origin'));
      setOverlay(null);
      controlsRef.current?.resumeWithoutGesture();
      setAnnouncement(`Returned to ${returningHallTitle}. Continue exploring.`);
    } else {
      controlsRef.current?.pauseExploring();
      setVisitPhase('explicitly-paused');
      setOverlay(policy.restoreDirectory ? 'directory' : null);
      setAnnouncement(policy.restoreDirectory
        ? `Returned to the Museum directory from ${returningHallTitle}.`
        : `Returned to ${returningHallTitle}. Resume the visit when ready.`);
      if (!policy.restoreDirectory) {
        const frame = window.requestAnimationFrame(() => {
          const target = sceneError
            ? document.getElementById('museum-fallback-title')
            : document.getElementById('museum-enter-button');
          target?.focus({preventScroll: true});
        });
        return () => window.cancelAnimationFrame(frame);
      }
    }
  }, [route.exhibitId, route.hallId, sceneError, visitContext]);

  useEffect(() => {
    if (!route.exhibitId || parseMuseumExhibitVisitContext(window.history.state, route.hallId)) return;
    const direct = directMuseumVisitContext(route.hallId);
    lastExhibitContextRef.current = direct;
    window.history.replaceState(
      withoutMuseumGuidedVisit(
        museumHistoryStateWithVisitContext(window.history.state, direct),
      ),
      '',
    );
  }, [route.exhibitId, route.hallId]);

  useEffect(() => {
    if (previousEntranceRouteRef.current === route.entry) return;
    const previousEntry = previousEntranceRouteRef.current;
    previousEntranceRouteRef.current = route.entry;
    // Map and exit travel already committed the entrance pose and resumed walking.
    if (route.entry === 'entrance' && activeNodeIdRef.current === MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId) return;
    const committedPoseOwner = getCommittedMuseumPoseOwner({
      previousEntry,
      nextEntry: route.entry,
      routeHallId: route.hallId,
      activeHallId: activeHallIdRef.current,
      pendingTransition: pendingHallTransitionRef.current,
      pendingTravel: pendingHallTravelRef.current,
    });
    if (committedPoseOwner) {
      // A same-hall entrance handoff (Grand Entrance → Gallery 01) has no
      // hall-id effect to consume its token. Cross-hall handoffs leave the
      // token for the following hall synchronization effect.
      if (previousHallIdRef.current === route.hallId) {
        if (committedPoseOwner === 'transition') pendingHallTransitionRef.current = undefined;
        else pendingHallTravelRef.current = undefined;
      }
      return;
    }
    const targetRegistration = getMuseumHallRegistration(route.hallId);
    const targetNode = route.entry === 'entrance'
      ? getMuseumRuntimeNode(MUSEUM_BUILDING_MANIFEST.mainEntrance.nodeId)
      : getMuseumRuntimeHallNode(route.hallId);
    if (!targetRegistration || !targetNode) return;
    saveCurrentHallSession();
    activeHallIdRef.current = route.hallId;
    activeNodeIdRef.current = targetNode.id;
    activeNodeRef.current = targetNode;
    activeDefinitionRef.current = targetRegistration.definition;
    setActiveHallId(route.hallId);
    setActiveNodeId(targetNode.id);
    setApproachedHall(undefined);
    setRecentHallId(undefined);
    residentHallIdsRef.current = new Set(resolveMuseumHallResidency({
      activeNodeId: activeNodeRef.current.id,
      activeHallId: targetNode.publicHallId ? route.hallId : undefined,
    }));
    const targetLayout = targetNode.publicHallId
      ? targetRegistration.definition.layout
      : targetNode.layout;
    const session = targetNode.publicHallId
      ? loadMuseumSession(targetRegistration.definition.layout)
      : undefined;
    poseRef.current = session
      ? {x: session.x, z: session.z, yaw: session.yaw, pitch: session.pitch}
      : {...targetLayout.spawn};
    nearbyRef.current = undefined;
    nearbySupplementalRef.current = undefined;
    welcomeRef.current = undefined;
    setNearbyReference(undefined);
    setNearbySupplementalReference(undefined);
    setWelcome(undefined);
    setOverlay(null);
    controlsRef.current?.pauseExploring();
    setVisitPhase('explicitly-paused');
    setAnnouncement(route.entry === 'entrance'
      ? 'Returned to the Grand Entrance and orientation hall.'
      : `Now in ${getMuseumHallCatalog(route.hallId)?.title ?? 'the selected Museum gallery'}.`);
    setPoseRevision((value) => value + 1);
  }, [route.entry, route.hallId, saveCurrentHallSession]);

  useEffect(() => {
    if (previousHallIdRef.current === route.hallId) return;
    const previousRouteHallId = previousHallIdRef.current;
    previousHallIdRef.current = route.hallId;
    if (route.entry === 'entrance') return;
    const pendingTravel = pendingHallTravelRef.current;
    if (
      pendingTravel?.sourceHallId === previousRouteHallId
      && pendingTravel.targetHallId === route.hallId
      && activeHallIdRef.current === route.hallId
    ) {
      pendingHallTravelRef.current = undefined;
      return;
    }
    pendingHallTravelRef.current = undefined;
    const pending = pendingHallTransitionRef.current;
    if (pending?.sourceHallId === previousRouteHallId && pending.targetHallId === route.hallId && activeHallIdRef.current === route.hallId) {
      pendingHallTransitionRef.current = undefined;
      return;
    }
    pendingHallTransitionRef.current = undefined;
    const targetRegistration = getMuseumHallRegistration(route.hallId);
    const targetNode = getMuseumRuntimeHallNode(route.hallId);
    if (!targetRegistration || !targetNode) return;
    const syncsDifferentHall = activeHallIdRef.current !== route.hallId;
    if (syncsDifferentHall) saveCurrentHallSession();
    const targetLayout = targetRegistration.definition.layout;
    const directViewpoint = museumRouteViewpoint(targetLayout, route.exhibitId, arrivalAspect());
    const session = directViewpoint ? undefined : loadMuseumSession(targetLayout);
    poseRef.current = directViewpoint
      ? {...directViewpoint}
      : session
        ? {x: session.x, z: session.z, yaw: session.yaw, pitch: session.pitch}
        : {...targetLayout.spawn};
    activeHallIdRef.current = route.hallId;
    activeNodeIdRef.current = targetNode.id;
    activeNodeRef.current = targetNode;
    activeDefinitionRef.current = targetRegistration.definition;
    setActiveHallId(route.hallId);
    setActiveNodeId(targetNode.id);
    if (syncsDifferentHall) setRecentHallId(previousRouteHallId);
    residentHallIdsRef.current = new Set(resolveMuseumHallResidency({
      activeNodeId: activeNodeRef.current.id,
      activeHallId: route.hallId,
      recentHallId: syncsDifferentHall ? previousRouteHallId : recentHallId,
    }));
    setApproachedHall(undefined);
    nearbyRef.current = undefined;
    setNearbyReference(undefined);
    nearbySupplementalRef.current = undefined;
    setNearbySupplementalReference(undefined);
    welcomeRef.current = undefined;
    setWelcome(undefined);
    const crossHallClose = pendingCrossHallCloseRef.current;
    const hallTravelContext = !route.exhibitId
      ? parseMuseumHallTravelContext(window.history.state, route.hallId)
      : undefined;
    pendingCrossHallCloseRef.current = undefined;
    if (crossHallClose) {
      const policy = resolveMuseumExitPolicy(crossHallClose.context, crossHallClose.trigger);
      if (policy.resumeExploration) {
        setVisitPhase((phase) => transitionMuseumVisitPhase(phase, 'resume-active-origin'));
        setOverlay(null);
        controlsRef.current?.resumeWithoutGesture();
      } else {
        controlsRef.current?.pauseExploring();
        setVisitPhase('explicitly-paused');
        setOverlay(policy.restoreDirectory ? 'directory' : null);
        if (!policy.restoreDirectory) {
          window.requestAnimationFrame(() => document.getElementById('museum-enter-button')?.focus({preventScroll: true}));
        }
      }
    } else if (hallTravelContext) {
      setVisitPhase((phase) => transitionMuseumVisitPhase(phase, 'resume-active-origin'));
      setOverlay(null);
    } else {
      controlsRef.current?.pauseExploring();
      setVisitPhase(route.exhibitId ? 'explicitly-paused' : 'unentered');
      setOverlay(null);
    }
    if (!route.exhibitId && syncsDifferentHall) {
      setAnnouncement(`Now in ${getMuseumHallCatalog(route.hallId)?.title ?? 'the selected Museum gallery'}.`);
    }
    setPoseRevision((value) => value + 1);
    void ensureHallEntry(route.hallId).then(() => {
      if (!hallTravelContext || activeHallIdRef.current !== route.hallId) return;
      setVisitPhase((phase) => transitionMuseumVisitPhase(phase, 'resume-active-origin'));
      controlsRef.current?.resumeWithoutGesture();
      setAnnouncement(`Returned to ${getMuseumHallCatalog(route.hallId)?.title ?? 'the selected gallery'}. Continue exploring.`);
    }).catch(() => {
      if (!hallTravelContext || activeHallIdRef.current !== route.hallId) return;
      controlsRef.current?.pauseExploring();
      setVisitPhase('explicitly-paused');
      setAnnouncement(`${getMuseumHallCatalog(route.hallId)?.title ?? 'The selected gallery'} could not be prepared. Retry is available.`);
    });
  }, [arrivalAspect, ensureHallEntry, recentHallId, route.entry, route.exhibitId, route.hallId, saveCurrentHallSession]);

  useEffect(() => {
    if (!activeNode.publicHallId) return;
    void ensureHallEntry(activeHallId)
      .then(() => {
        warmHallRemainder(activeHallId);
        if (
          !route.exhibitId
          && route.hallId === activeHallId
          && parseMuseumHallTravelContext(window.history.state, activeHallId)
        ) controlsRef.current?.resumeWithoutGesture();
      })
      .catch(() => undefined);
  }, [activeHallId, activeNode.publicHallId, ensureHallEntry, route.exhibitId, route.hallId, warmHallRemainder]);

  useEffect(() => {
    if (!exploring) return;
    const timer = window.setInterval(saveCurrentHallSession, 500);
    return () => window.clearInterval(timer);
  }, [exploring, saveCurrentHallSession]);

  useEffect(() => () => {
    saveCurrentHallSession();
  }, [saveCurrentHallSession]);

  const nearby = nearbyId ? getMuseumExhibitCatalog(activeHallId, nearbyId) : undefined;
  const nearbySupplemental = nearbySupplementalId
    ? findMuseumSupplementalExhibit(activeHallId, nearbySupplementalId)
    : undefined;
  useEffect(() => {
    const reference = nearby ? {hallId: activeHallId, exhibitId: nearby.id} : undefined;
    if (!exploring || !nearby || (lastAnnouncedNearbyRef.current?.hallId === reference?.hallId && lastAnnouncedNearbyRef.current?.exhibitId === reference?.exhibitId)) return;
    const timer = window.setTimeout(() => {
      if (nearbyRef.current?.hallId !== activeHallId || nearbyRef.current.exhibitId !== nearby.id) return;
      lastAnnouncedNearbyRef.current = reference;
      setAnnouncement(`Near ${nearby.displayName}. Press E or Enter to open the exhibit.`);
    }, reducedMotion ? 0 : 650);
    return () => window.clearTimeout(timer);
  }, [activeHallId, exploring, nearby, reducedMotion]);
  useEffect(() => {
    const reference = nearbySupplemental
      ? {hallId: activeHallId, supplementalExhibitId: nearbySupplemental.id}
      : undefined;
    if (
      !exploring
      || !nearbySupplemental
      || (
        lastAnnouncedSupplementalRef.current?.hallId === reference?.hallId
        && lastAnnouncedSupplementalRef.current?.supplementalExhibitId === reference?.supplementalExhibitId
      )
    ) return;
    const timer = window.setTimeout(() => {
      if (
        nearbySupplementalRef.current?.hallId !== activeHallId
        || nearbySupplementalRef.current.supplementalExhibitId !== nearbySupplemental.id
      ) return;
      lastAnnouncedSupplementalRef.current = reference;
      setAnnouncement(`Near ${nearbySupplemental.displayName}. Press E or Enter to open the supplemental exhibit.`);
    }, reducedMotion ? 0 : 650);
    return () => window.clearTimeout(timer);
  }, [activeHallId, exploring, nearbySupplemental, reducedMotion]);
  useEffect(() => {
    if (!exploring || !welcomeStop) return;
    const timer = window.setTimeout(() => {
      if (welcomeRef.current) setAnnouncement(`Near ${welcomeStop.title}. Press E or Enter to interact.`);
    }, reducedMotion ? 0 : 350);
    return () => window.clearTimeout(timer);
  }, [exploring, reducedMotion, welcomeStop]);

  const sceneRegistrations = useMemo(() => MUSEUM_WORLD_REGISTRY.filter(({definition: item}) => residentHallIds.has(item.id)), [residentHallIds]);
  if (museumPilotDebugEnabled()) {
    const structuralHallStates = Object.fromEntries(MUSEUM_PERMANENT_STRUCTURAL_HALL_IDS.map((hallId) => {
      const entryKey = approachedHall?.hallId === hallId
        ? museumHallEntryReadinessKey(hallId, approachedHall.entranceId)
        : undefined;
      const entryLoadStatus = entryKey ? hallEntryLoadStatus[entryKey] : undefined;
      const activeResidency = activeNode.publicHallId === hallId && activeHallId === hallId;
      const residency: MuseumPilotPageTelemetry['hallStates'][string]['residency'] = activeResidency
        ? 'active'
        : !residentHallIds.has(hallId)
          ? 'absent'
          : approachedHall?.hallId === hallId && entryLoadStatus === 'loading'
            ? 'loading'
            : approachedHall?.hallId === hallId
              ? 'entry-resident'
              : recentHallId === hallId
                ? 'recent-resident'
                : 'entry-resident';
      return [hallId, {
        residency,
        ...(hallLoadStatus[hallId] ? {loadStatus: hallLoadStatus[hallId]} : {}),
        ...(entryLoadStatus ? {entryLoadStatus} : {}),
      }];
    }));
    museumPilotPageTelemetryRef.current = {
      activeNodeId: activeNode.id,
      activeNodeLabel: activeNode.mapLabel,
      activeHallId,
      ...(activeNode.publicHallId ? {activePhysicalHallId: activeNode.publicHallId} : {}),
      ...(approachedHall ? {approachedHall: {...approachedHall}} : {}),
      ...(recentHallId ? {recentHallId} : {}),
      residentHallIds: [...residentHallIds],
      readyHallEntryKeys: [...readyHallEntryKeys],
      hallLoadStatus: Object.fromEntries(
        Object.entries(hallLoadStatus).filter((entry): entry is [string, MuseumHallLoadStatus] => Boolean(entry[1])),
      ),
      hallEntryLoadStatus: Object.fromEntries(
        Object.entries(hallEntryLoadStatus).filter((entry): entry is [string, MuseumHallLoadStatus] => Boolean(entry[1])),
      ),
      hallContentEpochs: Object.fromEntries(
        Object.entries(hallContentEpochs).filter((entry): entry is [string, number] => typeof entry[1] === 'number'),
      ),
      hallStates: structuralHallStates,
    };
  }

  useEffect(() => {
    if (!museumPilotDebugEnabled()) return;
    const setCamera = ({position, target}: MuseumPilotCameraRequest) => {
      const currentNode = activeNodeRef.current;
      if (Math.abs(position[1] - currentNode.layout.eyeHeight) > .001) {
        throw new Error(
          `Museum pilot eye height must be ${currentNode.layout.eyeHeight.toFixed(3)} m; received ${position[1].toFixed(3)} m.`,
        );
      }
      const offsetX = target[0] - position[0];
      const offsetY = target[1] - position[1];
      const offsetZ = target[2] - position[2];
      const horizontalDistance = Math.hypot(offsetX, offsetZ);
      const worldPose: MuseumPose = {
        x: position[0],
        z: position[2],
        yaw: Math.atan2(-offsetX, -offsetZ),
        pitch: Math.atan2(offsetY, horizontalDistance),
      };
      const localPose = museumPoseFromWorld(currentNode, worldPose);
      poseRef.current = localPose;
      const naturalApproach = resolveMuseumHallApproachAtPose(currentNode, localPose);
      handleApproachHall(naturalApproach);
      setPoseRevision((value) => value + 1);
      window.requestAnimationFrame(requestMuseumPilotSceneRender);
      return {
        localPose: {...localPose},
        ...(naturalApproach ? {naturalApproach: {...naturalApproach}} : {}),
      };
    };
    const stageTurnCourtProbe = () => {
      const sourceHallId: MuseumHallId = 'rationalism-mind-nature-system';
      const sourceRegistration = getMuseumHallRegistration(sourceHallId);
      const targetNode = getMuseumRuntimeNode('turn:band-03-to-04');
      if (!sourceRegistration || !targetNode) {
        throw new Error('Museum pilot turn-court probe source is unavailable.');
      }
      activeHallIdRef.current = sourceHallId;
      activeDefinitionRef.current = sourceRegistration.definition;
      activeNodeIdRef.current = targetNode.id;
      activeNodeRef.current = targetNode;
      residentHallIdsRef.current = new Set();
      setActiveHallId(sourceHallId);
      setActiveNodeId(targetNode.id);
      setRecentHallId(undefined);
      setApproachedHall(undefined);
    };
    const api = {
      setCamera,
      requestRender: requestMuseumPilotSceneRender,
      snapshot: () => ({
        capturedAt: new Date().toISOString(),
        page: museumPilotPageTelemetryRef.current,
        scene: readMuseumPilotSceneTelemetry(),
      }),
    };
    const uninstallApi = installMuseumPilotDebugApi(api);
    document.documentElement.dataset.museumPilotApi = 'ready';
    document.documentElement.dataset.museumPilotCaptureKey = 'p';
    let cachedSceneTelemetry: ReturnType<typeof readMuseumPilotSceneTelemetry>;
    const publishTelemetry = (refreshScene = false) => {
      if (refreshScene) cachedSceneTelemetry = readMuseumPilotSceneTelemetry();
      const output = document.getElementById('museum-pilot-telemetry');
      if (output) output.textContent = JSON.stringify({
        capturedAt: new Date().toISOString(),
        page: museumPilotPageTelemetryRef.current,
        ...(cachedSceneTelemetry ? {scene: cachedSceneTelemetry} : {}),
      });
    };
    publishTelemetry();
    const telemetryInterval = window.setInterval(() => publishTelemetry(), 250);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'p') {
        event.preventDefault();
        publishTelemetry(true);
        return;
      }
      if (event.key.toLowerCase() === 't') {
        event.preventDefault();
        void requestMuseumPilotPerformanceSample().then(() => publishTelemetry(true));
        return;
      }
      const request = MUSEUM_PILOT_CAMERA_KEYS[event.key];
      if (!request) return;
      event.preventDefault();
      if (event.key === '[' || event.key === ']') stageTurnCourtProbe();
      setCamera(request);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearInterval(telemetryInterval);
      uninstallApi();
      delete document.documentElement.dataset.museumPilotApi;
      delete document.documentElement.dataset.museumPilotCaptureKey;
    };
  }, [handleApproachHall]);

  const approachedHallIds = approachedHallId ? [approachedHallId] : [];
  const approachedReadinessKey = approachedHall
    ? museumHallEntryReadinessKey(approachedHall.hallId, approachedHall.entranceId)
    : undefined;
  const adjacentFailedHallIds = approachedHallIds.filter(() =>
    approachedReadinessKey && hallEntryLoadStatus[approachedReadinessKey] === 'failed');
  const adjacentLoadingHallIds = approachedHallIds.filter(() =>
    approachedReadinessKey && (!isMuseumCoherentPilotEnabled() || waitingAtDoor === approachedReadinessKey)
      && hallEntryLoadStatus[approachedReadinessKey] === 'loading');
  const savedMuseumVisit = loadMuseumLastVisit();
  const savedMuseumHallId = savedMuseumVisit
    && MUSEUM_HALLS.some(({id}) => id === savedMuseumVisit.hallId)
    ? savedMuseumVisit.hallId as MuseumHallId
    : undefined;
  const savedMuseumHall = savedMuseumHallId ? getMuseumHallCatalog(savedMuseumHallId) : undefined;
  const canResumeLastMuseumVisit = Boolean(
    savedMuseumHallId
    && getMuseumHallRegistration(savedMuseumHallId)
    && getMuseumVisitorMapNode(savedMuseumHallId),
  );

  return <div
    ref={experienceRootRef}
    className="museum-page"
    data-immersive={experience.immersive ? 'true' : 'false'}
    data-fullscreen={experience.fullscreen ? 'true' : 'false'}
    data-exploring={exploring ? 'true' : 'false'}
    data-guided={Boolean(docent)}
    data-studying={controls.studying && exploring && !blocked}
    data-control-scheme={controlScheme}
    data-museum-pilot-debug={museumPilotDebugEnabled() ? 'true' : 'false'}
  >
    {museumPilotDebugEnabled() && <output id="museum-pilot-telemetry" hidden/>}
    <section
      className="museum-stage"
      data-exploring={exploring ? 'true' : 'false'}
      data-visit-phase={visitPhase}
      data-route-choice={atGrandEntrance || atFinalThreshold ? 'true' : 'false'}
      data-final-threshold={atFinalThreshold ? 'true' : 'false'}
      aria-describedby="museum-controls-description"
    >
      <p className="sr-only" id="museum-controls-description">A first-person museum. Activate the main visit control before {controlScheme === 'touch' ? 'touch controls' : 'keyboard and mouse controls'} affect the scene. The complete directory and guided visit are available without free movement.</p>

      <div ref={backgroundRef} className="museum-stage-surface" data-museum-background
        data-atrium={atGrandEntrance && !sceneError
          ? docent ? 'tour' : visitPhase === 'unentered' && overlay === 'tour' ? 'preview' : 'live'
          : undefined}>
        {atGrandEntrance && !sceneError && (inMenu || (docent?.tour.continuous && !docent.get().index)) &&
          <div className="museum-reception" hidden={inMenu} aria-hidden="true">
            <picture>
              <img alt="" src={firstFrame} fetchPriority="high"/>
            </picture>
            <div className="museum-reception-caption">
              <span>{docent?.tour.title}</span><i/>
            </div>
          </div>}
        {sceneError ? <MuseumFallback
          route={route}
          href={href}
          push={push}
          onRetry={retryScene}
          onReload={() => window.location.reload()}
          immersive={experience.immersive}
          fullscreen={experience.fullscreen}
          onToggleImmersive={experience.toggleImmersive}
          onToggleFullscreen={() => void experience.toggleFullscreen()}
        /> : !mountScene ? null : <MuseumSceneBoundary onError={handleSceneError} resetKey={sceneEpoch}>
          <Suspense fallback={<div className="museum-load-chip" role="status">Preparing the walkable Museum…</div>}>
            <DoorContext.Provider value={doors.cue}>
            <CurtainContext.Provider value={curtain.cue}>
            <LazyMuseumWorldScene
              key={sceneEpoch}
              docent={docent}
              atmosphere={awaitingAtmosphere ? 'empty' : atmosphere}
              quality={quality}
              visitedGalleryNumbers={visitedGalleryNumbers}
              activeHallId={activeHallId}
              registrations={sceneRegistrations}
              approachedHall={approachedHall}
              readyHallEntryKeys={[...readyHallEntryKeys]}
              hallEntryLoadStatus={hallEntryLoadStatus}
              hallContentEpochs={hallContentEpochs}
              definition={doors.definition}
              active={exploring}
              blocked={blocked}
              poseRevision={poseRevision}
              reducedMotion={reducedMotion}
              inputRef={controls.inputRef}
              poseRef={poseRef}
              onCanvasReady={(canvas) => {
                sceneCanvasRef.current = canvas;
                canvas.classList.add('museum-scene-canvas');
                canvas.setAttribute('role', 'img');
                canvas.setAttribute('aria-label', `Walkable ${sceneLocationLabel}, connected to the Philosophy Atlas Museum`);
                canvas.setAttribute('aria-describedby', 'museum-controls-description');
                canvas.tabIndex = 0;
                controls.onCanvasReady(canvas);
              }}
              onNearbyInteractionChange={(target) => {
                const current = target?.kind === 'visitor-map' || target?.kind === 'entrance-stop'
                  ? target.nodeId === activeNodeIdRef.current ? target : undefined
                  : target?.hallId === activeHallIdRef.current ? target : undefined;
                const exhibitTarget = current?.kind === 'exhibit'
                  ? {hallId: current.hallId, exhibitId: current.exhibitId}
                  : undefined;
                nearbyRef.current = exhibitTarget;
                setNearbyReference(exhibitTarget);
                const supplementalTarget = current?.kind === 'supplemental-exhibit'
                  ? {hallId: current.hallId, supplementalExhibitId: current.supplementalExhibitId}
                  : undefined;
                nearbySupplementalRef.current = supplementalTarget;
                setNearbySupplementalReference(supplementalTarget);
                const point = current?.kind === 'entrance-stop' ? current.stop : current?.kind === 'visitor-map' ? 'kiosk' : undefined;
                welcomeRef.current = point;
                setBookcase(current?.kind === 'entrance-stop' ? current.furnishingId : undefined);
                setWelcome(point);
              }}
              onSelectExhibit={(reference) => {
                if (reference.hallId === activeHallIdRef.current && !controls.shouldSuppressActivation()) openExhibit(reference.exhibitId);
              }}
              onSelectSupplementalExhibit={(reference) => {
                if (
                  reference.hallId === activeHallIdRef.current
                  && !controls.shouldSuppressActivation()
                ) openSupplementalExhibit(reference.supplementalExhibitId);
              }}
              onSelectVisitorMap={() => {
                if (controls.shouldSuppressActivation()) return;
                openVisitorMap();
              }}
              onFocusGallery={setModelFocus}
              onSelectEntranceStop={(gallery,station) => {
                if (controls.shouldSuppressActivation()) return;
                if (station) {
                  if (!atGrandEntrance || !exploring || blocked || docent) return;
                  showWelcome(station);
                  return;
                }
                if (!welcomeRef.current) return;
                if (gallery && welcomeRef.current === 'model') {
                  setMapFocus(gallery);
                  showWelcome('visitor-map');
                } else if (!curtain.seated) interactNearby();
              }}
              onNodeTransition={handleNodeTransition}
              onNodeTransitionBlocked={handleNodeTransitionBlocked}
              onApproachHall={handleApproachHall}
              onHallContentReady={handleHallContentReady}
              onHallContentUnavailable={handleHallContentUnavailable}
              onHallContentError={handleHallContentError}
              onSceneGesture={controls.handleSceneGesture}
              onSceneError={handleSceneError}
            />
            </CurtainContext.Provider>
            </DoorContext.Provider>
          </Suspense>
        </MuseumSceneBoundary>}

        <div className="museum-hud">
          {!docent && !entranceStartOffered && <MuseumLocation
            key={String(experience.immersive)}
            title={atGrandEntrance ? 'Grand Entrance' : sceneLocationLabel}
            number={activeNode.publicGalleryNumber}
            shortName={atGrandEntrance ? 'Entrance' : activeNode.kind === 'auditorium' ? 'Auditorium' : atFinalThreshold ? 'Exit' : activeNode.kind === 'court' ? 'Turn court' : 'Crosscut'}
            active={exploring && !blocked}
            immersive={experience.immersive}
            arrival={poseRevision}
            poseRef={poseRef}
          />}

          {!docent && exploring && !blocked && <nav className="museum-tools" aria-label="Museum display and navigation controls">
            {museumCollectionStudy() && <button type="button" className="museum-control-tours" onClick={() => showWelcome('tour')}
              aria-label="Guided tours and working exhibits" title="Guided tours and working exhibits (T)"><Headphones/><span>Tours</span>{!museumPilotDebugEnabled() && <kbd>T</kbd>}</button>}
            <button className="museum-control-map" type="button" onClick={showVisitorMap} aria-label="Open Museum visitor map" title="Visitor map (M)"><MapIcon/><span>MAP (M)</span></button>
            <button className="museum-control-directory" type="button" onClick={() => showWelcome('directory')} aria-label="Open Museum directory" title="Find a gallery or an exhibit (/)"><Search/><span>Directory</span></button>
            {controlScheme !== 'touch' && controls.pointerLockSupported &&
              <button className="museum-mouse-look" type="button" aria-pressed={controls.mode === 'locked'} onClick={controls.toggleMouseLook}
                aria-label="Continuous mouse look" title={controls.mode === 'locked' ? 'Free cursor (L or Esc)' : 'Continuous mouse look (L)'}>
                <MousePointer2/><span><kbd>L</kbd> {controls.mode === 'locked' ? 'Free cursor' : 'Mouse look'}</span>
              </button>}
            <button className="museum-pause-button" type="button" onClick={controls.pauseExploring} aria-label="Pause Museum visit" title="Pause & settings (Esc)"><Pause/><span>Menu</span></button>
          </nav>}
          {controls.mode === 'locked' && exploring && !blocked && !curtain.seated && <span className="museum-aim" aria-hidden="true"/>}
          <RehearsalPrompt house={curtain} touch={controlScheme==='touch'} locked={controls.mode==='locked'}
            zoom={controls.studying} toggleZoom={controls.toggleZoom} openProgramme={()=>showWelcome('auditorium')}/>
          {controls.mouseLookError && !blocked && <div className="museum-status-message" role="status">{controls.mouseLookError}</div>}

          {resumeVisitOffered && <section className="museum-resume-visit" data-preparing-house={preparingHouse||undefined} aria-labelledby="museum-resume-visit-title">
            <div className="museum-resume-visit-card">
              <p className="eyebrow">{docent ? 'Guided tour' : 'Philosophy Museum'}</p>
              <h2 id="museum-resume-visit-title">{docent?.tour.title ?? (atGrandEntrance ? 'Grand Entrance' : sceneLocationLabel)}</h2>
              <p className="museum-resume-visit-support">{activeNode.kind==='auditorium' && !curtain.started
                ? <>{curtain.show.title}<br/>{editionLabel(curtain.show)} · {runningTime(curtain.show)}<br/>{curtain.show.disclosure}</>
                : controlScheme === 'touch' ? 'Tap to continue exploring.' : 'Click to continue walking and looking around.'}</p>
              <button id="museum-enter-button" ref={resumeButtonRef} type="button" disabled={preparingHouse} onClick={resumeVisit}
                title={atGrandEntrance ? 'Explore entrance freely' : 'Return to the gallery'}>
                <DoorOpen size={20}/> {preparingHouse?'Preparing auditorium…':'Resume Visit'}
              </button>
              <div className="museum-menu-actions">
                <button type="button" onClick={showVisitorMap} title="Map & curated fast travel"><MapIcon/> Map</button>
                <button type="button" onClick={() => showWelcome('directory')}><Search/> Directory</button>
                <button type="button" onClick={() => showWelcome('tour')} title="Start guided route"><Headphones/> Guided tours</button>
                <button className="museum-control-help" type="button" onClick={() => showWelcome('help')}><Settings2/> Controls &amp; sound</button>
                <button className="museum-control-immersive" type="button" onClick={experience.toggleImmersive} aria-pressed={experience.immersive}>
                  <Scan/> {experience.immersive ? 'Exit immersive mode' : 'Immersive mode'}
                </button>
                {experience.fullscreenSupported && <button className="museum-control-fullscreen" type="button" onClick={() => void experience.toggleFullscreen()} aria-pressed={experience.fullscreen}>
                  {experience.fullscreen ? <Minimize2/> : <Maximize2/>}{experience.fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                </button>}
                {atGrandEntrance ? <>
                  <button type="button" onClick={beginChronologicalRoute}><Footprints/> Walk to Gallery 01</button>
                  <button type="button" onClick={startAtForumCrosscut} title="Fast-travel to Forum crosscut"><MapPinned/> Questions Forum</button>
                  {canResumeLastMuseumVisit && <button type="button" onClick={resumeLastMuseumVisit}>Resume saved visit</button>}
                </> : <button type="button" onClick={() => returnToEntrance('travel')}><DoorOpen/> Grand Entrance</button>}
                <button className="museum-control-reset" type="button" onClick={resetPosition}><RotateCcw/> Reset position</button>
              </div>
            </div>
          </section>}

          {atFinalThreshold && !resumeVisitOffered && overlay === null && <aside className="museum-route-choice-card museum-final-threshold-card" aria-label="Final Return / Exit threshold">
            <div>
              {guidedAtFinalReturn && <h2>Guided route complete</h2>}
              <p>Each bright star marks a gallery you visited. {controls.mode === 'locked' && 'L frees the cursor.'}</p>
            </div>
            <div className="museum-route-choice-actions">
              <button type="button" onClick={() => returnToEntrance('travel')}>Return to Grand Entrance</button>
              <button type="button" onClick={showVisitorMap}>Open collection map</button>
              {!exploring && <button type="button" onClick={resumeVisit}>Walk back</button>}
              {guidedAtFinalReturn && <button type="button" onClick={endGuidedVisitAtThreshold}>End guided visit</button>}
            </div>
          </aside>}

          {!docent && welcomeStop && exploring && !modalOpen && <aside className="museum-proximity-card museum-map-proximity-card" data-zone={welcome === 'kiosk' ? 'visitor-map' : welcome}>
            {welcome === 'auditorium' ? <>
              <h2>{doors.cue.status==='closed'||doors.cue.status==='closing' ? curtain.show.series : curtain.show.title}</h2>
              {doors.cue.status!=='closed' && doors.cue.status!=='closing'
                ? <div role="status">{doors.cue.status==='preparing' ? 'Preparing the auditorium…' : doors.cue.status==='opening' ? 'Opening the doors…' : 'Walk through on the right. Follow the center aisle to row 9 or the front row.'}</div>
                : <>
                  <blockquote>{debates.length>1 ? 'Choose a question, performance and moderator position.' : curtain.show.title}</blockquote>
                  <button type="button" onClick={interactNearby} aria-haspopup="dialog">
                    {controlScheme !== 'touch' && 'E / Enter · '}{debates.length>1 ? 'Browse '+debates.length+' debates' : 'Open programme'}
                  </button>
                </>}
            </> : <>
                <p><span>Grand Entrance</span><span>{welcome === 'bookshop' ? 'Bookshop' : 'Visitor services'}</span></p>
                <h2>{modelHall ? modelHall.galleryNumber + ' · ' + modelHall.title : welcomeStop.title}</h2>
                <blockquote>{modelHall ? modelHall.exhibits.slice(0,5).map(e => e.displayName.split(':')[0]).join(' · ') : welcomeStop.prompt}</blockquote>
                <button type="button" onClick={interactNearby}>{controlScheme !== 'touch' && 'E / Enter · '}{welcomeStop.action}</button>
              </>}
          </aside>}

          {nearby && exploring && !docent && <Suspense fallback={<aside className="museum-proximity-card" data-zone={nearby.zoneId} aria-busy="true">
            <p><span>{nearby.entityKind === 'philosopher' ? 'Philosopher' : 'School & tradition'}</span><span>Preparing…</span></p>
            <h2>{nearby.displayName}</h2>
            <blockquote>{nearby.question}</blockquote>
          </aside>}><LazyMuseumPrimaryProximityCard
            hallId={activeHallId}
            exhibit={nearby}
            onOpen={() => openExhibit(nearby.id)}
            next={trailButton}
          >
            {!blocked && <MuseumInstrumentControls id={nearby.id} touch={controlScheme === 'touch'} quiet={atmosphere === 'empty'}/>}
          </LazyMuseumPrimaryProximityCard></Suspense>}

          {nearbySupplemental && exploring && !docent && <aside className="museum-proximity-card" data-zone={activeHallId === 'mediterranean-beginnings-classical' ? 'med-plato-aristotle' : activeHallId} data-supplemental-id={nearbySupplemental.id}>
            <p><span>{nearbySupplemental.presentation?.proximityKicker ?? 'Supplemental Plato work'}</span><span>{nearbySupplemental.dateLabel}</span></p>
            <h2>{nearbySupplemental.displayName}</h2>
            <blockquote>{nearbySupplemental.question}</blockquote>
            {!blocked && <MuseumInstrumentControls id={nearbySupplemental.id} touch={controlScheme === 'touch'} quiet={atmosphere === 'empty'}/>}
            <button type="button" onClick={() => openSupplementalExhibit(nearbySupplemental.id)}>E / Enter · {nearbySupplemental.presentation ? 'Explore exhibit' : 'Explore work'}</button>
            {trailButton}
          </aside>}

        </div>

        {docent && exploring && !blocked && <MuseumDocentControls session={docent}
          quiet={atmosphere === 'empty'} touch={controlScheme === 'touch'}
          onEnd={() => {setDocent(undefined); controls.clearInput(); sceneCanvasRef.current?.focus();}}
          rejoin={() => {controls.clearInput(); docent.rejoin();}}
          onTours={() => showWelcome('tour')}
          onRoom={() => showWelcome('room')}
          onNext={nextOnTour}
          nearby={nearbySupplemental?.displayName ?? nearby?.displayName}
          onNearby={interactNearby}
          onRead={() => {
            const work = docent.tour.stops[docent.get().index-1];
            if (!work) return;
            const item = findMuseumSupplementalExhibit(activeHallId,work.id);
            if (item) openSupplementalExhibit(item.id);
            else {
              const primary = getMuseumExhibitCatalog(activeHallId,work.id);
              if (primary) openExhibit(primary.id);
            }
          }}
        />}
        <MuseumTouchControls
          active={exploring}
          blocked={blocked}
          seated={curtain.seated}
          canInteract={Boolean(curtain.action || nearby || nearbySupplemental || welcomeStop)}
          nearbyLabel={curtain.action ? 'auditorium seat' : welcomeStop?.title ?? nearbySupplemental?.displayName ?? nearby?.displayName}
          movementBindings={controls.movementBindings}
          lookBindings={controls.lookBindings}
          walkingPace={controls.walkingPace}
          onWalkingPaceChange={controls.setWalkingPace}
          onJump={controls.requestJump}
          onSlide={controls.requestSlide}
          onInteract={interactNearby}
        />
        <div className="museum-live-region sr-only" aria-live="polite" aria-atomic="true">{announcement}</div>
      </div>

      {entranceStartOffered && <section
        className="museum-first-visit"
        role="dialog"
        aria-modal="true"
        aria-labelledby="museum-first-visit-title"
      >
        <div className="museum-first-visit-card">
          <p className="eyebrow">Philosophy Atlas &nbsp; / &nbsp; {MUSEUM_WORLD_REGISTRY.length} galleries</p>
          <h2 id="museum-first-visit-title">The Philosophy<br/>Museum</h2>
          <p className="museum-first-visit-support">Follow the brass line to Gallery 01, browse the bookshop, or go straight to a working exhibit.</p>
          <button ref={beginVisitButtonRef} type="button" onClick={beginExploring} autoFocus>
            <DoorOpen size={20}/> Begin Museum Visit
          </button>
          {museumCollectionStudy() && <button className="museum-start-tours" type="button" onClick={() => setOverlay('tour')}>
            <MuseumWitnessPrint/><span>Guided tours<small>Join the group at reception</small></span>
          </button>}
          <div className="museum-start-links">
            {museumCollectionStudy() && <button type="button" onClick={() => setOverlay('experiments')}>Working exhibits</button>}
            {museumCollectionStudy() && <button className="museum-start-listening" type="button" onClick={() => setOverlay('listening')}>Audio plays</button>}
            {canResumeLastMuseumVisit && <button type="button" onClick={resumeLastMuseumVisit}
              title={savedMuseumHall ? `Resume in ${savedMuseumHall.title}` : 'Resume saved Museum visit'}>Resume saved visit</button>}
          </div>
          {atmosphereControl}
          <div className="museum-first-visit-controls">
            {controlScheme === 'touch'
              ? 'Move on the left. Look on the right. Use both controls together. Tap Interact near an exhibit.'
              : <>
                {controls.pointerLockSupported && <fieldset className="museum-look-choice">
                  <legend className="sr-only">Desktop controls</legend>
                  <label><input type="radio" name="museum-look" checked={controls.mouseLookPreferred}
                    onChange={() => controls.setMouseLookPreferred(true)}/> Mouse look</label>
                  <label><input type="radio" name="museum-look" checked={!controls.mouseLookPreferred}
                    onChange={() => controls.setMouseLookPreferred(false)}/> Free cursor</label>
                </fieldset>}
                {controls.pointerLockSupported && controls.mouseLookPreferred
                  ? 'Walk with WASD. Move the mouse to look. Press E to read. L frees the cursor.'
                  : 'Click the floor or use WASD to walk. Drag to look. Click an exhibit to read it.'}
              </>}
          </div>
        </div>
      </section>}

      {!modalOpen && experience.fullscreenError && <div className="museum-status-message" role="status"><span>{experience.fullscreenError}</span><button type="button" onClick={experience.clearError}>Dismiss</button></div>}
      {!modalOpen && activeHallLoading && !sceneError && (docent?.tour.continuous
        ? <div className="witness-chapter-opening" role="status">
          {!docent.tour.longVisit && <MuseumWitnessPrint/>}
          <span className="witness-kicker">Gallery {String(activeNode.publicGalleryNumber).padStart(2,'0')}</span>
          <h2>{docent.tour.longVisit ? docent.tour.stops[docent.get().index-1]?.title :
            witnessChapters.find(chapter=>chapter.hallId===activeHallId)?.name}</h2>
          <p>Preparing {hall.title}…</p>
        </div>
        : <div className="museum-load-chip" role="status">Preparing {hall.title}…</div>)}
      {!modalOpen && activeHallLoadFailed && <div className="museum-status-message museum-hall-load-error" role="alert"><span>{hall.title} could not finish loading. {hallLoadErrors[activeHallId]}</span><button type="button" onClick={() => retryHallContent(activeHallId)}>Retry gallery</button></div>}
      {!modalOpen && !activeHallLoadFailed && adjacentFailedHallIds.length > 0 && <div className="museum-status-message museum-adjacent-load-error" role="alert">
        <span>{adjacentFailedHallIds.length === 1 ? 'A connected gallery could not finish loading.' : `${adjacentFailedHallIds.length} connected galleries could not finish loading.`}</span>
        {adjacentFailedHallIds.map((hallId) => <button key={hallId} type="button" onClick={() => retryHallContent(hallId)}>Retry {getMuseumHallCatalog(hallId)?.title ?? 'connection'}</button>)}
      </div>}
      {!modalOpen && !activeHallLoadFailed && adjacentLoadingHallIds.length > 0 && <div className="museum-status-message museum-adjacent-load-status" role="status"><span>Preparing {adjacentLoadingHallIds.map((hallId) => getMuseumHallCatalog(hallId)?.title ?? 'an adjacent gallery').join(' and ')}…</span></div>}
      {!exhibit && !supplementalExhibit && overlay === 'auditorium' &&
        <HouseProgramme house={curtain} onClose={closeWelcome} admit={doors.enter} returnFocus={overlayOpenerRef.current}/>}
      {!exhibit && !supplementalExhibit && overlay === 'listening' &&
        <Suspense fallback={<MuseumPendingDialog title="Opening audio plays…" onClose={closeWelcome}/>}>
          <LazyMuseumListeningRoom quiet={atmosphere === 'empty'} reduced={reducedMotion}
            returnFocus={overlayOpenerRef.current} onClose={closeWelcome}/>
        </Suspense>}
      {!exhibit && !supplementalExhibit && overlay === 'visitor-map' && <MuseumVisitorMap
        initialGallery={mapFocus}
        currentHallId={activeHallId}
        currentNodeId={activeNode.id}
        currentPose={poseRef.current}
        returnFocus={overlayOpenerRef.current}
        onClose={closeWelcome}
        onTravel={visitHallFromVisitorMap}
        onEntrance={() => returnToEntrance('travel')}
      />}
      {docent && !exhibit && !supplementalExhibit && overlay === 'room' && <MuseumWitnessRoom
        session={docent} onClose={closeWelcome} onVisit={visitRoomWork}
        onReturn={() => {
          if (docent.get().aside) docent.rejoin();
          closeWelcome();
        }}
        returnFocus={overlayOpenerRef.current}
      />}
      {!exhibit && !supplementalExhibit && (overlay === 'bookshop' || overlay === 'reception' || overlay === 'tour' || overlay === 'experiments') && <MuseumVisitGuide
        panel={overlay}
        quiet={atmosphere === 'empty'}
        reduced={reducedMotion}
        onJoin={joinTour}
        onListen={() => setOverlay('listening')}
        href={href}
        returnFocus={overlayOpenerRef.current}
        onClose={closeWelcome}
        onMap={() => { setMapFocus(undefined); setOverlay('visitor-map'); }}
        onGuide={() => goGuided(0)}
        initialShelf={shelf}
        onVisit={visitTrailStop}
        onBook={(hallId, id) => {
          const node = getMuseumRuntimeHallNode(hallId);
          const viewpoint = node && museumRouteViewpoint(node.layout, id, arrivalAspect());
          if (viewpoint) travelToHall(hallId, viewpoint);
        }}
      />}
      {!exhibit && !supplementalExhibit && overlay === 'find' && <MuseumModal
        labelledBy="museum-find-title" returnFocus={overlayOpenerRef.current} onClose={closeWelcome} panelClassName="museum-quick-find">
        <div className="museum-overlay-head">
          <h2 id="museum-find-title">Where to?</h2>
          <button className="museum-icon-button" type="button" onClick={closeWelcome} aria-label="Close search"><X/></button>
        </div>
        <MuseumDirectorySearch onVisit={visitSearchResult}>
          <p>Type a name or a gallery number. Enter takes you to the first match.</p>
          <h3>Working exhibits</h3>
          <div className="museum-find-shortcuts">
            {MUSEUM_WORKING_VISITS.map(stop=><button type="button" key={stop.id} onClick={()=>visitTrailStop(stop)}>
              {stop.title} <ArrowRight size={16}/>
            </button>)}
          </div>
        </MuseumDirectorySearch>
      </MuseumModal>}
      {!exhibit && !supplementalExhibit && overlay === 'directory' && <Directory
        route={route}
        href={href}
        push={push}
        returnFocus={overlayOpenerRef.current}
        onClose={closeWelcome}
        onGuidedStart={() => goGuided(getMuseumBuildingGuidedHallStartIndex(activeHallId))}
        onVisitGuide={() => setOverlay('tour')}
        onReadingList={() => { setShelf(savedShelf); setOverlay('bookshop'); }}
        onFind={visitSearchResult}
        onHallActivate={visitHallFromDirectory}
        onExhibitViewpoint={stageExhibitViewpoint}
        onSupplementalViewpoint={stageSupplementalViewpoint}
        onZoneViewpoint={stageZoneViewpoint}
      />}
      {!exhibit && !supplementalExhibit && overlay === 'help' && <Help
        atmosphere={atmosphereControl}
        returnFocus={overlayOpenerRef.current}
        onClose={closeWelcome}
        walkingPace={controls.walkingPace}
        onWalkingPaceChange={controls.setWalkingPace}
      />}
      {exhibit && <Suspense fallback={
        <MuseumPendingDialog title="Opening the exhibit…" onClose={() => closeExhibit('gesture')}/>
      }><LazyMuseumPrimaryInterpretationModal
        key={exhibit.id}
        reference={{hallId: activeHallId, exhibitId: exhibit.id}}
        exhibit={exhibit}
        href={href}
        guided={guided}
        exhibitIndex={guidedStopIndex}
        exhibitCount={MUSEUM_BUILDING_GUIDED_STOPS.length}
        guidedNextIsFinal={guidedStopIndex === MUSEUM_BUILDING_GUIDED_STOPS.length - 1}
        continueLabel={visitContext?.origin === 'active-exploration' ? 'Continue exploring' : 'Return to gallery'}
        focusReturn="none"
        onClose={closeExhibit}
        onArticleIntent={saveCurrentHallSession}
        onGuidedPrevious={() => goGuided(guidedStopIndex - 1, true)}
        onGuidedNext={() => goGuided(guidedStopIndex + 1, true)}
        onRelated={(reference, related, event) => {
          if (!isOrdinaryActivation(event)) return;
          event.preventDefault();
          const context = createMuseumExhibitVisitContext(reference.hallId, visitContext?.origin ?? 'direct');
          const relatedGuidedIndex = getMuseumBuildingGuidedStopIndex(
            reference.hallId,
            related.id,
          );
          const relatedGuidedContext = context.origin === 'guided' && relatedGuidedIndex >= 0
            ? createMuseumGuidedVisitContext(reference.hallId, relatedGuidedIndex)
            : undefined;
          controls.blockInput();
          stageExhibitViewpoint(reference);
          lastExhibitContextRef.current = context;
          replace(
            {kind: 'museum', hallId: reference.hallId, exhibitId: related.id},
            {state: museumHistoryStateWithHallTravelContext(
              museumHistoryStateWithGuidedVisitContext(
                museumHistoryStateWithVisitContext(window.history.state, context),
                relatedGuidedContext,
              ),
              undefined,
            )},
          );
        }}
      /></Suspense>}
      {supplementalExhibit && <MuseumSupplementalInterpretationPanel
        key={supplementalExhibit.id}
        exhibit={supplementalExhibit}
        href={href}
        guided={guided}
        exhibitIndex={guidedStopIndex}
        exhibitCount={MUSEUM_BUILDING_GUIDED_STOPS.length}
        guidedNextIsFinal={guidedStopIndex === MUSEUM_BUILDING_GUIDED_STOPS.length - 1}
        continueLabel={visitContext?.origin === 'active-exploration' ? 'Continue exploring' : 'Return to gallery'}
        onClose={closeExhibit}
        onArticleIntent={saveCurrentHallSession}
        onGuidedPrevious={() => goGuided(guidedStopIndex - 1, true)}
        onGuidedNext={() => goGuided(guidedStopIndex + 1, true)}
      />}
    </section>
  </div>;
}
