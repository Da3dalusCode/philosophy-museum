import type {MuseumPublicHallId} from '../museumCatalog';
import type {MuseumSupplementalExhibitLayout} from './museumWorldTypes';
import {MUSEUM_CANONICAL_EXHIBIT_PLINTH_GEOMETRY as plinth} from './museumArchitectureMaterials';
import {PLATO_SUPPLEMENTAL_BACKING_WIDTH} from './platoSupplementalExhibits';

export type SupplementalLightingProfile = 'standard' | 'successor' | 'forum' | 'plato' | 'renaissance';
export type SupplementalLightingPart = {
  id: string;
  kind: 'backing' | 'plinth' | 'inset' | 'lower-trim' | 'side-trim' | 'rear' | 'label' | 'column';
  shape: 'box' | 'plane';
  position: [number, number, number];
  size: [number, number, number];
  rotationY: number;
};

/** Exact existing millwork, shared by the local lighting renderer and bake.
 * No new shape, dimension, exhibit placement or material is introduced here. */
export function museumSupplementalLightingParts(layout: MuseumSupplementalExhibitLayout, profile: SupplementalLightingProfile): SupplementalLightingPart[] {
  const parts: SupplementalLightingPart[] = [];
  const add = (kind: SupplementalLightingPart['kind'], position: SupplementalLightingPart['position'], size: SupplementalLightingPart['size'], shape: SupplementalLightingPart['shape'] = 'box', rotationY = 0) =>
    parts.push({id: `${layout.id}:${kind}:${parts.length}`, kind, position, size, shape, rotationY});
  if (profile === 'plato') {
    add('backing', [0, 2.28, -.58], [PLATO_SUPPLEMENTAL_BACKING_WIDTH, 4.5, .2]);
    if (layout.installationKind === 'cave-ascent') {
      for (const x of [-2.18, 2.18]) add('column', [x, 2.18, -.32], [.28, 3.82, .42]);
      add('column', [0, 3.56, -.31], [4.62, .18, .43]);
    }
    add('plinth', [0, plinth.height / 2, -.68 + plinth.largeDepth / 2], [PLATO_SUPPLEMENTAL_BACKING_WIDTH + plinth.sideOverhang * 2, plinth.height, plinth.largeDepth]);
    add('label', [layout.label.position[0], layout.label.position[1], layout.label.position[2] - .04], [layout.label.width + .14, layout.label.height + .12, .09]);
    return parts;
  }
  if (profile === 'renaissance') {
    const width = layout.label.width + .38, height = layout.footprint.height - .12;
    const centerY = height / 2 + .04, trim = .07;
    const fieldWidth = width - .24, fieldHeight = height - .24;
    add('backing', [0, centerY, -.58], [width, height, .24]);
    add('backing', [0, centerY, -.445], [fieldWidth, fieldHeight, .055]);
    for (const sign of [1, -1]) add('side-trim', [0, centerY + sign * (fieldHeight / 2 + trim / 2), -.405], [fieldWidth + trim * 2, trim, .05]);
    for (const sign of [-1, 1]) add('side-trim', [sign * (fieldWidth / 2 + trim / 2), centerY, -.405], [trim, fieldHeight, .05]);
    add('rear', [0, centerY, -.705], [width - .28, height - .28, 0], 'plane', Math.PI);
    add('plinth', [0, plinth.height / 2, -.7 + plinth.largeDepth / 2], [width + plinth.sideOverhang * 2, plinth.height, plinth.largeDepth]);
    add('lower-trim', [0, plinth.height + .0275, -.115], [width * .72, .055, .04]);
    add('label', [layout.label.position[0], layout.label.position[1], layout.label.position[2] - .045], [layout.label.width + .14, layout.label.height + .12, .1]);
    return parts;
  }
  const forum = profile === 'forum', successor = profile === 'successor';
  const width = forum ? Math.min(layout.footprint.width - .12, layout.label.width + .28) : successor ? layout.footprint.width : layout.label.width + .36;
  const height = forum ? Math.min(layout.footprint.height - .12, 3.82) : layout.footprint.height - .12;
  const centerY = height / 2 + (forum ? .03 : .04), rear = forum ? -.65 : -.7;
  add('backing', [0, centerY, forum ? -.56 : -.58], [width, height, forum ? .18 : .24]);
  add('inset', [0, forum ? centerY : successor ? 1.88 : 2.18, forum ? -.455 : -.445],
    [forum ? Math.max(.8, width - .2) : width - (successor ? .26 : .3), forum ? Math.max(.9, height - .22) : successor ? 2.85 : 3.42, forum ? .04 : .045]);
  add('lower-trim', [0, forum ? .39 : successor ? .46 : .48, forum ? -.425 : -.405],
    [forum ? Math.max(.62, width - .48) : width - (successor ? .42 : .48), forum ? .045 : .065, forum ? .035 : .045]);
  for (const sign of [-1, 1]) add('side-trim', [sign * (width / 2 - (forum ? .1 : successor ? .11 : .13)), forum ? centerY : successor ? 1.88 : 2.18, forum ? -.425 : -.39],
    [forum ? .035 : successor ? .07 : .075, forum ? Math.max(.82, height - .4) : successor ? 3.08 : 3.66, forum ? .035 : .06]);
  // A plane is a receiver only; the solid backing already supplies occlusion.
  add('rear', [0, centerY, forum ? rear - .012 : -.705], [forum ? Math.max(.72, width - .24) : width - (successor ? .24 : .28), forum ? Math.max(.82, height - .24) : height - (successor ? .24 : .28), 0], 'plane', Math.PI);
  add('plinth', [0, plinth.height / 2, rear + (forum ? plinth.depth : plinth.largeDepth) / 2], [width + (forum ? .2 : plinth.sideOverhang * 2), plinth.height, forum ? plinth.depth : plinth.largeDepth]);
  add('label', [layout.label.position[0], layout.label.position[1], layout.label.position[2] - (forum ? .04 : .045)], [layout.label.width + (forum ? .12 : .14), layout.label.height + (forum ? .1 : .12), forum ? .08 : .1]);
  return parts;
}

/** Keep every public hall's actual presenter explicit. The two bespoke Plato
 * displays share their gallery with the ordinary contextual installations. */
const supplementalProfiles: Record<MuseumPublicHallId, SupplementalLightingProfile> = {
  'mediterranean-beginnings-classical': 'standard',
  'hellenistic-roman-ways': 'successor',
  'late-antiquity-inheritance': 'successor',
  'classical-south-asian-worlds': 'standard',
  'buddhist-philosophies': 'standard',
  'classical-chinese-traditions': 'successor',
  'east-asian-continuities': 'standard',
  'islamic-philosophical-worlds': 'standard',
  'jewish-philosophy': 'standard',
  'latin-christian-scholastic': 'successor',
  'core-questions-forum': 'forum',
  'renaissance-humanism-new-method': 'renaissance',
  'rationalism-mind-nature-system': 'successor',
  'empiricism-science-political-order': 'successor',
  'enlightenment-revolution-kant': 'successor',
  'german-idealism-afterlives': 'successor',
  'utility-liberty-history-capital': 'successor',
  'faith-pessimism-life-value': 'successor',
  'pragmatism-democratic-inquiry': 'successor',
  'analytic-traditions': 'standard',
  'phenomenology-existence-embodiment': 'standard',
  'critique-power-deconstruction': 'successor',
  'moral-life-practical-reason': 'successor',
  'justice-democratic-reason': 'standard',
  'feminist-philosophies': 'successor',
  'colonialism-race-liberation': 'successor',
};

export function museumSupplementalLightingProfile(hallId: string, exhibitId: string): SupplementalLightingProfile | undefined {
  if (hallId === 'mediterranean-beginnings-classical' && (exhibitId === 'plato-cave-book-vii' || exhibitId === 'plato-republic')) return 'plato';
  return Object.hasOwn(supplementalProfiles, hallId) ? supplementalProfiles[hallId as MuseumPublicHallId] : undefined;
}
