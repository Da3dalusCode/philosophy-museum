import {useEffect,useState,useSyncExternalStore} from 'react';
import {BookOpen,Captions,Pause,Play,RotateCcw,SkipBack,SkipForward} from 'lucide-react';
import {moderatorSide,speakerAt,timeLabel} from '../../../data/museum/museumRehearsal';
import {indexAt,type DebatePlayback} from './debatePlayback';
import type {useHouseCurtain} from './useHouseCurtain';
import './rehearsal.css';

function Programme({player,close}:{player:DebatePlayback;close:()=>void}){
  const {programme,score,title,series,moderator,cast}=player.show;
  const [read,showText]=useState(false);
  return <section className="house-notes" aria-label="Programme">
    <button type="button" onClick={close}>Close</button>
    <h2>{title}</h2>
    <p><em>{series}</em> brings {cast[0].name} and {cast[1].name} together in an imagined debate.
      {' '}{moderator.name}, the fictional moderator, speaks from offstage. All three voices are AI-generated using OpenAI.</p>
    <p>The dialogue combines dramatic invention, published English translations, new translations and adaptations.</p>
    <button type="button" onClick={()=>showText(!read)} aria-expanded={read}>{read?'Back to chapters and notes':'Read the full dialogue'}</button>
    {read ? score.chapters.map((ch,i)=><div key={ch.at}>
      <h3>{ch.title}</h3>
      {score.lines.slice(ch.turn,score.chapters[i+1]?.turn).map(line=>
        <p key={line.at}><strong>{speakerAt(player.show,line.side).surname}</strong> {line.cues.map(c=>c.text).join(' ')}</p>)}
    </div>) : <>
    <h3>Listen from</h3>
    {score.chapters.map(ch=><button type="button" key={ch.at} onClick={()=>{
      player.seek(ch.at);close();
      if(player.get().phase==='paused')player.toggle();
    }}>{timeLabel(ch.at)} · {ch.title}</button>)}
    <h3>Reading notes</h3>
    {programme.map(note=><p key={note.title}><a href={note.url} target="_blank" rel="noreferrer">{note.title} ↗</a><br/>{note.note}</p>)}
    </>}
  </section>;
}

function Lines({player}:{player:DebatePlayback}){
  const state=useSyncExternalStore(player.subscribe,player.get);
  const {captions}=state;
  const [notes,setNotes]=useState(false);
  const {line}=player;
  const {title,cast,score,moderator,series,disclosure}=player.show;
  const speaker=speakerAt(player.show,line.side);
  const offstage=line.side===moderatorSide;
  const required=state.muted||state.unavailable;
  const playing=state.phase==='playing';
  const ended=state.phase==='ended';
  const ready=state.phase==='ready';
  useEffect(()=>{
    const press=(event:KeyboardEvent)=>{
      if(event.defaultPrevented||event.repeat||event.altKey||event.metaKey||event.ctrlKey||
        (event.target instanceof Element && event.target.closest('input:not([type=range]),textarea,select,[contenteditable=true]')))return;
      if(event.code==='KeyP'&&!ready){setNotes(false);player.toggle()}
      else if(event.code==='KeyV')player.toggleCaptions();
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown',press);
    return ()=>window.removeEventListener('keydown',press);
  },[ready,player]);
  const chapter=score.chapters[indexAt(score.chapters,player.time)];
  return <>
    {(ready||ended) && !notes && <div className="house-bill">
      <small>{ready?series.toUpperCase():'END OF DEBATE'}</small>
      <em>{title}</em>{cast.map(person=>person.name).join('   ·   ')}
      <br/>Moderated by {moderator.name}<br/>{disclosure}
    </div>}
    {!ready && !ended && !notes && !(captions||required) && (offstage || state.second<state.identifyUntil || player.time-chapter.at<10) &&
      <div className="house-bill"><small>{offstage?'MODERATOR · OFFSTAGE':line.side===0?'LEFT LECTERN':'RIGHT LECTERN'}</small><br/>{speaker.name}</div>}
    {!ready && !ended && !notes && (captions||required) && <div className="house-caption" aria-live="polite">
      <strong>{offstage?moderator.name+' · Moderator':speaker.surname}</strong> {line.cues[state.cue].text}
    </div>}
    {!ready && <>
      <button type="button" onClick={()=>{setNotes(false);player.toggle()}} aria-keyshortcuts="P"
        aria-label={ended?'Replay':playing?'Pause debate':'Resume debate'} title="Pause or resume (P)">
        {ended?<><RotateCcw size={16}/>Replay</>:playing?<Pause size={16}/>:<Play size={16}/>}<kbd>P</kbd>
      </button>
      <div className="house-timeline">
        <button type="button" aria-label="Back 15 seconds" title="Back 15 seconds" onClick={()=>player.seek(player.time-15)}><SkipBack size={14}/></button>
        <time>{timeLabel(ended?Math.ceil(player.duration):state.second)}</time>
        <input type="range" aria-label="Debate position" aria-valuetext={timeLabel(ended?Math.ceil(player.duration):state.second)+' · '+chapter.title}
          min={0} max={Math.ceil(player.duration)} value={ended?Math.ceil(player.duration):state.second}
          onChange={event=>player.seek(event.target.valueAsNumber)} onPointerUp={event=>event.currentTarget.blur()}/>
        <time>{timeLabel(Math.ceil(player.duration))}</time>
        <button type="button" aria-label="Forward 15 seconds" title="Forward 15 seconds" onClick={()=>player.seek(player.time+15)}><SkipForward size={14}/></button>
      </div>
    </>}
    {required ? <span>{state.unavailable?'Audio unavailable · text only':'Quiet visit · captions'}</span> :
      <button type="button" aria-label="Captions" title="Captions (V)" aria-keyshortcuts="V" aria-pressed={captions}
        onClick={player.toggleCaptions}><Captions size={19}/><kbd>V</kbd></button>}
    {!ready && <button type="button" title="Chapters and reading notes" aria-label="Programme" aria-expanded={notes}
      onClick={()=>{if(playing)player.toggle();setNotes(!notes)}}><BookOpen size={17}/><span>Programme</span></button>}
    {notes && <Programme player={player} close={()=>setNotes(false)}/>}
  </>;
}

export function RehearsalPrompt({house,touch,locked,zoom,toggleZoom}:{
  house:ReturnType<typeof useHouseCurtain>;touch:boolean;locked:boolean;zoom:boolean;toggleZoom:()=>void;
}){
  const {action,zone,player,cast,seated,toggle}=house;
  const watching=seated || house.started;
  if(!house.enabled || (!watching && zone==='away'))return null;
  const row=house.cue.seat.row===1?'Front row':'Row 9';
  const hint=zone==='apron'?'Follow the front row to the center aisle to take a seat':
    zone==='side'?'For a seat, cross in front of the stage to the center aisle':
    zone==='aisle'?'Follow the center aisle  ·  '+row+' on the left':
    zone==='past'?row+'  ·  Back up the aisle':zone==='approach'?row+'  ·  Just ahead on the left':'';
  if(!watching && !hint && !action)return null;
  return <div className={'house-seat'+(watching?' in-seat':'')+(watching && !seated?' on-foot':'')}>
    {!watching && hint && <span>{hint}</span>}
    {seated && locked && <span className="house-cursor">Click for controls</span>}
    {action && <button type="button" onClick={toggle} aria-keyshortcuts="E Enter">
      {!touch && <kbd>E</kbd>}{seated?'Stand up':'Take seat  ·  '+row+', left 3'}
    </button>}
    {!watching && zone==='near' && house.cue.seat.row===9 && <span>Or continue to the front row</span>}
    {seated && <button type="button" onClick={toggleZoom} aria-pressed={zoom}
      aria-keyshortcuts="Z" title="Press Z to toggle zoom">
      {!touch && <kbd>Z</kbd>}{zoom?'Zoom out':'Zoom in'}
    </button>}
    {watching && cast==='failed' && <span role="alert">Performers unavailable. Leave and re-enter to retry.</span>}
    {watching && cast==='loading' && <span>Preparing the stage…</span>}
    {watching && player && <Lines player={player}/>}
  </div>;
}
