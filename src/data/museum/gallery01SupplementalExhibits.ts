import type {MuseumAssetId} from './museumAssetTypes';
import type {
  MuseumMediaMountDefinition,
  MuseumSceneVolume,
  MuseumSupplementalExhibitId,
  MuseumSupplementalExhibitLayout,
} from './museumWorldTypes';
import {GALLERY_01_CONTEXT_SUPPLEMENTAL_PLACEMENTS} from './gallery01Placement';
import {
  PLATO_SUPPLEMENTAL_EXHIBITS,
  PLATO_SUPPLEMENTAL_EXHIBIT_LAYOUTS,
  type MuseumSupplementalExhibit,
} from './platoSupplementalExhibits';

const volume = (
  id: string,
  role: MuseumSceneVolume['role'],
  center: MuseumSceneVolume['center'],
  size: MuseumSceneVolume['size'],
): MuseumSceneVolume => ({id, role, center, size});

const mediaMount = (
  id: MuseumSupplementalExhibitId,
  assetId: MuseumAssetId,
  width: number,
  height: number,
): MuseumMediaMountDefinition => ({
  id: `${id}-hero-media`,
  assetId,
  kind: 'wall-frame',
  position: [0, 2.18, -.38],
  rotation: [0, 0, 0],
  width,
  height,
  frameDepth: .11,
  supportHeight: 0,
  anchorId: `${id}-backing`,
  bounds: volume(`${id}-media-bounds`, 'media', {x: 0, y: 2.18, z: -.38}, {width: width + .18, height: height + .18, depth: .2}),
  supportBounds: volume(`${id}-media-support`, 'media', {x: 0, y: 2.18, z: -.55}, {width: width * .72, height: height * .72, depth: .18}),
});

const RECEPTION_ID = 'greek-philosophy-reception' as const;
const SOCRATES_CONTEXT_ID = 'socrates-trial-death' as const;
const MILETUS_CONTEXT_ID = 'miletus-ionian-coast' as const;

/**
 * Three contextual installations complete the six-face rhythm without
 * pretending that any subject is another canonical philosopher.
 */
export const GALLERY_01_CONTEXT_SUPPLEMENTAL_EXHIBITS = [
  {
    id: MILETUS_CONTEXT_ID,
    displayName: 'Miletus and the Ionian Coast',
    shortTitle: 'Miletus and the Ionian Coast',
    workLabel: 'MILETUS · IONIA · SIXTH CENTURY BCE CONTEXT',
    dateLabel: 'Sixth-century BCE context · later remains photographed in 2004',
    question: 'How does a coastal city change the questions people can ask about nature?',
    frontSubtitle: 'Port, observation, exchange, and the setting of Milesian inquiry',
    lead: 'Thales, Anaximander, and Anaximenes are associated with Miletus on the western coast of Anatolia. Its maritime setting supplies context for travel, observation, measurement, and intellectual contact, but no port economy mechanically explains why a particular cosmology emerged.',
    keyIdeas: [
      'Miletus was a port city in Ionia, on the western coast of Anatolia.',
      'The Milesians asked how diverse natural phenomena could belong to an intelligible order.',
      'Later testimony connects their interests to astronomy, geography, measurement, and explanation.',
      'Shared place does not make Thales, Anaximander, and Anaximenes one uniform school with a fixed doctrine.',
    ],
    cautions: [
      'The photograph shows later remains at the site, not a documented view of sixth-century BCE Miletus.',
      'Trade and travel provide context; they should not be treated as a complete causal explanation of philosophy.',
      'Most evidence for the Milesians survives through later reports, and exact biographies remain uncertain.',
    ],
    sections: [
      {
        heading: '',
        paragraphs: ['The photograph shows the partially restored Ionic Stoa at Miletus, on the western coast of present-day Türkiye. Its pale columns and stone foundations belong to later phases of a city that was rebuilt many times, so this is not the Miletus that Thales, Anaximander, and Anaximenes would have known. Even so, the remains give their inquiries a material setting. Early Greek philosophy did not begin in an abstract landscape: it emerged in communities around the Aegean and Anatolian coasts, among harbors, temples, workshops, public spaces, and routes of travel.'],
        sourceIds: ['miletus-photo', 'miletus-site'],
      },
      {
        heading: '',
        paragraphs: ['Miletus was a prosperous Ionian port whose inhabitants lived with seafaring, settlement, craft, political conflict, and exchange. Water, winds, stars, shorelines, and distance were part of ordinary practical knowledge, while travel brought different techniques and stories into contact. This setting helps explain why questions about nature, measurement, order, and change could become especially vivid there. It does not supply a single cause for philosophy: commercial life did not automatically produce cosmology, and ideas did not travel in only one direction. Because the Milesians’ own writings are almost entirely lost, the connection between their city and their thought must be drawn with care.'],
        sourceIds: ['miletus-site', 'sep-presocratics'],
      },
      {
        heading: '',
        paragraphs: ['Later writers associate Thales with water as a first principle, Anaximander with the indefinite or boundless, and Anaximenes with air changing through rarefaction and condensation. The three thinkers did not simply repeat one doctrine. Their surviving reputations suggest a developing conversation in which a proposed account of the natural world could be revised or replaced by another. That willingness to seek intelligible processes within nature became one important strand of Greek philosophy. The nearby exhibits explore each thinker separately; this view of Miletus holds them together just long enough to see the shared coastal setting from which their different questions entered the history of philosophy.'],
        sourceIds: ['sep-presocratics'],
      },
    ],
    visitorGuide: [
      {
        heading: 'Reading the site',
        items: [
          {label: 'Later fabric', description: 'The restored stoa belongs to later phases of Miletus, not the sixth-century city known to the Milesians.', sourceIds: ['miletus-photo', 'miletus-site']},
          {label: 'Coastal setting', description: 'The remains locate inquiry within an Ionian port shaped by maritime travel, craft, and exchange.', sourceIds: ['miletus-site', 'sep-presocratics']},
        ],
      },
      {
        heading: 'From place to inquiry',
        items: [
          {label: 'Shared setting', description: 'Thales, Anaximander, and Anaximenes are associated with Miletus, though their writings survive chiefly through later testimony.', sourceIds: ['sep-presocratics']},
          {label: 'Different accounts', description: 'Their proposals revise one another rather than forming a single fixed Milesian doctrine.', sourceIds: ['sep-presocratics']},
        ],
      },
    ],
    sources: [
      {id: 'miletus-photo', label: 'Wikimedia Commons: Ionic Stoa at Miletus photograph and public-domain record', url: 'https://commons.wikimedia.org/wiki/File:MiletusIonicStoa.jpg', kind: 'collection-record'},
      {id: 'miletus-site', label: 'Perseus Art & Archaeology: Miletus site record', url: 'https://www.perseus.tufts.edu/hopper/artifact?name=Miletus&object=Site', kind: 'collection-record'},
      {id: 'sep-presocratics', label: 'Stanford Encyclopedia of Philosophy: Presocratic Philosophy', url: 'https://plato.stanford.edu/entries/presocratics/', kind: 'academic-reference'},
    ],
    objectInterpretation: 'The Ionic Stoa belongs to later phases of Miletus and has been partly restored. The photograph nevertheless places Milesian philosophy in the coastal Anatolian city with which its earliest figures are associated.',
    assetId: 'miletus-ionian-coast-interpretive',
    panelAssetId: 'miletus-ionian-coast-interpretive',
    articleRoute: {kind: 'branch', branchId: 'ancient-greek'},
    presentation: {
      panelKicker: 'Gallery 01 historical setting exhibit',
      proximityKicker: 'Historical setting',
      factRows: [
        {label: 'Place', value: 'Miletus · Ionia · western Anatolia'},
        {label: 'Period', value: 'Sixth century BCE context'},
        {label: 'Evidence', value: 'Later testimony, archaeology, and a modern site photograph'},
      ],
      articleActionLabel: 'Read the full sourced Ancient Greek Philosophy article',
      entityKind: 'branch',
      keyIdeasLabel: 'Interpretive anchors',
      cautionsLabel: 'Historical cautions',
      exhibitLayout: 'object-led',
    },
    wallPlaque: {
      type: 'historical-event-or-institutional-context',
      invitation: 'The Ionian port of Miletus situates Thales, Anaximander, and Anaximenes within travel, observation, measurement, and competing explanations of nature.',
      canonicalContexts: [{kind: 'branch', id: 'ancient-greek'}],
    },
    review: {
      status: 'standard-compliant',
      reviewedOn: '2026-08-12',
      method: 'Gallery 01 supplemental review: object identity, claims, sources, rights, accessibility, provenance, subject-specific structured interpretation, and aspect-safe object-led presentation.',
      resolution: 'Resolved: replaced the unverified generated scene with a public-domain site photograph; qualified the site’s chronology and contextual inferences; restored a claim-mapped site-and-inquiry sidebar; and matched the 3D frame to the complete photograph.',
      lock: 'fnv1a64:722f7350085a42a7',
    },
  },
  {
    id: RECEPTION_ID,
    displayName: 'The School of Athens',
    shortTitle: 'The School of Athens',
    workLabel: 'RAPHAEL · STANZA DELLA SEGNATURA · 1509–1511',
    dateLabel: 'Fresco, 1509–1511 · Vatican Museums, Room of the Segnatura',
    question: 'What do the books in Plato’s and Aristotle’s hands tell us about their gestures?',
    frontSubtitle: 'Two philosophers at the center of Raphael’s fresco',
    lead: 'Find Plato’s raised finger and Aristotle’s outstretched palm. The books in their other hands give us a chance to test our first impression of the two philosophers.',
    keyIdeas: [
      'The lines of the painted hall lead toward Plato and Aristotle.',
      'In the Timaeus, watching the sky gives us the beginnings of philosophy.',
      'Aristotle’s Ethics gives a place of honor to understanding something for its own sake.',
      'Raphael imagined ancient thinkers from different centuries sharing one hall.',
    ],
    cautions: [
      'Raphael painted this gathering in Renaissance Rome.',
      'The books help identify the central pair. The people around them can be harder to name.',
      'The two gestures leave much of each philosopher’s thinking out of view.',
    ],
    sections: [
      {
        heading: '',
        paragraphs: ['Diogenes has picked an awkward place to stretch out. Look at the two men coming down the hall toward him. Raphael painted this gathering for the pope’s library in Rome, and he’s given the two of them the best spot on the wall. The lines of the pavement and the ledges high above lead your eye straight to them. On the left, Plato points up. Aristotle reaches out, palm down. You could almost divide the work of philosophy between them. Let Plato tell us what lies beyond the world we can see. Leave Aristotle to explain what’s right here in front of us. Now look at what each man carries in his other hand.'],
        sourceIds: ['vatican-school', 'commons-school', 'vatican-room'],
      },
      {
        heading: '',
        paragraphs: ['Plato has his Timaeus. There’s a passage in that dialogue about how much we owe to our eyes. Timaeus, the man speaking, asks us to imagine that we’d never seen the sun or the stars. How would we ever have begun to study the universe? Watching day give way to night, month follow month and one year turn into the next gave us our ideas of number and time, he says. From there we began asking how the universe works. That’s where he thinks philosophy came from. Follow Plato’s finger again. You can see a little patch of sky.'],
        sourceIds: ['vatican-school', 'commons-school', 'timaeus-sight'],
      },
      {
        heading: '',
        paragraphs: ['Aristotle carries his Ethics, a book about what makes a human life go well. Near the end he gives first place to contemplation. To get a sense of what he means, look at the geometry lesson down on the right. One of those students might want to know how to lay out a floor like this one. Another might spend the whole afternoon trying to understand why a proof works, even if he never lays a single tile. Aristotle thinks that kind of understanding is worth pursuing for its own sake. You might have expected the man pointing up to say that.'],
        sourceIds: ['vatican-school', 'commons-school', 'ethics-contemplation'],
      },
    ],
    visitorGuide: [
      {
        heading: 'At the edges of the crowd',
        items: [
          {label: 'Lower left', description: 'Find Pythagoras writing in a large book. Beside his knee is a dark tablet covered in fine lines.', sourceIds: ['vatican-school', 'commons-school']},
          {label: 'Lower right', description: 'Find the teacher bent over a drawing on the floor. The Vatican Museums identify him as Euclid.', sourceIds: ['vatican-school', 'commons-school']},
          {label: 'Far right', description: 'Look for a man in a black cap looking out at you. Raphael has painted himself into the gathering.', sourceIds: ['vatican-school', 'commons-school']},
        ],
      },
      {
        heading: 'Inside the two books',
        items: [
          {label: 'Timaeus', description: 'At 47a–c, Timaeus suggests we can bring order to our own thoughts by studying the regular movements of the heavens.', sourceIds: ['timaeus-sight']},
          {label: 'Ethics', description: 'In Book X, chapter 7, Aristotle asks which activities we’d still choose if nothing else came of them.', sourceIds: ['ethics-contemplation']},
        ],
      },
    ],
    sources: [
      {id: 'vatican-school', label: 'Vatican Museums, The School of Athens', url: 'https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/stanze-di-raffaello/stanza-della-segnatura/scuola-di-atene.html', kind: 'collection-record'},
      {id: 'commons-school', label: 'Wikimedia Commons, Wilfredor photograph and CC0 rights record', url: 'https://commons.wikimedia.org/wiki/File:The_School_of_Athens_by_Raffaello_Sanzio_da_Urbino,_Vatican.jpg', kind: 'collection-record'},
      {id: 'vatican-room', label: 'Vatican Museums, Room of the Segnatura and the library of Julius II', url: 'https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/stanze-di-raffaello/stanza-della-segnatura/stanza-della-segnatura.html', kind: 'collection-record'},
      {id: 'timaeus-sight', label: 'Plato, Timaeus 47a–c, on the benefits of sight, translated by Benjamin Jowett', url: 'https://classics.mit.edu/Plato/timaeus.html', kind: 'primary-text'},
      {id: 'ethics-contemplation', label: 'Aristotle, Nicomachean Ethics X.7–8, on contemplation, translated by W. D. Ross', url: 'https://classics.mit.edu/Aristotle/nicomachaen.10.x.html', kind: 'primary-text'},
    ],
    objectInterpretation: 'Some of the people sharing this hall lived centuries apart. Raphael gave them a place to meet on the wall of Pope Julius II’s library.',
    assetId: 'greek-philosophy-reception-interpretive',
    panelAssetId: 'greek-philosophy-reception-interpretive',
    articleRoute: {kind: 'branch', branchId: 'ancient-greek'},
    presentation: {
      panelKicker: 'Gallery 01 reception and orientation exhibit',
      proximityKicker: 'Reception and orientation',
      factRows: [
        {label: 'Focus', value: 'How later cultures assemble a philosophical canon'},
        {label: 'Object', value: 'Raphael fresco · 1509–1511 · Vatican Museums'},
        {label: 'Museum role', value: 'Renaissance reception history; not ancient evidence'},
      ],
      articleActionLabel: 'Read the full sourced Ancient Greek Philosophy article',
      entityKind: 'branch',
      keyIdeasLabel: 'What the image organizes',
      cautionsLabel: 'Historical cautions',
      exhibitLayout: 'object-led',
    },
    wallPlaque: {
      type: 'reception-or-transmission-history',
      title: 'The School of Athens',
      invitation: 'Follow the arches to see how Raphael put Plato and Aristotle at the heart of Greek philosophy.',
      canonicalContexts: [{kind: 'philosopher', id: 'plato'}, {kind: 'philosopher', id: 'aristotle'}, {kind: 'branch', id: 'ancient-greek'}],
    },
    review: {
      status: 'standard-compliant',
      reviewedOn: '2026-12-15',
      method: 'Compared the installed Wilfredor photograph and working frame with the Vatican Museums’ records of the figures, books and room. Checked the CC0 record and read Timaeus 47a–c and Nicomachean Ethics X.7–8 against the interpretation.',
      resolution: 'The hands suggest an initial reading that the two books complicate. The students’ motives are hypothetical. The sidebar attributes Euclid to the museum, and the caption locates the imaginary gathering in the papal library. The photograph, its proportions and the full Ancient Greek Philosophy article remain unchanged.',
      lock: 'fnv1a64:cb73f20d6313f47b',
    },
  },
  {
    id: SOCRATES_CONTEXT_ID,
    displayName: 'The Trial and Death of Socrates',
    shortTitle: 'The Trial and Death of Socrates',
    workLabel: 'ATHENS · 399 BCE · LITERARY WITNESS AND LATER RECEPTION',
    dateLabel: 'Trial and execution in 399 BCE · reception painting, 1802',
    question: 'What happens when examination collides with civic judgment?',
    frontSubtitle: 'Athenian law, philosophical witness, and a later image of courage',
    lead: 'In 399 BCE an Athenian jury convicted Socrates of impiety and corrupting the young. Plato’s Apology presents a defense of the examined life, while the Phaedo narrates Socrates’ final hours. Fabre’s 1802 painting belongs to the later reception of those accounts; it is not a courtroom record or eyewitness image.',
    keyIdeas: [
      'The trial joins philosophical practice to the institutions and conflicts of democratic Athens.',
      'Plato presents Socrates as refusing to abandon examination merely to secure acquittal.',
      'The surviving accounts are literary works by followers, not neutral transcripts.',
      'Later artists transformed Socrates into an emblem of principled resistance and intellectual courage.',
    ],
    cautions: [
      'Fabre’s painting was made more than two millennia after the event and is not eyewitness evidence.',
      'Its setting, companions, and figure of Socrates are artistic interpretations rather than documented likenesses.',
      'The political background and precise motives of the prosecution remain historically contested.',
    ],
    sections: [
      {
        heading: '',
        paragraphs: ['François-Xavier Fabre painted The Death of Socrates in 1802. Socrates reclines calmly and reaches toward the cup of hemlock while the people around him lean, plead, and grieve. Fabre uses the contrast between the philosopher’s composure and his companions’ distress to turn the scene into a moral drama about courage and conviction. The painting was made more than two thousand years after Socrates died and draws on literary accounts rather than living memory. It shows how a later European artist imagined the philosophical meaning of the death, not how the event looked in 399 BCE.'],
        sourceIds: ['fabre-commons', 'geneva-fabre'],
      },
      {
        heading: '',
        paragraphs: ['The surviving ancient accounts place Socrates before an Athenian jury on charges of impiety and corrupting the young. In Plato’s Apology, he defends a life devoted to questioning himself and others, and he refuses to promise silence in exchange for safety. Plato’s Phaedo presents his final hours among friends, while Xenophon offers another defense of his conduct and religious practice. Each writer had his own purpose, so their details must be compared rather than combined into a simple transcript. The trial also took place after years of war and political violence in Athens, a tense background whose precise role in the prosecution remains debated.'],
        sourceIds: ['plato-apology', 'plato-phaedo', 'xenophon-memorabilia', 'sep-socrates'],
      },
      {
        heading: '',
        paragraphs: ['The trial made Socratic examination inseparable from questions of civic authority. How far may a citizen challenge accepted beliefs? What does a community do with a public critic who unsettles younger listeners? Plato’s Socrates treats examination as a duty that outranks self-preservation, but the city answers through its lawful institutions and imposes death. Fabre’s painting helped carry that conflict into modern culture by making Socrates an emblem of integrity under pressure. Its solemn heroism should not settle every historical question, yet it reveals why this death became more than a legal episode: it offered later readers and artists a lasting image of philosophy tested by fear, loyalty, law, and mortality.'],
        sourceIds: ['plato-apology', 'plato-phaedo', 'sep-socrates', 'geneva-fabre'],
      },
    ],
    visitorGuide: [
      {
        heading: 'Two histories in view',
        items: [
          {label: 'Ancient event', description: 'Socrates was tried and executed at Athens in 399 BCE; surviving accounts are literary works by followers.', sourceIds: ['plato-apology', 'plato-phaedo', 'xenophon-memorabilia', 'sep-socrates']},
          {label: 'Modern reception', description: 'Fabre’s 1802 painting turns those accounts into a later moral drama rather than an eyewitness scene.', sourceIds: ['fabre-commons', 'geneva-fabre']},
        ],
      },
      {
        heading: 'Examination before the city',
        items: [
          {label: 'Philosophical duty', description: 'Plato’s Apology presents Socrates as refusing to abandon examination in exchange for safety.', sourceIds: ['plato-apology']},
          {label: 'Contested record', description: 'The sources differ in purpose, and the prosecution’s political background remains debated.', sourceIds: ['plato-apology', 'xenophon-memorabilia', 'sep-socrates']},
        ],
      },
    ],
    sources: [
      {id: 'plato-apology', label: 'Plato, Apology (Perseus)', url: 'https://www.perseus.tufts.edu/hopper/text?doc=Plat.+Apol.', kind: 'primary-text'},
      {id: 'plato-phaedo', label: 'Plato, Phaedo (Perseus)', url: 'https://www.perseus.tufts.edu/hopper/text?doc=Plat.+Phaedo', kind: 'primary-text'},
      {id: 'xenophon-memorabilia', label: 'Xenophon, Memorabilia I.1 (Perseus)', url: 'https://www.perseus.tufts.edu/hopper/text?doc=Xen.+Mem.+1.1.1', kind: 'primary-text'},
      {id: 'sep-socrates', label: 'Stanford Encyclopedia of Philosophy: Socrates', url: 'https://plato.stanford.edu/entries/socrates/', kind: 'academic-reference'},
      {id: 'fabre-commons', label: 'Wikimedia Commons: Fabre painting photograph and CC BY-SA record', url: 'https://commons.wikimedia.org/wiki/File:Death_of_Socrates_-_Francois-Xavier_Fabre.jpg', kind: 'collection-record'},
      {id: 'geneva-fabre', label: 'Musée d’Art et d’Histoire de Genève: collection display dossier', url: 'https://institutions.ville-geneve.ch/fileadmin/user_upload/mah/documents/Expositions/2020/Nouvel_Accrochage_DP_V2-version-SITE.pdf', kind: 'collection-record'},
    ],
    objectInterpretation: 'Fabre’s 1802 painting draws on the literary tradition of Socrates’ final hours. Its calm central figure helped make the philosopher’s death an enduring image of conviction under pressure.',
    assetId: 'socrates-trial-interpretive',
    panelAssetId: 'socrates-trial-interpretive',
    articleRoute: {kind: 'philosopher', philosopherId: 'socrates'},
    presentation: {
      panelKicker: 'Gallery 01 historical context exhibit',
      proximityKicker: 'Historical context',
      factRows: [
        {label: 'Event', value: 'Trial and execution of Socrates'},
        {label: 'Historical setting', value: 'Athens · 399 BCE'},
        {label: 'Evidence', value: 'Ancient literary witnesses; reception painting by Fabre, 1802'},
      ],
      articleActionLabel: 'Read the full sourced Socrates article',
      entityKind: 'philosopher',
      keyIdeasLabel: 'Interpretive anchors',
      cautionsLabel: 'Historical cautions',
      exhibitLayout: 'object-led',
    },
    wallPlaque: {
      type: 'historical-event-or-institutional-context',
      invitation: 'The trial of 399 BCE made Socratic examination a test of civic judgment, law, and philosophical integrity.',
      canonicalContexts: [{kind: 'philosopher', id: 'socrates'}],
    },
    review: {
      status: 'standard-compliant',
      reviewedOn: '2026-08-12',
      method: 'Gallery 01 supplemental review: object identity, claims, sources, rights, accessibility, provenance, subject-specific structured interpretation, and aspect-safe object-led presentation.',
      resolution: 'Resolved: replaced the unverified generated trial scene with Fabre’s authenticated 1802 reception painting; separated event from reception; restored a claim-mapped event-and-reception sidebar; and matched the 3D frame to the complete photograph.',
      lock: 'fnv1a64:7e07e9e83bc261e1',
    },
  },
] as const satisfies readonly MuseumSupplementalExhibit[];

export const GALLERY_01_CONTEXT_SUPPLEMENTAL_EXHIBIT_LAYOUTS = [
  {
    id: MILETUS_CONTEXT_ID,
    parentExhibitId: 'ancient-greek',
    guidedAfterExhibitId: 'anaximander',
    zoneId: 'med-orientation-nature',
    spatialCellId: 'med-orientation-nature',
    ...GALLERY_01_CONTEXT_SUPPLEMENTAL_PLACEMENTS[MILETUS_CONTEXT_ID],
    interactionRadius: 3.35,
    collider: {id: `supplemental:${MILETUS_CONTEXT_ID}`, center: GALLERY_01_CONTEXT_SUPPLEMENTAL_PLACEMENTS[MILETUS_CONTEXT_ID].position, size: {width: 4.35, depth: 1.04}, rotation: GALLERY_01_CONTEXT_SUPPLEMENTAL_PLACEMENTS[MILETUS_CONTEXT_ID].rotationY},
    assetId: 'miletus-ionian-coast-interpretive',
    mediaMount: mediaMount(MILETUS_CONTEXT_ID, 'miletus-ionian-coast-interpretive', 3.35, 2.5125),
    label: {position: [0, 3.82, -.31], width: 4.05, height: .82},
    footprint: {width: 4.35, height: 4.38, depth: 1.04},
    installationKind: 'mediterranean-context',
    accent: '#2f6f78',
  },
  {
    id: RECEPTION_ID,
    parentExhibitId: 'ancient-greek',
    guidedAfterExhibitId: 'ancient-greek',
    zoneId: 'med-orientation-nature',
    spatialCellId: 'med-orientation-nature',
    ...GALLERY_01_CONTEXT_SUPPLEMENTAL_PLACEMENTS[RECEPTION_ID],
    interactionRadius: 3.35,
    collider: {id: `supplemental:${RECEPTION_ID}`, center: GALLERY_01_CONTEXT_SUPPLEMENTAL_PLACEMENTS[RECEPTION_ID].position, size: {width: 4.35, depth: 1.04}, rotation: GALLERY_01_CONTEXT_SUPPLEMENTAL_PLACEMENTS[RECEPTION_ID].rotationY},
    assetId: 'greek-philosophy-reception-interpretive',
    mediaMount: mediaMount(RECEPTION_ID, 'greek-philosophy-reception-interpretive', 3.35, 2.276953125),
    label: {position: [0, 3.82, -.31], width: 4.05, height: .82},
    footprint: {width: 4.35, height: 4.38, depth: 1.04},
    installationKind: 'mediterranean-context',
    accent: '#a95339',
  },
  {
    id: SOCRATES_CONTEXT_ID,
    parentExhibitId: 'socrates',
    guidedAfterExhibitId: 'socrates',
    zoneId: 'med-sophists-socratic',
    spatialCellId: 'med-sophists-socratic',
    ...GALLERY_01_CONTEXT_SUPPLEMENTAL_PLACEMENTS[SOCRATES_CONTEXT_ID],
    interactionRadius: 3.35,
    collider: {id: `supplemental:${SOCRATES_CONTEXT_ID}`, center: GALLERY_01_CONTEXT_SUPPLEMENTAL_PLACEMENTS[SOCRATES_CONTEXT_ID].position, size: {width: 4.35, depth: 1.04}, rotation: GALLERY_01_CONTEXT_SUPPLEMENTAL_PLACEMENTS[SOCRATES_CONTEXT_ID].rotationY},
    assetId: 'socrates-trial-interpretive',
    mediaMount: mediaMount(SOCRATES_CONTEXT_ID, 'socrates-trial-interpretive', 3.35, 2.5125),
    label: {position: [0, 3.82, -.31], width: 4.05, height: .82},
    footprint: {width: 4.35, height: 4.38, depth: 1.04},
    installationKind: 'mediterranean-context',
    accent: '#2f6f78',
  },
] as const satisfies readonly MuseumSupplementalExhibitLayout[];

const contextById = new Map<MuseumSupplementalExhibitId, MuseumSupplementalExhibit>(
  GALLERY_01_CONTEXT_SUPPLEMENTAL_EXHIBITS.map((record) => [record.id, record]),
);

export const getGallery01ContextSupplementalExhibit = (
  id: MuseumSupplementalExhibitId,
): MuseumSupplementalExhibit => {
  const record = contextById.get(id);
  if (!record) throw new Error(`Gallery 01 context exhibit ${id} is missing.`);
  return record;
};

export const GALLERY_01_SUPPLEMENTAL_EXHIBITS = [
  ...GALLERY_01_CONTEXT_SUPPLEMENTAL_EXHIBITS,
  ...PLATO_SUPPLEMENTAL_EXHIBITS,
] as const satisfies readonly MuseumSupplementalExhibit[];

export const GALLERY_01_SUPPLEMENTAL_EXHIBIT_LAYOUTS = [
  ...GALLERY_01_CONTEXT_SUPPLEMENTAL_EXHIBIT_LAYOUTS,
  ...PLATO_SUPPLEMENTAL_EXHIBIT_LAYOUTS,
] as const satisfies readonly MuseumSupplementalExhibitLayout[];
