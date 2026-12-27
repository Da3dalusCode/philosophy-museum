import {
  useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore,
} from 'react';
import {
  BookOpen, Captions, Drama, ExternalLink, Pause, Play, RotateCcw, Volume2, VolumeX, X,
} from 'lucide-react';
import {museumListeningPlays, type Line, type ListeningPlay} from '../../data/museum/museumListeningPlays';
import {ListeningPlayback} from './museumListeningPlayback';
import {Cameo, Drapery} from './MuseumListeningStage';
import {MuseumModal} from './MuseumModal';
import './museumListeningRoom.css';

type ListeningRoomProps = {
  quiet: boolean;
  reduced: boolean;
  returnFocus?: HTMLElement | null;
  onClose: () => void;
};

const clock = (seconds: number) => {
  const time = Math.round(seconds);
  return Math.floor(time / 60) + ':' + String(time % 60).padStart(2, '0');
};

function Emblem({strings}: {strings: boolean}) {
  return <svg className="listening-emblem" viewBox="0 0 108 54" fill="none"
    aria-hidden="true" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 27 H22 M86 27 H105 M15 24 L19 27 L15 30 M93 24 L89 27 L93 30"/>
    {strings ? <g transform="rotate(28 54 27)">
      <path d="M56 14 C66 10 66 19 62 21 Q59 25 65 28 C60 30 68 32 68 41 C68 55 40 55 40 41 C40 32 48 30 43 28 Q49 25 46 21 C42 19 42 10 52 14"/>
      <path d="M51 4 H57 L56 31 H52 Z M49 6 H59 M49 10 H59 M49 33 H59 M52 50 L51 42 H57 L56 50 M47 33 Q49 34 47 38 M61 33 Q59 34 61 38"/>
    </g> : <g>
      <circle cx="54" cy="26" r="22"/><circle cx="54" cy="26" r="18"/><circle cx="54" cy="26" r="4"/>
      {[0,120,240].map(angle => <path key={angle} transform={`rotate(${angle},54,26)`}
        d="M51 17 Q46 11 54 11 Q62 11 57 17 Q54 20 51 17Z"/>)}
      <path d="M36 38 Q45 54 66 47 Q79 42 82 50"/>
    </g>}
  </svg>;
}

type Performance = ReturnType<ListeningPlayback['get']>;

function Transcript({play, state, choose}: {
  play: ListeningPlay; state: Performance; choose: (question: number) => void;
}) {
  const paper = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const canChoose = state.phase === 'question' || state.phase === 'finished';
  const lines = (part: Line[], reply?: number) => part.map(({side, voice}, turn) => {
    const current = (state.phase === 'playing' || state.phase === 'paused') &&
      reply === state.reply && turn === state.turn;
    return <p key={voice.src} aria-current={current ? 'true' : undefined}>
      <strong>{play.cast[side].name}</strong> {voice.cues.map(cue => cue.text).join(' ')}
    </p>;
  });
  useLayoutEffect(() => {
    if (!follow.current || !paper.current) return;
    const current = paper.current.querySelector<HTMLElement>('[aria-current=true]');
    if (current) {
      const top = current.getBoundingClientRect().top - paper.current.getBoundingClientRect().top;
      if (top < 0 || top + current.offsetHeight > paper.current.clientHeight) {
        paper.current.scrollTop += top - 20;
      }
    }
  }, [state.turn, state.reply, state.phase]);
  return <div className="listening-script" ref={paper} tabIndex={0} role="region"
    aria-label="Full transcript and reading" onWheel={() => { follow.current = false; }}
    onTouchStart={() => { follow.current = false; }}>
    <article>
      <h3>{play.title}</h3>
      <p className="listening-script-note">Original scripted dialogue with fictional speakers.
        {' '}{play.cast.map(member => member.name + ' represents ' + member.position).join('. ')}.</p>
      {lines(play.opening)}
      {play.choices.map(({question, reply}, index) => <section key={question}>
        <h4>{canChoose
          ? <button type="button" data-choice={index} onClick={() => choose(index)}>{question} <Play size={16}/></button>
          : question}</h4>
        {lines(reply, index)}
      </section>)}
      <h4>Further reading</h4>
      {play.readings.map(({title, url}) => <a href={url} target="_blank" rel="noreferrer" key={url}>
        {title} <ExternalLink size={14}/>
      </a>)}
    </article>
  </div>;
}

function Performance({play, quiet, reduced}: Pick<ListeningRoomProps, 'quiet' | 'reduced'> & {play: ListeningPlay}) {
  const player = useMemo(() => new ListeningPlayback(play, quiet), [play, quiet]);
  const state = useSyncExternalStore(player.subscribe, player.get);
  const [transcript, setTranscript] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const control = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const lines = state.reply === undefined ? play.opening : play.choices[state.reply].reply;
  const line = lines[state.turn];
  const playing = state.phase === 'playing';
  const ready = state.phase === 'ready';
  const interval = state.phase === 'question';
  const finished = state.phase === 'finished';
  const speaking = playing || state.phase === 'paused';
  const strings = play.id === 'violins';

  useLayoutEffect(() => () => player.dispose(), [player]);
  useLayoutEffect(() => {
    let last = -1;
    player.onMeter = (progress, level) => {
      if (!reduced && bar.current) bar.current.style.transform = `scaleX(${progress})`;
      if (!reduced && meter.current && level !== last) meter.current.style.setProperty('--amplitude', String(level));
      last = level;
    };
    return () => { player.onMeter = undefined; };
  }, [player, reduced]);
  useEffect(() => {
    const hidden = () => { if (document.hidden) player.pause(); };
    const key = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.code === 'KeyT') {
        event.preventDefault();
        setTranscript(open => !open);
      } else if (player.get().phase === 'question' && (event.key === '1' || event.key === '2')) {
        event.preventDefault();
        player.choose(Number(event.key) - 1);
      }
    };
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', player.pause);
    window.addEventListener('blur', player.pause);
    window.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', player.pause);
      window.removeEventListener('blur', player.pause);
      window.removeEventListener('keydown', key);
    };
  }, [player]);
  useEffect(() => {
    // Choosing an ending removes its button. Keep keyboard focus inside
    // the dialog as the controls change between acts.
    const frame = requestAnimationFrame(() => {
      const question = interval && stage.current?.querySelector<HTMLButtonElement>('[data-choice="0"]');
      if (question) question.focus();
      else if (ready || document.activeElement === document.body) control.current?.focus({preventScroll: true});
    });
    return () => cancelAnimationFrame(frame);
  }, [ready, interval, finished, transcript]);

  const actor = (side: 0 | 1) => {
    const member = play.cast[side];
    const active = speaking && side === line.side;
    return <div className="listening-actor" data-side={side} data-speaking={active}>
      <Cameo woman={side === 0} strings={strings}/>
      <div className="listening-name">{member.name}</div>
      <div className="listening-position">{member.position}</div>
    </div>;
  };

  const playLabel = playing ? 'Pause' : ready ? 'Play' : state.phase === 'paused' ? 'Resume' : 'Replay';
  const soundLabel = state.unavailable ? 'Retry audio' : state.muted ? 'Sound off' : 'Sound on';
  const segment = state.reply === undefined ? 'Opening' : 'Reply';

  return <>
    <div className="listening-body" data-play={play.id} data-reduced={reduced} data-phase={state.phase} ref={stage}>
      {transcript ? <Transcript play={play} state={state} choose={player.choose}/> :
        <div className="listening-set">
          <Drapery/>
          <div className="listening-company">
            {actor(0)}
            <div className="listening-centre" aria-live="polite" aria-atomic="true">
              {ready && <>
                <Emblem strings={strings}/>
                <h3>{play.title}</h3>
                <p className="listening-premise">{play.premise}</p>
                <p className="listening-invite">Choose a question at the interval.</p>
              </>}
              {speaking && <>
                <span className="listening-cue-name">{play.cast[line.side].name}</span>
                <p className="listening-caption">{line.voice.cues[state.cue].text}</p>
                {!reduced && <span ref={meter} className="listening-cadence" aria-hidden="true">
                  {[4, 8, 13, 6, 19, 24, 15, 7, 12, 8, 4].map((height, i) => <i key={i} style={{height}}/>)}
                </span>}
              </>}
              {interval && <>
                <h3>Ask the speakers</h3>
                {play.choices.map((choice, index) => <button type="button" data-choice={index} key={choice.question}
                  onClick={() => player.choose(index)}><span>{index + 1}</span>{choice.question}</button>)}
              </>}
              {finished && <>
                <Emblem strings={strings}/>
                <h3>Another ending</h3>
                <button type="button" data-choice={1 - state.reply!} onClick={() => player.choose(1 - state.reply!)}>
                  <Play size={18}/>{play.choices[1 - state.reply!].question}
                </button>
                <p className="listening-invite">Find both endings and further reading in the transcript.</p>
              </>}
            </div>
            {actor(1)}
          </div>
        </div>}
    </div>
    <div className="listening-transport">
      <button className="listening-play" type="button" ref={control}
        onClick={interval ? player.replay : player.toggle}>
        {playing ? <Pause/> : finished || interval ? <RotateCcw/> : <Play/>}{playLabel}
      </button>
      {speaking && <button className="listening-reset" type="button" onClick={player.replay}
        title="Replay from the beginning" aria-label="Replay from the beginning"><RotateCcw/></button>}
      <div className="listening-progress">
        <div><span>{interval ? 'Your question' : finished ? 'End' : segment}</span>
          <span>{clock(state.seconds)} / {clock(state.duration)}</span></div>
        <div role="progressbar" aria-label={segment} aria-valuenow={state.seconds} aria-valuemax={Math.round(state.duration)}>
          <div ref={bar} style={reduced ? {transform: `scaleX(${state.seconds / state.duration})`} : undefined}/>
        </div>
      </div>
      {quiet ? <span className="listening-quiet" title="Quiet visit with captions only"><Captions/> Quiet</span> :
        <button type="button" className="listening-sound" onClick={player.toggleSound}
          aria-pressed={!state.muted && !state.unavailable} title={soundLabel} aria-label={soundLabel}>
          {state.muted || state.unavailable ? <VolumeX/> : <Volume2/>}<span>{soundLabel}</span>
        </button>}
      <button type="button" className="listening-toggle-script" aria-pressed={transcript}
        aria-keyshortcuts="T" title="Transcript and further reading (T)" onClick={() => setTranscript(open => !open)}>
        <BookOpen/>{transcript ? 'Stage' : 'Transcript'}
      </button>
      {state.unavailable && <p role="status" className="listening-alert">Audio unavailable. Captions will continue.</p>}
    </div>
  </>;
}

export function MuseumListeningRoom({quiet, reduced, returnFocus, onClose}: ListeningRoomProps) {
  const [play, setPlay] = useState(museumListeningPlays[0]);
  const title = useId();
  const description = useId();
  return <MuseumModal labelledBy={title} describedBy={description} panelClassName="museum-listening"
    returnFocus={returnFocus} onClose={onClose}>
    <div className="listening-header">
      <div className="listening-sign">
        <Drama aria-hidden="true"/>
        <div><h2 id={title}>Audio plays</h2><span id={description}>Original script · Fictional speakers</span></div>
      </div>
      <div className="listening-bill" role="group" aria-label="Choose a play">
        {museumListeningPlays.map((item, i) => <button key={item.id} type="button"
          aria-pressed={item === play} onClick={() => setPlay(item)}>
          <span>{i === 0 ? 'I' : 'II'}</span>{item.title}
        </button>)}
      </div>
      <button type="button" className="listening-exit" aria-label="Close audio plays" title="Close audio plays (Esc)"
        onClick={onClose}><X/></button>
    </div>
    <Performance key={play.id} play={play} quiet={quiet} reduced={reduced}/>
  </MuseumModal>;
}
