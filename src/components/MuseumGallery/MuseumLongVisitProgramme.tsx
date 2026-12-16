import {useState} from 'react';
import {Bookmark, ChevronDown, Footprints, Play} from 'lucide-react';
import {longVisits} from '../../data/museum/museumLongVisits';
import type {DocentTour} from '../../data/museum/museumDocentTours';
import {getMuseumAsset, museumAssetUrl} from '../../data/museum/museumAssets';
import {formatMuseumPublicGalleryNumber} from '../../data/museum/museumPublicRoute';
import {readTourBookmark, tourRecordingKey} from './museumDocentRoute';
import {docentLeg} from './museumDocentPath';

type Props = {reduced:boolean; onStart:(tour:DocentTour,index:number)=>void};

function Programme({tour, reduced, onStart}:Props & {tour:DocentTour}) {
  const [saved]=useState(()=>readTourBookmark(tour));
  const {chapters,recordings}=tour.longVisit!;
  const intro = tour.id === 'first';
  const art = getMuseumAsset(intro ? 'greek-philosophy-reception-interpretive' : 'enlightenment-kant-sublime-monk-sea');
  const label = 'programme-'+tour.id;
  const [walks]=useState(()=>tour.stops.map((_,i)=>docentLeg(tour,i).duration));
  const keys = Array.from({length:tour.stops.length+1},(_,i)=>tourRecordingKey(tour,i));
  const duration = keys.reduce((total,key,i)=>{
    const bridge = recordings['walk-'+key];
    const travel = Math.max(reduced || !i ? 0 : walks[i-1], bridge ? (reduced ? .45 : 2.6)+bridge.duration : 0);
    const arrival = tour.stops[i-1]?.transfer ? 1.65 : .48;
    return total+travel+arrival+(recordings[key]?.duration ?? 0)+1.85;
  },0);
  return <section className="museum-witness-programme" data-programme={tour.id} aria-labelledby={label}>
    <div className="museum-witness-intro">
      {art && <img className="museum-witness-print" src={museumAssetUrl(art.variants.scene)} title={art.attribution} alt=""/>}
      <div>
        <span className="witness-kicker">{intro ? 'Galleries 01–04' : 'Across the museum'} &nbsp; · &nbsp; {tour.stops.length} stops &nbsp; · &nbsp; {Math.ceil(duration/60)} min</span>
        <h3 id={label}>{tour.title}</h3>
        <p>{tour.invitation}</p>
        <div className="witness-join">
          <button type="button" data-tour={tour.id} onClick={()=>onStart(tour,0)} disabled={!recordings[keys[0]]}>
            <Footprints size={18}/> Meet at reception
          </button>
          {saved>0 && <button type="button" className="witness-resume" onClick={()=>onStart(tour,saved)}>
            <Bookmark size={16}/> Resume at {tour.stops[saved-1].title}
          </button>}
        </div>
      </div>
    </div>
    <details className="witness-chapters">
      <summary>{intro ? 'Start in a gallery or at a particular work' : 'Start at a chapter or a thinker'} <ChevronDown size={18}/></summary>
      <div>
        {chapters.map(({first,name},i)=><section key={first}>
          <button type="button" data-long-chapter={i+1} onClick={()=>onStart(tour,first)} disabled={!recordings[keys[first]]}>
            <span>{intro ? formatMuseumPublicGalleryNumber(tour.stops[first-1].hallId!) : 'Chapter '+(i+1)}</span>
            <strong>{name}</strong>
          </button>
          {tour.stops.slice(first-1,(chapters[i+1]?.first ?? tour.stops.length+1)-1).map((stop,j)=>
            <button type="button" key={stop.id} data-long-start={keys[first+j]} onClick={()=>onStart(tour,first+j)} disabled={!recordings[keys[first+j]]}>
              {first+j===saved ? <Bookmark size={15}/> : <Play size={13}/>} {stop.title}
            </button>)}
        </section>)}
      </div>
    </details>
  </section>;
}

export default function MuseumLongVisitProgramme(props:Props) {
  return <>{longVisits.map(tour=><Programme key={tour.id} tour={tour} {...props}/>)}</>;
}
