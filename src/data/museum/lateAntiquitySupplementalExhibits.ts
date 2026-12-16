import type {
  MuseumSupplementalExhibit,
  MuseumSupplementalInterpretationSource,
  MuseumSupplementalVisitorGuideSection,
  MuseumSupplementalWallPlaque,
} from './platoSupplementalExhibits';
import {
  authorSupplementalExhibit,
  authorSupplementalLayout,
  type SupplementalExhibitAuthoring,
} from './museumSupplementalAuthoring';
import {
  LATE_ANTIQUITY_GALLERY_ID,
  LATE_ANTIQUITY_ROOM_SIGN_COPY,
} from './lateAntiquityGalleryCuration';
import type {
  MuseumSupplementalExhibitId,
  MuseumSupplementalExhibitLayout,
} from './museumWorldTypes';

export {LATE_ANTIQUITY_GALLERY_ID, LATE_ANTIQUITY_ROOM_SIGN_COPY};

export const LATE_ANTIQUITY_PALETTE = Object.freeze({
  ink: '#221d28',
  purple: '#6f587c',
  blue: '#496982',
  red: '#8b514e',
  gold: '#ae8745',
  olive: '#6d7655',
  parchment: '#e8dcc2',
});

type ReviewedSupplementalInput = Omit<SupplementalExhibitAuthoring, 'panelKicker' | 'sections' | 'sources'> & {
  sections: readonly {paragraph: string; sourceIds: readonly string[]}[];
  visitorGuide: readonly MuseumSupplementalVisitorGuideSection[];
  sources: readonly MuseumSupplementalInterpretationSource[];
  objectInterpretation: string;
  wallPlaque: MuseumSupplementalWallPlaque;
  resolution: string;
  lock: string;
};

const record = (input: ReviewedSupplementalInput): MuseumSupplementalExhibit => {
  const authored = authorSupplementalExhibit({
    ...input,
    sections: input.sections.map(({paragraph}) => ({heading: '', paragraph})),
    sources: input.sources,
    panelKicker: 'Gallery 03 supplemental exhibit',
  });
  return {
    ...authored,
    sections: input.sections.map(({paragraph, sourceIds}) => ({heading: '', paragraphs: [paragraph], sourceIds})),
    visitorGuide: input.visitorGuide,
    objectInterpretation: input.objectInterpretation,
    presentation: {...authored.presentation!, exhibitLayout: 'object-led'},
    wallPlaque: input.wallPlaque,
    review: {
      status: 'standard-compliant',
      reviewedOn: '2026-08-12',
      method: 'Gallery 03 supplemental review: two independent evidence scopes reconciled by the parent across object identity, claims, source mapping, rights, accessibility, provenance, structured interpretation, linking, and aspect-safe presentation.',
      resolution: input.resolution,
      lock: input.lock,
      visualReview: {
        desktop: {
          reviewedOn: '2026-08-12',
          viewport: '1280×720',
          evidence: `Direct route inspected with loaded principal preview, readable three-paragraph interpretation and structured sidebar, visible article CTA, and no horizontal overflow. Evidence: docs/visual-validation/gallery-03-supplementals/desktop/${input.id}.png`,
        },
        mobile: {
          reviewedOn: '2026-08-12',
          viewport: '390×844',
          evidence: `Direct route inspected with wrapped title, loaded object preview, scrollable interpretation, visible article and return controls, and no horizontal overflow. Evidence: docs/visual-validation/gallery-03-supplementals/mobile/${input.id}.png`,
        },
        threeDimensional: {
          reviewedOn: '2026-08-12',
          viewport: '1280×720 fresh direct-route session',
          evidence: `Fresh-session authored viewpoint inspected with a live 3D canvas, closed detail panel, distinct installation, readable plaque, and image mounted at its natural scene ratio. Evidence: docs/visual-validation/gallery-03-supplementals/staged-3d/${input.id}.png`,
        },
      },
    },
  };
};

export const LATE_ANTIQUITY_SUPPLEMENTAL_EXHIBITS = [
  {
    id: 'porphyrian-tree-classification', assetId: 'neoplatonic-porphyrian-tree', panelAssetId: 'neoplatonic-porphyrian-tree',
    displayName: 'The Porphyrian Tree', shortTitle: 'The Porphyrian Tree',
    workLabel: 'Porphyry · Isagoge', dateLabel: 'Third-century text · diagram printed in 1847',
    question: 'Can the same thing be both a genus and a species?',
    frontSubtitle: 'A lion, a donkey and a human being on three branches of a Latin tree',
    lead: 'The fourth circle down the middle says Animal. Look to its left and it’s a genus. Look to its right and it’s a species. Both labels fit.',
    keyIdeas: ['A genus includes narrower kinds called species.', 'A feature can help us pick out an animal without telling us what kind it is.', 'Porphyry describes a dog that seems to reason by elimination.'],
    cautions: ['The diagram belongs to a later tradition of teaching Porphyry’s ideas.', 'The 1847 date belongs to this printing. The design may be older.'],
    sections: [
      {heading: '', paragraphs: [
        'Count four circles down the middle until you reach Animal. Find the little letter d below it. Follow that d out to the left margin and you’ll see “gen.”, short for genus. Follow it to the right and you’ll see species. Both labels fit. Look down a row. Asinus is a donkey, Homo a human being and Leo a lion. Animal is the wider kind, or genus, they all belong to. Now look one row above Animal. Vivens means a living thing. An animal is one kind of living thing among others, so in that company it’s a species.',
      ], sourceIds: ['porphyry-print', 'porphyry-tree-commons', 'porphyry-introduction', 'porphyry-sep']},
      {heading: '', paragraphs: [
        'Suppose you had to add another fork to this tree. You could divide the animals into those that are awake and those that are asleep. You might need exactly that information if you were about to walk past a lion. Yet as soon as the lion wakes up it changes branches without changing what it is. Porphyry uses sleep as an example of what logicians call an accident. In his short book on logic, the Isagoge, he wants students to find differences that belong in a definition. Here the capacity to sense things distinguishes animals from other living things. Even a sleeping lion has that capacity.',
      ], sourceIds: ['porphyry-print', 'porphyry-introduction', 'porphyry-sep']},
      {heading: '', paragraphs: [
        'Try the fork on either side of Animal. Rationale and Irrationale divide creatures according to whether they can reason. Porphyry himself gives us a way to test that division. In another book, On Abstinence, he tells of a dog following a trail to a place where three roads meet. The dog rules out two roads and sets off down the third. Porphyry takes this as evidence that other animals can reason too. Someone might say that the dog does this naturally. So do we, he replies. Where would you put the dog?',
      ], sourceIds: ['porphyry-print', 'porphyry-abstinence', 'porphyry-introduction']},
    ],
    visitorGuide: [
      {heading: 'Under the branches', items: [
        {label: 'An individual', description: 'Look below Homo for Plato. The circle above him names a kind of being. His name picks out one particular person.', sourceIds: ['porphyry-print', 'porphyry-introduction']},
        {label: 'A universal', description: 'The word “lion” applies to many animals. Porphyry leaves open whether the kind itself exists beyond our thoughts, and if so, whether it exists in the animals or separately.', sourceIds: ['porphyry-introduction', 'porphyry-sep']},
      ]},
      {heading: 'How the tree took shape', items: [
        {label: 'Isagoge', description: 'The Greek title means “Introduction”. Later teachers turned Porphyry’s sequence of examples into branching diagrams.', sourceIds: ['porphyry-sep']},
      ]},
    ],
    sources: [
      {id: 'porphyry-print', label: 'Boethius · Opera omnia, vol. 2, Paris, 1847, cols. 41–42, In Porphyrium dialogus I', url: 'https://books.google.com/books?id=9Vpm6G4A8aAC&pg=PA41', kind: 'primary-text'},
      {id: 'porphyry-tree-commons', label: 'Wikimedia Commons · Arbor porphyrii, reproduction of the printed tree', url: "https://commons.wikimedia.org/wiki/File:Arbor_porphyrii_(probably_from_one_of_Boethius'_translations).png", kind: 'collection-record'},
      {id: 'porphyry-introduction', label: 'Porphyry · Isagoge, chapters I–III and V, translated by Octavius Freire Owen', url: 'https://www.tertullian.org/fathers/porphyry_isagogue_02_translation.htm', kind: 'primary-text'},
      {id: 'porphyry-abstinence', label: 'Porphyry · On Abstinence from Animal Food, III.6–7, translated by Thomas Taylor', url: 'https://ccel.org/ccel/pearse/morefathers/files/porphyry_abstinence_03_book3.htm', kind: 'primary-text'},
      {id: 'porphyry-sep', label: 'Stanford Encyclopedia of Philosophy · Porphyry, §§3.4 and 3.4.4', url: 'https://plato.stanford.edu/entries/porphyry/', kind: 'academic-reference'},
    ],
    objectInterpretation: 'Boethius translated Porphyry’s Greek into Latin. The little letters running down the middle of this later tree connect each circle to the notes in both margins.',
    articleRoute: {kind: 'philosopher', philosopherId: 'porphyry'},
    presentation: {
      panelKicker: 'Gallery 03 supplemental exhibit', proximityKicker: 'The Porphyrian Tree',
      factRows: [{label: 'Print', value: 'Boethius, Opera omnia, vol. 2 · Paris, 1847'}],
      articleActionLabel: 'Read the full sourced Porphyry article', entityKind: 'philosopher', exhibitLayout: 'object-led',
    },
    wallPlaque: {
      type: 'concept-argument-diagram-or-method', title: 'The Porphyrian Tree',
      invitation: 'Find Animal in the middle and Leo, the lion, below it to the right. This Latin tree shows how Porphyry taught students to tell one kind of thing from another.',
      canonicalContexts: [{kind: 'philosopher', id: 'porphyry'}],
    },
    review: {
      status: 'standard-compliant', reviewedOn: '2026-12-16',
      method: 'Compared the mounted and reader images with the title page and cols. 41–42 of Migne’s edition, the Commons file, the Porphyry article, Isagoge I–III and V, On Abstinence III.6–7 and the SEP discussion of the later tree.',
      resolution: 'The exact printed tree occurs in the second volume of Boethius’s works in 1847. The date concerns the printing. The first maker of the design remains unidentified. The dog tests the diagram through a separate work by Porphyry.',
      lock: 'fnv1a64:edf9232830060d67',
      visualReview: {
        desktop: {reviewedOn: '2026-12-16', viewport: '1440×900', evidence: 'Full diagram and three paragraphs beside the visitor guide, with both article and return controls. The text expands the abbreviation at the left margin. See artifacts/dec16/chrome-proofA-porphyrian-tree-classification.jpg.'},
        mobile: {reviewedOn: '2026-12-16', viewport: '390×844', evidence: 'The title wraps, the diagram retains its shape and the notes, source disclosure and both controls fit the reader. See artifacts/dec16/chrome-phone-proofA-porphyrian-tree-classification.jpg and its -guide.jpg view.'},
        threeDimensional: {reviewedOn: '2026-12-16', viewport: '1440×900 and 390×844', evidence: 'The plaque and full printed tree are in frame at both arrivals. The marginal letters need a closer look. See artifacts/dec16/chrome-proofA-porphyrian-tree-classification-wall.jpg and chrome-phone-proofA-porphyrian-tree-classification-wall.jpg.'},
      },
    },
  },
  record({
    id: 'augustine-confessions-memory-time', assetId: 'late-augustine-confessions-manuscript',
    displayName: 'Augustine’s Confessions: Memory, Time, and the Divided Will', shortTitle: 'Augustine: Confessions',
    workLabel: 'AUGUSTINE · CONFESSIONS', dateLabel: 'Composed c. 397–400 · copied by Henricus de Bocholdia in 1471',
    question: 'How can a life become intelligible when memory, desire, and time do not form a simple sequence?',
    frontSubtitle: 'A named fifteenth-century copy opens a work in which prayer, remembered life, divided willing, and temporal attention become philosophical inquiry.',
    lead: 'Basel A IV 4, folio 1r, opens Augustine’s Confessions in a copy made by Henricus de Bocholdia in 1471. The page is a late witness to a work composed more than a millennium earlier.',
    keyIdeas: ['The speaking self is formed through address, recollection, and interpretation.', 'Knowing the better does not guarantee willing it without conflict.', 'Time is measured through a present stretching toward memory and expectation.'],
    cautions: ['The work is a crafted prayerful and theological narrative, not a modern neutral autobiography.', 'The 1471 manuscript is evidence of transmission, not Augustine’s working copy or a contemporary portrait.'],
    sections: [
      {paragraph: 'The displayed page is folio 1r of Universitätsbibliothek Basel A IV 4, a manuscript copied in 1471 by Henricus de Bocholdia. Its decorated initial begins the Confessions, while the codex also preserves other Augustinian material. This object is a material witness to long transmission, not Augustine’s own book, a record of the text’s composition, or a portrait of its author. More than a thousand years separate the copyist from Augustine. Naming that distance clarifies what the page can prove: the work remained important enough to copy carefully, organize in a codex, and carry into a different institutional and devotional world.', sourceIds: ['augustine-commons', 'augustine-ecodices']},
      {paragraph: 'Augustine composed the Confessions around 397–400 as prayer, scriptural interpretation, remembered life, and philosophical argument. Its narrative does not simply inventory past events. Earlier loves, habits, friendships, and ambitions are reread from the speaking present, so memory becomes a practice of interpretation. Book VIII makes agency itself a problem: Augustine can judge one course better while willing and resisting it at once. The conflict is not merely missing information. Habit has acquired force, desire pulls in incompatible directions, and the self cannot become unified by issuing a simple command to itself. Conversion is therefore narrated as a transformation of love and action, not only a corrected conclusion.', sourceIds: ['augustine-sep', 'augustine-confessions']},
      {paragraph: 'Book XI turns from narrated history to creation and time. Past and future are not available as present objects, yet a person remembers what has passed and expects what is coming. Augustine describes a threefold present of memory, attention, and expectation, then tests the account through recitation: while a song or poem unfolds, attention transfers what was expected into what is remembered. The example joins measurement to a finite mind stretched across succession. This does not reduce cosmic time to private feeling; it asks how a created knower can measure change at all. The Basel manuscript consequently anchors two histories—the philosophical work’s account of temporal attention and the centuries of copying through which that account endured.', sourceIds: ['augustine-sep', 'augustine-confessions', 'augustine-ecodices']},
    ],
    visitorGuide: [
      {heading: 'Will and conversion', items: [
        {label: 'Competing willing', description: 'Book VIII presents judgment, habit, and desire pulling the agent in opposing directions immediately before conversion.', sourceIds: ['augustine-sep', 'augustine-confessions']},
        {label: 'Crafted address', description: 'The life story is addressed to God and shaped as theological interpretation, not offered as neutral modern autobiography.', sourceIds: ['augustine-sep', 'augustine-confessions']},
      ]},
      {heading: 'Time in Book XI', items: [
        {label: 'Threefold present', description: 'Memory, attention, and expectation explain how past and future bear on present temporal experience.', sourceIds: ['augustine-sep', 'augustine-confessions']},
        {label: 'Recitation test', description: 'The song or poem example tracks attention as anticipated syllables pass into memory.', sourceIds: ['augustine-sep', 'augustine-confessions']},
      ]},
    ],
    sources: [
      {id: 'augustine-commons', label: 'Wikimedia Commons: Basel A IV 4, fol. 1r', url: 'https://commons.wikimedia.org/wiki/File:Basel,_Universitätsbibliothek,_A_IV_4,_f._1r_–_Aurelius_Augustinus,_Confessiones.JPG', kind: 'collection-record'},
      {id: 'augustine-ecodices', label: 'e-codices: Universitätsbibliothek Basel A IV 4', url: 'https://www.e-codices.unifr.ch/en/list/one/ubb/A-IV-0004', kind: 'collection-record'},
      {id: 'augustine-sep', label: 'Stanford Encyclopedia of Philosophy: Saint Augustine', url: 'https://plato.stanford.edu/entries/augustine/', kind: 'academic-reference'},
      {id: 'augustine-confessions', label: 'Augustine, Confessions (Christian Classics Ethereal Library)', url: 'https://www.ccel.org/ccel/augustine/confessions.html', kind: 'primary-text'},
    ],
    objectInterpretation: 'Copied by Henricus de Bocholdia in 1471, Basel A IV 4 is a late material witness to the Confessions. It is not Augustine’s working manuscript or evidence for his appearance.',
    articleRoute: {kind: 'philosopher', philosopherId: 'augustine'}, entityKind: 'philosopher', articleActionLabel: 'Read the full sourced Augustine article',
    wallPlaque: {type: 'work-or-text', title: 'Augustine’s Confessions', invitation: 'A 1471 manuscript opens a work that turns remembered life, divided willing, and the passage from expectation through attention into memory into sustained philosophical inquiry.', canonicalContexts: [{kind: 'philosopher', id: 'augustine'}]},
    resolution: 'Resolved: named the 1471 copyist and exact codex, distinguished transmission from composition, expanded the divided-will and time interpretation, and added claim-mapped object and text sources.',
    lock: 'fnv1a64:dc301487af83d61f',
  }),
  record({
    id: 'pseudo-dionysius-celestial-hierarchy', assetId: 'late-celestial-hierarchy-manuscript',
    displayName: 'The Celestial Hierarchy: Names, Mediation, and Unknowing', shortTitle: 'Pseudo-Dionysius: Celestial Hierarchy',
    workLabel: 'PSEUDO-DIONYSIUS · CELESTIAL HIERARCHY AND RECEPTION', dateLabel: 'Corpus: late 5th or early 6th century · displayed illumination: Utrecht, 1400–1404',
    question: 'Can ordered symbols guide thought toward what ultimately exceeds every symbol and name?',
    frontSubtitle: 'Dirc van Delft’s nine angelic choirs show a medieval reception of ordered mediation, while the corpus resists reducing divine reality to any image or name.',
    lead: 'Dirc van Delft’s 1400–1404 illumination arranges nine angelic choirs in three tiers. It visualizes a later medieval reception of celestial order rather than preserving a page written by Pseudo-Dionysius.',
    keyIdeas: ['Hierarchy names ordered participation and transmission, not merely institutional rank.', 'Affirmative names can guide inquiry while remaining inadequate.', 'Pseudonymous apostolic identity profoundly affected reception.'],
    cautions: ['Modern scholarship does not identify the author with the first-century Dionysius of Acts.', 'The illumination’s tidy tiers are a later visualization and should not substitute for the corpus’s account of symbol, mediation, and unknowing.'],
    sections: [
      {paragraph: 'The installed object is Dirc van Delft’s The Nine Choirs of Angels, made in Utrecht between 1400 and 1404 and now Walters Art Museum W.171.6V. Within a large illuminated initial, three horizontal bands contain nine groups of angels. The image provides a compact medieval visualization of ranked celestial communities. It is not a manuscript of De coelesti hierarchia, not an author portrait, and not evidence for the corpus’s original late-antique setting. Its relevance is reception: centuries after Pseudo-Dionysius wrote, an artist could make angelic hierarchy visible through color, symmetry, and tiers for a Christian manuscript audience.', sourceIds: ['nine-choirs-commons', 'pseudo-dionysius-sep']},
      {paragraph: 'The Celestial Hierarchy interprets scriptural angelic names and arranges nine ranks in three triads. Yet hierarchy is more than a static ladder or ecclesiastical title. It names an ordered work of receiving, being transformed by, and transmitting illumination according to each participant’s capacity. The treatise also reflects on why scripture uses material and even deliberately unlike symbols for immaterial beings. Such images can teach without claiming literal resemblance; their strangeness may prevent a viewer from identifying divine reality with an attractive finite form. Van Delft’s tiers help one see the order, but the text asks how every visible ordering functions as mediated sign rather than transparent picture.', sourceIds: ['pseudo-dionysius-sep', 'celestial-hierarchy-primary']},
      {paragraph: 'Across the corpus, affirmative names are paired with negation and a movement beyond both. Calling the divine good, being, or unity can guide inquiry, but no finite predicate contains the source of all. The author’s chosen identity intensified the texts’ authority: he wrote as Dionysius the Areopagite, Paul’s Athenian convert, although modern scholarship dates the corpus to the late fifth or early sixth century. That pseudonymous persona shaped Greek, Syriac, and Latin receptions long before its chronology was recognized. The displayed illumination belongs to that afterlife. It records the visual power of celestial ranks while the text itself warns against mistaking any ranked image or name for adequate comprehension of the divine.', sourceIds: ['pseudo-dionysius-sep', 'celestial-hierarchy-primary', 'nine-choirs-commons']},
    ],
    visitorGuide: [
      {heading: 'Nine ranks, three triads', items: [
        {label: 'Scriptural orders', description: 'The treatise reads nine named angelic ranks as ordered forms of receiving and transmitting illumination.', sourceIds: ['pseudo-dionysius-sep', 'celestial-hierarchy-primary']},
        {label: 'Medieval visualization', description: 'Van Delft’s three painted bands render those nine choirs as later reception, not as a late-antique authorial diagram.', sourceIds: ['nine-choirs-commons']},
      ]},
      {heading: 'Symbol and unknowing', items: [
        {label: 'Unlike symbols', description: 'The Celestial Hierarchy treats incongruous scriptural images as a way to resist literal likeness.', sourceIds: ['celestial-hierarchy-primary', 'pseudo-dionysius-sep']},
        {label: 'Pseudonymous authority', description: 'The apostolic persona shaped reception even though scholarship dates the corpus to late antiquity.', sourceIds: ['pseudo-dionysius-sep']},
      ]},
    ],
    sources: [
      {id: 'nine-choirs-commons', label: 'Wikimedia Commons / Walters Art Museum: Dirc van Delft, The Nine Choirs of Angels', url: 'https://commons.wikimedia.org/wiki/File:Dirc_van_Delft_-_The_Nine_Choirs_of_Angels_-_Walters_W1716V_-_Full_Page.jpg', kind: 'collection-record'},
      {id: 'pseudo-dionysius-sep', label: 'Stanford Encyclopedia of Philosophy: Pseudo-Dionysius the Areopagite', url: 'https://plato.stanford.edu/entries/pseudo-dionysius-areopagite/', kind: 'academic-reference'},
      {id: 'celestial-hierarchy-primary', label: 'Pseudo-Dionysius, The Celestial Hierarchy (Christian Classics Ethereal Library)', url: 'https://ccel.org/ccel/dionysius/celestial.toc.html', kind: 'primary-text'},
    ],
    objectInterpretation: 'Van Delft’s 1400–1404 illumination visualizes the nine angelic choirs in medieval reception. It is not a manuscript of Pseudo-Dionysius or evidence for the corpus’s original setting.',
    articleRoute: {kind: 'philosopher', philosopherId: 'pseudo-dionysius'}, entityKind: 'philosopher', articleActionLabel: 'Read the full sourced Pseudo-Dionysius article',
    wallPlaque: {type: 'reception-or-transmission-history', title: 'The Celestial Hierarchy in Medieval Reception', invitation: 'Van Delft’s nine angelic choirs make ordered mediation visible, while Pseudo-Dionysius’s symbolic theology warns that no visible rank, image, or divine name is adequate to its source.', canonicalContexts: [{kind: 'philosopher', id: 'pseudo-dionysius'}]},
    resolution: 'Resolved: reconciled the record to the installed Walters illumination, separated medieval visualization from the late-antique corpus, and mapped the nine ranks, symbolic method, and pseudonymous reception to sources.',
    lock: 'fnv1a64:a02e79939b2f7c11',
  }),
  record({
    id: 'late-commentary-codex', assetId: 'late-greek-aristotle-codex',
    displayName: 'The Commentary Classroom: Reading Aristotle Line by Line', shortTitle: 'The Commentary Classroom',
    workLabel: 'COMMENTARY PRACTICE · TEXT, LEMMA, EXPLANATION', dateLabel: 'Late-antique teaching practice · displayed post-Byzantine Politics manuscript dated 1493',
    question: 'When does explaining a canonical text become a new philosophical work?',
    frontSubtitle: 'A precisely identified later Politics manuscript opens the material and institutional history of lemma, exposition, pupil transcription, and philosophical disagreement.',
    lead: 'This open Greek manuscript contains Aristotle’s Politics IV and is dated 1493. It is later evidence for the text’s transmission, not a surviving notebook from a late-antique commentary classroom.',
    keyIdeas: ['Commentary is an argumentative genre, not only paraphrase.', 'Teacher and student notes complicate individual authorship.', 'Textual correction and philosophical interpretation often occur together.'],
    cautions: ['The displayed manuscript is post-Byzantine material context, not a copy used by Ammonius, Simplicius, or another late-antique commentator.', 'Its reported Naples shelfmark and folio range are retained with the source record’s uncertainty.'],
    sections: [
      {paragraph: 'The displayed object is an open Greek minuscule manuscript of Aristotle’s Politics IV, dated 1493 and reported on its source record as Naples, Biblioteca Nazionale III.E.2, folios 157r–158?. A large ornamental initial and compact columns of Greek text are visible. The question mark attached to the folio identification is preserved because the source record does not warrant greater certainty. This post-Byzantine codex is not an autograph, a late-antique lecture transcript, or a book known to have belonged to Ammonius or Simplicius. It supplies later material context for the copying and continued reading of an Aristotelian text whose commentary tradition had already developed over many centuries.', sourceIds: ['commentary-codex-commons', 'commentators-sep']},
      {paragraph: 'Late-antique commentary was not simply a layer of definitions placed beneath an authoritative text. Commentators selected a lemma, explained vocabulary and syntax, posed difficulties, compared interpretations, and built arguments that could extend beyond the passage under discussion. The format made close reading a philosophical method: choosing where a lemma begins, which contradiction needs repair, and which premise links it to a wider curriculum already takes a position. Authorship could also be layered. Some surviving works present a teacher’s exposition as recorded by a pupil, and materials associated with Ammonius include commentaries produced in this lecture-room setting. A named text may therefore preserve teaching, transcription, revision, and later copying rather than one isolated act of composition.', sourceIds: ['commentators-sep']},
      {paragraph: 'The Alexandrian curriculum placed Aristotelian study within a larger Platonist education. Commentators often pursued concord between Plato and Aristotle, but harmony was an argued interpretive strategy, not a neutral historical fact. It could guide the order of reading and the resolution of apparent disagreement while still leaving room for substantial debate. The 1493 Politics manuscript cannot document those earlier classrooms directly, yet it helps separate intellectual practice from material survival. Late-antique teachers generated philosophical questions through line-by-line exposition; later copyists preserved the base texts through which those questions remained available. Commentary is therefore both an argumentative genre and a social history of teachers, pupils, libraries, corrections, and changing institutions of reading.', sourceIds: ['commentators-sep', 'commentary-codex-commons']},
    ],
    visitorGuide: [
      {heading: 'From lecture to commentary', items: [
        {label: 'Layered authorship', description: 'Some Alexandrian commentaries preserve teaching recorded by pupils rather than a single author’s finished book.', sourceIds: ['commentators-sep']},
        {label: 'Lemma and problem', description: 'Selecting a passage for exposition frames vocabulary, contradictions, and the larger curricular question to be solved.', sourceIds: ['commentators-sep']},
      ]},
      {heading: 'Concord as a strategy', items: [
        {label: 'Plato and Aristotle', description: 'Late commentators often argued for harmony between the two philosophers; the harmony was an interpretive achievement, not a given.', sourceIds: ['commentators-sep']},
        {label: 'Later material witness', description: 'The 1493 Politics codex shows continued Greek transmission, not the physical setting of a late-antique class.', sourceIds: ['commentary-codex-commons']},
      ]},
    ],
    sources: [
      {id: 'commentary-codex-commons', label: 'Wikimedia Commons: Greek minuscule manuscript of Aristotle’s Politics IV', url: 'https://commons.wikimedia.org/wiki/File:Greek_manuscript_minuscule_Aristotle.png', kind: 'collection-record'},
      {id: 'commentators-sep', label: 'Stanford Encyclopedia of Philosophy: Commentators on Aristotle', url: 'https://plato.stanford.edu/entries/aristotle-commentators/', kind: 'academic-reference'},
    ],
    objectInterpretation: 'The 1493 Greek Politics manuscript is a post-Byzantine material witness to Aristotelian transmission. It is not a surviving late-antique classroom copy or the work of a named commentator.',
    articleRoute: {kind: 'branch', branchId: 'neoplatonism'}, entityKind: 'branch', articleActionLabel: 'Read the full sourced Neoplatonism article',
    wallPlaque: {type: 'historical-event-or-institutional-context', title: 'The Commentary Classroom', invitation: 'A later Greek Politics manuscript anchors the material history of texts that late-antique teachers transformed through lemmas, pupil transcription, philosophical argument, and contested projects of Plato–Aristotle concord.', canonicalContexts: [{kind: 'branch', id: 'neoplatonism'}]},
    resolution: 'Resolved: identified the displayed 1493 Politics manuscript and qualified shelfmark, separated it from late-antique classroom evidence, and restored sourced interpretation of commentary authorship, method, and concord.',
    lock: 'fnv1a64:28f9c3a4838ea99c',
  }),
  record({
    id: 'boethius-philosophy-in-prison', assetId: 'late-boethius-consolation-manuscript',
    displayName: 'Boethius: Philosophy in Prison and Logic in Translation', shortTitle: 'Boethius: A Double Transmission',
    workLabel: 'BOETHIUS · CONSOLATION, LOGIC, AND LATIN AFTERLIFE', dateLabel: 'c. 475–526 · displayed Consolation manuscript made in Italy in 1385',
    question: 'How can one thinker transmit Greek logic and also stage Philosophy as a consoling interlocutor?',
    frontSubtitle: 'A medieval manuscript stages Boethius as teacher and prisoner, opening two distinct histories of consolation and Latin logical education.',
    lead: 'University of Glasgow MS Hunter 374, folio 4r, was made in Italy in 1385 by Gregorius of Genoa and Brother Amadeus. Its paired miniatures imagine Boethius teaching and imprisoned.',
    keyIdeas: ['The Consolation tests fortune, providence, foreknowledge, freedom, and the highest good.', 'Translations and commentaries create technical Latin vocabularies.', 'Personified Philosophy turns argument into a therapeutic dialogue.'],
    cautions: ['The 1385 miniatures are medieval reception images, not likenesses or records of Boethius’s prison.', 'Boethius transmitted and reshaped selected Greek logical works; he was not a neutral conduit for an entire ancient tradition.'],
    sections: [
      {paragraph: 'The displayed page is University of Glasgow Library MS Hunter 374 (V.1.11), folio 4r, an Italian manuscript of 1385 associated with Gregorius of Genoa and the scribe Brother Amadeus. Its upper miniature imagines Boethius teaching; below, he appears confined. These scenes give visual form to the work’s author and prison setting for a medieval audience, but they are not contemporary likenesses, architectural records, or eyewitness evidence. The manuscript is reception material made more than eight centuries after Boethius’s death. Its value is to show how later readers joined the authority of a teacher to the vulnerability of a condemned prisoner.', sourceIds: ['boethius-commons', 'boethius-sep']},
      {paragraph: 'The Consolation of Philosophy alternates prose and verse as personified Philosophy addresses a prisoner disoriented by lost status, fortune, and impending death. Argument is inseparable from therapy: the interlocutor must learn to see apparent goods, providence, freedom, foreknowledge, and the highest good in a different order. Poetry changes the pace and emotional orientation of that retraining rather than merely decorating the prose. The historical Boethius wrote while imprisoned after serving the Ostrogothic court, but the dialogue does not function as a modern courtroom memoir. It stages a philosophical examination in which the prisoner’s understanding and desire must be reformed together.', sourceIds: ['boethius-sep']},
      {paragraph: 'Boethius also created a second, institutional afterlife through Latin translations and commentaries on Aristotle and Porphyry. Rendering technical Greek distinctions into Latin required choices about vocabulary, explanatory structure, and curricular sequence. His versions of works including the Categories and On Interpretation, together with Porphyrian materials, became foundational for medieval Latin logical study; the Posterior Analytics did not survive in his translation program as the same standard channel. Consolation and logic therefore transmit in different modes. One makes philosophy an interlocutor who reorganizes a life under pressure; the other builds terminological and pedagogical tools for classrooms. The Glasgow manuscript unites those afterlives visually without making medieval imagery evidence for Boethius’s actual appearance or confinement.', sourceIds: ['boethius-sep', 'boethius-commons']},
    ],
    visitorGuide: [
      {heading: 'Prose, verse, and therapy', items: [
        {label: 'Prison dialogue', description: 'Personified Philosophy addresses a condemned prisoner through alternating argument and poetry.', sourceIds: ['boethius-sep']},
        {label: 'Fortune and freedom', description: 'The dialogue connects unstable goods to providence, divine foreknowledge, human freedom, and the highest good.', sourceIds: ['boethius-sep']},
      ]},
      {heading: 'The Latin logic channel', items: [
        {label: 'Technical vocabulary', description: 'Translation and commentary established Latin distinctions that structured later logical education.', sourceIds: ['boethius-sep']},
        {label: 'Uneven inheritance', description: 'Boethius’s Aristotle and Porphyry circulated widely, while his planned translation program remained incomplete.', sourceIds: ['boethius-sep']},
      ]},
    ],
    sources: [
      {id: 'boethius-commons', label: 'Wikimedia Commons / University of Glasgow: Consolation manuscript, MS Hunter 374, fol. 4r', url: 'https://commons.wikimedia.org/wiki/File:Consolation_of_philosophy_1385_boethius_images.jpg', kind: 'collection-record'},
      {id: 'boethius-sep', label: 'Stanford Encyclopedia of Philosophy: Anicius Manlius Severinus Boethius', url: 'https://plato.stanford.edu/entries/boethius/', kind: 'academic-reference'},
    ],
    objectInterpretation: 'The 1385 Glasgow manuscript imagines Boethius first teaching and then imprisoned. Its miniatures are medieval reception, not a likeness or record of his confinement.',
    articleRoute: {kind: 'branch', branchId: 'neoplatonism'}, entityKind: 'branch', articleActionLabel: 'Read the full sourced Neoplatonism article',
    wallPlaque: {type: 'reception-or-transmission-history', title: 'Boethius: Philosophy and Translation', invitation: 'A 1385 manuscript stages Boethius as teacher and prisoner, joining the Consolation’s philosophical therapy to the Latin translations and commentaries that shaped medieval logical study.', canonicalContexts: [{kind: 'branch', id: 'neoplatonism'}]},
    resolution: 'Resolved: verified the Glasgow manuscript, makers, date, and medieval reception status; corrected Boethius’s dates; and mapped the Consolation and Latin logic transmission without changing the canonical article.',
    lock: 'fnv1a64:a0705effaa123b59',
  }),
  record({
    id: 'hypatia-alexandrian-teaching', assetId: 'late-hypatia-reception',
    displayName: 'Hypatia: Alexandrian Teaching Between Evidence and Legend', shortTitle: 'Hypatia: Evidence and Legend',
    workLabel: 'HYPATIA · TEACHING, TESTIMONY, AND RECEPTION', dateLabel: 'c. 355–415 CE · displayed printed portrait invented by Jules Maurice Gaspard in 1908',
    question: 'How can a museum recover intellectual importance without filling archival gaps with legend?',
    frontSubtitle: 'A modern imagined portrait makes the gap between Hypatia’s documented teaching network and the symbols later built around her especially visible.',
    lead: 'Jules Maurice Gaspard created this profile of Hypatia for a 1908 printed publication. No authenticated portrait survives, so the image documents modern reception rather than her appearance.',
    keyIdeas: ['Teaching networks can be historically visible even when works do not survive intact.', 'Mathematical and philosophical study belonged to one Alexandrian curriculum.', 'A violent death can eclipse a life’s intellectual practice in later memory.'],
    cautions: ['No authenticated portrait or securely surviving work by Hypatia is known.', 'Later literary reports differ in date, purpose, and proximity; none supplies a complete neutral account of her teaching or murder.'],
    sections: [
      {paragraph: 'Jules Maurice Gaspard’s classicalizing profile appeared in 1908 as a printed insert in Elbert Hubbard’s Little Journeys to the Homes of Great Teachers, volume 23, number 4. It shows a young woman in an imagined antique mode, but no authenticated portrait of Hypatia survives. The image was produced almost fifteen centuries after her death and cannot establish her face, clothing, age, or teaching setting. It is valuable as reception evidence: modern publishers and artists wanted a recognizable Hypatia and supplied a visual identity where the ancient record did not. The object therefore makes historical absence visible rather than filling that absence with fact.', sourceIds: ['hypatia-commons', 'hypatia-iep']},
      {paragraph: 'Evidence closer to Hypatia’s lifetime presents an Alexandrian teacher of philosophy and mathematics with influential pupils. Synesius of Cyrene addresses her directly in surviving letters; Letter 15 shows the continuing authority of their intellectual relationship. Other later testimonia associate her with work on Diophantus, astronomical material, and Apollonius’s Conics, but the Suda’s attributions were compiled centuries afterward and do not license confident claims that particular surviving texts are hers. Responsible reconstruction keeps both points in view: her teaching network and scholarly standing are historically significant, while the exact contents of her writings and curriculum remain uncertain.', sourceIds: ['synesius-letter-15', 'hypatia-suda', 'hypatia-iep']},
      {paragraph: 'Socrates Scholasticus reports that a Christian crowd murdered Hypatia in 415 amid severe civic and ecclesiastical conflict in Alexandria. His account is indispensable but not a complete neutral explanation of every motive or participant. Later authors and modern retellings repeatedly made the killing symbolize a single conflict—science against religion, paganism against Christianity, reason against fanaticism, or political freedom against authority. Those frames can illuminate parts of reception while flattening a contested local history and eclipsing Hypatia’s intellectual life. Reading Gaspard’s portrait beside letters and narrative sources restores a necessary distinction: ancient evidence can support a teacher, network, and violent death, while the confident face and many totalizing meanings belong to later memory.', sourceIds: ['socrates-hypatia', 'hypatia-iep', 'hypatia-commons']},
    ],
    visitorGuide: [
      {heading: 'A teacher in surviving letters', items: [
        {label: 'Direct address', description: 'Synesius’s Letter 15 is extant contemporary correspondence addressed to Hypatia and witnesses her continuing authority.', sourceIds: ['synesius-letter-15']},
        {label: 'Work attributions', description: 'The Suda links Hypatia to mathematical and astronomical works, but its testimony is much later and requires qualification.', sourceIds: ['hypatia-suda', 'hypatia-iep']},
      ]},
      {heading: 'Murder and testimony', items: [
        {label: 'Socrates, Book VII', description: 'Socrates Scholasticus reports the 415 murder within Alexandrian civic and ecclesiastical conflict.', sourceIds: ['socrates-hypatia']},
        {label: 'Not a complete account', description: 'One narrative source cannot by itself resolve every political motive, responsibility, or later interpretation.', sourceIds: ['socrates-hypatia', 'hypatia-iep']},
      ]},
      {heading: 'The invented face', items: [
        {label: '1908 publication', description: 'Gaspard’s profile was printed in Little Journeys; it is not derived from an authenticated ancient likeness.', sourceIds: ['hypatia-commons']},
        {label: 'Reception evidence', description: 'The portrait shows modern demand for a recognizable Hypatia, not what the Alexandrian philosopher looked like.', sourceIds: ['hypatia-commons', 'hypatia-iep']},
      ]},
    ],
    sources: [
      {id: 'hypatia-commons', label: 'Wikimedia Commons: Jules Maurice Gaspard, Hypatia, 1908', url: 'https://commons.wikimedia.org/wiki/File:Hypatia.jpg', kind: 'collection-record'},
      {id: 'hypatia-iep', label: 'Internet Encyclopedia of Philosophy: Hypatia', url: 'https://iep.utm.edu/hypatia/', kind: 'academic-reference'},
      {id: 'synesius-letter-15', label: 'Synesius of Cyrene, Letter 15', url: 'https://romanletters.org/letters/synesius_cyrene/15/', kind: 'primary-text'},
      {id: 'socrates-hypatia', label: 'Socrates Scholasticus, Ecclesiastical History VII.15', url: 'https://en.wikisource.org/wiki/Nicene_and_Post-Nicene_Fathers:_Series_II/Volume_II/Socrates/Book_VII/Chapter_15', kind: 'primary-text'},
      {id: 'hypatia-suda', label: 'Suda testimony on Hypatia, translated by Diotíma', url: 'https://diotima-doctafemina.org/translations/anthologies/womens-life-in-greece-and-rome-selections/x-religion/451-the-martyrdom-of-the-pagan-philosopher-hypatia/', kind: 'primary-text'},
    ],
    objectInterpretation: 'Gaspard’s 1908 printed profile supplies an imagined modern face for Hypatia. It is evidence for her later reception, not her appearance, clothing, or Alexandrian teaching environment.',
    articleRoute: {kind: 'branch', branchId: 'neoplatonism'}, entityKind: 'branch', articleActionLabel: 'Read the full sourced Neoplatonism article',
    wallPlaque: {type: 'reception-or-transmission-history', title: 'Hypatia Between Evidence and Legend', invitation: 'A 1908 imagined portrait confronts the fragmentary record: letters establish a respected Alexandrian teacher, while later testimony and reception repeatedly reshape her works, murder, and symbolic meaning.', canonicalContexts: [{kind: 'branch', id: 'neoplatonism'}]},
    resolution: 'Resolved: identified the 1908 publication object, removed likeness implications, separated contemporary correspondence from later testimony, and mapped teaching, work attribution, murder, and modern reception claims.',
    lock: 'fnv1a64:7523ffc280a92f35',
  }),
  {
    id: 'aristotle-across-languages', assetId: 'late-arabic-aristotle', panelAssetId: 'late-arabic-aristotle',
    displayName: 'Aristotle Across Languages', shortTitle: 'Aristotle Across Languages',
    workLabel: 'Aristotle Across Greek, Syriac, and Arabic Worlds', dateLabel: 'Arabic book of animals · around 1225',
    question: 'How did Aristotle come to teach in somebody else’s book?',
    frontSubtitle: 'A Greek teacher in an Arabic book of animals',
    lead: 'A picture of Aristotle introduces an Arabic account of animals. Its compiler names two authorities, separated by more than a thousand years.',
    keyIdeas: ['A book can draw on several authors.', 'A familiar name on a title can change how readers understand an argument.', 'Syriac and Arabic readers studied many of the same Greek works.'],
    cautions: ['The artist imagined this lesson many centuries after Aristotle lived.', 'The Theology of Aristotle adapts work by Plotinus. It belongs to a different book from the one on display.'],
    sections: [
      {
        heading: '', sourceIds: ['arabic-aristotle-commons', 'arabic-aristotle-bl'],
        paragraphs: ['Two figures face one another on the left page. Look at the round gold shapes behind their heads and the patterned seat beneath them. In a book full of information about animals, the artist has given a good deal of space to a lesson between two people. The teacher is usually identified as Aristotle. He studied animals closely, but the author of this book was somebody else. An anonymous compiler tells us that he drew on writings by Aristotle and by a physician called Ibn Bakhtīshūʿ. The two men lived more than a thousand years apart.'],
      },
      {
        heading: '', sourceIds: ['greek-arabic-sep'],
        paragraphs: ['How could their work end up on the same shelf? Long before the artist painted this scene, Christian scholars were teaching Aristotle’s logic in Syriac. When scholars began translating Greek works into Arabic, some could consult a Syriac version as well as the Greek. Sometimes you can follow the work through a single family. In the ninth century, Ḥunayn ibn Isḥāq translated Aristotle’s On Interpretation into Syriac. His son Isḥāq translated it into Arabic. Their subject was language itself. What makes a string of words into a statement that can be true or false?'],
      },
      {
        heading: '', sourceIds: ['greek-arabic-sep', 'arabic-aristotle-bl'],
        paragraphs: ['There was another way to acquire a book by Aristotle. In ninth-century Baghdad a group of scholars adapted parts of a work by Plotinus, a philosopher who lived nearly six centuries after him. Their Arabic version became known as the Theology of Aristotle. Imagine trying to work out what Aristotle believed about the soul with that book on your desk. You’d have good reason to read two quite different philosophers as if they spoke with one voice. The compiler of the animal book has done readers a useful service by giving us two names. The picture gives pride of place to just one.'],
      },
    ],
    visitorGuide: [
      {heading: 'Reading the manuscript', items: [
        {label: 'Folio 95r', description: 'On the other side of one of these leaves, the compiler explains whose writings he used.', sourceIds: ['arabic-aristotle-bl', 'arabic-aristotle-commons']},
        {label: 'Medicine', description: 'A reader could consult this book for the medicinal uses of animals as well as for descriptions of them.', sourceIds: ['arabic-aristotle-bl']},
      ]},
      {heading: 'Following the books', items: [
        {label: 'Syriac', description: 'Scholars continued to translate into Syriac alongside the work being done in Arabic.', sourceIds: ['greek-arabic-sep']},
        {label: 'Plotinus', description: 'The Theology draws on books IV to VI of the Enneads, including discussions of the soul, intellect and the One.', sourceIds: ['greek-arabic-sep']},
      ]},
    ],
    sources: [
      {id: 'arabic-aristotle-commons', label: 'Wikimedia Commons / British Library: Aristotle instructing a pupil in Kitāb naʿt al-ḥayawān', url: 'https://commons.wikimedia.org/wiki/File:Aristotle_instructs_a_pupil_in_the_%22Kitab_na%E2%80%98t_al-hayawan%22.jpg', kind: 'collection-record'},
      {id: 'arabic-aristotle-bl', label: 'British Library · Or 2784, catalogue entry and compiler’s note on folio 95r', url: 'https://searcharchives.bl.uk/catalog/032-002837156', kind: 'collection-record'},
      {id: 'greek-arabic-sep', label: 'Stanford Encyclopedia of Philosophy: Greek Sources in Arabic and Islamic Philosophy', url: 'https://plato.stanford.edu/entries/arabic-islamic-greek/', kind: 'academic-reference'},
    ],
    objectInterpretation: 'The Arabic book of animals called Kitāb naʿt al-ḥayawān was made around 1225, probably in Baghdad. This imagined lesson faces a page of writing.',
    articleRoute: {kind: 'branch', branchId: 'neoplatonism'},
    presentation: {
      panelKicker: 'Gallery 03 supplemental exhibit', proximityKicker: 'Aristotle Across Languages',
      factRows: [{label: 'Manuscript', value: 'British Library, Or. 2784 · folios 95v–96r'}],
      articleActionLabel: 'Read the full sourced Neoplatonism article', entityKind: 'branch', exhibitLayout: 'object-led',
    },
    wallPlaque: {
      type: 'reception-or-transmission-history', title: 'Aristotle Across Languages',
      invitation: 'This Arabic book of animals pictures Aristotle as a teacher, but the compiler names a second expert who lived over a thousand years later.',
      canonicalContexts: [{kind: 'branch', id: 'neoplatonism'}],
    },
    review: {
      status: 'standard-compliant', reviewedOn: '2026-12-16',
      method: 'Checked the image and folios against the Commons record and British Library cataloguing of Or 2784. Compared Syriac teaching, Ḥunayn and Isḥāq, and the Arabic Plotinus with the SEP account and Neoplatonism article.',
      resolution: 'The pictured book is a composite bestiary. The father and son and the Theology of Aristotle are separate translation examples. The illustration represents a later imagined lesson.',
      lock: 'fnv1a64:1bf15956efc3798c',
      visualReview: {
        desktop: {reviewedOn: '2026-12-16', viewport: '1440×900', evidence: 'Checked the full image, three sections of prose, notes, credit, sources and article link with no horizontal overflow. See artifacts/dec16/chrome-cases-aristotle-across-languages.jpg.'},
        mobile: {reviewedOn: '2026-12-16', viewport: '390×844', evidence: 'The shorter title fits two lines. The image retains its natural ratio. The scroll reaches the notes and sources above both footer actions. See artifacts/dec16/chrome-phone-cases-aristotle-across-languages.jpg and its -guide.jpg view.'},
        threeDimensional: {reviewedOn: '2026-12-16', viewport: '1440×900 and 390×844', evidence: 'After closing the direct reader, the intended work was selected and both the loaded image and the plaque fit the view. See artifacts/dec16/chrome-cases-aristotle-across-languages-wall.jpg and chrome-phone-cases-aristotle-across-languages-wall.jpg.'},
      },
    },
  },
  record({
    id: 'proclus-elements-afterlife', assetId: 'late-proclus-elements-latin',
    displayName: 'Proclus’s Elements: Axiomatic Metaphysics and Its Afterlives', shortTitle: 'Proclus: Elements of Theology',
    workLabel: 'PROCLUS · ELEMENTS OF THEOLOGY AND RENAISSANCE RECEPTION', dateLabel: 'Elements: 5th century CE · displayed portrait of translator Francesco Patrizi: 1580',
    question: 'What happens when metaphysics is written as a chain of propositions and proofs?',
    frontSubtitle: 'A Renaissance portrait of Francesco Patrizi marks one route by which Proclus’s demonstrative metaphysics entered new languages, formats, and arguments.',
    lead: 'This 1580 engraving portrays the Renaissance philosopher Francesco Patrizi, not Proclus. Patrizi’s later Latin Proclus belongs to the Elements of Theology’s early-modern reception.',
    keyIdeas: ['The order of propositions is part of the philosophical argument.', 'Every effect remains in, proceeds from, and returns toward its cause in structured ways.', 'Translations sometimes circulated transformed Proclean material under other titles.'],
    cautions: ['The portrait is printed with Patrizi’s Discussiones peripateticae, not a portrait of Proclus or a title page from the Elements.', 'The demonstrative format does not make Proclus’s metaphysical premises neutral or his later receptions doctrinally identical.'],
    sections: [
      {paragraph: 'The installed object is an engraved oval portrait of Francesco Patrizi dated 1580 and published in the 1581 Basel edition of his Discussiones peripateticae. A Latin inscription identifies the bearded Renaissance philosopher in profile. The source record supplies no holding institution. This is not a portrait of Proclus, a late-antique artifact, or the title page of the Elements of Theology. Its relationship is historical reception: Patrizi published a Latin Proclus in 1583, and his work belongs to the Renaissance effort to recover, translate, and reorganize late-antique Platonism for new readers. The portrait makes the transmitter visible while requiring the ancient author and early-modern interpreter to remain distinct.', sourceIds: ['patrizi-portrait-commons', 'proclus-sep']},
      {paragraph: 'Proclus composed the Elements of Theology as a sequence of propositions with demonstrations. Its form is not ornamental. Later claims depend on distinctions established earlier, so metaphysical order is experienced as an argumentative chain that can be followed, tested, or contested step by step. Central sequences explain how effects depend on causes while remaining differentiated from them. Remaining, procession, and return name structural relations of causal dependence rather than three events occurring in time. The Elements thereby compresses a wide Neoplatonic system into a portable architecture of unity and plurality, participation, causation, intellect, soul, and the orders through which effects receive what their causes communicate.', sourceIds: ['proclus-sep', 'proclus-elements-primary']},
      {paragraph: 'Portability did not guarantee unchanged transmission. Proclean arguments entered Byzantine, Arabic, Georgian, Latin, Jewish, and Renaissance settings through translations, summaries, critiques, and transformed works. The Arabic Book of Causes adapted material from the Elements; in Latin it circulated as the Liber de causis under Aristotle’s name until comparison with a direct Latin Proclus enabled Thomas Aquinas to recognize the dependence. Patrizi represents a later recovery through print and translation, not the endpoint of one continuous doctrine. Across these routes, propositions could survive while vocabulary, authorship, theological setting, and philosophical purpose changed. The portrait therefore anchors an afterlife in which recognizing the transmitter is as important as tracing the text.', sourceIds: ['proclus-sep', 'patrizi-portrait-commons']},
    ],
    visitorGuide: [
      {heading: 'Demonstrative architecture', items: [
        {label: 'Ordered propositions', description: 'Each proof builds on earlier distinctions, making sequence part of the Elements’ philosophical argument.', sourceIds: ['proclus-sep', 'proclus-elements-primary']},
        {label: 'Causal triad', description: 'Remaining, procession, and return describe how effects depend on causes without becoming identical to them.', sourceIds: ['proclus-sep', 'proclus-elements-primary']},
      ]},
      {heading: 'Changed routes of reception', items: [
        {label: 'Book of Causes', description: 'A ninth-century Arabic adaptation carried Proclean material into Latin under Aristotle’s name.', sourceIds: ['proclus-sep']},
        {label: 'Patrizi, not Proclus', description: 'The 1580 engraving portrays a Renaissance translator and philosopher associated with Proclus’s later Latin reception.', sourceIds: ['patrizi-portrait-commons', 'proclus-sep']},
      ]},
    ],
    sources: [
      {id: 'patrizi-portrait-commons', label: 'Wikimedia Commons: portrait of Francesco Patrizi, 1580', url: 'https://commons.wikimedia.org/wiki/File:Francesco_Patrizi_1580.jpg', kind: 'collection-record'},
      {id: 'proclus-sep', label: 'Stanford Encyclopedia of Philosophy: Proclus', url: 'https://plato.stanford.edu/entries/proclus/', kind: 'academic-reference'},
      {id: 'proclus-elements-primary', label: 'Proclus, Elements of Theology (Internet Archive)', url: 'https://archive.org/details/proclus-the-elements-of-theology', kind: 'primary-text'},
    ],
    objectInterpretation: 'The 1580 engraving portrays Francesco Patrizi, whose Latin Proclus belongs to Renaissance reception. It is not Proclus’s likeness, an image of the Elements, or a late-antique artifact.',
    articleRoute: {kind: 'philosopher', philosopherId: 'proclus'}, entityKind: 'philosopher', articleActionLabel: 'Read the full sourced Proclus article',
    wallPlaque: {type: 'reception-or-transmission-history', title: 'Proclus’s Elements and Francesco Patrizi', invitation: 'A portrait of Renaissance translator Francesco Patrizi opens the Elements’ demonstrative metaphysics and its transformed passage through Arabic adaptation, Latin misattribution, recognition, and print.', canonicalContexts: [{kind: 'philosopher', id: 'proclus'}]},
    resolution: 'Resolved: reconciled the record to the installed Patrizi portrait, separated translator from ancient author, and mapped the Elements’ demonstrative form and transformed Arabic, Latin, and Renaissance receptions.',
    lock: 'fnv1a64:ae693c11fe818a46',
  }),
  record({
    id: 'ficino-late-antique-revival', assetId: 'late-ficino-iamblichus-manuscript',
    displayName: 'Ficino and the Renaissance Reconstruction of Late Antiquity', shortTitle: 'Ficino Reconstructs Late Antiquity',
    workLabel: 'RENAISSANCE RECEPTION · IAMBLICHUS, PLOTINUS, AND TRANSLATION', dateLabel: 'Ficino’s Iamblichus translation preface · BML Strozzi 97, fol. 1r · 1491',
    question: 'When a tradition is revived through new manuscripts and translations, what exactly returns?',
    frontSubtitle: 'An illuminated preface to Ficino’s Latin Iamblichus makes Renaissance recovery visible as translation, dedication, canon-building, and philosophical interpretation.',
    lead: 'Biblioteca Medicea Laurenziana Strozzi 97, folio 1r, opens Ficino’s 1491 preface to his Latin translation of Iamblichus and is dedicated to Cardinal Giovanni de’ Medici.',
    keyIdeas: ['Translation revives a text by placing it inside a new conceptual and institutional world.', 'Ficino’s Platonism is neither identical to Plotinus nor merely decorative humanism.', 'Patronage and manuscript access shape which antiquity becomes recoverable.'],
    cautions: ['The 1491 manuscript witnesses Renaissance reception, not Iamblichus’s original text, appearance, or ritual practice.', 'Ficino’s Christian and genealogical framing actively interprets the authors he translates.'],
    sections: [
      {paragraph: 'The displayed page is Biblioteca Medicea Laurenziana Strozzi 97, folio 1r, an illuminated 1491 manuscript containing Ficino’s introduction or preface to his Latin translation of Iamblichus’s De mysteriis Aegyptiorum. The manuscript is dedicated to Cardinal Giovanni de’ Medici. Its decorated border, opening text, and patronal setting make translation a material and institutional act. It is not an ancient Iamblichus manuscript, evidence for Iamblichus’s ritual practice, or a transparent view of the late-antique work. It witnesses a Renaissance moment when manuscripts, patronage, and Latin presentation made selected Platonist texts available within a newly organized intellectual project.', sourceIds: ['ficino-iamblichus-commons', 'ficino-sep']},
      {paragraph: 'Ficino’s translations and exegesis were forms of cultural and philosophical reconstruction. He produced the first complete Greek-to-Latin translation of Plotinus and accompanied it with commentary, making choices about vocabulary, sequence, interpretive lineage, and compatibility with Christian commitments. Prefaces told readers why a work mattered and how its author belonged within a larger history of ancient wisdom. Such framing did not merely transport stable content. It selected a canon and supplied relations among Plato, Plotinus, Iamblichus, Porphyry, Proclus, and other figures whose own positions were neither identical nor equally easy to reconcile with Ficino’s theology.', sourceIds: ['ficino-sep']},
      {paragraph: 'In 1497 Ficino published a collection of translated late-antique texts that included Iamblichus, Proclus, Porphyry, and related authors. The project expanded Latin access while changing the conditions under which those works were read. Ritual and theological tensions could be qualified, lineages reorganized, and older arguments placed within prisca theologia, Ficino’s account of an ancient theology compatible in important ways with Christianity. The Strozzi manuscript therefore documents revival as selective interpretation rather than simple return. Renaissance Platonism depends on genuine encounters with recovered Greek texts, but what “returns” is shaped by translators, patrons, prefaces, available codices, religious commitments, and decisions about which late-antique voices form one tradition.', sourceIds: ['ficino-sep', 'ficino-iamblichus-commons']},
    ],
    visitorGuide: [
      {heading: 'A translation for a patron', items: [
        {label: 'Strozzi 97', description: 'The 1491 manuscript preserves Ficino’s preface to his Latin Iamblichus and is dedicated to Cardinal Giovanni de’ Medici.', sourceIds: ['ficino-iamblichus-commons']},
        {label: 'Material reconstruction', description: 'Illumination, dedication, preface, and Latin vocabulary place the late-antique text in a Renaissance institutional world.', sourceIds: ['ficino-iamblichus-commons', 'ficino-sep']},
      ]},
      {heading: 'Ficino’s late-antique canon', items: [
        {label: 'Plotinus in Latin', description: 'Ficino produced a complete Latin Plotinus with commentary, joining translation to sustained exegesis.', sourceIds: ['ficino-sep']},
        {label: 'The 1497 collection', description: 'His later collection brought Iamblichus, Proclus, Porphyry, and other Platonist materials together for Latin readers.', sourceIds: ['ficino-sep']},
      ]},
    ],
    sources: [
      {id: 'ficino-iamblichus-commons', label: 'Wikimedia Commons / Biblioteca Medicea Laurenziana: Ficino, De mysteriis Aegyptiorum, Strozzi 97, fol. 1r', url: 'https://commons.wikimedia.org/wiki/File:Ficino,_De_mysteriis_Aegyptiorum.jpg', kind: 'collection-record'},
      {id: 'ficino-sep', label: 'Stanford Encyclopedia of Philosophy: Marsilio Ficino', url: 'https://plato.stanford.edu/entries/ficino/', kind: 'academic-reference'},
    ],
    objectInterpretation: 'The 1491 Strozzi manuscript is Ficino’s Renaissance preface to a Latin Iamblichus translation. It documents later reconstruction, not Iamblichus’s original manuscript or ritual setting.',
    articleRoute: {kind: 'branch', branchId: 'neoplatonism'}, entityKind: 'branch', articleActionLabel: 'Read the full sourced Neoplatonism article',
    wallPlaque: {type: 'reception-or-transmission-history', title: 'Ficino Reconstructs Late Antiquity', invitation: 'A 1491 illuminated preface shows Ficino’s recovery of Iamblichus as an active Renaissance project of translation, patronage, Christian interpretation, and construction of a late-antique Platonist canon.', canonicalContexts: [{kind: 'branch', id: 'neoplatonism'}]},
    resolution: 'Resolved: verified the 1491 Strozzi manuscript, dedication, and reception status; expanded Ficino’s translation project without projecting it onto Iamblichus; and added claim-mapped object and scholarship sources.',
    lock: 'fnv1a64:917a6ded7a3ee191',
  }),
] as const satisfies readonly MuseumSupplementalExhibit[];

const supplementalLayout = (
  id: MuseumSupplementalExhibitId,
  parentExhibitId: 'neoplatonism' | 'porphyry' | 'augustine' | 'pseudo-dionysius' | 'proclus',
  zoneId: 'late-neoplatonic-systems' | 'late-christian-platonisms' | 'late-commentary-transmission',
  position: {x: number; z: number},
  rotationY: number,
  assetId: Parameters<typeof authorSupplementalLayout>[0]['assetId'],
  mediaWidth: number,
  mediaHeight: number,
  installationKind: 'late-antique-work' | 'late-antique-context' | 'late-antique-concept',
  accent: string,
) => authorSupplementalLayout({
  id,
  parentExhibitId,
  zoneId,
  position,
  rotationY,
  assetId,
  mediaWidth,
  mediaHeight,
  installationKind,
  accent,
  interactionRadius: 5.1,
});

export const LATE_ANTIQUITY_SUPPLEMENTAL_EXHIBIT_LAYOUTS = [
  supplementalLayout('porphyrian-tree-classification', 'porphyry', 'late-neoplatonic-systems', {x: 5.55, z: -10.45}, Math.PI, 'neoplatonic-porphyrian-tree', 2.55234375, 2.7, 'late-antique-concept', LATE_ANTIQUITY_PALETTE.purple),
  supplementalLayout('augustine-confessions-memory-time', 'augustine', 'late-christian-platonisms', {x: -5.55, z: 8.22}, Math.PI, 'late-augustine-confessions-manuscript', 2.025, 2.7, 'late-antique-work', LATE_ANTIQUITY_PALETTE.red),
  supplementalLayout('pseudo-dionysius-celestial-hierarchy', 'pseudo-dionysius', 'late-christian-platonisms', {x: 5.55, z: 8.22}, Math.PI, 'late-celestial-hierarchy-manuscript', 2.44265625, 2.7, 'late-antique-work', LATE_ANTIQUITY_PALETTE.gold),
  supplementalLayout('late-commentary-codex', 'neoplatonism', 'late-commentary-transmission', {x: -10.85, z: 18.6667}, Math.PI / 2, 'late-greek-aristotle-codex', 3.0467321867, 2.49, 'late-antique-context', LATE_ANTIQUITY_PALETTE.blue),
  supplementalLayout('boethius-philosophy-in-prison', 'neoplatonism', 'late-commentary-transmission', {x: 10.85, z: 18.6667}, -Math.PI / 2, 'late-boethius-consolation-manuscript', 1.9490625, 2.7, 'late-antique-context', LATE_ANTIQUITY_PALETTE.red),
  supplementalLayout('hypatia-alexandrian-teaching', 'neoplatonism', 'late-commentary-transmission', {x: -5.55, z: 10.45}, 0, 'late-hypatia-reception', 2.5002147239, 2.69, 'late-antique-context', LATE_ANTIQUITY_PALETTE.purple),
  supplementalLayout('aristotle-across-languages', 'neoplatonism', 'late-commentary-transmission', {x: 5.55, z: 10.45}, 0, 'late-arabic-aristotle', 3.6, 2.7, 'late-antique-context', LATE_ANTIQUITY_PALETTE.olive),
  supplementalLayout('proclus-elements-afterlife', 'proclus', 'late-commentary-transmission', {x: -5.55, z: 26.88}, Math.PI, 'late-proclus-elements-latin', 2.12203125, 2.7, 'late-antique-work', LATE_ANTIQUITY_PALETTE.blue),
  supplementalLayout('ficino-late-antique-revival', 'neoplatonism', 'late-commentary-transmission', {x: 5.55, z: 26.88}, Math.PI, 'late-ficino-iamblichus-manuscript', 1.79296875, 2.7, 'late-antique-context', LATE_ANTIQUITY_PALETTE.gold),
] as const satisfies readonly MuseumSupplementalExhibitLayout[];

export const getLateAntiquitySupplementalExhibit = (
  id: MuseumSupplementalExhibitId,
): MuseumSupplementalExhibit => {
  const recordValue = LATE_ANTIQUITY_SUPPLEMENTAL_EXHIBITS.find((item) => item.id === id);
  if (!recordValue) throw new Error(`Gallery 15 supplemental exhibit ${id} is missing.`);
  return recordValue;
};
