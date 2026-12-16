import type {
  MuseumCanonicalContextRef,
  MuseumSupplementalExhibit,
  MuseumSupplementalInterpretationSource,
} from './platoSupplementalExhibits';
import {getMuseumAsset} from './museumAssets';

type PlaqueType = NonNullable<MuseumSupplementalExhibit['wallPlaque']>['type'];
type Evidence = {
  plaqueTitle: string;
  plaqueType: PlaqueType;
  invitation: string;
  articleTitle: string;
  visualReading: string;
  claim: string;
  discussion?: string;
  prompt: string;
  resolution: string;
  leadOverride?: string;
};

const locks: Record<string, string> = {
  'russell-whitehead-principia': 'fnv1a64:e6717fb10c7729fc',
  'russell-logical-types': 'fnv1a64:7367af305510a1b0',
  'frege-sense-reference': 'fnv1a64:ea8bb26af47e70aa',
  'moore-principia-ethica': 'fnv1a64:bf7d9511b9e5f7f7',
  'moore-open-question': 'fnv1a64:f9a070b4c973a245',
  'moore-common-sense': 'fnv1a64:3e34a331563574aa',
  'moore-external-world': 'fnv1a64:d535d0aefdb9ca69',
  'moore-cambridge-practice': 'fnv1a64:e1a01783c5744804',
  'wittgenstein-tractatus': 'fnv1a64:6bd5dbde3b4bccac',
  'wittgenstein-tractatus-opening': 'fnv1a64:9e9324744231a024',
  'wittgenstein-truth-tables': 'fnv1a64:048f09f4388918d2',
  'wittgenstein-investigations': 'fnv1a64:ec5a6f940c840988',
  'wittgenstein-language-games': 'fnv1a64:b0cc6d425667e03d',
  'quine-two-dogmas': 'fnv1a64:53c3d4c5f30de5f6',
  'quine-ontology': 'fnv1a64:725c594e712cc982',
  'quine-word-object': 'fnv1a64:fe0943fc675da2ba',
  'quine-naturalized-epistemology': 'fnv1a64:d25ce46420977505',
  'carnap-tolerance': 'fnv1a64:b547f7abaec0178d',
  'anscombe-intention-why': 'fnv1a64:de51d1126a573aba',
  'anscombe-practical-knowledge': 'fnv1a64:a2f655a41a72285b',
  'anscombe-modern-moral-philosophy': 'fnv1a64:e4bfab2ca627f1a5',
  'anscombe-truman-degree': 'fnv1a64:276840f65ec45fbc',
  'anscombe-causality': 'fnv1a64:368e33d535945f64',
  'phenomenology-intentionality': 'fnv1a64:650ed1b18860bf52',
  'husserl-crisis-lifeworld': 'fnv1a64:19ca9f45f9ad6bb3',
  'husserl-epoche-reduction': 'fnv1a64:fd5450890cbfd055',
  'husserl-time-consciousness': 'fnv1a64:6f74f1be96a28c96',
  'heidegger-being-time': 'fnv1a64:fca752f869054977',
  'heidegger-being-with': 'fnv1a64:4e4565b475f801e2',
  'merleau-phenomenology-perception': 'fnv1a64:1b15cd86f47a68d6',
  'merleau-flesh-reversibility': 'fnv1a64:423eaf25b54c65da',
  'existentialism-kierkegaard-precursor': 'fnv1a64:da927ac1a58aecb0',
  'existentialism-facticity-freedom': 'fnv1a64:b2324fc06f81eb54',
  'beauvoir-ethics-ambiguity': 'fnv1a64:e36410deda250c56',
  'beauvoir-second-sex': 'fnv1a64:27551eee732600e6',
  'sartre-bad-faith': 'fnv1a64:1904227f3f1c8d6f',
  'sartre-existentialism-humanism': 'fnv1a64:0ce438620fc934f4',
  'camus-absurd-revolt': 'fnv1a64:01d7c52d3b1b1ac0',
  'camus-plague-solidarity': 'fnv1a64:0955e3bb2136edd2',
  'fanon-colonial-experience': 'fnv1a64:25b7d6242616dcbf',
  'levinas-ethics-before-ontology': 'fnv1a64:05933fcbbca75078',
  'levinas-saying-said': 'fnv1a64:a426b9880dece93c',
  'gadamer-truth-method': 'fnv1a64:582af0d2f881fd50',
  'gadamer-art-play-truth': 'fnv1a64:f697b8cdc0909800',
};

/** Walking order is deliberately identical to Galleries 20 and 21. */
const evidence: Record<string, Evidence> = {
  'russell-whitehead-principia': {
    plaqueTitle: 'Alfred North Whitehead', plaqueType: 'other', articleTitle: 'Bertrand Russell',
    invitation: 'An undated lifetime photograph restores Whitehead’s coauthorship without pretending to show the making or contents of Principia Mathematica.',
    visualReading: 'Whitehead sits alone in this portrait. Try to imagine the work that disappears from view when a collaboration is remembered through one face.',
    claim: 'Alfred North Whitehead and Bertrand Russell published the three volumes of Principia Mathematica between 1910 and 1913. One aim was to show exactly how much mathematics could be derived from logic and which assumptions the proofs needed.',
    discussion: 'Think about adding a second mark to a tally. What counts as one mark? How do you know that you have two different marks? A formal proof has to make even the most familiar steps available for inspection. The system in Principia is one disputed answer to that problem.',
    prompt: 'Try explaining one step of a calculation without using the word “obviously.” Which rule have you taken for granted?',
    resolution: 'reconciled the installed Whitehead portrait, Wellcome identifiers, missing maker/date, CC BY terms, joint authorship, and the absence of documentary evidence for collaboration.',
    leadOverride: 'Begin with something as simple as counting a pair of shoes. If you can explain what it means to be a pair, can you explain it without taking the number two for granted? Whitehead and Russell wanted to show just how much of mathematics could be built up using logic. Both names belong to the history of this project. The habit of calling the enterprise Russell’s alone can make the person in this portrait disappear from the story.',
  },
  'russell-logical-types': {
    plaqueTitle: 'Bertrand Russell at Caltech', plaqueType: 'other', articleTitle: 'Bertrand Russell',
    invitation: 'A 1929 press photograph identifies Russell years after Principia while leaving the theory of types and Whitehead’s coauthorship outside the frame.',
    visualReading: 'The hat and coat belong to a visit to Caltech, years after Russell and Whitehead published their work on the foundations of mathematics.',
    claim: 'Russell’s paradox motivates restrictions on self-membership and totality, while Principia’s type theory is more intricate than a single visual hierarchy; the notation often leaves types implicit rather than marking every expression with a type symbol.',
    discussion: 'The familiar puzzle about a barber who shaves everyone who does not shave themselves is an analogy. You can abandon the idea that such a barber exists. For a theory that promised a set for every condition, giving up the troublesome set means revising a rule at the heart of the theory.',
    prompt: 'Start with a list of books. Now make a list of such lists. What can appear on each one?',
    resolution: 'replaced the stale proposition-page reading with the actual 1929 UCLA/Los Angeles Times portrait and restored the distinction between identity evidence, formal claims, and joint authorship.',
    leadOverride: 'Try writing a catalogue of all the catalogues in a library that leave out their own titles. You come to the final entry and realise that you still have to decide whether to include the catalogue you are writing. Leave it out and it qualifies for inclusion. Put it in and you have broken your rule. The difficulty goes deeper than choosing a better filing system. It calls into question what you were entitled to collect together in the first place.',
  },
  'frege-sense-reference': {
    plaqueTitle: 'Phases of Venus', plaqueType: 'concept-argument-diagram-or-method', articleTitle: 'Gottlob Frege',
    invitation: 'A 2014 astronomical diagram shows Venus under changing illumination but is only a later cue for Frege’s Morning Star and Evening Star example.',
    visualReading: 'Find the thin crescent and the almost full disc. Both belong to the same planet. What a viewer sees depends on the angle of sunlight.',
    claim: 'Frege distinguishes an expression’s referent from its mode of presentation to explain how true identity statements can be informative. “Morning Star” and “Evening Star” present Venus differently; the planet’s phases are another phenomenon.',
    discussion: 'If you learned that a childhood friend had written your favourite book, you would discover something important. You knew the friend and you knew the author. What you lacked was the connection between two ways of picking out one person. A sense, for Frege, can be understood by more than one person.',
    prompt: 'Find the morning and evening appearances of Venus in the example. Why could you recognise one and fail to recognise the other?',
    resolution: 'identified the installed 2014 Venus diagram, removed the false essay-page interpretation, preserved its license, and separated astronomical appearance from Fregean semantics.',
    leadOverride: 'Imagine watching a point of light just before sunrise and another just after sunset. You have an excellent reason to call one the Morning Star and the other the Evening Star. Someone tells you that you have been watching Venus on both occasions. You have learned an astronomical fact even if you have used both names correctly all your life. The diagram shows the changing illumination of Venus. The two names pick out the planet, whatever its phase.',
  },
  'moore-principia-ethica': {
    plaqueTitle: 'Principia Ethica Title Page', plaqueType: 'work-or-text', articleTitle: 'G. E. Moore',
    invitation: 'A reproduced 1903 title page authenticates Moore’s book and publication date while offering no visual shortcut to its arguments.',
    visualReading: 'Compare the large type of the title with the smaller print below. Which words tell you what the book will try to do?',
    claim: 'Moore’s book develops the open-question argument. If somebody tells us everything about how a thing works and who likes it, can we still ask whether it is good?',
    discussion: 'Imagine a beautiful landscape that nobody will ever visit. Would the world be better with that landscape in it? Now allow someone to see it. Asking these questions separately lets you consider the value of the scene and the value of enjoying it. People can disagree about both.',
    prompt: 'Pick a thing you value. Try to define “good” without naming another good thing.',
    resolution: 'bounded the title-page reproduction, unknown copy provenance, rights rationale, 1903 publication witness, and the difference between object identity and philosophical argument.',
  },
  'moore-open-question': {
    plaqueTitle: 'Natural Facts and an Open Evaluative Question', plaqueType: 'concept-argument-diagram-or-method', articleTitle: 'G. E. Moore',
    invitation: 'A contemporary Museum illustration stages an evaluative question without claiming that an image can prove Moore’s non-naturalism.',
    visualReading: 'The list of things that can be measured is set beside a question about value. Would one more measurement answer it?',
    claim: 'Moore argues that for a proposed naturalistic definition of good it can remain intelligible to ask whether the defining property is good. That semantic pressure does not by itself settle every metaphysical reading of value.',
    discussion: 'A person might understand both words in a proposed definition and still doubt that they mean the same thing. Does that settle what properties exist? Critics can grant that the question feels open and deny that a new kind of property follows. There is a step here that needs defending.',
    prompt: 'Try “widely admired” as a definition of good. Would a vote settle the question?',
    resolution: 'retained the immutable repository derivative while marking unavailable prompt, model, version, date, raw output, and raw-output hash as unknown, and tightened the distinction among visual prompt, open-question reasoning, and contested metaphysical conclusions.',
  },
  'moore-common-sense': {
    plaqueTitle: 'Earth’s Western Hemisphere', plaqueType: 'historical-event-or-institutional-context', articleTitle: 'G. E. Moore',
    invitation: 'NASA’s 2002 Blue Marble composite presents Earth as shared context, not as a photograph Moore used or a theory-free deliverance of common sense.',
    visualReading: 'This apparently seamless view of the Earth combines satellite and map data. It took many observations to make one picture.',
    claim: 'Moore’s 1925 “A Defence of Common Sense” lists ordinary propositions, including that the Earth existed long before his body, as things he claims to know. The composite is a modern companion to that claim.',
    discussion: 'Sometimes everyday certainty protects a mistake. A belief can feel obvious because everybody you know repeats it. Moore still has to explain why some ordinary convictions deserve greater confidence than the premises of an argument against them.',
    prompt: 'Think of one thing you were sure of before you entered this room. What might persuade you to give it up?',
    resolution: 'reconciled the NASA composite, creators, data sources, government-work reuse, 2002 date, and its contextual rather than evidentiary relation to Moore.',
  },
  'moore-external-world': {
    plaqueTitle: 'Study of Hands', plaqueType: 'object-manuscript-site-or-archaeological-context', articleTitle: 'G. E. Moore',
    invitation: 'Dürer’s 1506 study makes hands visible while remaining unrelated to the hands Moore raised in his 1939 lecture.',
    visualReading: 'Pen, ink, white heightening, and posed hands belong to an artistic study associated with Christ among the Doctors, not to a philosophical demonstration.',
    claim: 'Moore’s performance begins from “Here is one hand” and “here is another” in arguing that at least two external objects exist. Whether that satisfies a skeptic remains contested.',
    discussion: 'Repeat the demonstration in poor light. Someone across the room may have good reason to doubt what they see. Would bringing them closer answer the skeptic who asks how either of you knows you are awake? The two doubts call for different replies.',
    prompt: 'Hold up a hand. Which part of the proof could someone watching you still doubt?',
    resolution: 'corrected the false Albertina holding to the Blasius Collection, retained missing accession and rights limits, and separated Dürer’s study from Moore’s lecture.',
  },
  'moore-cambridge-practice': {
    plaqueTitle: 'Cambridge Moral Sciences Club, c. 1913', plaqueType: 'paired-or-grouped-historical-figures', articleTitle: 'G. E. Moore',
    invitation: 'An anonymous group photograph places Moore and Russell within a philosophical institution but records no particular argument or exchange.',
    visualReading: 'Look for Moore in the second row, third from the right. Russell is in front. A group portrait leaves their arguments to the imagination.',
    claim: 'The Moral Sciences Club formed part of Cambridge’s culture of papers and discussion in which Moore worked. The formal pose in this photograph gives little hint of how lively a meeting could be.',
    discussion: 'Who gets to interrupt a speaker, and who gets heard when they do? A room for free discussion can also be difficult to enter. Class, gender and access to education shaped these encounters. Sharing a table left plenty of room for Moore, Russell and Wittgenstein to disagree.',
    prompt: 'Pick two people in the photograph. What would a record of their disagreement tell you that their places in the group cannot?',
    resolution: 'kept the reported sitter identifications and c. 1913 date while disclosing anonymous authorship, indirect publication provenance, and absent holding/accession.',
  },
  'wittgenstein-tractatus': {
    plaqueTitle: 'Tractatus Title Page, 1922', plaqueType: 'work-or-text', articleTitle: 'Ludwig Wittgenstein',
    invitation: 'The first English-language edition’s title page establishes an edition and translation context, not the book’s arguments or later reception.',
    visualReading: 'Find both languages in the title and the names of the publishers. The argument begins over the page.',
    claim: 'The Tractatus organizes numbered propositions around world, fact, picture, truth-function, logic, and the limits of meaningful saying. C. K. Ogden’s English translation mediates this edition.',
    discussion: 'Try placing two coins on a table to represent two people standing in a queue. A coin can stand for either person. Once you assign the roles, reversing their order tells a different story. What has to stay the same between the arrangement on the table and the queue?',
    prompt: 'Describe two objects in this room. Now say something false about their positions. How could you tell?',
    resolution: 'specified the edition and translator, retained unresolved copy provenance and title-layout rights basis, and separated bibliographic evidence from doctrine and reception.',
  },
  'wittgenstein-tractatus-opening': {
    plaqueTitle: 'Opening Proposition Page of the Tractatus', plaqueType: 'work-or-text', articleTitle: 'Ludwig Wittgenstein',
    invitation: 'A bilingual 1922 page makes the opening propositions and early translation visible while remaining a mediated edition rather than an autograph.',
    visualReading: 'The German runs alongside C. K. Ogden’s English. Notice how the numbering keeps a remark next to the claim it develops.',
    claim: 'The opening moves from the world as what is the case to facts and states of affairs. Its numbered structure suggests dependencies but does not make every later proposition a simple deduction from the first.',
    discussion: 'Take the objects in a room and rearrange them. A complete list of the objects might stay exactly the same. Which sentences would you have to change to tell someone what had happened?',
    prompt: 'Read the numbers down the page before the words. Where does the author pause to explain an earlier remark?',
    resolution: 'identified the exact bilingual opening page, named Ogden, disclosed copy provenance limits, and bounded claims about structure, translation, and argument.',
  },
  'wittgenstein-truth-tables': {
    plaqueTitle: 'Modern Truth-Table Schema', plaqueType: 'concept-argument-diagram-or-method', articleTitle: 'Ludwig Wittgenstein',
    invitation: 'AlessandroDiCaro’s 2005 teaching schema clarifies combinations of truth values but is not a drawing or manuscript by Wittgenstein.',
    visualReading: 'Each row of this modern diagram lets you test one possible combination of truth values.',
    claim: 'Suppose you know whether two simple statements are true. Could you use that information alone to settle the truth of a longer sentence built from both of them?',
    discussion: 'Try the sentence “The door is open and the light is on.” List the four combinations in which the two parts could be true or false. Now replace “and” with “or,” allowing both possibilities together. Which rows change? The table lets you inspect every case without waiting for anyone to touch a switch.',
    prompt: 'Cover the last column. Predict each result, then check it against the row.',
    resolution: 'retained the modern diagram’s maker and dedication, removed any primary-object implication, and bounded its role within the larger Tractarian project.',
  },
  'wittgenstein-investigations': {
    plaqueTitle: 'Wittgenstein’s House at Skjolden', plaqueType: 'object-manuscript-site-or-archaeological-context', articleTitle: 'Ludwig Wittgenstein',
    invitation: 'A 2022 landscape photograph records the reconstructed Skjolden house and site, providing bounded biographical context for the later work.',
    visualReading: 'The house is a dark speck between the steep hillside and the water. A boat gives a sense of the distance.',
    claim: 'You can learn the name of every piece on a chessboard and still have no idea how to play. Knowing that a piece is called the king leaves open what counts as a threat to it and why that matters to the other players.',
    discussion: 'Imagine a builder pointing at a stone. A newcomer might copy the gesture, repeat the word, or carry the stone over. What would count as understanding the request? The next move can tell us more about the role of an expression than a second definition.',
    prompt: 'Say “stone” as a warning, a request and an answer. What has to change around the word?',
    resolution: 'reconciled the stale object account with the actual Skjolden landscape, reconstruction status, 2022 authorship and license; directly sourced the Augustine and language-picture claim to Philosophical Investigations §1; and bounded biographical inference.',
    leadOverride: 'Imagine learning the word “house” by following a pointing finger towards the building above the fjord. How do you know that the person pointing means the building, its colour or its distance from the water? The opening of Philosophical Investigations takes up a passage from Augustine about learning words. Wittgenstein asks us to look at the circumstances in which learning a name actually works. The house in the photograph is a reconstruction of the place where he worked in Norway.',
  },
  'wittgenstein-language-games': {
    plaqueTitle: 'Tools, Games, Builders, and Changing Uses', plaqueType: 'concept-argument-diagram-or-method', articleTitle: 'Ludwig Wittgenstein',
    invitation: 'A contemporary Museum collage gathers recurring examples while declaring itself an interpretation rather than Wittgenstein’s diagram.',
    visualReading: 'Toolbox, chess arrangements, builders, and blocks juxtapose activities without claiming that one visual grammar unifies every language-game.',
    claim: 'Philosophical Investigations §§2 and 23 develop builders and a plurality of language-games; later rule-following discussions resist a private interpretation fixing every application in advance.',
    discussion: 'A child can learn the word “check” in a game by watching what other players do after somebody says it. The same sound in a restaurant calls for a very different response. Being able to go on appropriately is part of what there is to learn.',
    prompt: 'Point to a chess piece. What else would a newcomer need to know to make a move?',
    resolution: 'preserved internal-image disclosure, mapped the builders and language-game claims to texts, and qualified the image’s synthesis and later social reception.',
  },
  'quine-two-dogmas': {
    plaqueTitle: 'A Revisable Web under Observational Pressure', plaqueType: 'concept-argument-diagram-or-method', articleTitle: 'W. V. O. Quine',
    invitation: 'A contemporary network image interprets Quine’s web metaphor without claiming to be his diagram or to rank every belief equally.',
    visualReading: 'Try following a path from one edge of the web to the other. Which connections give you another way round?',
    claim: '“Two Dogmas of Empiricism” challenges accounts of analyticity and reductionism and describes statements facing experience as a corporate body. Revisions differ in cost and centrality.',
    discussion: 'Suppose a telescope shows a planet somewhere unexpected. You might check the clock, inspect the lens, recalculate the orbit or revise a law of motion. Each response puts a different assumption in question. Deciding which change is most reasonable takes more than a report of the surprising position.',
    prompt: 'Choose one strand. Where else would the web move if you pulled it?',
    resolution: 'kept the image explicitly interpretive, tied claims to the 1951 essay, and bounded strong conclusions about holism, logic, and equal revisability.',
  },
  'quine-ontology': {
    plaqueTitle: 'Arbor Porphyrii, 1730', plaqueType: 'reception-or-transmission-history', articleTitle: 'W. V. O. Quine',
    invitation: 'A historical classification tree serves as a foil for Quine’s criterion of commitment rather than as his ontology or notation.',
    visualReading: 'Latin labels branch from general to specific categories in an inherited Porphyrian form; the diagram predates Quine by two centuries.',
    claim: 'In “On What There Is,” Quine links ontological commitment to the values variables must take for a regimented theory to be true. The criterion applies to theories and formal paraphrases, not simply to pictured branches or nouns.',
    discussion: 'Put the sentence “The average visitor stays an hour” beside “One visitor stayed an hour.” Only the second asks you to find an individual who stayed that long. A familiar noun phrase can conceal a calculation. Different ways of rewriting a sentence can bring very different commitments into view.',
    prompt: 'Try rewriting “There are no unicorns.” Does denying their existence require a unicorn to talk about?',
    resolution: 'reconciled the historical diagram, name forms, unknown copy custody, public-domain basis, and its foil rather than primary-evidence role.',
  },
  'quine-word-object': {
    plaqueTitle: 'Young Hare', plaqueType: 'object-manuscript-site-or-archaeological-context', articleTitle: 'W. V. O. Quine',
    invitation: 'Dürer’s 1502 watercolor supplies a hare as visual cue while remaining unrelated to Quine’s radical-translation thought experiment.',
    visualReading: 'Follow the shadow under the hare. Where would you point if you wanted someone to look at the animal and leave the shadow out?',
    claim: 'Word and Object’s “gavagai” scenario asks what behavioral evidence can determine among rival translations. Alternatives are structured theoretical choices, not merely interchangeable synonyms.',
    discussion: 'The next day the animal returns. If you ask whether it is the same one, you already need a translation for “same.” The answer may support different readings of both words together. Real conversations also involve trust, authority and shared history, much of which the imagined encounter deliberately leaves out.',
    prompt: 'Imagine pointing to the animal. How would you show that you meant the whole animal?',
    resolution: 'added the Albertina object record and provenance while sharply separating the artwork from gavagai, fieldwork, actual languages, and settled synonymy.',
  },
  'quine-naturalized-epistemology': {
    plaqueTitle: 'Laboratory of Experimental Psychology, 1896', plaqueType: 'historical-event-or-institutional-context', articleTitle: 'W. V. O. Quine',
    invitation: 'An 1896 laboratory photograph visualizes an earlier empirical setting without depicting Quine, his laboratory, or one required method.',
    visualReading: 'Tables, apparatus, room arrangement, and a posed working environment show material experimentation while leaving procedures, subjects, results, and institution unidentified.',
    claim: 'Quine’s 1969 “Epistemology Naturalized” proposes studying how sensory input leads to theory within empirical science. Whether and how normativity survives that relocation remains disputed.',
    discussion: 'Imagine finding that people change their minds more readily when they hear a confident voice. That discovery tells us something about the formation of belief. Should confidence persuade us? A critic can accept every result of the experiment and still ask for a reason to trust that way of reaching a conclusion.',
    prompt: 'Picture a researcher counting correct answers. Who decides what counts as correct?',
    resolution: 'retained the 1896 periodical witness and reuse basis, disclosed missing photographer/custody, and bounded the relation between laboratory imagery and naturalized epistemology.',
  },
  'carnap-tolerance': {
    plaqueTitle: 'Logical Positivists Collage', plaqueType: 'paired-or-grouped-historical-figures', articleTitle: 'Rudolf Carnap',
    invitation: 'A 2025 collage gathers Schlick, Neurath, Hahn, and Ayer while making Carnap’s absence and the group’s heterogeneity explicit.',
    visualReading: 'Four reused portraits share one modern grid, creating visual unity that no historical sitting or single doctrine supplied.',
    claim: 'Carnap formulates the principle of tolerance in Logical Syntax of Language §17: linguistic frameworks are adopted and evaluated through proposals and consequences rather than one uniquely correct logical language.',
    discussion: 'Think of two maps of a city. One preserves distances and another makes train connections easy to follow. Choosing between them depends on what you want to do. Once you have chosen, you can still make a mistake about which stops are connected. Tolerance leaves room for such mistakes.',
    prompt: 'Give the same task to two people who keep different kinds of records. Which rules would make their answers easier to compare?',
    resolution: 'identified the collage and its license, preserved Carnap’s deliberate absence, corrected Ayer’s status, and located tolerance in the appropriate primary text.',
  },
  'anscombe-intention-why': {
    plaqueTitle: 'One Action under Widening Descriptions', plaqueType: 'concept-argument-diagram-or-method', articleTitle: 'Elizabeth Anscombe',
    invitation: 'A Museum cutaway interprets Anscombe’s pump example without deciding which distant consequences belong to the agent’s intention.',
    visualReading: 'The arrows let your eye travel from a moving hand to the garden. At which step would you need to know more about the person at the pump?',
    claim: 'In Intention, the question “Why?” can reveal reasons and descriptions under which an action is intentional. One bodily movement may fall under several descriptions without every consequence being intended.',
    discussion: 'Suppose the person at the pump knows that the tank is filling but has no idea that water is spilling onto a neighbour’s floor. What could they tell you without going to look? Now let the neighbour call out a warning. The next turn of the handle raises a different question.',
    prompt: 'Start at the moving hand. Ask “Why?” at each step from the handle to the water.',
    resolution: 'retained explicit generated-image status, tied the chain to Intention’s sections, and prevented foreseen or remote consequences from becoming automatically intended.',
  },
  'anscombe-practical-knowledge': {
    plaqueTitle: 'Hand Water Pump on Third Avenue, 1898', plaqueType: 'historical-event-or-institutional-context', articleTitle: 'Elizabeth Anscombe',
    invitation: 'James Reuel Smith’s Bronx street photograph supplies a real pump while predating Anscombe and remaining unrelated to her example.',
    visualReading: 'Pump, fence, roadway, and urban surroundings establish a material apparatus and place, but no person is shown operating it and no intention can be inferred.',
    claim: 'Anscombe describes practical knowledge as knowledge in acting, not ordinarily reached by observing oneself as a spectator. “Without observation” does not make action infallible or guarantee success.',
    discussion: 'Imagine writing a shopping list while the ink runs out. You can answer a question about what you are writing and still be surprised by a blank page. Does the failed inscription show that you were guessing about your own action? Looking down helps you locate the failure.',
    prompt: 'Think of a time you knew what you were writing before looking down at the paper.',
    resolution: 'bounded the historical photograph, incomplete direct repository record, CC0 release, and the distinction between a real pump and practical knowledge in Anscombe’s example.',
  },
  'anscombe-modern-moral-philosophy': {
    plaqueTitle: 'Seven Virtues, about 1450', plaqueType: 'reception-or-transmission-history', articleTitle: 'Elizabeth Anscombe',
    invitation: 'Pesellino and Workshop’s cassone panel offers a historical virtue vocabulary without turning Anscombe’s 1958 polemic into a medieval program.',
    visualReading: 'Seven personifications and named exemplars extend across a gold-ground panel designed for a cassone; arrangement and iconography belong to a Renaissance social setting.',
    claim: '“Modern Moral Philosophy” calls for adequate moral psychology, attacks consequentialist permission, and questions a law-like moral “ought.” It helped motivate later virtue-ethics reception without supplying one complete replacement theory.',
    discussion: 'Think of two people who break the same promise. One simply forgets. The other stays with an injured neighbour. You can name the broken promise immediately, but deciding how to describe each act requires attention to circumstances, reasons and character. A rule by itself leaves that work to do.',
    prompt: 'Choose a virtue on the panel. What would you have to know about an action before calling it courageous?',
    resolution: 'corrected attribution and date, added BMA accession and provenance, and separated the Renaissance object from Anscombe’s essay and later virtue-ethics revival.',
  },
  'anscombe-truman-degree': {
    plaqueTitle: 'Harry S. Truman at His White House Desk', plaqueType: 'other', articleTitle: 'Elizabeth Anscombe',
    invitation: 'A 1946 official portrait identifies the officeholder Anscombe opposed while showing neither her 1956 protest nor the bombings and their victims.',
    visualReading: 'Truman sits at the Oval Office desk with pen in hand; the composed portrait conveys office and authority but no policy deliberation, ceremony, protest, or wartime event.',
    claim: 'Anscombe opposed Oxford’s 1956 honorary degree and later published “Mr Truman’s Degree,” arguing against intentionally killing noncombatants. What did it mean for a university to offer public praise to this particular person?',
    discussion: 'A university has to choose whom it wants to honour. That choice raises a question even for people who disagree about the available wartime alternatives. What would the ceremony ask those present to celebrate? Keep the civilians killed and injured in Hiroshima and Nagasaki in view as you consider the dispute.',
    prompt: 'Whose experience is absent from this portrait? Consider the honour from the standpoint of a survivor.',
    resolution: 'supplied the Truman accession and exact institutional rights caution, distinguished portrait/protest/pamphlet dates, and kept victims and contested history outside a heroic portrait frame.',
  },
  'anscombe-causality': {
    plaqueTitle: 'Newton’s Cradle in Motion', plaqueType: 'concept-argument-diagram-or-method', articleTitle: 'Elizabeth Anscombe',
    invitation: 'A 2018 mechanics photograph offers a deliberately limited foil for Anscombe’s rejection of necessary determination as the essence of causation.',
    visualReading: 'Aligned spheres and one displaced ball present a controlled transfer whose apparent regularity can hide friction, setup, interference, and idealization.',
    claim: 'In “Causality and Determination,” Anscombe separates causation from determinism and begins with production verbs and singular causal processes rather than one universal-law template.',
    discussion: 'Imagine a gust of wind knocking a book off a ledge. A second book further back may stay put. To explain what happened to the first book you can point to the gust, the position of the book and the absence of a support. Would you also need a law covering every gust that ever blows?',
    prompt: 'Watch one ball strike the next. What can you see happen on just one occasion?',
    resolution: 'kept creator and license explicit, treated the cradle as a potentially misleading foil, and bounded claims about determinism, mechanisms, and theoretical completeness.',
  },
  'phenomenology-intentionality': {
    plaqueTitle: 'Intentionality: Object, Profile, and Horizon', plaqueType: 'concept-argument-diagram-or-method', articleTitle: 'Phenomenology',
    invitation: 'A contemporary Museum collage interprets profiles and horizons without claiming to be a historical Husserl diagram or an inner picture of consciousness.',
    visualReading: 'Overlapping views of an ordinary object make partial appearance and anticipated sides visible through a designed composite rather than a documentary scene.',
    claim: 'Phenomenological intentionality names directedness toward objects in differing modes of givenness; it is not primarily an intention to act. Husserl develops the correlation across Logical Investigations and Ideas I.',
    discussion: 'You can remember a locked door, expect it to open, or wonder whether it exists. In each case the experience is about something. That alone leaves open whether there really is a door.',
    prompt: 'Pick something out of sight. What happens to your experience of it when you turn around?',
    resolution: 'preserved the image’s interpretive status, distinguished directedness from action-intention and inner imagery, and bounded Husserl’s role within the broader branch.',
  },
  'husserl-crisis-lifeworld': {
    plaqueTitle: 'Street Paver', plaqueType: 'historical-event-or-institutional-context', articleTitle: 'Husserl',
    invitation: 'Atget’s 1899–1900 street photograph makes embodied labor and an inherited city visible without becoming evidence from Husserl’s Crisis.',
    visualReading: 'Body, paving stones, tools, street, and camera position show work in progress; the frame withholds the worker’s name, conditions, voice, and wider infrastructure.',
    claim: 'The Crisis examines how scientific idealization presupposes a historically sedimented lifeworld. Parts I–II appeared in 1936, with further materials published posthumously in 1954.',
    discussion: 'A map can give a distance in metres. Someone crossing that street with a child may measure the same distance in gaps between passing cars. Both can be exact about different things.',
    prompt: 'Look at the paving stones. How does the street change when you need to cross it in a hurry?',
    resolution: 'added the Met object, print process and accession, kept exposure/print/publication dates distinct, and bounded the image’s relation to lifeworld and contested European vocation.',
  },
  'husserl-epoche-reduction': {
    plaqueTitle: 'Edmund Husserl, c. 1900', plaqueType: 'other', articleTitle: 'Husserl',
    invitation: 'An incompletely provenanced lifetime portrait identifies Husserl but cannot show the epoché, reduction, or their changing formulations.',
    visualReading: 'Imagine turning from the appearance of the man in the photograph to the way you recognise a face at all.',
    claim: 'Ideas I §§31–33 and 56–62 distinguish bracketing the natural attitude from phenomenological reduction. Epoché and reduction are related operations, not interchangeable slogans or denial of the world.',
    discussion: 'You can take the straightness of a frame for granted while asking how its edges appear to converge from where you stand. That shift of attention leaves the frame where it was.',
    prompt: 'Look at the frame around the portrait. Describe how it appears from an angle.',
    resolution: 'retained approximate identity/date while disclosing absent maker, repository, accession and rights chain, and kept portrait evidence separate from method.',
  },
  'husserl-time-consciousness': {
    plaqueTitle: 'Beethoven Op. 101 Manuscript Sketch', plaqueType: 'work-or-text', articleTitle: 'Husserl',
    invitation: 'Beethoven’s 1816 sketch supplies a material musical sequence while predating Husserl and remaining unrelated to his lectures.',
    visualReading: 'The crossed-out notes record a change of mind. Can you follow the passage of time on the page in the same way that you hear it in a phrase?',
    claim: 'Husserl’s 1905 lectures distinguish primal impression, retention, and protention in temporal experience; retention is not ordinary recollection, and protention is not explicit prediction.',
    discussion: 'Try tapping a rhythm and stopping one beat early. The silence has a place in the rhythm because of the beats you have just heard and the one you were expecting.',
    prompt: 'Follow the six bells beside the manuscript. At which instant can you tell that a note is missing?',
    resolution: 'supplied the LOC locator and manuscript status, separated 1816 composition from Husserl’s 1905 lectures, and clarified retention/protention limits.',
  },
  'heidegger-being-time': {
    plaqueTitle: 'Equipment, Breakdown, and Being-in-the-World', plaqueType: 'concept-argument-diagram-or-method', articleTitle: 'Heidegger',
    invitation: 'A contemporary workshop collage interprets equipmental involvement without claiming to be historical evidence or a moral defense of Heidegger.',
    visualReading: 'Tools, workbench, hand, task, and interruption compress a network of use into one designed image; no single pictured tool carries an ontology by itself.',
    claim: 'Being and Time §§15–18 analyzes equipment and worldhood, while thrownness, projection, anxiety, and temporality develop elsewhere in the unfinished 1927 project.',
    discussion: 'A broken handle can bring a whole routine to a halt. What comes into view with the interruption is the work that needed doing and the people who were counting on it.',
    prompt: 'Choose a tool. What else must already be in place for that tool to be useful?',
    resolution: 'retained generated-image disclosure, mapped equipment claims to the text, corrected the unfinished-project context, and preserved explicit political and ethical limits.',
  },
  'heidegger-being-with': {
    plaqueTitle: 'Street Scene, Crowd Walking, 1923', plaqueType: 'historical-event-or-institutional-context', articleTitle: 'Heidegger',
    invitation: 'A Harris & Ewing street photograph records people sharing a route but does not picture Mitsein or diagnose anyone as “the they.”',
    visualReading: 'A large crowd, trees, clothing, and direction of movement establish a public street moment while leaving identities, purposes, relationships, and experience unknown.',
    claim: 'Being and Time §§26–27 treats being-with as an ontological structure of a shared world and das Man as ordinary impersonal norms, not simply a visible crowd or moral insult.',
    discussion: 'A queue can survive the departure of every person who formed it. New arrivals find the end, take a place and help the next person work out where to stand.',
    prompt: 'Find one way the street directs the crowd without anyone having to give an order.',
    resolution: 'added exact LOC identifiers, bounded reuse language, and prevented a real crowd from becoming visual proof of an ontological or political category.',
  },
  'merleau-phenomenology-perception': {
    plaqueTitle: 'The Body Opens a Field of Perception', plaqueType: 'concept-argument-diagram-or-method', articleTitle: 'Maurice Merleau-Ponty',
    invitation: 'A Museum illustration presents bodily orientation as an interpretive field without claiming to reproduce Merleau-Ponty’s cases or clinical evidence.',
    visualReading: 'Body, reachable objects, paths, and changing depth organize a practical field; composition turns philosophical relations into a contemporary visual metaphor.',
    claim: 'Phenomenology of Perception, published in 1945, develops the body schema as a pre-reflective practical organization of movement and space, drawing critically on Gestalt psychology and neurology.',
    discussion: 'The same flight of stairs can offer a shortcut or block the way altogether. Whose body, habits and circumstances did you have in mind when you first described it?',
    prompt: 'Notice how you judge whether you can reach something before you stretch out a hand.',
    resolution: 'preserved interpretive-image disclosure, anchored body-schema claims to the 1945 work, and retained disability, clinical-evidence, and later-reception cautions.',
  },
  'merleau-flesh-reversibility': {
    plaqueTitle: 'The Cathedral', plaqueType: 'object-manuscript-site-or-archaeological-context', articleTitle: 'Maurice Merleau-Ponty',
    invitation: 'Rodin’s two right hands make near-touch visually available while remaining an earlier sculpture, not a diagram of flesh or reversibility.',
    visualReading: 'The hands approach with fingertips nearly touching; orientation, bronze surface, scale, lighting, and camera angle shape an encounter with a three-dimensional object.',
    claim: 'Merleau-Ponty’s later ontology of flesh and reversibility uses touching/touched to resist a simple split between subject and object while preserving divergence rather than perfect coincidence.',
    discussion: 'At the moment you change your attention from one hand to the other, can you hold both experiences equally clearly? The gap matters as much as the possibility of exchanging roles.',
    prompt: 'Touch one hand with the other. Let the hand that was touched take the lead.',
    resolution: 'replaced the generic Rodin Museum credit with PMA accession, foundry and bequest data, retained the photographer’s license, and bounded philosophical analogy.',
  },
  'existentialism-kierkegaard-precursor': {
    plaqueTitle: 'Morning View of Østerbro, 1836', plaqueType: 'object-manuscript-site-or-archaeological-context', articleTitle: 'Kierkegaard',
    invitation: 'Købke’s Copenhagen street painting supplies Kierkegaard’s period and city while remaining neither his portrait nor an illustration of anxiety.',
    visualReading: 'Road, lake, walkers, workers, cattle, houses, morning light, and large sky compose an everyday urban edge through artistic selection rather than documentary capture.',
    claim: 'Kierkegaard’s analyses of choice, anxiety, despair, faith, and subjective existence precede twentieth-century existentialism but should not be absorbed into a later uniform school.',
    discussion: 'Think of an invitation you are free to refuse. You might feel anxious even if nobody threatens you. The possibility of deciding for yourself can be part of what unsettles you.',
    prompt: 'Imagine arriving at a familiar corner just after making an important decision. What looks different?',
    resolution: 'added the authoritative SMK object page, medium, inventory and reuse status, and bounded both biographical presence and precursor genealogy.',
  },
  'existentialism-facticity-freedom': {
    plaqueTitle: 'Situated Freedom', plaqueType: 'concept-argument-diagram-or-method', articleTitle: 'Existentialism',
    invitation: 'A contemporary Museum image stages constrained possibility without turning facticity and freedom into a single diagram accepted by all existentialists.',
    visualReading: 'Body, barriers, paths, inherited setting, and open choices form a designed tension between condition and action rather than a measured social situation.',
    claim: 'Existentialist accounts reject freedom as creation from nothing: projects begin amid bodies, histories, institutions, relationships, and consequences. Thinkers disagree about ontology, ethics, politics, and oppression.',
    discussion: 'There is a difference between asking how someone can respond to an injustice and holding them responsible for the conditions imposed on them. Who has the power to change those conditions?',
    prompt: 'Take one path through the scene. Which of its obstacles could you move alone?',
    resolution: 'kept the image interpretive, made plural existentialist disagreement explicit, and bounded visual claims about constraint, agency, responsibility, and oppression.',
  },
  'beauvoir-ethics-ambiguity': {
    plaqueTitle: 'Eshkol Welcoming Beauvoir in Tel Aviv', plaqueType: 'paired-or-grouped-historical-figures', articleTitle: 'Simone de Beauvoir',
    invitation: 'Fritz Cohen’s 1967 press photograph records a diplomatic welcome, not Beauvoir lecturing or enacting The Ethics of Ambiguity.',
    visualReading: 'Look at the two hands in the centre. How much can we tell about the meeting from a single gesture?',
    claim: 'The Ethics of Ambiguity joins freedom to situated responsibility and the freedom of others. How much freedom do we leave other people when we enlist them in our plans?',
    discussion: 'Two people can have permission to speak while only one can afford to face the consequences. What would have to change before an invitation to speak became a real opportunity for both?',
    prompt: 'Look at the handshake. Which freedoms could two people promise to protect for one another?',
    resolution: 'corrected the false speaking description to the Eshkol welcome, supplied GPO setting and identifier, and separated diplomatic context from ethical proof.',
    leadOverride: 'A handshake may look like an exchange between equals. The two people involved can have very different powers to decide what happens next. Beauvoir asks what it takes for someone else to have a future they can shape. Her book The Ethics of Ambiguity appeared two decades before this meeting. It asks what we owe one another when our own projects depend on the opportunities available to other people.',
  },
  'beauvoir-second-sex': {
    plaqueTitle: 'French Women’s Suffrage Poster, 1924', plaqueType: 'historical-event-or-institutional-context', articleTitle: 'Simone de Beauvoir',
    invitation: 'A 1924 suffrage poster documents organized political advocacy before The Second Sex without becoming evidence for Beauvoir’s authorship or every woman’s experience.',
    visualReading: 'Typography, figure, appeal, and organizational authorship frame a public campaign object; the poster’s rhetoric selects an audience and compresses political disagreement.',
    claim: 'The Second Sex analyzes woman as historically produced “Other” across biology, psychoanalysis, material history, myth, and lived experience. Its reach and exclusions have generated extensive feminist criticism and revision.',
    discussion: 'A right can be written into law while the time, money and independence needed to exercise it remain unequally distributed. Ask which freedoms the demand for a vote might make possible.',
    prompt: 'Who is the poster speaking to? Who could make the change it calls for?',
    resolution: 'added the Archives nationales identifier and organizational authorship, preserved CC0 status, and separated suffrage history from Beauvoir’s book and its critical reception.',
  },
  'sartre-bad-faith': {
    plaqueTitle: 'The Look and Bad Faith', plaqueType: 'concept-argument-diagram-or-method', articleTitle: 'Jean-Paul Sartre',
    invitation: 'A contemporary Museum scene interprets self-presentation and another’s look without reducing bad faith to lying or one theatrical gesture.',
    visualReading: 'Mirror, role, observer, posture, and divided setting stage tensions between being-for-itself and being-for-others through curatorial symbolism.',
    claim: 'Being and Nothingness describes bad faith as a motivated instability between facticity and transcendence, while the look discloses oneself as appearing in another’s world. Neither concept is a clinical diagnosis.',
    discussion: 'Someone who depends on a wage may have little room to vary a performance. How much would you have to learn about this person before you could judge what the role means to them?',
    prompt: 'Describe the waiter twice, first as a customer might, then as a colleague might.',
    resolution: 'retained explicit generated-image status, sourced the conceptual distinctions, and bounded motive-reading, diagnosis, theatricality, and later reception.',
  },
  'sartre-existentialism-humanism': {
    plaqueTitle: 'Jean-Paul Sartre at the ENS, c. 1924', plaqueType: 'other', articleTitle: 'Jean-Paul Sartre',
    invitation: 'A student portrait identifies Sartre two decades before his 1945 lecture without making future existential commitments visible in his face.',
    visualReading: 'Sartre sat for this student portrait long before he spoke to a public audience about the choices that shape a life.',
    claim: '“Existentialism Is a Humanism” was delivered in 1945 and published in 1946 as a public defense centered on existence preceding essence, choice, responsibility, and situation. It does not exhaust Sartre’s philosophy.',
    discussion: 'A decision often gives other people a picture of what you think is worth doing. Whether you want to set an example can be a different question.',
    prompt: 'Try defending a choice by saying that anyone in your position could have done the same. What does that commit you to?',
    resolution: 'supplied the ENS identifier and CC0 record, retained approximate date and unknown maker, and separated student identity from the later public lecture and mature corpus.',
  },
  'camus-absurd-revolt': {
    plaqueTitle: 'Sisyphus, 1920', plaqueType: 'reception-or-transmission-history', articleTitle: 'Albert Camus',
    invitation: 'Franz von Stuck paints Sisyphus under the weight of the stone. In the moving relief beside him, watch the moment that caught Albert Camus’s eye. The stone has gone.',
    visualReading: 'Von Stuck fills the frame with a bent back and a boulder. Where would you put the man on the slope of the moving relief?',
    claim: 'The Myth of Sisyphus frames the absurd as confrontation between human demand and an indifferent world, rejects suicide as resolution, and concludes with lucid persistence and revolt.',
    prompt: 'Follow the stone on one turn and the man on the next. When do they move at different speeds?',
    resolution: 'identified the original moving relief alongside the 1920 painting, retained the separate comparison credit and distinguished Camus’s reading of the descent.',
  },
  'camus-plague-solidarity': {
    plaqueTitle: 'Oran Harbour, April 1943', plaqueType: 'historical-event-or-institutional-context', articleTitle: 'Albert Camus',
    invitation: 'A wartime view records the real colonial city Camus transformed into fiction while depicting neither plague, solidarity, nor the novel’s characters.',
    visualReading: 'Port, ships, tanks, warehouses, city, and broad shoreline show wartime infrastructure through a distant view; people and colonial relations are largely unreadable at this scale.',
    claim: 'The Plague uses epidemic, separation, routine, testimony, and collective action to explore solidarity without guaranteeing purity or victory. Its fictional Oran belongs to French colonial Algeria.',
    discussion: 'Ask whose daily work keeps a city alive during an emergency. Then ask which of those people the narrator lets us hear. The gap matters in a story set in colonial Algeria.',
    prompt: 'Choose a ship in the harbour. Imagine what a closed port would mean to the family waiting for it.',
    resolution: 'removed the unsupported definite Signal Corps creator and archive holding, retained the annotated source and U.S. reuse rationale, and centered colonial and fictional boundaries.',
  },
  'fanon-colonial-experience': {
    plaqueTitle: 'Frantz Fanon on a 1967 U.S. Dust Jacket', plaqueType: 'paired-or-grouped-historical-figures', articleTitle: 'Frantz Fanon',
    invitation: 'An unknown-maker lifetime portrait survives through a posthumous American jacket, documenting reception while withholding the sitting’s date and circumstances.',
    visualReading: 'Head-and-shoulders likeness, crop, printing, and dust-jacket reuse identify Fanon but disclose no clinical encounter, colonial gaze, speech, or political act.',
    claim: 'Black Skin, White Masks joins phenomenology, psychiatry, language, literature, and lived testimony to analyze racialization as historically and socially produced rather than biological destiny.',
    discussion: 'Picture a familiar room in which someone suddenly treats you as a representative of a group. Fanon asks what happens when that imposed description follows a person into ordinary gestures and encounters.',
    prompt: 'Consider what a reader might assume about the author before opening the book.',
    resolution: 'kept unknown maker and capture date explicit, treated 1967 as reproduction history, preserved jurisdictional rights limits, and bounded portrait inference.',
  },
  'levinas-ethics-before-ontology': {
    plaqueTitle: 'Interrupted Passage', plaqueType: 'concept-argument-diagram-or-method', articleTitle: 'Emmanuel Levinas',
    invitation: 'A contemporary Museum scene imagines interruption by another person while refusing to reduce Levinas’s “face” to visible features or a rescue script.',
    visualReading: 'Rain on the pavement, an exhausted stranger and a passerby who stops. Imagine what the next few seconds might bring.',
    claim: 'Totality and Infinity argues that encounter with the other interrupts totalizing comprehension and places the self under ethical demand. “Face” is not simply physiognomy, eye contact, or a pictured expression.',
    discussion: 'Imagine that someone else also needs help. The arrival of a third person brings a question of justice into an encounter that seemed to concern only two people.',
    prompt: 'Notice the space between the two people. At what point does passing by become a decision?',
    resolution: 'aligned the exhibit with the installed interpretive social scene, removed retired object and publication fields, recorded unavailable generation lineage as unknown, and bounded face, alterity, rescue, provenance, and evidentiary claims.',
    leadOverride: 'A passerby sees someone resting outside a clinic after the rain. Nothing in the scene tells us how the stranger came to be there. Would you have to find out before the thought that you ought to stop could occur to you? In Totality and Infinity, Levinas questions the assumption that understanding someone must come first. The demand another person makes on me can interrupt the very attempt to fit them into a familiar category.',
  },
  'levinas-saying-said': {
    plaqueTitle: 'Stalag XI-B Prisoners Welcome Their Liberators', plaqueType: 'historical-event-or-institutional-context', articleTitle: 'Emmanuel Levinas',
    invitation: 'Sgt Smith’s 1945 photograph records the camp’s liberation while neither identifying Levinas nor illustrating the Saying and the Said.',
    visualReading: 'The people behind the wire are greeting their liberators. The photograph does not identify Levinas among them.',
    claim: 'Otherwise than Being distinguishes ethical exposure in the saying from thematized content in the said while insisting that justice and communication require repeated passage into formulations.',
    discussion: 'An accurate transcript can preserve the words of a greeting. What would you need to add for a reader to understand what it meant to answer that person at that moment?',
    prompt: 'Think about the difference between calling out to someone and recording the words they used.',
    resolution: 'replaced the stale dedication reading with IWM BU 3661, identified maker/date/event, retained UK-government rights status, and bounded Levinas identification and conceptual inference.',
    leadOverride: 'Think of the difference between answering a call and making a statement about it afterwards. Both can involve exactly the same words. One puts you in a relationship with a person who can respond to you. The other makes that relationship available for discussion. Levinas was held at Stalag XI-B during the war. The photograph shows a moment of liberation there. His distinction between the saying and the said belongs to his later writing.',
  },
  'gadamer-truth-method': {
    plaqueTitle: 'Reported Gadamer–Pawliszyn Correspondence', plaqueType: 'object-manuscript-site-or-archaeological-context', articleTitle: 'Hans-Georg Gadamer',
    invitation: 'A 2018 photograph is reported as scholarly correspondence, but its source does not independently verify the letter’s author, date, custody, or underlying rights.',
    visualReading: 'The page bears a signature, but the attribution to Gadamer remains uncertain. The photograph alone cannot establish who wrote the letter.',
    claim: 'Truth and Method develops historically effected consciousness and the fusion of horizons as descriptions of situated understanding, not as permission to ignore evidence or make every interpretation equivalent.',
    discussion: 'A reader can be mistaken about what a letter means, and a letter can be mistaken for the work of a particular writer. Deciding who wrote it and interpreting its words are different tasks.',
    prompt: 'Read a short passage twice. Which word means something different once you know how the passage ends?',
    resolution: 'withdrew unsupported exact date, authorship, custody and rights certainty while retaining the reported context, photographer, 2018 date, and image license.',
    leadOverride: 'Imagine a reader puzzling over a letter whose occasion is unknown. They start with a guess about the writer and return to the words. A single unexpected phrase may change the guess. A different picture of the writer then changes what the other sentences seem to mean. Gadamer’s Truth and Method asks how much of this movement belongs to every act of understanding, including those where the author and date are easy to establish.',
  },
  'gadamer-art-play-truth': {
    plaqueTitle: 'Wassili Lepanto and Gadamer in Conversation', plaqueType: 'paired-or-grouped-historical-figures', articleTitle: 'Hans-Georg Gadamer',
    invitation: 'Leena Ruuskanen’s late lifetime photograph records an artist and philosopher conversing without staging Gadamer’s theory of play.',
    visualReading: 'Two seated figures, tea, outdoor setting, gestures, and reciprocal orientation document a social encounter but not its words, agreement, subject, or effects.',
    claim: 'Truth and Method treats play as a movement and structure exceeding an individual player and artistic presentation as an event that can disclose a subject matter. Intensity alone is not truth.',
    discussion: 'A conversation can take both speakers somewhere neither expected to go. Does a work of art ever do something similar to the person trying to understand it?',
    prompt: 'Look at the two figures. What would you need to hear before deciding whether they agree?',
    resolution: 'retained named participants, photographer and license, disclosed absent institution/accession, and bounded dialogue, play, artistic truth, equality, and reception claims.',
  },
};

const reviewMethod = 'Galleries 20–21 supplemental review: exactly three concurrent GPT-5.6 Terra/High read-only evidence scopes of fifteen, fifteen, and fourteen non-overlapping exhibits were reconciled by the Sol parent against the assembled runtime registry and installed bytes across object identity, attribution, date, institution, provenance, rights, caption, alt text, natural ratio, primary evidence, later reception, interpretive imagery, unresolved evidence, exactly three claim-mapped object-led paragraphs, factual two-level plaques, subject-specific guidance, canonical relationships, exact article actions, current review locks, and desktop, mobile, and fresh staged-3D presentation.';

const visualReview = (id: string): NonNullable<NonNullable<MuseumSupplementalExhibit['review']>['visualReview']> => {
  const reviewedOn = id === 'levinas-ethics-before-ontology' ? '2026-08-22' : '2026-08-20';
  return {
    desktop: {reviewedOn, viewport: '1440×900', evidence: `Direct route inspected with the full uncropped object preview, three untitled sourced paragraphs, subject-specific evidence guide, factual plaque relationship, exact article action, and no horizontal overflow. Evidence: docs/visual-validation/gallery-20-21-supplementals/desktop/${id}.png`},
    mobile: {reviewedOn, viewport: '390×844', evidence: `Direct route inspected with a wrapped factual title, aspect-safe object preview, scrollable interpretation, complete controls, and no horizontal overflow. Evidence: docs/visual-validation/gallery-20-21-supplementals/mobile/${id}.png`},
    threeDimensional: {reviewedOn, viewport: '1280×720 fresh direct-route session', evidence: `Fresh direct-route session verified direct target activation, close/resume, the sole intended proximity card, and exact routed-target reopening without neighboring-card substitution. Evidence: docs/visual-validation/gallery-20-21-supplementals/staged-3d/${id}.png`},
  };
};

const canonicalContext = (input: MuseumSupplementalExhibit): MuseumCanonicalContextRef => {
  if (input.articleRoute?.kind === 'philosopher') return {kind: 'philosopher', id: input.articleRoute.philosopherId};
  if (input.articleRoute?.kind === 'branch') return {kind: 'branch', id: input.articleRoute.branchId};
  throw new Error(`Gallery 20–21 supplemental exhibit ${input.id} lacks a canonical article route.`);
};

const visitorSafe = (copy: string): string => copy.replace(
  /\bgenerated (?:museum )?(?:image|illustration)\b/giu,
  'contemporary Museum interpretation',
);

const reviewSupplementalExhibit = (galleryNumber: 20 | 21, input: MuseumSupplementalExhibit): MuseumSupplementalExhibit => {
  const reviewed = evidence[input.id];
  if (!reviewed) throw new Error(`Missing Gallery ${galleryNumber} review evidence for ${input.id}.`);
  if (!input.presentation) throw new Error(`Missing Gallery ${galleryNumber} presentation for ${input.id}.`);
  const baseParagraphs = input.sections.map((section) => section.paragraphs.join(' '));
  if (baseParagraphs.length !== 3) throw new Error(`Gallery ${galleryNumber} supplemental exhibit ${input.id} must begin with exactly three paragraphs.`);
  const asset = getMuseumAsset(input.assetId);
  const objectSources: MuseumSupplementalInterpretationSource[] = [
    {id: 'object', label: `${asset.title} — image source`, url: asset.sourcePageUrl, kind: 'collection-record'},
    ...(asset.objectPageUrl && asset.objectPageUrl !== asset.sourcePageUrl
      ? [{id: 'holding', label: `${asset.institution} — object or institutional record`, url: asset.objectPageUrl, kind: 'collection-record'} as const]
      : []),
  ];
  const objectSourceUrls = new Set(objectSources.map(({url}) => url));
  const claimSources: MuseumSupplementalInterpretationSource[] = input.sources
    .filter(({url}) => !objectSourceUrls.has(url))
    .map((source, index) => ({...source, id: `claim-${index + 1}`}));
  const sources = [...objectSources, ...claimSources];
  const objectIds = objectSources.flatMap((source) => source.id ? [source.id] : []);
  const claimIds = claimSources.flatMap((source) => source.id ? [source.id] : []);
  const lead = reviewed.leadOverride ?? input.lead;
  const readingIds = [...objectIds, ...claimIds];
  // The descent has its own reading, shared by the moving relief and the painting.
  const descent = input.id === 'camus-absurd-revolt';
  const paragraphs = descent ? baseParagraphs : [
    `${input.question} ${baseParagraphs[0]} ${reviewed.claim}`,
    `${lead} ${baseParagraphs[1]}`,
    `${input.keyIdeas.join(' ')} ${baseParagraphs[2]} ${reviewed.discussion ?? ''}`,
  ];
  const dateLabel = `${asset.creator} · ${asset.objectDate}`;
  const structuralFactRows = input.presentation.factRows.filter(({label}) => label === 'Museum status');
  return {
    ...input,
    dateLabel,
    sections: paragraphs.map(text => ({heading: '', paragraphs: [visitorSafe(text)], sourceIds: readingIds})),
    sources,
    visitorGuide: [
      {heading: reviewed.plaqueTitle, items: [
        {label: 'Credit', description: `${asset.creator} · ${asset.objectDate}`, sourceIds: objectIds},
        {label: 'Source and rights', description: `${asset.institution}. ${asset.license}.`, sourceIds: objectIds},
      ]},
      {heading: reviewed.articleTitle, items: [
        {label: 'Try this', description: reviewed.prompt, sourceIds: readingIds},
      ]},
    ],
    objectInterpretation: reviewed.visualReading,
    presentation: {
      ...input.presentation,
      panelKicker: /anchor secondary/iu.test(input.presentation.panelKicker)
        ? input.presentation.panelKicker
        : `Gallery ${galleryNumber} supplemental exhibit`,
      proximityKicker: reviewed.plaqueTitle,
      factRows: [
        ...structuralFactRows,
        {label: 'Object', value: reviewed.plaqueTitle},
        {label: 'Evidence', value: dateLabel},
        {label: 'Atlas route', value: reviewed.articleTitle},
      ],
      articleActionLabel: `Read the full sourced ${reviewed.articleTitle} article`,
      exhibitLayout: 'object-led',
    },
    wallPlaque: {type: reviewed.plaqueType, title: reviewed.plaqueTitle, invitation: reviewed.invitation, canonicalContexts: [canonicalContext(input)]},
    review: {
      status: 'standard-compliant',
      reviewedOn: '2026-12-15',
      method: `${reviewMethod} December 15 follow-up: reviewed the panel template against the existing object and article sources, separated image credit from the argument and checked the revised readings. The visual records below refer to the original review.`,
      resolution: `Resolved: ${reviewed.resolution}`,
      lock: locks[input.id],
      visualReview: visualReview(input.id),
    },
  };
};

export const reviewAnalyticSupplementalExhibit = (input: MuseumSupplementalExhibit): MuseumSupplementalExhibit => reviewSupplementalExhibit(20, input);
export const reviewPhenomenologySupplementalExhibit = (input: MuseumSupplementalExhibit): MuseumSupplementalExhibit => reviewSupplementalExhibit(21, input);
