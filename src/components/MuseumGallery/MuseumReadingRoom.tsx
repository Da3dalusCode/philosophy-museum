import {useState} from 'react';
import {Bookmark} from 'lucide-react';
import {MUSEUM_HALLS, type MuseumPublicHallId, type MuseumExhibitId} from '../../data/museumCatalog';
import {
  MUSEUM_READING_QUESTIONS, readingList, readingShelves, savedShelf,
} from '../../data/museum/museumVisitGuide';
import type {RouteHref} from '../../routing/routes';

const STORAGE = 'philosophy-atlas.museum.reading-list';
function bookmarks() {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(STORAGE) ?? '[]');
    if (Array.isArray(ids)) return readingList.map(b => b.id).filter(id => ids.includes(id));
  } catch { /* Storage is optional. */ }
  return [];
}

export function MuseumReadingRoom({initial, href, onBook}: {
  initial: number;
  href: RouteHref;
  onBook: (hall: MuseumPublicHallId, exhibit: MuseumExhibitId) => void;
}) {
  const [shelf, setShelf] = useState(initial);
  const [saved, setSaved] = useState(bookmarks);
  const [temporary, setTemporary] = useState(false);
  const personal = shelf === savedShelf;
  const [search, setSearch] = useState('');
  const query = search.trim().toLocaleLowerCase();
  const books = query ? readingList.filter(b =>
    (b.title + ' ' + b.author).toLocaleLowerCase().includes(query)
  ) : personal ? readingList.filter(b => saved.includes(b.id)) : readingShelves[shelf].books;
  function toggle(id: typeof saved[number]) {
    const next = saved.includes(id) ? saved.filter(other => other !== id) : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(STORAGE, JSON.stringify(next));
      setTemporary(false);
    } catch { setTemporary(true); }
  }
  return <>
    <input type="search" className="museum-book-search" aria-label="Find a title or author"
      placeholder={'Search ' + readingList.length + ' books by title or author'} value={search}
      onChange={event => setSearch(event.target.value)}/>
    <nav className="museum-guide-tabs" aria-label="Bookshelves">
      {[...readingShelves.map(s => s.name), 'My list (' + saved.length + ')'].map((label, i) =>
        <button type="button" key={i} aria-pressed={!query && shelf === i} onClick={() => {setSearch(''); setShelf(i);}}>{label}</button>)}
    </nav>
    {temporary && <p role="status">Storage is unavailable. Bookmarks will clear when you close this guide.</p>}
    {query && !books.length && <p role="status">No matches. Try another title or choose a shelf.</p>}
    {!query && personal && (books.length ? <p>Saved on this device. Reopen your list from the museum directory.</p> :
      <p>Your list is empty. Choose a shelf and save a book to keep it here. Here are a few suggestions to get started.</p>)}
    <div className="museum-reading-table">
      {(!query && personal && !books.length ? readingShelves[1].books.slice(0,3) : books).map(book => {
        const title = book.title.split(':')[0];
        const hall = 'url' in book ? undefined : MUSEUM_HALLS.find(h => h.exhibits.some(e => e.entityId === book.id));
        const exhibit = hall?.exhibits.find(e => e.entityId === book.id);
        const marked = saved.includes(book.id);
        return <article key={book.id}>
          <div className="museum-book-binding" aria-hidden="true" data-long={title.length > 20}><span>{title}</span></div>
          <div>
            <p className="eyebrow">{book.author}</p>
            <h3>{book.title}</h3>
            <p>{'note' in book ? book.note : MUSEUM_READING_QUESTIONS[book.id]}</p>
            <div className="museum-guide-links">
              <button type="button" aria-pressed={marked} aria-label={'Save ' + book.title} onClick={() => toggle(book.id)}>
                <Bookmark size={15} fill={marked ? 'currentColor' : 'none'}/> {marked ? 'Saved' : 'Save'}
              </button>
              {'url' in book
                ? <a href={book.url} rel="noreferrer" target="_blank">Book details ↗</a>
                : <a href={href({kind: 'philosopher', philosopherId: book.id})}>Atlas profile</a>}
              {hall && exhibit && <button type="button" onClick={() => onBook(hall.id, exhibit.id)}>Visit {hall.galleryNumber} →</button>}
            </div>
          </div>
        </article>;
      })}
    </div>
  </>;
}
