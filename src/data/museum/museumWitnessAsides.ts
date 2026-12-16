// One local recording per optional work in the sixteen rooms of What did you see?
// Load this index separately from the walk. See docs/museum-witness-voice.md.
import {envelope, type MuseumDocentRecording} from './museumDocentRecording';
import miletusIonianCoast from '../../assets/museum/asides/miletus-ionian-coast.mp3';
import thales from '../../assets/museum/asides/thales.mp3';
import anaximander from '../../assets/museum/asides/anaximander.mp3';
import ancientGreek from '../../assets/museum/asides/ancient-greek.mp3';
import anaximenes from '../../assets/museum/asides/anaximenes.mp3';
import pythagoras from '../../assets/museum/asides/pythagoras.mp3';
import heraclitus from '../../assets/museum/asides/heraclitus.mp3';
import empedocles from '../../assets/museum/asides/empedocles.mp3';
import philolaus from '../../assets/museum/asides/philolaus.mp3';
import anaxagoras from '../../assets/museum/asides/anaxagoras.mp3';
import parmenides from '../../assets/museum/asides/parmenides.mp3';
import democritus from '../../assets/museum/asides/democritus.mp3';
import leucippus from '../../assets/museum/asides/leucippus.mp3';
import hippiasOfElis from '../../assets/museum/asides/hippias-of-elis.mp3';
import gorgias from '../../assets/museum/asides/gorgias.mp3';
import protagoras from '../../assets/museum/asides/protagoras.mp3';
import socrates from '../../assets/museum/asides/socrates.mp3';
import prodicus from '../../assets/museum/asides/prodicus.mp3';
import platonism from '../../assets/museum/asides/platonism.mp3';
import aristotelianism from '../../assets/museum/asides/aristotelianism.mp3';
import plato from '../../assets/museum/asides/plato.mp3';
import aristotle from '../../assets/museum/asides/aristotle.mp3';
import platoRepublic from '../../assets/museum/asides/plato-republic.mp3';
import stoicism from '../../assets/museum/asides/stoicism.mp3';
import marcusAurelius from '../../assets/museum/asides/marcus-aurelius.mp3';
import chrysippus from '../../assets/museum/asides/chrysippus.mp3';
import zeno from '../../assets/museum/asides/zeno.mp3';
import cleanthes from '../../assets/museum/asides/cleanthes.mp3';
import epictetus from '../../assets/museum/asides/epictetus.mp3';
import antisthenes from '../../assets/museum/asides/antisthenes.mp3';
import cynicCosmopolitanConstellation from '../../assets/museum/asides/cynic-cosmopolitan-constellation.mp3';
import cynicHipparchiaCrates from '../../assets/museum/asides/cynic-hipparchia-crates.mp3';
import cynicism from '../../assets/museum/asides/cynicism.mp3';
import diogenes from '../../assets/museum/asides/diogenes.mp3';
import lucretius from '../../assets/museum/asides/lucretius.mp3';
import epicureanism from '../../assets/museum/asides/epicureanism.mp3';
import epicureanHerculaneumAfterlife from '../../assets/museum/asides/epicurean-herculaneum-afterlife.mp3';
import epicureanPhilodemusLibrary from '../../assets/museum/asides/epicurean-philodemus-library.mp3';
import epicurus from '../../assets/museum/asides/epicurus.mp3';
import sextusEmpiricus from '../../assets/museum/asides/sextus-empiricus.mp3';
import arcesilaus from '../../assets/museum/asides/arcesilaus.mp3';
import pyrrho from '../../assets/museum/asides/pyrrho.mp3';
import carneades from '../../assets/museum/asides/carneades.mp3';
import skepticism from '../../assets/museum/asides/skepticism.mp3';
import proclusElementsAfterlife from '../../assets/museum/asides/proclus-elements-afterlife.mp3';
import ficinoLateAntiqueRevival from '../../assets/museum/asides/ficino-late-antique-revival.mp3';
import lateCommentaryCodex from '../../assets/museum/asides/late-commentary-codex.mp3';
import boethiusPhilosophyInPrison from '../../assets/museum/asides/boethius-philosophy-in-prison.mp3';
import hypatiaAlexandrianTeaching from '../../assets/museum/asides/hypatia-alexandrian-teaching.mp3';
import pseudoDionysiusCelestialHierarchy from '../../assets/museum/asides/pseudo-dionysius-celestial-hierarchy.mp3';
import origen from '../../assets/museum/asides/origen.mp3';
import augustine from '../../assets/museum/asides/augustine.mp3';
import gregoryNyssa from '../../assets/museum/asides/gregory-nyssa.mp3';
import pseudoDionysius from '../../assets/museum/asides/pseudo-dionysius.mp3';
import proclus from '../../assets/museum/asides/proclus.mp3';
import neoplatonism from '../../assets/museum/asides/neoplatonism.mp3';
import plotinus from '../../assets/museum/asides/plotinus.mp3';
import porphyry from '../../assets/museum/asides/porphyry.mp3';
import iamblichus from '../../assets/museum/asides/iamblichus.mp3';
import shankaraAitareyaBhasya from '../../assets/museum/asides/shankara-aitareya-bhasya.mp3';
import madhvaUdupiMatha from '../../assets/museum/asides/madhva-udupi-matha.mp3';
import shankara from '../../assets/museum/asides/shankara.mp3';
import ramanuja from '../../assets/museum/asides/ramanuja.mp3';
import madhva from '../../assets/museum/asides/madhva.mp3';
import yogaAsavariAsceticPrincess from '../../assets/museum/asides/yoga-asavari-ascetic-princess.mp3';
import patanjali from '../../assets/museum/asides/patanjali.mp3';
import patanjaliSamkhyaYogaPramana from '../../assets/museum/asides/patanjali-samkhya-yoga-pramana.mp3';
import yogaSixYogisBanyan from '../../assets/museum/asides/yoga-six-yogis-banyan.mp3';
import yogaPostureInnerHeat from '../../assets/museum/asides/yoga-posture-inner-heat.mp3';
import kanadaAtomismDyads from '../../assets/museum/asides/kanada-atomism-dyads.mp3';
import kanada from '../../assets/museum/asides/kanada.mp3';
import vaiseshikaPramana from '../../assets/museum/asides/vaiseshika-pramana.mp3';
import nyayaArgumentBeforeAuthority from '../../assets/museum/asides/nyaya-argument-before-authority.mp3';
import nyayaSpitzerPhilosophyFragments from '../../assets/museum/asides/nyaya-spitzer-philosophy-fragments.mp3';
import mahaviraKalpasutraTransmission from '../../assets/museum/asides/mahavira-kalpasutra-transmission.mp3';
import jainTirthankaraStillness from '../../assets/museum/asides/jain-tirthankara-stillness.mp3';
import mahavira from '../../assets/museum/asides/mahavira.mp3';
import jainJambudvipaMoralGeography from '../../assets/museum/asides/jain-jambudvipa-moral-geography.mp3';
import jainSamavasaranaOpenAssembly from '../../assets/museum/asides/jain-samavasarana-open-assembly.mp3';
import southUpanishadManuscriptWorld from '../../assets/museum/asides/south-upanishad-manuscript-world.mp3';
import indianPhilosophy from '../../assets/museum/asides/indian-philosophy.mp3';
import southSarvaDarsanaCompendium from '../../assets/museum/asides/south-sarva-darsana-compendium.mp3';
import southIbadatKhanaPlurality from '../../assets/museum/asides/south-ibadat-khana-plurality.mp3';
import southNalandaLearningNetwork from '../../assets/museum/asides/south-nalanda-learning-network.mp3';

export const witnessAsides: Record<string, MuseumDocentRecording> = {
  'miletus-ionian-coast': {
    src: miletusIonianCoast, duration: 6.155,
    cues: [
      {at: 0, text: 'Look through the doorway.'},
      {at: 2.3, text: 'If you rebuilt the missing wall, what would you lose?'},
    ],
    mouth: envelope(
      '00004ced73348ec9c8bbdc886543100000000000000000004eb36bc9fc69eb503bcb999999acb97650000017ecabadb9cb95' +
      '335762000000000000000000'
    ),
  },
  'thales': {
    src: thales, duration: 6.494,
    cues: [
      {at: 0, text: 'Cover the letters around that face.'},
      {at: 2.91, text: 'How would you recognize a philosopher by sight?'},
    ],
    mouth: envelope(
      '000027fdbb7ecceda9877878abcdca502774237730000000000000000000028ffecd9ddbea4585dbbba8614a8aba78722664' +
      '486689975211200000000000000000'
    ),
  },
  'anaximander': {
    src: anaximander, duration: 6.799,
    cues: [
      {at: 0, text: 'Trace the blue ring with your finger.'},
      {at: 2.802, text: 'How could you check that the ocean went all the way around?'},
    ],
    mouth: envelope(
      '0000368ec9a75c68cfea7abaaa7457339dc97521000000000000000000028efb5b9c99ab93003972765aed8889888aa4003b' +
      'dedeccbba88a853233200000000000000000'
    ),
  },
  'ancient-greek': {
    src: ancientGreek, duration: 7.18,
    cues: [
      {at: 0, text: 'Join two red coastlines across the sea.'},
      {at: 3.485, text: 'Did you just cross a barrier, or follow a road?'},
    ],
    mouth: envelope(
      '000147dfffd967aecabfc4136da64258788965329d8544766885320000000000000000004cdbc8ca616fc8a9789876555640' +
      '0003afc515eceeec8acb953221000000000000000000'
    ),
  },
  'anaximenes': {
    src: anaximenes, duration: 6.932,
    cues: [
      {at: 0, text: 'Picture the air between that face and yours.'},
      {at: 3.284, text: 'How would you draw it without drawing anything else?'},
    ],
    mouth: envelope(
      '00004ba49adbd89eec985476bedeb4039a986646dccedb732464000000000000000014affdcd9da48cb9975200386dd7237b' +
      'bbefd88dc7388886327a6100000000000000000'
    ),
  },
  'pythagoras': {
    src: pythagoras, duration: 6.758,
    cues: [
      {at: 0, text: 'Follow the book down to the little black tablet.'},
      {at: 3.419, text: 'What could those lines tell you about a sound?'},
    ],
    mouth: envelope(
      '0000016feededda6c60116caaabbb878aab948aa732559a7343254000000000000000027bfa17b56ffea88a98899974256cc' +
      'bdb9b86779a8533222000000000000000000'
    ),
  },
  'heraclitus': {
    src: heraclitus, duration: 6.988,
    cues: [
      {at: 0, text: 'See that open mouth?'},
      {at: 2.283, text: 'How much does a sculptor have to take away to make you hear a cry?'},
    ],
    mouth: envelope(
      '000027bccafc44df93aca99997531000000000000000000016cffffd8665ca9ab74cb601564210005d815748d85dcaddd97a' +
      'c9539859a973139a875322000000000000000000'
    ),
  },
  'empedocles': {
    src: empedocles, duration: 7.056,
    cues: [
      {at: 0, text: 'One hand reaches toward the fire. The other points up.'},
      {at: 4.016, text: 'Which gesture did you follow first?'},
    ],
    mouth: envelope(
      '00003befec78edddb759967ab8557b6354aa75333200000004bbcecfb14ab88aaa62000000000000002afb46218fd8537a97' +
      '6a98b54dcaa9514cb6334320000000000000000000'
    ),
  },
  'philolaus': {
    src: philolaus, duration: 6.777,
    cues: [
      {at: 0, text: 'Pick two pipes, one twice as long as the other.'},
      {at: 3.801, text: 'What difference would you expect to hear?'},
    ],
    mouth: envelope(
      '000028b215bfc458864346300028ffea44deca7567879cccbb867a9ca6521000000000000000003aefb349c36ec867a6bda6' +
      '5756c4026734aa6321000000000000000000'
    ),
  },
  'anaxagoras': {
    src: anaxagoras, duration: 6.398,
    cues: [
      {at: 0, text: 'The light catches his book, and that patch on his sleeve.'},
      {at: 3.708, text: 'Which one tells you more about him?'},
    ],
    mouth: envelope(
      '00002afeffd82249957988842795201000004effc6159b728baa8987a974321000000000000029da868edca648ba78cbaa98' +
      '5aa9424331000000000000000000'
    ),
  },
  'parmenides': {
    src: parmenides, duration: 6.741,
    cues: [
      {at: 0, text: 'Look at the bare foot on the block.'},
      {at: 2.592, text: 'Is he standing still, or just about to step down?'},
    ],
    mouth: envelope(
      '00016dc8c8cbdedc755ac879a856ab9620110000000000000000005fd77ea57fffdaa85559b86652000004effc66ca46cbea' +
      '3576699305ca85332000000000000000000'
    ),
  },
  'democritus': {
    src: democritus, duration: 7.175,
    cues: [
      {at: 0, text: 'He’s smiling. He’s pointing to the globe.'},
      {at: 3.379, text: 'I caught myself deciding what he found so funny.'},
    ],
    mouth: envelope(
      '000004beba9aeeefd864442000005d714bfda9ca877849ddb7541000000000000000029ea37db7eea7ab71016a88899bcbcb' +
      'a8797734b99987884117db7321000000000000000000'
    ),
  },
  'leucippus': {
    src: leucippus, duration: 6.538,
    cues: [
      {at: 0, text: 'See the creases in that sheet of paper?'},
      {at: 2.781, text: 'In your head, can you keep cutting it in half forever?'},
    ],
    mouth: envelope(
      '000015affc65aec87bca769edec5589cd92159a62874320000000000004cfffeea58ba863100016ffd758a50249dbcb99758' +
      'a63349ab73631000000000000000000'
    ),
  },
  'hippias-of-elis': {
    src: hippiasOfElis, duration: 6.657,
    cues: [
      {at: 0, text: 'Imagine saying, I made this scraper myself.'},
      {at: 3.714, text: 'Does that include digging up the metal?'},
    ],
    mouth: envelope(
      '00028ffecdb59dc87865555400003befec75b7757b6399876557a9620000000000000000000029fe97eba9c8238b96103bd9' +
      'aeb9416aba865320000000000000000000'
    ),
  },
  'gorgias': {
    src: gorgias, duration: 8.199,
    cues: [
      {at: 0, text: 'Give the man in the oval a beautiful speaking voice.'},
      {at: 4.21, text: 'Now give him a stammer. Did his argument change?'},
    ],
    mouth: envelope(
      '000017fb38ffeded97bb954cea5764200017b315adcb737987486148864ba85237840000000000000000003cffeefc69a4ab' +
      'a8975976554410000004deec85ffc68ed73678a9644453100000000000000000'
    ),
  },
  'protagoras': {
    src: protagoras, duration: 7.34,
    cues: [
      {at: 0, text: 'He looks up from his book and catches your eye.'},
      {at: 3.241, text: 'Try seeing this room from his end of the conversation.'},
    ],
    mouth: envelope(
      '000005ffec68bfa039dda527b84000003bd846aa68ba9bbba964321000000000000147ffea678bdeec9863598766400005ff' +
      'd65aeffd847248a76766887553321000000000000000000'
    ),
  },
  'socrates': {
    src: socrates, duration: 6.825,
    cues: [
      {at: 0, text: 'Linger over the little gap between his lips.'},
      {at: 3.25, text: 'What question would make you wish you’d kept walking?'},
    ],
    mouth: envelope(
      '00016dfffdcea6da5a8989995499751004966ccba879a51277510000000000000003afc5126fda87bb9648b8eec64ac9cb77' +
      '882377125beb3254321000000000000000000'
    ),
  },
  'prodicus': {
    src: prodicus, duration: 7.49,
    cues: [
      {at: 0, text: 'Two people offer advice. One sits between them.'},
      {at: 4.068, text: 'Can you make the harder path sound inviting?'},
    ],
    mouth: envelope(
      '00016bfd75ab7aeb9eb53aa75ad985446410000004cfffc89c6443956affd964431000000000000000016cffffffc513945b' +
      'c9a52577530028cbbba9a9698a965221000000000000000000'
    ),
  },
  'platonism': {
    src: platonism, duration: 6.636,
    cues: [
      {at: 0, text: 'Look for the little globe at their feet.'},
      {at: 3.009, text: 'Where would you sit if you wanted to disagree?'},
    ],
    mouth: envelope(
      '00004dfe835aebcdca56bdddb7973685224a7313820000000000000000000028cffedeb5ac9989c95110004b74bdacfeda56' +
      '87a777424896311000000000000000000'
    ),
  },
  'aristotelianism': {
    src: aristotelianism, duration: 7.079,
    cues: [
      {at: 0, text: 'Look at the height of the seats under that canopy.'},
      {at: 3.404, text: 'How could you draw a classroom where the teacher learns?'},
    ],
    mouth: envelope(
      '00004dfb7b6d848ffc87488999963265204eeddaec7137ddc714432000000000000000039ffa6c8ec7cedb524bda78667654' +
      '26ca8278649ba8bdc8533564000000000000000000'
    ),
  },
  'plato': {
    src: plato, duration: 7.082,
    cues: [
      {at: 0, text: 'Half his face is in shadow.'},
      {at: 2.511, text: 'How much of a thing can go missing before you lose its likeness?'},
    ],
    mouth: envelope(
      '000016ce95da55dec966aa9db878abbb75442000000000000000039effffc79b9a628ca85a98cbaceb7765444200004b84ce' +
      'cdcaed9894667cb513533454100000000000000000'
    ),
  },
  'aristotle': {
    src: aristotle, duration: 7.525,
    cues: [
      {at: 0, text: 'Start with his beard. Move down to the folds of his cloak.'},
      {at: 4.245, text: 'Where would you draw the boundary of a person?'},
    ],
    mouth: envelope(
      '00002678ffe95989a536a864431000000004dfffc55eecca777314dbb9588796139c95201000000000000002affebac67bd7' +
      '37ccaa86bcaca78875534025879953221000000000000000000'
    ),
  },
  'plato-republic': {
    src: platoRepublic, duration: 6.555,
    cues: [
      {at: 0, text: 'Justice above. A city below.'},
      {at: 3.065, text: 'What would you have to know about the people who live there?'},
    ],
    mouth: envelope(
      '000147afd757b8ab9b8753100003aa87afedda9b9cc9643100000000000000027cfc9dbdb9ca37cecbba624abb42315963a8' +
      '7aaaeb33754320000000000000000000'
    ),
  },
  'stoicism': {
    src: stoicism, duration: 7.048,
    cues: [
      {at: 0, text: 'Take one slow breath for the first two columns.'},
      {at: 3.826, text: 'How many more could you pass without rushing?'},
    ],
    mouth: envelope(
      '000138fc43affeb87addb45bb841004a8604cc9656ab349dca7434444100000000000000000000017fffffffeda448576124' +
      '8875597589c946b96764221000000000000000000'
    ),
  },
  'marcus-aurelius': {
    src: marcusAurelius, duration: 7.467,
    cues: [
      {at: 0, text: 'He looks very composed to me.'},
      {at: 2.517, text: 'I wonder how often I mistake a still face for peace of mind.'},
    ],
    mouth: envelope(
      '000005fffb47779ffed738a65ba96679853320000000000000003bfedfeeb79eea7dc92388755bcca867ac83367766dda414' +
      'cb64575000004b349b7897ecbb843331000000000000000000'
    ),
  },
  'chrysippus': {
    src: chrysippus, duration: 6.883,
    cues: [
      {at: 0, text: 'Look at the green on his cheek.'},
      {at: 2.446, text: 'If you polished away the years, would you be closer to the man?'},
    ],
    mouth: envelope(
      '000029eb7c8c77defedca9864888620010000000000000000005ea5cb236bffeda75689bb97868b964456730000028d9cc9a' +
      '15bda998467abca74321000000000000000000'
    ),
  },
  'zeno': {
    src: zeno, duration: 7.115,
    cues: [
      {at: 0, text: 'Try making that crease between your eyebrows.'},
      {at: 3.62, text: 'Are you angry, or trying to see a little better?'},
    ],
    mouth: envelope(
      '0000257edeeffb48fdba50149755643745eca979bc9685333355200000000000000000000003afecce74bdeb57554000003c' +
      'b58deda9babb99875ab954110000000000000000000'
    ),
  },
  'cleanthes': {
    src: cleanthes, duration: 7.479,
    cues: [
      {at: 0, text: 'Imagine he’s just heard your best argument.'},
      {at: 3.669, text: 'Does that raised chin make you want to defend it?'},
    ],
    mouth: envelope(
      '00028fffecea58a87630004ed748c86338db7a95ad96658bb7365431120000000000000000015bfebcea56accddb7303879b' +
      '865530005fb26dcdea777528ddb64112000000000000000000'
    ),
  },
  'epictetus': {
    src: epictetus, duration: 6.492,
    cues: [
      {at: 0, text: 'He’s turned away from the page.'},
      {at: 2.474, text: 'Think of the last sentence that made you put a book down.'},
    ],
    mouth: envelope(
      '000005fea768eeedbdb944ba833898543344100000000000000005fecc6aebdffe96778b976576556300004cccfd8b915dc8' +
      '6a315ba75322000000000000000000'
    ),
  },
  'antisthenes': {
    src: antisthenes, duration: 6.876,
    cues: [
      {at: 0, text: 'What was your first thought about that broken nose?'},
      {at: 3.428, text: 'Did you give the man an injury, or the stone?'},
    ],
    mouth: envelope(
      '00015cebcdbd714dda843a874267b6399504cc74bdcbccb7433564000000000000000017b8cb6cb15fecaba9a66dfb766555' +
      '20004db79998ddb73210000000000000000000'
    ),
  },
  'cynic-cosmopolitan-constellation': {
    src: cynicCosmopolitanConstellation, duration: 7.556,
    cues: [
      {at: 0, text: 'Twenty philosophers in tidy rows.'},
      {at: 2.882, text: 'Who gets to decide whose face belongs on a page like this?'},
    ],
    mouth: envelope(
      '000136effe85dcdeb77722777655a9456abbc97cb842135300000000000005ebdfa265aaa967ac9876540000005fc65eeb74' +
      '3acadefedebab7325bcb76694027522431000000000000000000'
    ),
  },
  'cynic-hipparchia-crates': {
    src: cynicHipparchiaCrates, duration: 6.441,
    cues: [
      {at: 0, text: 'She’s sitting at the table. He’s on his feet.'},
      {at: 3.316, text: 'Who would you have asked to sit down and listen?'},
    ],
    mouth: envelope(
      '0000158bd87aedfc6745886576530000005fdafec96328a84112000000000000000003bfecceec9ba844576679229a89a976' +
      '989a7544332000000000000000000'
    ),
  },
  'cynicism': {
    src: cynicism, duration: 6.171,
    cues: [
      {at: 0, text: 'Try to give the man on the ground a little more sunlight.'},
      {at: 4.143, text: 'Who has to move?'},
    ],
    mouth: envelope(
      '000026aedb886c63aba989966ab834a866676100029baeceeca8aaaaa964321141000000000000000000016dcbea89ccccb8' +
      '543110000000000000000000'
    ),
  },
  'diogenes': {
    src: diogenes, duration: 6.971,
    cues: [
      {at: 0, text: 'Count the dogs around that lamp.'},
      {at: 2.833, text: 'If a dog could write about this scene, where would it begin?'},
    ],
    mouth: envelope(
      '000027ce85b9edcba858a98bacdb855a9631000000000000000000000005ea6d86eedfd726a46bccc96b61379ba776774000' +
      '0015cfedbe95875cb84211000000000000000000'
    ),
  },
  'lucretius': {
    src: lucretius, duration: 6.829,
    cues: [
      {at: 0, text: 'Find the tall red letter at the top.'},
      {at: 2.929, text: 'Would you rather hear a proof about fear, or a poem?'},
    ],
    mouth: envelope(
      '0000016fffffc8948ccc98dc96ab9786542887875200000000000000000016decfdbffdad86aba715ba468d822249a876640' +
      '0002aed9126deb64331000000000000000000'
    ),
  },
  'epicureanism': {
    src: epicureanism, duration: 7.452,
    cues: [
      {at: 0, text: 'Imagine finding your favorite book in that blackened roll.'},
      {at: 4.505, text: 'What would you risk to read one more line?'},
    ],
    mouth: envelope(
      '00018ffecbca8ba9885015cbcedbdc96334aba59a31474101000029feda615ac824875897422100000000000000029fc8b9c' +
      '98eb97138868bb86baaaa879a9632210000000000000000000'
    ),
  },
  'epicurean-herculaneum-afterlife': {
    src: epicureanHerculaneumAfterlife, duration: 7.594,
    cues: [
      {at: 0, text: 'Follow those fine threads down to the roll.'},
      {at: 3.35, text: 'What would you do if every word you uncovered cost you another?'},
    ],
    mouth: envelope(
      '0000016fedee97ecba64a9877775000016cfd887cbaa86586a96321000000000000002afea7c9dc7deb730287104db6cdaad' +
      'ca6bb7aa73586574114ac8978999b84521000000000000000000'
    ),
  },
  'epicurean-philodemus-library': {
    src: epicureanPhilodemusLibrary, duration: 6.9,
    cues: [
      {at: 0, text: 'Her hand reaches beyond the edge of her cloak.'},
      {at: 3.545, text: 'What could a statue tell you about a library?'},
    ],
    mouth: envelope(
      '000006fc66cdeed9303ab7689988736cccefeb529cb68636126b8410100000000000000003bfc426bca9db7478a84456ccce' +
      'b6da88789bc7486433221000000000000000000'
    ),
  },
  'epicurus': {
    src: epicurus, duration: 7.407,
    cues: [
      {at: 0, text: 'Look just behind that beard. There’s a second head.'},
      {at: 3.774, text: 'Which friend would you choose to share a pedestal with?'},
    ],
    mouth: envelope(
      '00004cfe8129fd745b96adcdca528b9655310000003becdbaaeb4a967ba74210000000000000027cfa3635ffffd63996b847' +
      '8db8568669a9a616bcb754855653100000000000000000000'
    ),
  },
  'sextus-empiricus': {
    src: sextusEmpiricus, duration: 7.48,
    cues: [
      {at: 0, text: 'The little lines behind him run straight across.'},
      {at: 3.428, text: 'Trace one behind his head. Where do you start guessing?'},
    ],
    mouth: envelope(
      '00005edeefcbdbbccc95373489855664105cdcb9856ba8514b96213540000000000000036aec965aeffedb67ba887537a754' +
      '200000003cecddc889ea33bb76653332000000000000000000'
    ),
  },
  'arcesilaus': {
    src: arcesilaus, duration: 6.813,
    cues: [
      {at: 0, text: 'Two faces share a circle. Both look the same way.'},
      {at: 4.064, text: 'Is that enough to show they agree?'},
    ],
    mouth: envelope(
      '00015afd65deb867b97767aa97669b626643100000038affc504a703867abccca9743210000000000003ceaacebbfea51477' +
      '779aa87a88514874210000000000000000000'
    ),
  },
  'pyrrho': {
    src: pyrrho, duration: 7.116,
    cues: [
      {at: 0, text: 'Hold your hand out like his.'},
      {at: 2.533, text: 'Are you feeling for a way forward, or asking someone to wait?'},
    ],
    mouth: envelope(
      '000014cfeb6aa6acccbbc95773139a744774000000000000000005fedea24bededa349aa89ba5139864444300000004df939' +
      'cb9a78dc99ba97876b9631263000000000000000000'
    ),
  },
  'carneades': {
    src: carneades, duration: 7.813,
    cues: [
      {at: 0, text: 'Imagine the letters on that base were added yesterday.'},
      {at: 3.936, text: 'How could you check that the name belongs to the face?'},
    ],
    mouth: envelope(
      '00029fffdcb5affeba8ab9a98899985027545873000004c927bbb9a56cb766663532100000000000015bfd77c8b7677b6200' +
      '03a827dcbbdded9a99bccdc85776327a7424763000000000000000000'
    ),
  },
  'skepticism': {
    src: skepticism, duration: 8.228,
    cues: [
      {at: 0, text: 'That enormous first letter makes me want to read on.'},
      {at: 3.846, text: 'How much confidence would you give a beautifully printed error?'},
    ],
    mouth: envelope(
      '000027eb75efedeffd98614ba7647964442000003be969ddbc94667999b85321000000000000000149fffa5716cec7386655' +
      '8a500005d89ec8ed9a3148ddda139a7138868766bb97421000000000000000000'
    ),
  },
  'proclus-elements-afterlife': {
    src: proclusElementsAfterlife, duration: 6.708,
    cues: [
      {at: 0, text: 'There’s a ring of words around this face.'},
      {at: 2.858, text: 'Whose portrait should travel with a book in translation?'},
    ],
    mouth: envelope(
      '00003cfdbec649ffed9337b976545589ca987643852245300000000000005fd604ce928c7489636cffc9db984945ea314894' +
      '4998896ab96543221000000000000000000'
    ),
  },
  'ficino-late-antique-revival': {
    src: ficinoLateAntiqueRevival, duration: 7.391,
    cues: [
      {at: 0, text: 'A man is sitting inside the first letter.'},
      {at: 3.292, text: 'Who would you put there? The author, or the translator?'},
    ],
    mouth: envelope(
      '00029fffdbbba7777799775228db67999854303a8652785321000000000000000000017eddbc615a3267433200000016dbbf' +
      'fa25b98623ab8956baaba6abb87421000000000000000000'
    ),
  },
  'late-commentary-codex': {
    src: lateCommentaryCodex, duration: 7.548,
    cues: [
      {at: 0, text: 'Trace one loop of that great black initial.'},
      {at: 3.421, text: 'At what point did reading turn into looking at a picture?'},
    ],
    mouth: envelope(
      '000027cebba7acffffda500277dc514cc93039dd8337abb8755322000000000000000029fc9fa0027fea32018fc57ddcfda7' +
      '49a9876428c988a829ca8611352786531000000000000000000'
    ),
  },
  'boethius-philosophy-in-prison': {
    src: boethiusPhilosophyInPrison, duration: 7.32,
    cues: [
      {at: 0, text: 'A classroom above. A prison below.'},
      {at: 3.151, text: 'What could the teacher upstairs say to the prisoner downstairs?'},
    ],
    mouth: envelope(
      '00029a16aec9998eca7886531000004a517fecffc8b9bca7432000000000000003bfd617a7a257b67aca971545cbba866898' +
      '6347605dbbfd97bbbdb5565422232000000000000000000'
    ),
  },
  'hypatia-alexandrian-teaching': {
    src: hypatiaAlexandrianTeaching, duration: 7.264,
    cues: [
      {at: 0, text: 'Look at the band across her hair.'},
      {at: 2.461, text: 'The clearer I picture her, the harder it is to admit I’m guessing.'},
    ],
    mouth: envelope(
      '00003add7684b7ecbba7515b9997548a742110000000000000017b444addefc8a8313527775344320000004c66bfdbeeda9b' +
      'a7648ba78cec539a977b88853210000000000000000000'
    ),
  },
  'pseudo-dionysius-celestial-hierarchy': {
    src: pseudoDionysiusCelestialHierarchy, duration: 7.548,
    cues: [
      {at: 0, text: 'Try reading those three rows of angels from the bottom up.'},
      {at: 4.272, text: 'Does height always suggest importance?'},
    ],
    mouth: envelope(
      '0000368fefb8acbbeda8a8667400146cdcacfeda9957bed865346636bb86ba888875520000000000000000015dfd748feb72' +
      '004ceedfea79849b74359a439b6454354100000000000000000'
    ),
  },
  'origen': {
    src: origen, duration: 7.152,
    cues: [
      {at: 0, text: 'Look where his pen touches the page.'},
      {at: 2.845, text: 'Can you remember a sentence you discovered by writing it?'},
    ],
    mouth: envelope(
      '00016efa06ffeb616cdcb846a569987549a96443430000000000000000017fffeccfffedcba86788aa855544520003ab9c86' +
      '4bd87874028a86acbb87543112000000000000000000'
    ),
  },
  'augustine': {
    src: augustine, duration: 8.006,
    cues: [
      {at: 0, text: 'Turn that open book toward yourself in your imagination.'},
      {at: 4.203, text: 'Would you expect to find a prayer, or an argument?'},
    ],
    mouth: envelope(
      '000147cfecdec604de84ced99931448a8467aa9974210000017ffeeeddba959aa9987642220000000000002afdbfe93a96c9' +
      '22764aa97514987766300004dfffd8aee9597653252000000000000000000'
    ),
  },
  'gregory-nyssa': {
    src: gregoryNyssa, duration: 6.987,
    cues: [
      {at: 0, text: 'His hand is raised. The book stays shut.'},
      {at: 3.321, text: 'What could someone teach you with a gesture alone?'},
    ],
    mouth: envelope(
      '000016ea57ddefec769a86554332000029cad6456bba7668fd73000000000000000027cfa149b7bcfeedb6364a7365653103' +
      '76b48db6538bb99cca5332000000000000000000'
    ),
  },
  'pseudo-dionysius': {
    src: pseudoDionysius, duration: 7.538,
    cues: [
      {at: 0, text: 'Match the speaker’s raised hands to a pair in the crowd.'},
      {at: 4.169, text: 'Would you call that an echo, or a reply?'},
    ],
    mouth: envelope(
      '00018fffa4868a759b539997536defea5238baa98547a324bcb97b9514cb742210000000000000000000029fffb348efcada' +
      'b64b8147876530028eedaa7124a975321000000000000000000'
    ),
  },
  'proclus': {
    src: proclus, duration: 7.608,
    cues: [
      {at: 0, text: 'The label gives us a name. The marble gives us a face.'},
      {at: 4.183, text: 'Who has to make the case for putting them together?'},
    ],
    mouth: envelope(
      '00003bebcdd96e959b76887898864334300000004cfffffd9bc65b9479664004b74135620000000000000005febcd76bfedc' +
      '713624775576328505cddedb9777cd87421000000000000000000'
    ),
  },
  'neoplatonism': {
    src: neoplatonism, duration: 5.877,
    cues: [
      {at: 0, text: 'Follow the curve of that scroll.'},
      {at: 2.556, text: 'Where would you stand to see what the reader sees?'},
    ],
    mouth: envelope(
      '0000016feeeeba547cb9856b75aa57db6332000000000000000002afffdbc69b756cba75657ca9c53868aa89655797532242' +
      '000000000000000000'
    ),
  },
  'plotinus': {
    src: plotinus, duration: 7.218,
    cues: [
      {at: 0, text: 'Look at the damage to the tip of his nose.'},
      {at: 2.972, text: 'How little of a face would you need to recognize a friend?'},
    ],
    mouth: envelope(
      '00015dfa7a4b7bedec964532689489587978bccb843246400000000000000026bfebbecdb68214b9644597200018c8cfffd9' +
      '7888c5375aa9a9774139b853332000000000000000000'
    ),
  },
  'porphyry': {
    src: porphyry, duration: 7.122,
    cues: [
      {at: 0, text: 'Two people below, a whole sky between them and the top.'},
      {at: 4.231, text: 'Which way would you read this picture?'},
    ],
    mouth: envelope(
      '00016cfd75ac58d85b99a865540000005c45eedbab77caaba8867bbaabc97a86558962000000000000000004cfb475afedbc' +
      '87a76abc73887246326677531000000000000000000'
    ),
  },
  'iamblichus': {
    src: iamblichus, duration: 7.391,
    cues: [
      {at: 0, text: 'Find the little red marks across the page.'},
      {at: 3.546, text: 'Even without the language, can you tell where to pause?'},
    ],
    mouth: envelope(
      '0000018ffffedccdd969dcb94127dd8389549a796514897432364000000000000000000003bfebcfedbdb5688bcc97653463' +
      '000005efeb77becaca7227b9743597200000000000000000'
    ),
  },
  'shankara-aitareya-bhasya': {
    src: shankaraAitareyaBhasya, duration: 7.608,
    cues: [
      {at: 0, text: 'The teacher holds one hand up. Four people lean in.'},
      {at: 4.155, text: 'How many versions of this lesson will go home?'},
    ],
    mouth: envelope(
      '00015aa4b8d99bda46dca796bedb79a98885100000000016ffd626b66b98bdeda74342000000000000000139ffeeded64add' +
      'c89a87742798789667999753bb725c94121000000000000000000'
    ),
  },
  'madhva-udupi-matha': {
    src: madhvaUdupiMatha, duration: 6.947,
    cues: [
      {at: 0, text: 'Choose a figure high on the tower.'},
      {at: 2.711, text: 'How many other figures did you stop seeing when you picked it?'},
    ],
    mouth: envelope(
      '00003adedb45c8ad759baa978b97537ab85322000000000000000000028ffffeb9ecd714b63665555300004bacb88cec8267' +
      '9cccbaa99622550266311000000000000000000'
    ),
  },
  'shankara': {
    src: shankara, duration: 6.951,
    cues: [
      {at: 0, text: 'I keep looking at the two white birds in the water.'},
      {at: 3.486, text: 'Could you draw this lesson from their point of view?'},
    ],
    mouth: envelope(
      '00016ed636ac616b74bb962558a8dda9eda403aaaa9aaba879bc8532100000000000000027c8ec68dfffdab875aa67666541' +
      '039dca504cda6724996310000000000000000000'
    ),
  },
  'ramanuja': {
    src: ramanuja, duration: 6.446,
    cues: [
      {at: 0, text: 'Look at the two hands meeting.'},
      {at: 2.458, text: 'Where does the pressure of one end, and the other begin?'},
    ],
    mouth: envelope(
      '00003bfb4b9473a8bb759aaaa99ddb77332100000000000000028fc9ecb7914aa789978448bb9788766740000005ffeabcaf' +
      'b6845ca6321000000000000000000'
    ),
  },
  'madhva': {
    src: madhva, duration: 6.905,
    cues: [
      {at: 0, text: 'The bright arch draws your eye toward a much darker center.'},
      {at: 4.378, text: 'Which did you notice first?'},
    ],
    mouth: envelope(
      '00016fa6eeec639997325520016eeeeaac98a9876630016acecdeb6564ba626879abb6542100000000000000016cc876aa9f' +
      'fecba975304dd95334210000000000000000000'
    ),
  },
  'yoga-asavari-ascetic-princess': {
    src: yogaAsavariAsceticPrincess, duration: 7.177,
    cues: [
      {at: 0, text: 'Look for the little snakes among the rocks.'},
      {at: 3.076, text: 'Did finding them change how peaceful this scene felt?'},
    ],
    mouth: envelope(
      '00015cfd614cdbbda9667ba84457dcaa979da6201443000000000000000000003aea315feefec9866564000268ffea67dc51' +
      '38a864aa7a978899634cd84112000000000000000000'
    ),
  },
  'patanjali': {
    src: patanjali, duration: 7.592,
    cues: [
      {at: 0, text: 'Let your eye follow that long pale garland.'},
      {at: 3.36, text: 'When you get to the bottom, notice where you want to look next.'},
    ],
    mouth: envelope(
      '00004ddabdc89bc925a989a76a6137abceee9239a97369aa63213550000000000000018fffc8da488b9acaa7555553000004' +
      'efffdbd976baaa9c94577427ba61015752200000000000000000'
    ),
  },
  'patanjali-samkhya-yoga-pramana': {
    src: patanjaliSamkhyaYogaPramana, duration: 6.693,
    cues: [
      {at: 0, text: 'Follow the smallest circle down to knowledge.'},
      {at: 3.412, text: 'What do you know only because someone told you?'},
    ],
    mouth: envelope(
      '000004dfedfb8b7868ecbcc9433784255328b9a86aa99a84332242000000000000000018ea67beffb59eedb763026649aaab' +
      'aaa86438a8355421000000000000000000'
    ),
  },
  'yoga-six-yogis-banyan': {
    src: yogaSixYogisBanyan, duration: 7.208,
    cues: [
      {at: 0, text: 'Find the small vessel under the tree.'},
      {at: 3.077, text: 'How would you tell which of these people was concentrating?'},
    ],
    mouth: envelope(
      '000003bfeedca889ecbda7ca5668754ba886644487432100000000000000000015affedb8d8376cda751004cc8da6bcb9404' +
      '843a8797537cb99cb4497544221000000000000000000'
    ),
  },
  'yoga-posture-inner-heat': {
    src: yogaPostureInnerHeat, duration: 7.675,
    cues: [
      {at: 0, text: 'You can follow the strap across those folded legs.'},
      {at: 3.826, text: 'Could you tell from a posture how much effort it takes?'},
    ],
    mouth: envelope(
      '00017fd78fd605edeeea987598642002636db854ba8614ca97c67ac9521354000000000000000005ddcfc58efe94bc614ad9' +
      '652576530005effb566b928b851598411574000000000000000000'
    ),
  },
  'kanada-atomism-dyads': {
    src: kanadaAtomismDyads, duration: 7.376,
    cues: [
      {at: 0, text: 'Find the pair of orange circles on the left.'},
      {at: 3.445, text: 'When do two things together count as one new thing?'},
    ],
    mouth: envelope(
      '000003cffeeb538ba9873139cdffea997337667529bb978b931002200000000000000003cfdbd889b944b9887668ab883248' +
      'cb84220003ac879dfffec823973211000000000000000000'
    ),
  },
  'kanada': {
    src: kanada, duration: 6.823,
    cues: [
      {at: 0, text: 'Trace a loop in the metal above that hand.'},
      {at: 3.107, text: 'What does a moving thing lose when we draw its path?'},
    ],
    mouth: envelope(
      '000038bebbddbaed7004cdccbbb9a6578b63ad8138b84224400000000000000028dbaadfffeb8c943987778cb8555750017e' +
      'fb5addc765269963100000000000000000000'
    ),
  },
  'vaiseshika-pramana': {
    src: vaiseshikaPramana, duration: 7.331,
    cues: [
      {at: 0, text: 'There are two blue paths down to knowledge.'},
      {at: 2.842, text: 'If I tell you it’s raining outside, which path did you take?'},
    ],
    mouth: envelope(
      '00016effe8388cea6aed6259963556caa869aaab84432441000000000005dbefb58beededb6746acefffdbb6499a76444300' +
      '00018b56136ceb403877847963000000000000000000000'
    ),
  },
  'nyaya-argument-before-authority': {
    src: nyayaArgumentBeforeAuthority, duration: 6.392,
    cues: [
      {at: 0, text: 'Two people disagree in front of a king.'},
      {at: 3.024, text: 'Would settling the dispute settle the question?'},
    ],
    mouth: envelope(
      '00016adfb34aa58c9512adabb548cdda8a616eb955126c732100000000000017fc7879fecddedca8685423ab5246b9897652' +
      '6c64255333000000000000000000'
    ),
  },
  'nyaya-spitzer-philosophy-fragments': {
    src: nyayaSpitzerPhilosophyFragments, duration: 6.728,
    cues: [
      {at: 0, text: 'Count the people in this photograph.'},
      {at: 3.32, text: 'Did you include the person behind the camera?'},
    ],
    mouth: envelope(
      '000137cfe84935b93aaabcbba58edca499653110000000000000000000000000000029d9cedfc425efc78615a89a87751038' +
      '76beda725bcd97641000000000000000000'
    ),
  },
  'mahavira-kalpasutra-transmission': {
    src: mahaviraKalpasutraTransmission, duration: 7.62,
    cues: [
      {at: 0, text: 'Try describing the reclining figure without naming a feeling.'},
      {at: 4.837, text: 'Which word did you have to leave out?'},
    ],
    mouth: envelope(
      '000137bedc86ac948dbb99bb98783123bcddb723962444320000002aa5ffb5bdcddc9751269a643110000000000000000004' +
      'eb5849dffd85987978a52687998ba654132000000000000000000'
    ),
  },
  'jain-tirthankara-stillness': {
    src: jainTirthankaraStillness, duration: 9.033,
    cues: [
      {at: 0, text: 'Begin at the feet. Let your eyes travel slowly up the stone.'},
      {at: 5.238, text: 'At what point did stillness start to feel like work?'},
    ],
    mouth: envelope(
      '000017c8dfffc536116953123000000029fb5bdcccbbb97546ca7887986addccdca515767cca522320000000000000000000' +
      '00000015cdaeb215ffd7129a6866dcba876620037bea5745db998328db83001000000000000000000'
    ),
  },
  'mahavira': {
    src: mahavira, duration: 6.522,
    cues: [
      {at: 0, text: 'There’s light on the face, and light on the glass.'},
      {at: 3.332, text: 'How would you describe one without the other?'},
    ],
    mouth: envelope(
      '00004cfea8ceda67ba722674346410005ffdcdeb53bc9649b85224530000000000000149ffeeaad9aca54aabd93587764038' +
      '6c945abb76421000000000000000000'
    ),
  },
  'jain-jambudvipa-moral-geography': {
    src: jainJambudvipaMoralGeography, duration: 7.621,
    cues: [
      {at: 0, text: 'Follow the fish around the edge of that world.'},
      {at: 3.349, text: 'If you drew a map of a life, what would you put at the center?'},
    ],
    mouth: envelope(
      '0000005eddceb89414a955763005ddeeec814cd99a58a7368643222000000000000004eb46dd79effedcba6364867aa86411' +
      '00000016beb9a9b515c9428aaacc9754321000000000000000000'
    ),
  },
  'jain-samavasarana-open-assembly': {
    src: jainSamavasaranaOpenAssembly, duration: 6.645,
    cues: [
      {at: 0, text: 'Find the animals in the yellow ring.'},
      {at: 3.073, text: 'What would it mean to teach everyone gathered here?'},
    ],
    mouth: envelope(
      '0000016eddcb856bbbb9654578404eeb86cdcbb85985210000000000000000016bfc8cca7efeb84263496877739b79dbaba8' +
      '78bbb6962135321000000000000000000'
    ),
  },
  'south-upanishad-manuscript-world': {
    src: southUpanishadManuscriptWorld, duration: 6.581,
    cues: [
      {at: 0, text: 'See the two holes in the leaf?'},
      {at: 2.451, text: 'Where would you put a hole in a sentence you wanted to keep?'},
    ],
    mouth: envelope(
      '000015adddb79bcb76ecaa79cb978a73110000000000000000028dffdbda9b638ca439db87630004cecaadec778656633aca' +
      'dda74513573100000000000000000000'
    ),
  },
  'indian-philosophy': {
    src: indianPhilosophy, duration: 7.658,
    cues: [
      {at: 0, text: 'Take the zigzag path toward that dark doorway.'},
      {at: 3.83, text: 'Which of the other routes would you like to come back for?'},
    ],
    mouth: envelope(
      '000159ed714dcbdd88adb7213599741000028cefdacd839da503abbb774432000000000000000015bfb49aa67dbbcbeb8a98' +
      '7523961017c9eedd726537ca9da611255310000000000000000000'
    ),
  },
  'south-sarva-darsana-compendium': {
    src: southSarvaDarsanaCompendium, duration: 7.358,
    cues: [
      {at: 0, text: 'Choose one face under the trees.'},
      {at: 2.76, text: 'If I let that person describe the others, what might I miss?'},
    ],
    mouth: envelope(
      '000028bfea7bffe93bb977aa8874449a85323530000000000000000005eb6cefeed73aa6014a868da788744bbc95889c9754' +
      '56400000026bfa7fedbbbcb9424651000000000000000000'
    ),
  },
  'south-ibadat-khana-plurality': {
    src: southIbadatKhanaPlurality, duration: 7.034,
    cues: [
      {at: 0, text: 'Down at the bottom, there’s a white horse.'},
      {at: 3.247, text: 'Would it have made it into your account of this meeting?'},
    ],
    mouth: envelope(
      '000139fffeb6a8bb9a8666740003aecdd87bca414b95248851000000000000000002afecac87fedc89875300004deb9babba' +
      '41458ed85359a8bcb863221000000000000000000'
    ),
  },
  'south-nalanda-learning-network': {
    src: southNalandaLearningNetwork, duration: 8.606,
    cues: [
      {at: 0, text: 'Imagine your voice echoing between those brick walls.'},
      {at: 4.075, text: 'Which conversation from today would you like to begin again?'},
    ],
    mouth: envelope(
      '00028fffedb6adfda56a9866662003a9339dbbba7768ca98740395016aa85322552000000000000000017eb4754bfcbc9bba' +
      '9779754986676adc95420000004dc7cedfe7157684acba649853210000000000000000000'
    ),
  },
};
