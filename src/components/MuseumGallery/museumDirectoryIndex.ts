import {MUSEUM_HALLS, type MuseumPublicHallId} from '../../data/museumCatalog';
import {getMuseumSupplementalExhibitsForHall} from '../../data/museum/museumSupplementalExhibits';
import {getMuseumAsset} from '../../data/museum/museumAssets';
import {MUSEUM_WORKING_VISITS, MUSEUM_MEANING_VISITS} from '../../data/museum/museumVisitGuide';
import {museumDocentTours} from '../../data/museum/museumDocentTours';
import {formatMuseumPublicGalleryNumber, getMuseumPublicGalleryNumber} from '../../data/museum/museumPublicRoute';

export type DirectoryDestination = {
  hallId: MuseumPublicHallId;
  id?: string;
  gallery: string;
  title: string;
  detail: string;
};

function normalize(text: string) {
  return text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'')
    .replace(/ø/g,'o').replace(/ł/g,'l').replace(/ß/g,'ss').replace(/[’']/g,'')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}

// Build on the first directory query. Include the wording on the physical
// plaque, short visit and tour as well as the title in the directory.
export function createMuseumDirectoryIndex() {
  const visits = [...MUSEUM_MEANING_VISITS,...MUSEUM_WORKING_VISITS,...museumDocentTours.flatMap(t => t.stops)];
  const entries: {destination: DirectoryDestination; name: string; terms: string}[] = [];
  for (const hall of [...MUSEUM_HALLS].sort((a,b)=>getMuseumPublicGalleryNumber(a.id)-getMuseumPublicGalleryNumber(b.id))) {
    const gallery = formatMuseumPublicGalleryNumber(hall.id);
    const add = (title: string, detail: string, id?: string, aliases = '') => {
      const name = normalize(title);
      const visit = visits.filter(stop => stop.id === id).map(stop => stop.title).join(' ');
      const terms = normalize([title,gallery,detail,visit,aliases].join(' '));
      entries.push({destination:{hallId:hall.id,id,gallery,title,detail},name,terms});
    };
    add(hall.title,hall.period,undefined,hall.sweep.join(' '));
    for (const work of hall.exhibits) {
      const art = work.principalAssetId && getMuseumAsset(work.principalAssetId);
      add(work.displayName,work.question,work.id,art?.title);
    }
    for (const {exhibit} of getMuseumSupplementalExhibitsForHall(hall.id)) {
      const art = getMuseumAsset(exhibit.panelAssetId);
      add(exhibit.displayName,exhibit.question,exhibit.id,[art?.title,art?.creator,exhibit.lead].join(' '));
    }
  }
  return (input: string): DirectoryDestination[] => {
    const query = normalize(input).replace(/^(?:gallery )?([1-9])(?= |$)/,'0$1');
    if (!query) return [];
    const words = query.split(' ');
    const rank = ({name,destination}: typeof entries[number]) =>
      name === query ? 0 : !destination.id && normalize(destination.gallery).endsWith(query) ? 1 :
      name.startsWith(query) ? 2 : name.includes(query) ? 3 : words.every(w => name.includes(w)) ? 4 : 5;
    return entries.filter(item => words.every(w => item.terms.includes(w)))
      .sort((a,b)=>rank(a)-rank(b)).map(item => item.destination);
  };
}
