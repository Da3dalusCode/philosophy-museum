import {useEffect, useId, useSyncExternalStore} from 'react';
import {BookOpen, FastForward, Pause, RotateCcw, X} from 'lucide-react';
import {parts, shipParts, shipQuestion, shipLog, shipyard} from '../../data/museum/museumShipyard';
import {shipClock} from './museumShipClock';
import {MuseumModal} from './MuseumModal';
import './museumShipyard.css';

export function MuseumShipControls({touch,reduced,read}: {touch:boolean; reduced:boolean; read:()=>void}) {
  const log = useSyncExternalStore(shipClock.subscribe,shipClock.get);
  const {stage,count,travelling,automatic,name,same} = log;
  const refit=stage==='refit', first=stage==='first', reveal=stage==='return';
  const choice=stage==='name' || stage==='end';
  const label = name==='left' ? 'The repaired ship' : name==='right' ? 'The old pieces' : 'Neither ship';
  const question = refit ? count===0 && !travelling ? 'Every part will change. Would you keep the name?' :
    'Watch the blue pieces. Where are they going?' :
    first ? 'The last original piece is gone. Is it still the same ship?' :
    reveal ? 'Someone saved the pieces. Look to the right.' :
    name ? shipQuestion(Boolean(same),name) : 'There’s only one nameplate. Where does it belong?';
  useEffect(()=>{
    function keydown(event:KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
        (event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable],[role="dialog"]'))) return;
      const key = event.code;
      const digit = ['Digit1','Digit2','Digit3'].indexOf(key)+1;
      if (digit && digit<=(choice ? 3 : 2) && !reveal) {
        event.preventDefault();
        shipClock.operate(digit,reduced);
      } else if (key==='KeyX' && (refit || name)) {
        event.preventDefault();
        shipClock.operate(name ? 0 : 1,reduced);
      }
    }
    window.addEventListener('keydown',keydown);
    return ()=>window.removeEventListener('keydown',keydown);
  }, [choice,refit,reveal,reduced,name]);
  const option = (n:number,text:string,active?:boolean) => <button type="button"
    aria-pressed={active} onClick={()=>shipClock.operate(n,reduced)} data-yard={n}>
    {!touch && <kbd>{n}</kbd>}{text}
  </button>;
  return <aside className="museum-ship-controls" data-stage={stage} aria-label="Ship of Theseus">
    <div role="status">
      <small><span>{shipyard.title} &nbsp; · &nbsp; </span>{refit ? count+' / '+parts+' replaced' : first ? 'First judgement' :
        reveal ? count+' / '+parts+' recovered' : name ? label : 'One name, two ships'}</small>
      <p>{question}</p>
    </div>
    <div className="ship-actions">
      {refit && <>
        <button type="button" data-yard="1" disabled={travelling} onClick={()=>shipClock.operate(1,reduced)}
          title={shipParts[count]}>{!touch && <kbd>X</kbd>} {count ? 'Next piece' : 'Replace the keel'}</button>
        <button type="button" data-yard="2" onClick={()=>shipClock.operate(2,reduced)}>
          {!touch && <kbd>2</kbd>}{automatic ? <Pause/> : <FastForward/>}{automatic ? (touch ? 'Pause' : 'Stop after this') : 'Finish repairs'}
        </button>
      </>}
      {first && <>{option(1,'Yes, still the same')}{option(2,'No, a new ship')}</>}
      {choice && <>
        {option(1,'Left',name==='left')}{option(2,'Right',name==='right')}{option(3,'Neither',name==='neither')}
      </>}
      {name && <button type="button" data-yard="0" onClick={shipClock.reset} aria-label="Start again" title="Start again (X)"><RotateCcw/> <span>Again</span></button>}
      <button type="button" className="ship-log-action" onClick={read} title="Read the ship’s log (E)" aria-label="Read the ship’s log">
        <BookOpen/>{!touch && <span>E · Log</span>}
      </button>
    </div>
  </aside>;
}

export function MuseumShipLog({onClose,returnFocus}: {onClose:()=>void; returnFocus?:HTMLElement|null}) {
  const id = useId();
  const {same,name} = shipClock.get();
  return <MuseumModal labelledBy={id} onClose={onClose} returnFocus={returnFocus} panelClassName="museum-ship-log">
    <div className="museum-overlay-head">
      <div>
        <p className="eyebrow">Ship’s log &nbsp; · &nbsp; Grand Entrance</p>
        <h2 id={id}>How many ships came home?</h2>
      </div>
      <button type="button" className="museum-icon-button" onClick={onClose} aria-label="Close ship’s log"><X/></button>
    </div>
    <p>This is a modern working model. Each of its twelve blue pieces can be replaced with a new one in amber. Watch for the moment when you would change the ship’s name.</p>
    {name && <blockquote>{shipQuestion(Boolean(same),name)}</blockquote>}
    {shipLog.map(({work,text,href},i) => <section key={href}>
      <h3>{i===0 ? 'The repair' : 'A second claim'}</h3>
      {i===1 && same===undefined ? <details><summary>Read the twist before making your choice</summary><p>{text}</p></details> : <p>{text}</p>}
      <a href={href} target="_blank" rel="noreferrer">{work} ↗</a>
    </section>)}
    <p>For another version, find Audio plays beside the Grand Auditorium doors. Listen to the play about the two violins. Whose hands would you trust with the original?</p>
    <button type="button" className="btn btn-primary" onClick={onClose}>Back to the shipyard</button>
  </MuseumModal>;
}
