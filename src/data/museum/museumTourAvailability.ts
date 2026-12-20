import type {DocentTour} from './museumDocentTours';

// Add a tour after reviewing its script, voice and group in the museum.
// Unlisted tours keep their recordings, routes and saved places.
const availableTours = new Set(['first', 'giants']);

export function isMuseumTourAvailable(tour: DocentTour): boolean {
  return availableTours.has(tour.id);
}
