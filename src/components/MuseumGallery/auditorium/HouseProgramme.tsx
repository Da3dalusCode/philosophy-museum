import {useId,useRef,useState} from 'react';
import {ArrowDown,ArrowRight,BookOpen,ChevronDown,Play,X} from 'lucide-react';
import {speakerAt,timeLabel,type Performance} from '../../../data/museum/museumRehearsal';
import {MuseumModal} from '../MuseumModal';
import type {Staging} from './actorTypes';
import {debates,editionLabel,editions,runningTime} from './programme';
import type {useHouseCurtain} from './useHouseCurtain';
import './programme.css';

const companions=import.meta.glob<string>(
  '/docs/debates/{purpose,conscience,anger,truth,society,reason}/Sources.md',
  {eager:true,query:'?url',import:'default'},
);

const positions:readonly [Staging,string][]=[
  ['chair','Standing welcome, then seated'],
  ['walk','Walk-on with mic'],['desk','At a desk'],['floor','In the stalls'],['voice','Offstage voice'],
];

function Dialogue({show}:{show:Performance}) {
  const {chapters,lines}=show.score;
  return chapters.map((chapter,i)=><section key={chapter.at} className="house-transcript">
    <h4>{chapter.title}</h4>
    {lines.slice(chapter.turn,chapters[i+1]?.turn).map((line,j)=><p key={line.at}>
      <span className="house-turn">
        <strong>{speakerAt(show,line.side).surname}</strong> Turn {chapter.turn+j+1} · {timeLabel(line.at)}
      </span>
      {line.cues.map(c=>c.text).join(' ')}
    </p>)}
  </section>);
}

function Chapters({show,listen}:{show:Performance;listen?:(at:number)=>void}) {
  const companion=show.topic && companions['/docs/debates/'+show.topic+'/Sources.md'];
  return <>
    <h4>{listen?'Listen from':'Chapters'}</h4>
    <ol className="house-chapters">
      {show.score.chapters.map(chapter=>{
        const label=<><time>{timeLabel(chapter.at)}</time> {chapter.title}</>;
        return <li key={chapter.at}>{listen
          ? <button type="button" onClick={()=>listen(chapter.at)}><Play size={13}/>{label}</button>
          : <div>{label}</div>}</li>;
      })}
    </ol>
    <h4>Reading notes</h4>
    <p>{show.moderator.name}, the fictional moderator, chairs this imagined debate.
      All three voices were generated with OpenAI.</p>
    {companion && <p><a href={companion} download={'the-long-argument-'+show.topic+'-sources.md'}>
      Download reading notes for both editions (.md)
    </a></p>}
    {!show.edition && <p>The dialogue combines dramatic invention, published English translations, new translations and adaptations.</p>}
    {show.programme.map(note=><p key={note.title}>
      <a href={note.url} target="_blank" rel="noreferrer">{note.title} ↗</a><br/>{note.note}
    </p>)}
  </>;
}

export function HouseProgramme({house,onClose,admit,returnFocus}:{
  house:ReturnType<typeof useHouseCurtain>;
  onClose:()=>void;
  admit:()=>void;
  returnFocus:HTMLElement|null;
}){
  const titleId=useId();
  const indexId=useId();
  const page=useRef<HTMLDivElement>(null);
  const notes=useRef<HTMLElement>(null);
  const [browse,setBrowse]=useState(false);
  const [read,setRead]=useState(false);
  const [number,setNumber]=useState(()=>Math.max(0,debates.findIndex(group=>group.some(p=>p.id===house.show.id))));
  const [edition,setEdition]=useState(house.show.edition??'academic');
  const [position,setPosition]=useState(house.cue.staging);
  const versions=debates[number];
  const show=versions.find(p=>p.edition===edition)??versions[0];
  const player=house.player;
  const current=player?.show.id===show.id;
  const ended=player?.get().phase==='ended';

  const start=(at?:number)=>{
    house.select(show,position);
    if(!player)admit();
    else if(current){
      // Opening Programme holds the old clock. Release that hold only
      // after a deliberate choice to listen, never on Escape or Close.
      if(ended)player.replay();
      else if(player.get().phase==='paused')player.toggle();
      if(at!==undefined)player.seek(at);
    }
    onClose();
  };
  function turnPage(transcript:boolean) {
    setRead(transcript);
    page.current?.scrollTo(0,0);
    page.current?.focus({preventScroll:true});
  }
  const action=!player?'Attend debate':!current?'Play from start':ended?'Replay':'Resume at '+timeLabel(player.time);
  return <MuseumModal panelClassName="house-programme" labelledBy={titleId} onClose={onClose} returnFocus={returnFocus}>
    <section aria-label="Programme" className="house-notes">
      <div className="house-masthead">
        <span>Grand Auditorium</span>
        <h2 id={titleId}>{show.series}</h2>
        <button type="button" onClick={onClose} aria-label="Close"><X size={19}/></button>
      </div>
      <div className="house-index">
        <button type="button" className="house-browse" aria-controls={indexId} aria-expanded={browse}
          onClick={()=>setBrowse(!browse)}>Choose a debate <span>{number+1} of {debates.length}</span><ChevronDown size={17}/></button>
        <ol id={indexId} aria-label="Debates">
          {debates.map(([item],i)=><li key={item.id}>
            <button type="button" aria-pressed={number===i} onClick={()=>{
              setNumber(i);
              setBrowse(false);
              turnPage(false);
            }}>
              <span aria-hidden="true">{String(i+1).padStart(2,'0')}</span>
              <span>{item.title}<small>{item.cast.map(guest=>guest.surname).join(' · ')}</small></span>
            </button>
          </li>)}
        </ol>
      </div>
      <div className="house-folio">
        <div className="house-page" ref={page} tabIndex={0} role="region" aria-label="Selected debate">
          <div className="house-folio-heading" aria-live="polite" aria-atomic="true">
            <div>{editionLabel(show)} · {runningTime(show)}
              {!read && <button type="button" onClick={()=>{
                notes.current?.focus({preventScroll:true});
                notes.current?.scrollIntoView({block:'start'});
              }}>Chapters &amp; notes <ArrowDown size={14}/></button>}
            </div>
            <h3>{show.title}</h3>
            <p>{show.cast.map(p=>p.name).join('  ·  ')}</p>
          </div>
          {read ? <Dialogue show={show}/> : <>
            {versions.length>1 ? <fieldset className="house-editions">
              <legend>Choose a performance</legend>
              {versions.map(p=>{
                const choice=p.edition;
                if(!choice)return null;
                return <label key={p.id}>
                  <input type="radio" name="edition" value={choice} checked={p===show} aria-label={editionLabel(p)}
                    aria-describedby={p.id+'-duration '+p.id+'-description'} onChange={()=>setEdition(choice)}/>
                  <span>{editionLabel(p)}</span><time id={p.id+'-duration'}>{runningTime(p)}</time>
                  <small id={p.id+'-description'}>{editions[choice].description}</small>
                </label>;
              })}
            </fieldset> : !show.edition && debates.length>1 &&
              <p className="house-original">The opening debate has one recording. Choose another question for Academic and Plain English performances.</p>}
            <fieldset className="house-host">
              <legend>Moderator · {show.moderator.name}</legend>
              {positions.map(([id,label])=><label key={id}>
                <input type="radio" name="staging" value={id} checked={position===id}
                  disabled={id==='floor' && !house.floorClear} onChange={()=>setPosition(id)}/>
                {label}
              </label>)}
            </fieldset>
            {!house.floorClear && <p>Step away from the front of the stage to try the stalls.</p>}
            <fieldset className="house-settings">
              <legend>Auditorium</legend>
              <label>
                <input type="checkbox" checked={house.cue.steady} onChange={e=>house.setSteady(e.target.checked)}/>
                Steady lighting
              </label>
              <label className="house-volume">
                Debate volume · {house.level}%
                <input type="range" aria-label="Debate volume" min={0} max={100} step={1} value={house.level}
                  onChange={e=>house.setLevel(e.target.valueAsNumber)}/>
              </label>
            </fieldset>
            <p className="house-disclosure">{show.disclosure}</p>
            <section ref={notes} tabIndex={-1} className="house-reading">
              <Chapters show={show} listen={current?start:undefined}/>
            </section>
          </>}
        </div>
        <div className="house-actions">
          <button type="button" onClick={()=>turnPage(!read)}><BookOpen size={17}/>
            {read?'Back to chapters and notes':'Read the full dialogue'}
          </button>
          <button type="button" onClick={()=>start()}>{action}<ArrowRight size={17}/></button>
        </div>
      </div>
    </section>
  </MuseumModal>;
}
