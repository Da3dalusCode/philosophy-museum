import {isMuseumCoherentPilotEnabled, museumOption, museumSearch} from '../../data/museum/museumCoherentPilot';

/** The optimized renderer follows the Museum default unless explicitly overridden. */
export const museumRenderExperiment = (): 'off' | 'resources' | 'pilot' => {
  const value = museumOption('museumRender');
  if (!value && isMuseumCoherentPilotEnabled()) return 'pilot';
  return value === 'pilot' || value === 'resources' ? value : 'off';
};

/** One bounded gallery; a separate evidence build can project museum-wide costs. */
export const museumWallExperimentApplies = (hallId: string): boolean =>
  hallId === 'phenomenology-existence-embodiment' && museumRenderExperiment() !== 'off';
/** Separate local experiment; shared ordinary walls never inherit a light cue. */
export const museumSharedStructureExperimentEnabled = (
  search = museumSearch(),
): boolean => isMuseumCoherentPilotEnabled(search)
  && museumOption('museumStructure', search) === 'shared';

/** Stock per-wall frustum culling/sorting, isolated from the shared experiment. */
export const museumCulledStructureExperimentEnabled = (
  search = museumSearch(),
): boolean => isMuseumCoherentPilotEnabled(search)
  && (museumOption('museumStructure', search) ?? 'culled') === 'culled';
