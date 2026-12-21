import {useEffect, useId, useState} from 'react';
import {ArrowUpRight, Check, Footprints, Play, X} from 'lucide-react';
import {formatMuseumPublicGalleryNumber} from '../../data/museum/museumPublicRoute';
import {museumAssetUrl} from '../../data/museum/museumAssets';
import {MuseumModal} from './MuseumModal';
import {roomGap, type DocentSession} from './museumDocentSession';
import {witnessRoom, type RoomVisit} from './museumWitnessRooms';

export function MuseumWitnessRoom({session, onClose, onVisit, onReturn, returnFocus}: {
  session: DocentSession;
  onClose: () => void;
  onVisit: (destination: RoomVisit) => void;
  onReturn: () => void;
  returnFocus?: HTMLElement | null;
}) {
  const id = useId();
  const {index,aside} = session.get();
  const stop = session.tour.stops[index-1];
  const [room, setRoom] = useState(aside?.room);
  useEffect(() => {
    let active = true;
    const aspect = window.innerWidth/window.innerHeight;
    if (!room) void import('../../data/museum/museumWitnessAsides').then(({witnessAsides}) => {
      if (active) setRoom(witnessRoom(stop,witnessAsides,session.tour,aspect,session.frame.actors));
    }).catch(() => {
      if (active) setRoom(witnessRoom(stop,undefined,session.tour,aspect,session.frame.actors));
    });
    return () => {active=false;};
  }, [room,stop,session]);
  const duration = room && Math.ceil(room.works.reduce((sum,work)=>sum+(work.recording?.duration ?? 0)+roomGap,0));
  return <MuseumModal labelledBy={id} returnFocus={returnFocus} onClose={onClose} panelClassName="museum-witness-room">
    <div className="museum-overlay-head">
      <div>
        <p className="eyebrow">{stop.hallId && formatMuseumPublicGalleryNumber(stop.hallId)} &nbsp; · &nbsp; In this room</p>
        <h2 id={id}>{room?.title ?? stop.title}</h2>
      </div>
      <button type="button" className="museum-icon-button" onClick={onClose} aria-label="Close room guide"><X/></button>
    </div>
    <div className="witness-room-note">
      <p>{session.tour.longVisit ? 'Step over to another work. Use the book to read more, then rejoin the group where you left off.' :
        'Choose one work or visit the whole room. The group will wait and pick up the conversation where you left it.'}</p>
      {room && duration && room.works.every(work=>work.recording) && <button type="button"
        className="witness-loop" onClick={()=>onVisit({room,position:0,playAll:true})}>
        <Play size={16}/>Visit all {room.works.length} · {Math.floor(duration/60)}∶{String(duration%60).padStart(2,'0')}
      </button>}
      <button type="button" onClick={onReturn}>
        <Footprints size={17}/>{aside ? 'Rejoin the group' : 'Back to the tour'}
      </button>
    </div>
    {!room ? <p role="status">Opening the room guide…</p> : <>
      {!session.tour.longVisit && room.works.some(item=>!item.recording) && <p role="status">Extra recordings unavailable. You can still visit each work and read its question.</p>}
      <ol className="witness-room-works">
        {room.works.map(({id,title,question,asset,recording},i) => {
          const here = aside?.position === i;
          return <li key={id}>
            <button type="button" data-room-work={id} aria-current={here ? 'location' : undefined}
              onClick={() => here ? onClose() : onVisit({room,position:i})}>
              {asset && <img alt="" src={museumAssetUrl(asset.variants.scene)} title={asset.attribution}
                style={{objectPosition:((asset.focalPoint?.x ?? .5)*100)+'% '+((asset.focalPoint?.y ?? .5)*100)+'%'}}/>}
              <span>
                <small>{here ? 'Here now' : session.seen.has(id) ? <><Check size={14}/> Visited</> :
                  recording ? Math.ceil(recording.duration)+' seconds' : 'Visit'}</small>
                <strong>{title}</strong>
                <span>{recording ? recording.cues.map(cue=>cue.text).join(' ') : question}</span>
              </span>
              <ArrowUpRight size={19}/>
            </button>
          </li>;
        })}
      </ol>
    </>}
  </MuseumModal>;
}
