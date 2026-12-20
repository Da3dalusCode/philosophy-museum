import {lazy, Suspense, useEffect, useState, useSyncExternalStore} from 'react';
import {BookOpen, GalleryHorizontal, ListMusic, Captions, Footprints, Headphones, MessageCircleQuestion, Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX, X} from 'lucide-react';
import {getMuseumAsset, museumAssetUrl} from '../../data/museum/museumAssets';
import {findMuseumSupplementalExhibit} from '../../data/museum/museumSupplementalExhibits';
import {formatMuseumPublicGalleryNumber} from '../../data/museum/museumPublicRoute';
import {museumDocentTours, type DocentTour} from '../../data/museum/museumDocentTours';
import {isMuseumTourAvailable} from '../../data/museum/museumTourAvailability';
import {museumDocentScript} from '../../data/museum/museumDocentScript';
import {docentLeg} from './museumDocentPath';
import {museumWitnessTour} from '../../data/museum/museumWitnessTour';
import {MuseumWitnessProgramme} from './MuseumWitnessProgramme';
import {tourQuestion, type DocentSession} from './museumDocentSession';
import {MuseumInstrumentControls} from './MuseumInstrumentControls';
import './museumDocent.css';

const LongVisits = lazy(()=>import('./MuseumLongVisitProgramme').catch(()=>({
  default:()=> <p role="status">The guided tours couldn’t load. Refresh to try again.</p>,
})));

const routes = museumDocentTours.filter(isMuseumTourAvailable).map(tour => {
  const subject = tour.stops[tour.id === 'sight' ? 1 : tour.id === 'dream' ? 2 : 0];
  const work = findMuseumSupplementalExhibit(tour.hallId,subject.id);
  const art = work ? getMuseumAsset(work.panelAssetId) : undefined;
  const speech = ['intro-'+tour.id,...tour.stops.map(s=>s.id)].reduce((sum,key) =>
    sum+museumDocentScript[key].duration+1.85,0);
  const walk = tour.stops.reduce((sum,_,i)=>sum+docentLeg(tour,i).duration,0);
  return {tour,art,speech,walk};
});

export function MuseumTourList({quiet,reduced,onJoin}: {
  quiet: boolean;
  reduced: boolean;
  onJoin: (tour: DocentTour, narration: boolean, start?: number) => void;
}) {
  const [sound,setSound] = useState(!quiet);
  return <>
    <div className="museum-tour-welcome">
      <p>{reduced
        ? 'With reduced motion, the tour guide takes you straight to each stop.'
        : 'You’ll follow the tour guide automatically. Wander off whenever you like. The group will wait.'}</p>
      {quiet ? <span><Captions size={18}/> Captions only · Empty &amp; quiet</span> :
        <button type="button" className="museum-tour-voice" onClick={()=>setSound(!sound)} aria-pressed={sound}>
          {sound ? <Headphones size={18}/> : <VolumeX size={18}/>}
          {sound ? 'Voice & captions' : 'Captions only'}
        </button>}
    </div>
    <Suspense fallback={<p role="status">Opening guided tours…</p>}>
      <LongVisits reduced={reduced} onStart={(tour,index)=>onJoin(tour,sound && !quiet,index)}/>
    </Suspense>
    {isMuseumTourAvailable(museumWitnessTour) && <MuseumWitnessProgramme reduced={reduced}
      onStart={index=>onJoin(museumWitnessTour,sound && !quiet,index)}/>}
    {routes.length > 0 && <div className="museum-tour-list">
      <span className="witness-short">Short gallery walks</span>
      {routes.map(({tour,art,speech,walk}) =>
        <button key={tour.id} className="museum-tour-choice" data-tour={tour.id}
          type="button" onClick={()=>onJoin(tour,sound && !quiet)}>
          {art && <img alt="" width="120" height="84" src={museumAssetUrl(art.variants.scene)}
            title={art.attribution} style={{objectPosition:((art.focalPoint?.x ?? .5)*100)+'% '+((art.focalPoint?.y ?? .5)*100)+'%'}}/>}
          <span>
            <small>{formatMuseumPublicGalleryNumber(tour.hallId)} &nbsp; · &nbsp; {tour.stops.length} stops &nbsp; · &nbsp; {Math.ceil((speech+(reduced ? 0 : walk))/60)} min</small>
            <strong>{tour.title}</strong>
            {tour.invitation}
          </span>
          <span className="museum-tour-join">Join <Play size={15}/></span>
        </button>)}
    </div>}
  </>;
}

export function MuseumDocentControls({session, quiet, touch, onEnd, onTours, onRoom, onNext, onRead, nearby, onNearby, rejoin}: {
  session: DocentSession;
  quiet: boolean;
  touch: boolean;
  onEnd: () => void;
  onTours: () => void;
  onRead: () => void;
  onRoom: () => void;
  onNext: () => void;
  nearby?: string;
  onNearby: () => void;
  rejoin: () => void;
}) {
  const {tour} = session;
  const {index,phase,relocating,waiting,paused,following,muted,unavailable,caption,speaker,questionOpen,aside} = useSyncExternalStore(session.subscribe,session.get);
  const stop = tour.stops[index-1];
  const walking = phase === 'walking';
  const finished = phase === 'finished';
  const speaking = phase === 'speaking';
  const answering = phase === 'answering';
  const otherWork = aside?.room.works[aside.position];
  const reading = Boolean(otherWork && !otherWork.recording);
  const inRoom = tour.continuous && index > 0 && !waiting && !questionOpen && (Boolean(aside) || following && (speaking || finished));
  const question = stop && tourQuestion(tour,index)?.question;
  const gallery = tour.longVisit && stop?.hallId ? formatMuseumPublicGalleryNumber(stop.hallId) : '';
  const [captions, setCaptions] = useState(true);
  const welcomeTitle = touch && tour.longVisit ? (tour.id==='first' ? 'A First Walk' : 'The Giants') : tour.title;
  const heading = waiting ? 'The group is waiting for you' : questionOpen ? 'A question for the tour guide' :
    paused ? 'Tour paused' : otherWork ? otherWork.title : answering ? 'The tour guide answers' :
    phase === 'meeting' ? gallery ? stop.title : 'Meeting the group…' : finished ? 'Tour complete' :
      walking ? (tour.longVisit ? 'Next · ' : 'Walking to ') + stop.title : stop?.title ?? welcomeTitle;
  const listen = unavailable ? 'Retry narration' : muted ? 'Hear the tour guide' : 'Mute narration';
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey ||
        (event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable],[role="dialog"]'))) return;
      if (event.code === 'KeyB' && inRoom) {
        event.preventDefault();
        onRoom();
      } else if (event.code === 'KeyQ' && question && !waiting && (speaking || finished)) {
        event.preventDefault();
        if (questionOpen) session.ask();
        else session.toggleQuestion();
      } else if (event.code === 'KeyG') {
        event.preventDefault();
        rejoin();
      } else if (event.code === 'KeyP' && !finished && !reading) {
        event.preventDefault();
        session.togglePause();
      }
    };
    window.addEventListener('keydown',keydown);
    return () => window.removeEventListener('keydown',keydown);
  }, [session,finished,reading,question,questionOpen,waiting,speaking,rejoin,onRoom,inRoom]);
  return <aside className="museum-docent" data-phase={phase} data-stop={index} data-following={following} aria-label="Your guided tour">
    {gallery && <div className="museum-tour-arrival" data-active={phase === 'meeting' && relocating} aria-hidden="true">
      <span>{gallery}</span>{stop.title}
    </div>}
    <div className="museum-docent-dock">
      <div className="museum-docent-heading">
        <span>{aside ? (aside.playAll ? 'Playing · ' : 'Room · ')+(aside.position+1)+' / '+aside.room.works.length :
          index ? (gallery ? gallery+' · ' : '')+index+' / '+tour.stops.length : tour.continuous ? 'Reception' : 'Tour guide'}</span>
        <strong>{heading}</strong>
      </div>
      {inRoom && <button type="button" className="docent-room" title="Explore this room (B)" aria-label="Explore this room" onClick={onRoom}>
        <GalleryHorizontal/><span>Room{!touch && ' · B'}</span>
      </button>}
      {tour.continuous && !finished && !questionOpen && !aside &&
        <button type="button" className="witness-stops" title="Tours & chapters (T)" aria-label="Tours and chapters" onClick={onTours}><ListMusic/></button>}
      {!following && <button className="docent-join" type="button" title="Rejoin the group (G)" onClick={rejoin}><Footprints/> Rejoin</button>}
      {question && (speaking || finished) && !waiting && <button type="button" className="docent-ask"
        title="Ask the tour guide (Q)" aria-label="Ask the tour guide" aria-expanded={questionOpen} onClick={session.toggleQuestion}>
        <MessageCircleQuestion/> <span>{touch?'Ask':'Ask · Q'}</span>
      </button>}
      {!finished && !questionOpen && !reading && <button type="button" onClick={session.togglePause}
        title={paused ? 'Resume tour (P)' : 'Pause tour (P)'} aria-label={paused ? 'Resume tour' : 'Pause tour'}>
        {paused ? <Play/> : <Pause/>}
      </button>}
      {!walking && !questionOpen && !reading && <button type="button" onClick={session.replay} title="Replay this stop" aria-label="Replay this stop"><RotateCcw/></button>}
      {!quiet && !reading && <button type="button" onClick={()=>session.mute(!muted && !unavailable)} title={listen} aria-label={listen}>
        {muted || unavailable ? <VolumeX/> : <Volume2/>}
      </button>}
      {!muted && !unavailable && !reading && <button type="button" onClick={()=>setCaptions(!captions)} title="Captions" aria-label="Captions" aria-pressed={captions}><Captions/></button>}
      {otherWork && <button type="button" onClick={onNearby} title="Read about this exhibit (E)" aria-label="Read about this exhibit"><BookOpen/></button>}
      {stop && !walking && !waiting && following && <button type="button" onClick={onRead} title="Read about this exhibit (E)" aria-label="Read about this exhibit"><BookOpen/></button>}
      {questionOpen ? <button className="docent-skip" type="button" onClick={session.toggleQuestion}>Back</button> :
        finished ? <button type="button" onClick={onTours}>More tours</button> :
        aside && aside.position+1 === aside.room.works.length ? null :
        <button className="docent-skip" type="button" title="Next (N)" onClick={onNext}>
          {aside ? <>{touch ? 'Next' : 'Next work'}</> : walking ? 'Skip walk' : phase==='introducing' ? 'Skip intro' :
            answering ? 'Back to tour' : index === tour.stops.length ? 'Finish' : 'Next'}<SkipForward/>
        </button>}
      <button type="button" className="docent-stop" onClick={onEnd} title="Leave tour and explore" aria-label="Leave tour and explore"><X/></button>
    </div>
    <div className="museum-docent-lower">
      {!following && !aside && nearby && <button type="button" className="docent-nearby" onClick={onNearby}>
        <BookOpen/> {!touch && 'E · '}{nearby}
      </button>}
      {unavailable && <span className="docent-unavailable" role="status">Voice unavailable · Captions on</span>}
      {stop && !tour.longVisit && (speaking || finished) && !paused && !waiting && <MuseumInstrumentControls id={stop.id} touch={touch} quiet={quiet}/>}
      {questionOpen && question && <div className="museum-docent-question">
        <button type="button" onClick={session.ask} title="Ask this question (Q)">
          <MessageCircleQuestion/><span>{question}</span><Play/>
        </button>
      </div>}
      {tour.continuous && !touch && !index && !questionOpen && following && <div className="witness-keys">
        <kbd>B</kbd> Explore a room <kbd>P</kbd> Pause <kbd>N</kbd> Next <kbd>G</kbd> Rejoin <kbd>L</kbd> Mouse look
      </div>}
      {caption && !waiting && !questionOpen && (captions || muted || unavailable || reading) &&
        <div className="museum-docent-caption" aria-live="polite" aria-atomic="true"><span>
          {tour.continuous && (!aside || otherWork?.recording) && <b data-speaker={speaker}>{tour.longVisit && speaker ? 'Visitor' : ['Tour guide','Jon','Kit'][speaker]}{' '}</b>}{caption}
        </span></div>}
      {finished && !questionOpen && <div className="museum-tour-end">
        <strong>{tour.title}</strong>
        <button type="button" onClick={onEnd}>Stay in the gallery</button>
      </div>}
    </div>
  </aside>;
}
