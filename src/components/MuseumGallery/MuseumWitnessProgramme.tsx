import {useState} from 'react';
import {Bookmark, ChevronDown, Footprints, Play} from 'lucide-react';
import {museumWitnessTour as tour, witnessChapters} from '../../data/museum/museumWitnessTour';
import {museumDocentScript} from '../../data/museum/museumDocentScript';
import {formatMuseumPublicGalleryNumber} from '../../data/museum/museumPublicRoute';
import {docentLeg} from './museumDocentPath';
import {readTourBookmark, tourRecordingKey} from './museumDocentRoute';
import {MuseumWitnessPrint} from './MuseumWitnessPrint';
import './museumWitness.css';

export function MuseumWitnessProgramme({onStart,reduced}: {
  onStart:(start:number)=>void;
  reduced:boolean;
}) {
  const [saved]=useState(()=>readTourBookmark(tour));
  const [times]=useState(()=>{
    const speech=Array.from({length:tour.stops.length+1},(_,i)=>
      museumDocentScript[tourRecordingKey(tour,i)].duration+1.85);
    const walk=tour.stops.map((_,i)=>docentLeg(tour,i).duration);
    return {speech,walk};
  });
  const total=times.speech.reduce((a,b)=>a+b,0)+(reduced?0:times.walk.reduce((a,b)=>a+b,0));
  return <section className="museum-witness-programme" aria-labelledby="museum-witness-title">
    <div className="museum-witness-intro">
      <MuseumWitnessPrint/>
      <div>
        <span className="witness-kicker">Galleries 01–04 &nbsp; · &nbsp; {tour.stops.length} stops &nbsp; · &nbsp; {Math.ceil(total/60)} min</span>
        <h3 id="museum-witness-title">{tour.title}</h3>
        <p>{tour.invitation}</p>
        <div className="witness-join">
          <button type="button" data-tour="witness" onClick={()=>onStart(0)}>
            <Footprints size={18}/> Meet at reception
          </button>
          {saved>0 && <button type="button" className="witness-resume" onClick={()=>onStart(saved)}>
            <Bookmark size={16}/> Resume at {tour.stops[saved-1].title.split(' · ')[0]}
          </button>}
        </div>
      </div>
    </div>
    <details className="witness-chapters">
      <summary>Start at a chapter or a particular work <ChevronDown size={18}/></summary>
      <div>
        {witnessChapters.map(({first,hallId,name},i)=><section key={hallId}>
          <button type="button" data-chapter={i+1} onClick={()=>onStart(first)}>
            <span>{formatMuseumPublicGalleryNumber(hallId)}</span>
            <strong>{name}</strong>
          </button>
          {tour.stops.slice(first-1,(witnessChapters[i+1]?.first ?? tour.stops.length+1)-1).map((stop,j)=>
            <button type="button" key={stop.id} data-start={first+j} onClick={()=>onStart(first+j)}>
              {first+j===saved ? <Bookmark size={15}/> : <Play size={13}/>} {stop.title}
            </button>)}
        </section>)}
      </div>
    </details>
  </section>;
}
