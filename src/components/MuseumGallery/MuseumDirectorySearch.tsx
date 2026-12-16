import {useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import {ArrowRight, Search, X} from 'lucide-react';
import {createMuseumDirectoryIndex, type DirectoryDestination} from './museumDirectoryIndex';

export function MuseumDirectorySearch({children, onVisit}: {
  children: ReactNode;
  onVisit: (destination: DirectoryDestination) => void;
}) {
  const [text,setText] = useState('');
  const [limit,setLimit] = useState(18);
  const field = useRef<HTMLInputElement>(null);
  const index = useRef<ReturnType<typeof createMuseumDirectoryIndex> | undefined>(undefined);
  const query = text.trim();
  const results = useMemo(() => {
    if (!query) return [];
    return (index.current ??= createMuseumDirectoryIndex())(query);
  },[query]);
  useEffect(() => {
    if (!matchMedia('(pointer:fine)').matches) return;
    const frame = requestAnimationFrame(() => field.current?.focus({preventScroll:true}));
    return () => cancelAnimationFrame(frame);
  },[]);
  return <>
    <form className="museum-find" role="search" onSubmit={event => {
      event.preventDefault();
      if (results.length) onVisit(results[0]);
    }}>
      <Search aria-hidden size={20}/>
      <input ref={field} type="text" inputMode="search" autoComplete="off" aria-label="Search all museum galleries and exhibits"
        placeholder="Find a thinker, work or gallery" value={text}
        onChange={e=>{setText(e.currentTarget.value);setLimit(18);}}/>
      {text && <button type="button" aria-label="Clear search" onClick={()=>{setText('');field.current?.focus();}}><X size={18}/></button>}
    </form>
    {query ? <section className="museum-find-list" aria-label="Search results">
      <p role="status">{results.length === 0 ? 'No matches. Try a surname or gallery number.' :
        results.length + (results.length === 1 ? ' match' : ' matches') + ' · Choose one to go there.'}</p>
      {results.slice(0,limit).map(work => <button key={work.hallId+'/'+work.id} type="button" onClick={()=>onVisit(work)}>
        <small>{work.gallery}</small>
        <span><b>{work.title}</b>{work.detail}</span>
        <ArrowRight aria-hidden size={18}/>
      </button>)}
      {results.length>limit && <button type="button" className="btn" onClick={()=>setLimit(limit+24)}>Show more results</button>}
    </section> : children}
  </>;
}
