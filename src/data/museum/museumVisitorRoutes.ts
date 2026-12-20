/** Positions and gaze targets are in world metres. Each walk closes back to its
 * first stop. A single stop holds position, including during conversations. */
export type MuseumVisitorStop = {
  x: number;
  z: number;
  look: [number, number, number];
  glance?: [number, number, number];
  dwell: number;
};

export type MuseumVisitorRoute = {
  id: string;
  nodeId: string;
  role: 'reception' | 'visitor' | 'speaker' | 'listener' | 'docent' | 'guest' | 'clerk' | 'rest' | 'reader';
  speed: number; // metres per second
  offset: number; // seconds into the visit at startup
  stops: readonly MuseumVisitorStop[];
  crossing?: {west: string; east: string; doorX: number; via: [number, number][]};
};

const entrance = 'place:grand-entrance-orientation';
const classical = 'hall:mediterranean-beginnings-classical';
const roman = 'hall:hellenistic-roman-ways';
const armillary: MuseumVisitorStop['look'] = [109, 6.05, -80];
const sextus: MuseumVisitorStop['look'] = [15.31, 1.88, -81];

// A second study means a walk. A companion means a conversation. The last
// two triples are the world positions of the image and its label.
// validateMuseumVisitorRoutes checks them against the mounted collection.
type Study = [x: number, z: number, imageX: number, imageY: number, imageZ: number, textX: number, textY: number, textZ: number];
type Companion = [model: string, x: number, z: number];
const studies: Record<string, [model: string, first: Study, second: Study | Companion][]> = {
  'hall:late-antiquity-inheritance': [
    ['Female_Adult_17', [-18.45, -74.06, -22.94, 2.14, -75.55, -22.85, 4.04, -75.55], [-10.47, -72.8, -5.73, 2.14, -75.55, -5.82, 4.04, -75.55]], // aristotle-across-languages → ficino-late-antique-revival
    ['Male_Adult_08', [-49.95, -64.82, -51.667, 1.88, -58.46, -51.667, 4.04, -58.487], [-46.17, -61.88, -42.76, 1.88, -64.45, -42.787, 4.04, -64.45]], // neoplatonism → proclus
  ],
  'hall:classical-south-asian-worlds': [
    ['Female_Adult_01', [-110.57, -72.8, -106.53, 2.14, -75.55, -106.62, 4.04, -75.55], ['Male_Adult_03', -111.31, -74.09]], // south-ashoka-public-dhamma
    ['Male_Adult_13', [-78.23, -73.64, -82.67, 2.14, -75.55, -82.58, 4.04, -75.55], [-77.39, -76.16, -72.93, 2.14, -75.55, -73.02, 4.04, -75.55]], // yoga-posture-inner-heat → yoga-asavari-ascetic-princess
    ['Female_Adult_07', [-89.57, -74.06, -93.87, 2.14, -75.55, -93.78, 4.04, -75.55], [-88.31, -77, -84.13, 2.14, -75.55, -84.22, 4.04, -75.55]], // nyaya-spitzer-philosophy-fragments → nyaya-smoke-fire-inference
  ],
  'hall:buddhist-philosophies': [
    ['Male_Adult_02', [-73.75, -44.8, -77.07, 2.14, -47.55, -76.98, 4.04, -47.55], [-71.65, -48.58, -67.33, 2.14, -47.55, -67.42, 4.04, -47.55]], // madhyamaka-lineage-aryadeva → prajnaparamita-wisdom-embodied
    ['Female_Adult_08', [-37.21, -35.14, -33.23, 2.14, -36.45, -33.32, 4.04, -36.45], [-39.73, -38.92, -43.47, 2.14, -36.45, -43.38, 4.04, -36.45]], // buddhist-diamond-sutra → kumarajiva-madhyamaka-translation
    ['Male_Adult_16', [-61.57, -46.06, -65.87, 2.14, -47.55, -65.78, 4.04, -47.55], [-60.31, -48.58, -56.13, 2.14, -47.55, -56.22, 4.04, -47.55]], // abhidharma-cosmology-mount-meru → asanga-yogacara-transmission
  ],
  'hall:classical-chinese-traditions': [
    ['Female_Adult_14', [-9.77, -34.2, -10, 1.515, -28.51, -10, 3.31, -28.537], [-10.61, -36.3, -5.81, 1.9, -33, -5.9, 3.34, -33]], // chinese-philosophy → china-warring-states-courts
    ['Male_Adult_12', [-9.77, -48.9, -5.51, 1.515, -51, -5.537, 3.31, -51], [-11.45, -48.06, -14.49, 1.515, -53, -14.463, 3.31, -53]], // daoism → laozi
  ],
  'hall:east-asian-continuities': [
    ['Female_Adult_05', [47.97, -44.8, 43.063, 2.14, -47.55, 43.153, 4.04, -47.55], [55.95, -46.06, 60.27, 2.14, -47.55, 60.18, 4.04, -47.55]], // eac-japan-ancient-learning → eac-modern-confucianism
    ['Male_Adult_07', [34.53, -37.24, 33, 2.14, -30.76, 33, 4.04, -30.85], [29.49, -37.66, 24.397, 2.14, -36.45, 24.487, 4.04, -36.45]], // eac-xuanzang-translation → eac-hwaeom-avatamsaka
    ['Female_Adult_06', [12.27, -34.3, 14.333, 1.88, -30.46, 14.333, 4.04, -30.487], [9.33, -34.72, 5.73, 2.14, -36.45, 5.82, 4.04, -36.45]], // zhu-xi → eac-zhu-four-books
  ],
  'hall:islamic-philosophical-worlds': [
    ['Male_Adult_08', [76.25, -44.38, 72.93, 2.14, -47.55, 73.02, 4.04, -47.55], [78.35, -48.58, 82.67, 2.14, -47.55, 82.58, 4.04, -47.55]], // avicenna-pointers-commentary → avicenna-hebrew-canon-transmission
    ['Female_Adult_11', [88.85, -45.64, 84.13, 2.14, -47.55, 84.22, 4.04, -47.55], [89.69, -48.58, 93.87, 2.14, -47.55, 93.78, 4.04, -47.55]], // al-ghazali-aims-philosophers → al-ghazali-foundations-analogy
    ['Male_Adult_14', [114.89, -33.46, 111.4, 1.88, -30.46, 111.4, 4.04, -30.487], ['Female_Adult_05', 113.75, -34.42]], // suhrawardi
  ],
  'hall:jewish-philosophy': [
    ['Female_Adult_13', [87.35, -16.48, 82.73, 2.14, -18.55, 82.82, 4.04, -18.55], [89.45, -16.9, 88, 2.14, -23.24, 88, 4.04, -23.15]], // maimonides-guide-translation-reception → jewish-philosophy-after-maimonides
    ['Male_Adult_18', [84.83, -11.86, 82.73, 2.14, -9.45, 82.82, 4.04, -9.45], [86.93, -11.02, 93.27, 2.14, -9.45, 93.18, 4.04, -9.45]], // maimonides-mishneh-torah → maimonides-guide-negative-theology
  ],
  'hall:latin-christian-scholastic': [
    ['Male_Adult_04', [46.05, -16.38, 42.73, 2.14, -19.55, 42.82, 4.04, -19.55], [51.09, -18.06, 55.27, 2.14, -19.55, 55.18, 4.04, -19.55]], // latin-essence-existence-analogy → latin-paris-1277-contestation
    ['Male_Adult_03', [65.37, -5.46, 63, 1.88, -2.46, 63, 4.04, -2.487], [64.95, -7.14, 69.27, 2.14, -8.45, 69.18, 4.04, -8.45]], // meister-eckhart → latin-universals-signs-individuals
    ['Female_Adult_04', [22.95, -7.14, 21, 1.88, -2.46, 21, 4.04, -2.487], [24.63, -6.3, 27.27, 2.14, -8.45, 27.18, 4.04, -8.45]], // boethius → latin-carolingian-copying-script
  ],
  'hall:core-questions-forum': [
    ['Male_Adult_05', [-2.11, -22.16, 4.243, 1.52, -24.17, 4.153, 2.65, -24.17], [-6.31, -21.74, -9, 1.52, -27.19, -9, 2.65, -27.1]], // forum-avicenna-demonstration → forum-confucius-cultivation
    ['Female_Adult_01', [-10.51, -3.68, -5.463, 1.28, -4.52, -5.49, 2.84, -3.83], [-12.19, -2.42, -10.17, 1.28, -8.87, -10.17, 2.84, -8.843]], // jiddu-krishnamurti → logic
    ['Male_Adult_13', [7.55, -7.88, 13.49, 1.28, -5, 13.463, 2.84, -5], [7.97, -11.66, 10.17, 1.52, -10.09, 10.17, 2.65, -10.18]], // ontology → forum-dignaga-pramana
    ['Female_Adult_07', [-11.35, -26.36, -5.763, 1.52, -24.17, -5.853, 2.65, -24.17], ['Male_Adult_12', -11.35, -24.87]], // forum-mencius-humane-rule
  ],
  'hall:renaissance-humanism-new-method': [
    ['Male_Adult_02', [-59.37, -7.14, -60.667, 1.495, -2.46, -60.667, 3.27, -2.487], [-56.01, -10.92, -52.063, 2.18, -8.45, -52.153, 4.06, -8.45]], // machiavelli → machiavelli-discourses
    ['Female_Adult_08', [-26.61, -19.32, -31.937, 2.18, -19.55, -31.847, 4.06, -19.55], [-19.89, -18.48, -14.73, 2.18, -19.8, -14.82, 4.06, -19.8]], // putney-debates → hobbes-materialism-motion
    ['Male_Adult_16', [-40.89, -7.56, -42, 1.495, -2.46, -42, 3.27, -2.487], [-37.53, -10.08, -33.397, 2.18, -8.45, -33.487, 4.06, -8.45]], // bacon → bacon-novum-organum
  ],
  'hall:rationalism-mind-nature-system': [
    ['Female_Adult_14', [-82.61, -17.22, -87.94, 2.14, -19.55, -87.85, 4.04, -19.55], [-75.05, -18.06, -70.73, 2.14, -19.55, -70.82, 4.04, -19.55]], // leibniz-new-essays-innateness → leibniz-binary-symbolic-reason
    ['Male_Adult_12', [-99.41, -8.4, -98, 1.88, -2.46, -98, 4.04, -2.487], [-102.77, -11.76, -106.61, 2.14, -8.45, -106.52, 4.04, -8.45]], // spinoza → spinoza-ethics-geometrical-order
  ],
  'hall:empiricism-science-political-order': [
    ['Female_Adult_05', [-104.1, 23.8, -106.94, 2.14, 19.55, -106.85, 4.04, 19.55], ['Male_Adult_03', -102.7, 23.3]], // hume-causation-billiard-table
    ['Male_Adult_07', [-121.77, 6.58, -125.61, 2.14, 8.45, -125.52, 4.04, 8.45], [-118.41, 7.42, -117, 2.14, 2.76, -117, 4.04, 2.85]], // berkeley-bermuda-college-project → berkeley-camera-obscura-signs
    ['Female_Adult_06', [-137.73, 21.7, -135.667, 1.88, 25.54, -135.667, 4.04, 25.513], [-140.25, 22.12, -144.27, 2.14, 19.55, -144.18, 4.04, 19.55]], // empiricism → empiricism-micrographia-enlarged-sight
  ],
  'hall:enlightenment-revolution-kant': [
    ['Male_Adult_08', [-73.33, 20.54, -78.39, 2.14, 25, -78.3, 4.04, 25], [-75.85, 22.64, -71.61, 2.14, 24.1, -71.7, 4.04, 24.1]], // enlightenment-power-checks-power → enlightenment-women-public-intellectuals
    ['Female_Adult_11', [-74.17, 5, -78.39, 2.14, 3, -78.3, 4.04, 3], [-76.69, 5, -71.61, 2.14, 3, -71.7, 4.04, 3]], // enlightenment-luxury-amour-propre → enlightenment-commerce-social-world
  ],
  'hall:german-idealism-afterlives': [
    ['Male_Adult_14', [-42.39, 9.94, -46.27, 2.14, 8.45, -46.18, 4.04, 8.45], [-36.93, 11.2, -33.73, 2.14, 8.45, -33.82, 4.04, 8.45]], // nature-galvani-living-force → nature-voltaic-pile
    ['Female_Adult_13', [-15.09, 11.2, -18.27, 2.14, 8.45, -18.18, 4.04, 8.45], [-9.63, 9.94, -5.73, 2.14, 8.45, -5.82, 4.04, 8.45]], // afterlives-young-hegelians → afterlives-strauss
    ['Male_Adult_18', [-27.69, 9.94, -32.27, 2.14, 8.45, -32.18, 4.04, 8.45], [-23.91, 9.94, -19.73, 2.14, 8.45, -19.82, 4.04, 8.45]], // hegel-birthplace-stuttgart → hegel-haiti-recognition-debate
  ],
  'hall:utility-liberty-history-capital': [
    ['Male_Adult_04', [23.19, 10.36, 19.73, 2.14, 8.45, 19.82, 4.04, 8.45], ['Female_Adult_14', 22.23, 11.5]], // liberty-public-assembly
    ['Male_Adult_03', [51.75, 10.36, 47.73, 2.14, 8.45, 47.82, 4.04, 8.45], [56.37, 11.2, 60.27, 2.14, 8.45, 60.18, 4.04, 8.45]], // transformations-global-cotton → transformations-cotton-flows
    ['Female_Adult_04', [37.47, 10.36, 33.73, 2.14, 8.45, 33.82, 4.04, 8.45], [42.51, 9.94, 46.27, 2.14, 8.45, 46.18, 4.04, 8.45]], // capital-machinery-knowledge → capital-class-revolution-1848
  ],
  'hall:faith-pessimism-life-value': [
    ['Male_Adult_05', [74.99, 10.78, 78.937, 2.14, 8.45, 78.847, 4.04, 8.45], [70.37, 7.42, 70.333, 2.14, 2.76, 70.333, 4.04, 2.85]], // schopenhauer-oupnekhat-route → schopenhauer-pessimism-afterlife
    ['Female_Adult_01', [103.55, 8.68, 99.063, 2.14, 8.45, 99.153, 4.04, 8.45], [108.17, 7.42, 107.667, 2.14, 2.76, 107.667, 4.04, 2.85]], // nietzsche-writing-machine → nietzsche-eternal-recurrence
    ['Male_Adult_13', [87.17, 20.86, 89, 1.88, 25.54, 89, 4.04, 25.513], [85.07, 18.34, 80.397, 2.14, 19.55, 80.487, 4.04, 19.55]], // kierkegaard → kierkegaard-indirect-communication
  ],
  'hall:pragmatism-democratic-inquiry': [
    ['Female_Adult_07', [94.31, 36.26, 89.73, 2.14, 36.45, 89.82, 4.04, 36.45], ['Male_Adult_18', 94.05, 37.73]], // dewey-hull-house-kindergarten
    ['Male_Adult_02', [108.17, 49.28, 103.73, 2.14, 47.55, 103.82, 4.04, 47.55], [111.95, 45.92, 116.27, 2.14, 47.55, 116.18, 4.04, 47.55]], // continuity-jane-addams → continuity-alain-locke
    ['Female_Adult_08', [80.03, 49.28, 82, 1.88, 53.54, 82, 4.04, 53.513], [80.45, 47.6, 75.73, 2.14, 47.55, 75.82, 4.04, 47.55]], // william-james → james-naturalist-expedition
  ],
  'hall:analytic-traditions': [
    ['Male_Adult_16', [53.43, 39.62, 50.03, 2.14, 36.45, 50.12, 4.04, 36.45], [56.37, 35.84, 60.77, 2.14, 36.45, 60.68, 4.04, 36.45]], // anscombe-modern-moral-philosophy → anscombe-causality
    ['Female_Adult_14', [20.25, 34.58, 16.43, 2.14, 36.45, 16.52, 4.04, 36.45], [23.19, 38.78, 27.17, 2.14, 36.45, 27.08, 4.04, 36.45]], // moore-common-sense → moore-cambridge-practice
    ['Male_Adult_12', [32.01, 35.42, 27.63, 2.14, 36.45, 27.72, 4.04, 36.45], [34.11, 37.52, 38.37, 2.14, 36.45, 38.28, 4.04, 36.45]], // wittgenstein-investigations → wittgenstein-language-games
  ],
  'hall:phenomenology-existence-embodiment': [
    ['Female_Adult_05', [-58.9, 38.6, -56.401, 1.88, 30.46, -55.4, 4.04, 30.487], [-57.28, 37.88, -60.77, 2.14, 36.45, -60.68, 4.04, 36.45]], // husserl → husserl-time-consciousness
    ['Male_Adult_07', [-20.55, 38.36, -16.43, 2.14, 36.45, -16.52, 4.04, 36.45], [-23.07, 34.58, -27.17, 2.14, 36.45, -27.08, 4.04, 36.45]], // beauvoir-ethics-ambiguity → beauvoir-second-sex
  ],
  'hall:critique-power-deconstruction': [
    ['Female_Adult_06', [-65.35, 34.26, -66, 1.515, 28.51, -66, 3.31, 28.537], [-67.03, 36.78, -61.81, 1.9, 33, -61.9, 3.34, 33]], // habermas → critical-theory-institute
    ['Male_Adult_08', [-82.99, 48.54, -88.19, 1.9, 51, -88.1, 3.34, 51], [-84.67, 49.8, -79.81, 1.9, 53, -79.9, 3.34, 53]], // foucault-panopticon-visibility → foucault-clinical-gaze
  ],
  'hall:moral-life-practical-reason': [
    ['Female_Adult_11', [-67.03, 75.28, -61.81, 2.14, 79, -61.9, 4.04, 79], [-65.35, 77.8, -64, 2.14, 74.81, -64, 4.04, 74.9]], // ethics-confucian-ritual-practice → ethics-care-attention-practice
    ['Male_Adult_14', [-82.15, 60.58, -88.49, 1.88, 61, -88.463, 4.04, 61], [-80.47, 62.26, -84, 1.88, 56.51, -84, 4.04, 56.537]], // deontology → utilitarianism
  ],
  'hall:justice-democratic-reason': [
    ['Female_Adult_13', [-9.21, 66.78, -5.23, 2.14, 64.45, -5.32, 4.04, 64.45], [-13.83, 63.84, -14.333, 2.14, 58.76, -14.333, 4.04, 58.85]], // habermas-public-sphere → democratic-deliberation-assembly
    ['Male_Adult_18', [-28.53, 73.5, -23.897, 2.14, 75.55, -23.987, 4.04, 75.55], ['Female_Adult_07', -27.79, 72.21]], // rawls-original-position
    ['Male_Adult_04', [-54.15, 62.16, -51.667, 1.88, 58.46, -51.667, 4.04, 58.487], [-57.09, 66.78, -60.77, 2.14, 64.45, -60.68, 4.04, 64.45]], // arendt → arendt-human-condition
  ],
  'hall:feminist-philosophies': [
    ['Male_Adult_03', [13.11, 77.8, 10, 2.14, 83.19, 10, 4.04, 83.1], [11.43, 72.34, 8, 2.14, 66.61, 8, 4.04, 66.7]], // feminist-astell-reason-education → beauvoir-boupacha-colonial-violence
    ['Female_Adult_04', [29.07, 59.74, 32.49, 1.88, 61, 32.463, 4.04, 61], [30.33, 58.48, 23.81, 2.14, 59, 23.9, 4.04, 59]], // judith-butler → butler-trans-livability
  ],
  'hall:colonialism-race-liberation': [
    ['Male_Adult_05', [46.57, 67.2, 50.937, 2.14, 64.45, 50.847, 4.04, 64.45], [42.37, 63.42, 42.333, 2.14, 58.76, 42.333, 4.04, 58.85]], // fanon-violence-decolonization → fanon-national-consciousness
    ['Female_Adult_01', [84.37, 65.52, 88.27, 2.14, 64.45, 88.18, 4.04, 64.45], ['Female_Adult_08', 85.12, 66.81]], // ngugi-language-decolonization
    ['Male_Adult_13', [63.37, 77.28, 61, 1.88, 81.54, 61, 4.04, 81.513], [65.05, 73.92, 69.603, 2.14, 75.55, 69.513, 4.04, 75.55]], // angela-davis → davis-race-gender-class
  ],
};

type Casting = [model: string, scale: number, lift: number, coat?: string];
const galleryCast: Record<string, Casting> = {};
const readers: MuseumVisitorRoute[] = [];
const wardrobe = ['#743b46', '#455e50', '#485d76', '#86573b', '#644d65', '#34646a'];
const appearances = new Map<string, number>();

function register(id: string, model: string) {
  const lift = model === 'Male_Adult_18' ? .0015
    : model.startsWith('Male') ? -.0015
    : model === 'Female_Adult_14' ? .008
    : model === 'Female_Adult_04' ? .0045
    : model === 'Female_Adult_01' ? .006
    : model === 'Female_Adult_06' ? .003 : .0015;
  const occurrence = appearances.get(model) ?? 0;
  appearances.set(model, occurrence + 1);
  const coat = wardrobe[(Number(model.slice(-2)) + occurrence) % wardrobe.length];
  galleryCast[id] = [model, .964 + (readers.length * 7 % 17) * .0045, lift, coat];
}

function study([x,z,a,b,c,d,e,f]: Study, dwell: number): MuseumVisitorStop {
  return {x, z, look: [a,b,c], glance: [d,e,f], dwell};
}

for (const [nodeId, group] of Object.entries(studies)) {
  for (const [i, [model, first, second]] of group.entries()) {
    const index = readers.length;
    const id = nodeId.slice(5) + '-' + (i + 1);
    const offset = (index * 13.7) % 38;
    register(id, model);
    if (second.length === 3) {
      const [other, x, z] = second;
      const partner = id + '-companion';
      const work = study(first, 16.5 + index % 9);
      const {look: glance, dwell} = work;
      readers.push({id, nodeId, role: 'speaker', speed: 0, offset,
        stops: [{x: work.x, z: work.z, look: [x, other.startsWith('Male') ? 1.62 : 1.54, z], glance, dwell}]});
      register(partner, other);
      readers.push({id: partner, nodeId, role: 'listener', speed: 0, offset,
        stops: [{x, z, look: [work.x, model.startsWith('Male') ? 1.62 : 1.54, work.z], glance, dwell}]});
    } else {
      readers.push({
        id, nodeId, role: 'visitor', speed: (model.startsWith('Male') ? .82 : .92) + (index * 11 % 15) * .022,
        offset, stops: [first, second].map((point, j) => study(point, 7.3 + ((index + j * 3) * 17 % 13))),
      });
    }
  }
}

const guide: MuseumVisitorStop['look'] = [108.6, 1.65, -66.55];
const model: MuseumVisitorStop['look'] = [114.5, .98, -66.1];

export const MUSEUM_VISITOR_ROUTES: readonly MuseumVisitorRoute[] = [
  // The register is on the visitor side. The staff member stands 41.5 cm
  // behind the inside edge, with room to work on the clear strip of stone.
  {
    id: 'reception', nodeId: entrance, role: 'reception', speed: 0, offset: 0,
    stops: [{x: 92.51, z: -87.8, look: [106, 1.65, -87.8], glance: [94.04, 1.18, -87.85], dwell: 18}],
  },
  {
    id: 'dome-speaker', nodeId: entrance, role: 'speaker', speed: 0, offset: 2,
    stops: [{x: 115.45, z: -78.78, look: [115.1, 1.66, -80.55], glance: armillary, dwell: 21}],
  },
  {
    id: 'dome-listener', nodeId: entrance, role: 'listener', speed: 0, offset: 2,
    stops: [{x: 115.1, z: -80.55, look: [115.45, 1.57, -78.78], glance: armillary, dwell: 21}],
  },
  {
    id: 'arrival', nodeId: entrance, role: 'visitor', speed: 1.16, offset: 7.5,
    stops: [
      {x: 106, z: -86.92, look: armillary, glance: [109, 12.3, -80], dwell: 5.4},
      {x: 99.35, z: -79.1, look: [97.76, 1.54, -77.6], glance: [97.76, 1.91, -78.02], dwell: 11.8},
      {x: 95.75, z: -89.22, look: [93.93, 1.34, -88.86], glance: [92.51, 1.57, -87.8], dwell: 8.3},
    ],
  },
  {
    id: 'introduction', nodeId: entrance, role: 'visitor', speed: 1.26, offset: 12.1,
    stops: [
      // Walk over from the boards and listen in, leaving a place to join.
      {x: 104.43, z: -66.85, look: guide, glance: armillary, dwell: 16.3},
      {x: 98.6, z: -65.6, look: [95.98, 1.86, -65.08], glance: [95.98, 1.54, -64.53], dwell: 9.8},
      {x: 99.85, z: -62.16, look: [95.95, 2.23, -62.52], glance: [95.95, 1.19, -62.52], dwell: 13.4},
    ],
  },


  // Tour departure, looking back at the group and then out to Gallery 01.
  {
    id: 'guide', nodeId: entrance, role: 'docent', speed: .84, offset: 5,
    stops: [
      {x: 108.6, z: -66.55, look: [107.76, 1.6, -67.85], glance: [109.56, 1.53, -67.8], dwell: 23},
      {x: 105.55, z: -66.32, look: [107.1, 1.61, -67.79], glance: [95.98, 1.86, -65.08], dwell: 9.3},
    ],
  },
  {
    id: 'tour-left', nodeId: entrance, role: 'guest', speed: 0, offset: 1.8,
    stops: [{x: 106.45, z: -67.75, look: guide, glance: [107.2, 1.8, -64.7], dwell: 18}],
  },
  {
    id: 'tour-center', nodeId: entrance, role: 'guest', speed: 0, offset: 5.2,
    stops: [{x: 107.8, z: -67.95, look: guide, glance: [106.45, 1.62, -67.75], dwell: 16.2}],
  },
  {
    id: 'tour-right', nodeId: entrance, role: 'guest', speed: 0, offset: 9.8,
    stops: [{x: 109.85, z: -67.25, look: guide, glance: model, dwell: 24.3}],
  },
  {
    id: 'maquette', nodeId: entrance, role: 'visitor', speed: .86, offset: 11.8,
    stops: [
      {x: 118.05, z: -66.85, look: [116, 1.02, -66.86], glance: model, dwell: 13.6},
      {x: 117.94, z: -64.6, look: [115.58, .97, -64.86], glance: [109, 6, -80], dwell: 10.5},
    ],
  },
  {
    id: 'bench', nodeId: entrance, role: 'rest', speed: 0, offset: 5.8,
    stops: [{x: 111.5, z: -60.06, look: [111.5, 1.2, -68.42], glance: guide, dwell: 14.6}],
  },
  {
    id: 'clerk', nodeId: entrance, role: 'clerk', speed: 0, offset: 12,
    stops: [{x: 102.4, z: -105.465, look: [102.4, 1.48, -99], glance: [102.4, 1.18, -104.75], dwell: 18}],
  },
  {
    id: 'shop-west', nodeId: entrance, role: 'visitor', speed: .93, offset: 14.8,
    stops: [
      {x: 106.2, z: -109.5, look: [106.45, 1.65, -110.9], glance: [105.84, 1.12, -110.9], dwell: 11.6},
      {x: 105.92, z: -102.45, look: [107.52, 1.09, -102.53], glance: [102.4, 1.64, -105.46], dwell: 15.2},
    ],
  },
  {
    id: 'shop-east', nodeId: entrance, role: 'visitor', speed: 1.07, offset: 27.5,
    stops: [
      {x: 112.3, z: -109.46, look: [112, 1.26, -110.9], glance: [112.69, 1.95, -110.9], dwell: 17.8},
      {x: 112.38, z: -102, look: [110.56, 1.09, -102.28], glance: [109.57, 1.08, -102.24], dwell: 12.5},
    ],
  },
  {
    id: 'reading', nodeId: entrance, role: 'reader', speed: 0, offset: 1,
    stops: [{x: 116.2, z: -106.94, look: [116.2, .8, -106.55], glance: [116.2, 1.18, -103.5], dwell: 23}],
  },
  {
    id: 'stacks-west', nodeId: entrance, role: 'visitor', speed: .92, offset: 4,
    stops: [
      {x: 95.2, z: -109.35, look: [94.85, 1.58, -110.86], glance: [95.3, .93, -110.86], dwell: 12.5},
      {x: 100.9, z: -109.61, look: [101.15, 1.27, -110.86], glance: [100.83, 1.77, -110.86], dwell: 10.7},
    ],
  },
  {
    id: 'stacks-east', nodeId: entrance, role: 'visitor', speed: 1.02, offset: 14.7,
    stops: [
      {x: 116.48, z: -109.35, look: [116.85, 1.58, -110.86], glance: [116.67, 1.12, -110.86], dwell: 13.4},
      {x: 123.41, z: -109.48, look: [123.15, 1.23, -110.86], glance: [123.5, 1.73, -110.86], dwell: 16.2},
    ],
  },
  // One continuous walk from Sunzi to Zhu Xi's Four Books.
  {
    id: 'crossing-east', nodeId: 'crossing:band-02', role: 'visitor', speed: 1.12, offset: 20.6,
    crossing: {
      west: 'hall:classical-chinese-traditions', east: 'hall:east-asian-continuities', doorX: 5,
      via: [[-8, -42], [-5, -41.22], [5, -40.95]],
    },
    stops: [
      {x: -13.2, z: -44.14, look: [-8, 1.9, -38.61], glance: [-8, 1.4, -38.61], dwell: 10.8},
      {x: 13.2, z: -39.48, look: [5.73, 2.14, -36.45], glance: [5.82, 4.04, -36.45], dwell: 14.6},
    ],
  },
  ...readers,

  // A reader in each of the four sequence rooms. Alternate sides of the
  // inlay. Pauses move attention between a work and the text above it.
  {
    id: 'athens', nodeId: classical, role: 'visitor', speed: .97, offset: 9.4,
    stops: [
      {x: 79.74, z: -73.57, look: [75.74, 2.18, -75.89], glance: [75.81, 3.82, -75.89], dwell: 12.7},
      {x: 81.03, z: -77.07, look: [82, 1.29, -81.54], glance: [82, 2.87, -81.51], dwell: 7.1},
    ],
  },
  {
    id: 'elea', nodeId: classical, role: 'visitor', speed: 1.09, offset: 10.8,
    stops: [
      {x: 70.12, z: -66.67, look: [74.54, 1.29, -65.08], glance: [74.51, 2.87, -65.08], dwell: 8.9},
      {x: 66.8, z: -63.01, look: [66.2, 1.29, -58.46], glance: [66.2, 2.87, -58.49], dwell: 14.6},
    ],
  },
  {
    id: 'trial', nodeId: classical, role: 'visitor', speed: 1.18, offset: 19.6,
    stops: [
      {x: 51.37, z: -73.17, look: [47.74, 2.18, -75.89], glance: [47.81, 3.82, -75.89], dwell: 11.1},
      {x: 52.96, z: -77.43, look: [53.13, 1.49, -81.54], glance: [54, 3.27, -81.51], dwell: 8.7},
    ],
  },
  {
    id: 'cave', nodeId: classical, role: 'visitor', speed: .91, offset: 3.1,
    stops: [
      {x: 37.95, z: -66.42, look: [33.77, 1.82, -64.58], glance: [33.84, 4.03, -64.58], dwell: 15.2},
      {x: 38.84, z: -62.84, look: [40.87, 1.49, -58.46], glance: [40, 3.27, -58.49], dwell: 10.2},
    ],
  },

  // The pair can both see the same work from the edge of the crossroads.
  // Other visitors move between faces of the baffles via their open ends.
  {
    id: 'skeptics-speaker', nodeId: roman, role: 'speaker', speed: 0, offset: 8.8,
    stops: [{x: 23.89, z: -72.29, look: [24.96, 1.55, -73.17], glance: sextus, dwell: 17}],
  },
  {
    id: 'skeptics-listener', nodeId: roman, role: 'listener', speed: 0, offset: 8.8,
    stops: [{x: 24.96, z: -73.17, look: [23.89, 1.67, -72.29], glance: sextus, dwell: 17}],
  },
  {
    id: 'cynics', nodeId: roman, role: 'visitor', speed: 1.08, offset: 6.8,
    stops: [
      {x: 24.48, z: -67.78, look: [28, 1.88, -56.51], glance: [28, 4.04, -56.54], dwell: 7.2},
      {x: 27.26, z: -63.39, look: [30, 2.14, -65.19], glance: [30, 4.04, -65.1], dwell: 11.6},
    ],
  },
  {
    id: 'remedy', nodeId: roman, role: 'visitor', speed: 1.15, offset: 22.5,
    stops: [
      {x: 16.94, z: -66.42, look: [22.39, 2.14, -59], glance: [22.3, 4.04, -59], dwell: 6.2},
      {x: 17.06, z: -62.01, look: [15.61, 2.14, -59], glance: [15.7, 4.04, -59], dwell: 13.3},
    ],
  },
];

// Keep readers in the room while the larger party is visiting. Five
// study the same works from the side. The last two already leave enough
// room. At other times everyone follows their ordinary gallery route.
const besideTour: Record<string, [number,number][]> = {
  athens: [[78.74,-78.37],[80.63,-79.27]],
  trial: [[49.57,-77.97],[50.36,-80.03]],
  'skeptics-speaker': [[21.89,-74.29]],
  'skeptics-listener': [[22.76,-75.17]],
  'late-antiquity-inheritance-1': [[-14.05,-75.06],[-9.47,-73.8]],
};
// The longer visits take different aisles from Witness. Its path to
// Aristotle goes straight through the reader's mark for a larger group.
const besideVisit: Record<string, [number,number][]> = {
  athens: [[79.36,-80.32],[80.48,-79.2]],
  trial: [[49.14,-78.37],[49.14,-79.63]],
  'late-antiquity-inheritance-1': [[-16.49,-72.17],[-15.65,-71.89]],
};
export const museumProcessionReaders = new Map<MuseumVisitorRoute,MuseumVisitorRoute>();
for (const route of MUSEUM_VISITOR_ROUTES) {
  const positions = besideTour[route.id];
  if (positions) {
    const stops = route.stops.map((stop,i): MuseumVisitorStop => {
      const [x,z] = positions[i];
      const other = route.role === 'speaker' ? besideTour['skeptics-listener'][0]
        : route.role === 'listener' ? besideTour['skeptics-speaker'][0] : undefined;
      return {...stop,x,z,look: other ? [other[0],stop.look[1],other[1]] : stop.look};
    });
    museumProcessionReaders.set(route,{...route,stops});
  } else if (route.id === 'late-antiquity-inheritance-2' || route.id === 'classical-south-asian-worlds-2') {
    museumProcessionReaders.set(route,route);
  }
}

export const museumVisitReaders = new Map(museumProcessionReaders);
for (const [route,reader] of museumProcessionReaders) {
  const positions = besideVisit[route.id];
  if (!positions) continue;
  const stops = reader.stops.map((stop,i) => ({...stop,x:positions[i][0],z:positions[i][1]}));
  museumVisitReaders.set(route,{...reader,stops});
}

// Small differences in stature and measured sole clearance, in metres.
export const MUSEUM_VISITOR_CAST: Record<string, Casting> = {

  guide: ['Business_Female_02', 1.012, .001, '#127d91'],
  'tour-left': ['Male_Adult_12', 1.025, -.0015, '#435446'],
  'tour-center': ['Female_Adult_04', 1, .006, '#386e66'],
  'tour-right': ['Business_Male_04', 1.018, -.0015],
  maquette: ['Female_Adult_07', 1.01, .0015],
  bench: ['Female_Adult_05', 1, .0165],
  clerk: ['Female_Adult_09', 1, 0],
  'shop-west': ['Male_Adult_08', 1.03, -.0015],
  'shop-east': ['Male_Adult_16', .99, -.0015],
  'stacks-west': ['Female_Adult_17', 1.018, .0015],
  'stacks-east': ['Male_Adult_05', 1.022, -.0015, '#2d4444'],
  reading: ['Male_Adult_14', 1, .008],
  'crossing-east': ['Female_Adult_04', .977, .006, '#9e623b'],
  ...galleryCast,
  reception: ['Business_Female_01', 1, 0],
  'dome-speaker': ['Female_Adult_01', 1, .006],
  'dome-listener': ['Male_Adult_03', 1, -.0015],
  arrival: ['Female_Adult_08', 1.035, .0015],
  introduction: ['Male_Adult_18', 1.025, .0015],
  athens: ['Male_Adult_02', 1, -.0015],
  elea: ['Female_Adult_06', .98, .003],
  trial: ['Male_Adult_04', 1.035, -.0015],
  cave: ['Female_Adult_14', 1, .006],
  'skeptics-speaker': ['Male_Adult_07', 1, -.0015],
  'skeptics-listener': ['Female_Adult_11', 1, .0015],
  cynics: ['Male_Adult_05', .97, -.0015],
  remedy: ['Female_Adult_13', 1.03, .0015],
};
