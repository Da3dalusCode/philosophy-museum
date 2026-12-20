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
    src: miletusIonianCoast, duration: 6.7,
    cues: [
      {at: 0, text: 'Look through the doorway.'},
      {at: 2.255, text: 'If you rebuilt the missing wall, what would you lose?'},
    ],
    mouth: envelope(
      '003bc524cffeb6dfecab76310000000000000000000004a66ffea8dfc8eea4016bcc814aa989cca976630000000000000000' +
      '4cc610484aeca9aedb8543223200000000'
    ),
  },
  'thales': {
    src: thales, duration: 6.27,
    cues: [
      {at: 0, text: 'Cover the letters around that face.'},
      {at: 3.235, text: 'How would you recognize a philosopher by sight?'},
    ],
    mouth: envelope(
      '0005cefc9fffeceed825beeffddda40004dc952110000000000000000000000000027efc45bbfc4005bcc8463269bc713402' +
      '8aa74bb8425cc9300100000000'
    ),
  },
  'anaximander': {
    src: anaximander, duration: 6.61,
    cues: [
      {at: 0, text: 'Trace the blue ring with your finger.'},
      {at: 2.795, text: 'How could you check that the ocean went all the way around?'},
    ],
    mouth: envelope(
      '00148cb7559a68bcba7afcaa9a75a8239aa97864200000000000000000016cfa0593ad649cd61239839dffd8668a99b94029' +
      'dcb98badedca9bca86432212100000000'
    ),
  },
  'ancient-greek': {
    src: ancientGreek, duration: 8.25,
    cues: [
      {at: 0, text: 'Join two red coastlines across the sea.'},
      {at: 4.375, text: 'Did you just cross a barrier, or follow a road?'},
    ],
    mouth: envelope(
      '0029ffffe9456ffffeaafffea1026ee9213bddba731245249a82113312699741000000000000000000000000385c99a33124' +
      'aa941136615cbabcccc9620000000000027cdcb9303aaabbb99cec86300000000'
    ),
  },
  'anaximenes': {
    src: anaximenes, duration: 7.22,
    cues: [
      {at: 0, text: 'Picture the air between that face and yours.'},
      {at: 3.925, text: 'How would you draw it without drawing anything else?'},
    ],
    mouth: envelope(
      '002777edafc8dffffd9a925bfeda8eeb4004ced723217eb9adeeca6223320000000000000000000016bdfa16fa1236aa9a99' +
      '875238a33ba723bda9999853666776301221100000000'
    ),
  },
  'pythagoras': {
    src: pythagoras, duration: 6.5,
    cues: [
      {at: 0, text: 'Follow the book down to the little black tablet.'},
      {at: 3.505, text: 'What could those lines tell you about a sound?'},
    ],
    mouth: envelope(
      '00017ffffb7d63be8016fffffb3344b99adc9e829ec611139ca44751000000000000000000002888715fc54778adee832258' +
      'aaaaa74ba862357875210000000000'
    ),
  },
  'heraclitus': {
    src: heraclitus, duration: 6.57,
    cues: [
      {at: 0, text: 'See that open mouth?'},
      {at: 1.765, text: 'How much does a sculptor have to take away to make you hear a cry?'},
    ],
    mouth: envelope(
      '00028fffffffa5fffffeee8000000000000015cdba347e99a433bb5016cca9742359b7002751339826b87bbba97425aaab93' +
      '03a82139a75522126765443200000000'
    ),
  },
  'empedocles': {
    src: empedocles, duration: 7.4,
    cues: [
      {at: 0, text: 'One hand reaches toward the fire. The other points up.'},
      {at: 5.085, text: 'Which gesture did you follow first?'},
    ],
    mouth: envelope(
      '000005ffffb7ffffed844b828a621326bb53703bdc9774200000000000000004effcaec7205dd834ab501100000000000000' +
      '0016c92534bc642586652641477740254202221000000000'
    ),
  },
  'philolaus': {
    src: philolaus, duration: 5.68,
    cues: [
      {at: 0, text: 'Pick two pipes, one twice as long as the other.'},
      {at: 3.765, text: 'What difference would you expect to hear?'},
    ],
    mouth: envelope(
      '0018d61247e937c83012100015dfeb515fe94ba37efedba428bc958630000000000000005fb26e82aea23748ca4116b30111' +
      '39965200000000'
    ),
  },
  'anaxagoras': {
    src: anaxagoras, duration: 5.78,
    cues: [
      {at: 0, text: 'The light catches his book, and that patch on his sleeve.'},
      {at: 3.645, text: 'Which one tells you more about him?'},
    ],
    mouth: envelope(
      '003cfffd6039837859a305fc50100017ffec5038eb46bdc785235655300000000000000003ab338fc54bc726ddca9998649a' +
      '7326633300000000'
    ),
  },
  'parmenides': {
    src: parmenides, duration: 6.35,
    cues: [
      {at: 0, text: 'Look at the bare foot on the block.'},
      {at: 2.615, text: 'Is he standing still, or just about to step down?'},
    ],
    mouth: envelope(
      '002ab344665fffd7005e935999724cc95201000000000000000015757956dfec9a7567efeb85210004cddb6003ca35474dfd' +
      '6113657eb117edb853110000000'
    ),
  },
  'democritus': {
    src: democritus, duration: 6.52,
    cues: [
      {at: 0, text: 'He’s smiling. He’s pointing to the globe.'},
      {at: 3.745, text: 'I caught myself deciding what he found so funny.'},
    ],
    mouth: envelope(
      '000385669dccca7655310000000000003ab7316efe95aa648678ccca730000000000000000015646dd9cc77e914858fecbc9' +
      '9869a54eec968e914cca86300000000'
    ),
  },
  'leucippus': {
    src: leucippus, duration: 6.31,
    cues: [
      {at: 0, text: 'See the creases in that sheet of paper?'},
      {at: 2.975, text: 'In your head, can you keep cutting it in half forever?'},
    ],
    mouth: envelope(
      '00127fdbb35be849c8bdda63777aca8004a953ceec6000000000000000017fffd97cfeb622005efffc4015d800126abbb979' +
      '7448763039dd954bb7200000000'
    ),
  },
  'hippias-of-elis': {
    src: hippiasOfElis, duration: 5.49,
    cues: [
      {at: 0, text: 'Imagine saying, I made this scraper myself.'},
      {at: 3.595, text: 'Does that include digging up the metal?'},
    ],
    mouth: envelope(
      '003beec8fc64bfdcba73004cddcca44842325ed64baaaa6249ea52000000000000000000157becb949eb7ac9cca527aaa87a' +
      'a510000000'
    ),
  },
  'gorgias': {
    src: gorgias, duration: 7.12,
    cues: [
      {at: 0, text: 'Give the man in the oval a beautiful speaking voice.'},
      {at: 3.755, text: 'Now give him a stammer. Did his argument change?'},
    ],
    mouth: envelope(
      '002afd505ffffeeefffffc67cb848cb86962589eda803b94313823aa627643123210000000015bca43ba8ffd83323aaa9633' +
      '1000000015aec7cb85adb63368aa975121000000000'
    ),
  },
  'protagoras': {
    src: protagoras, duration: 7.21,
    cues: [
      {at: 0, text: 'He looks up from his book and catches your eye.'},
      {at: 3.635, text: 'Try seeing this room from his end of the conversation.'},
    ],
    mouth: envelope(
      '00005ffffd6335c8029fdbb624ce9311028c7349716a55bb76b8642100000000000000000146affe9326fffffc7125cdca51' +
      '5ca505eb7bdb975622514896453354344443100000000'
    ),
  },
  'socrates': {
    src: socrates, duration: 7.08,
    cues: [
      {at: 0, text: 'Linger over the little gap between his lips.'},
      {at: 3.885, text: 'What question would make you wish you’d kept walking?'},
    ],
    mouth: envelope(
      '0016cffffedffc53afc65dc58b979dcfd73adb950157124cfecdb559a5001110000000000000003bfa1348d8546acba93ab6' +
      '15b87be944434982125801258b8114654200000000'
    ),
  },
  'prodicus': {
    src: prodicus, duration: 7.24,
    cues: [
      {at: 0, text: 'Two people offer advice. One sits between them.'},
      {at: 4.465, text: 'Can you make the harder path sound inviting?'},
    ],
    mouth: envelope(
      '00258ffb27fb4dfc7ee818fea24dba74332200000029effd77ca1339825fffec96641000000000000000000000039ffffea3' +
      '049203bb9a73225763022389878853876665300000000'
    ),
  },
  'platonism': {
    src: platonism, duration: 6.07,
    cues: [
      {at: 0, text: 'Look for the little globe at their feet.'},
      {at: 3.465, text: 'Where would you sit if you wanted to disagree?'},
    ],
    mouth: envelope(
      '003bb455eb6fc9cedfd746bcffffc6b83ab401563000100000000000000000000000003cfffeb8dc7336ea41432799bcb942' +
      '2048445227752000000000'
    ),
  },
  'aristotelianism': {
    src: aristotelianism, duration: 6.52,
    cues: [
      {at: 0, text: 'Look at the height of the seats under that canopy.'},
      {at: 3.355, text: 'How could you draw a classroom where the teacher learns?'},
    ],
    mouth: envelope(
      '0029dadaab59fec92682237db6014eebcbdb415bcc824a97510000000000000000005db7fcae94cffd725a952369899a8730' +
      '123752578658bb98532100000000000'
    ),
  },
  'plato': {
    src: plato, duration: 6.94,
    cues: [
      {at: 0, text: 'Half his face is in shadow.'},
      {at: 3.345, text: 'How much of a thing can go missing before you lose its likeness?'},
    ],
    mouth: envelope(
      '0005fb25e9313ced9322210001476ab735cdbab940000000000000000000000000018ffe97dbb15ffdafdaefeed825a99875' +
      '039a88877997463127896038752110000000000'
    ),
  },
  'aristotle': {
    src: aristotle, duration: 7.17,
    cues: [
      {at: 0, text: 'Start with his beard. Move down to the folds of his cloak.'},
      {at: 4.595, text: 'Where would you draw the boundary of a person?'},
    ],
    mouth: envelope(
      '000237ffdbea16d714efd974000000000004dfd75dfffd837a703abbb716b326421127a73013200000000000000028ffdaa4' +
      'cc638bb857128aab8479962511257423532100000000'
    ),
  },
  'plato-republic': {
    src: platoRepublic, duration: 6.59,
    cues: [
      {at: 0, text: 'Justice above. A city below.'},
      {at: 3.435, text: 'What would you have to know about the people who live there?'},
    ],
    mouth: envelope(
      '0018fd846fc659edffffc300000000000005d879ecdea8ffffc600000000000000000005fa5ec7dd747a7127edcc96983241' +
      '23715851387687840134554200000000'
    ),
  },
  'stoicism': {
    src: stoicism, duration: 7.48,
    cues: [
      {at: 0, text: 'Take one slow breath for the first two columns.'},
      {at: 4.615, text: 'How many more could you pass without rushing?'},
    ],
    mouth: envelope(
      '0016ec34dfffc5546cdffffeb539fea4003aa8204cb754120255b714886554323200000000000000000000000000015afe95' +
      '68dedfc525828b6346aa842237428952375334632100000000'
    ),
  },
  'marcus-aurelius': {
    src: marcusAurelius, duration: 7.31,
    cues: [
      {at: 0, text: 'He looks very composed to me.'},
      {at: 3.345, text: 'I wonder how often I mistake a still face for peace of mind.'},
    ],
    mouth: envelope(
      '004dfe9235efe849a65dfffb5458ab97542000000000000000000000000000000004dfeccc947dffe814babbba7436ea2474' +
      '559fea339eb845623993014897874bdcc96432100000000'
    ),
  },
  'chrysippus': {
    src: chrysippus, duration: 7.06,
    cues: [
      {at: 0, text: 'Look at the green on his cheek.'},
      {at: 2.905, text: 'If you polished away the years, would you be closer to the man?'},
    ],
    mouth: envelope(
      '00289585e97dfffffffecc723679a950110000000000000000000000003965c8135defe93437ecffc8daadffdb8531221000' +
      '000003977c8aa213bb66a9438db987799500000000'
    ),
  },
  'zeno': {
    src: zeno, duration: 7.06,
    cues: [
      {at: 0, text: 'Try making that crease between your eyebrows.'},
      {at: 3.095, text: 'Are you angry, or trying to see a little better?'},
    ],
    mouth: envelope(
      '0014cfdcfa5fffc4124afc4149349eeccd914efeb69deb742242100000000015bdb74787768bb92000000000028ffe930000' +
      '004cb7676136455338bca987642674344300000000'
    ),
  },
  'cleanthes': {
    src: cleanthes, duration: 7.31,
    cues: [
      {at: 0, text: 'Imagine he’s just heard your best argument.'},
      {at: 3.585, text: 'Does that raised chin make you want to defend it?'},
    ],
    mouth: envelope(
      '003bffffb8ffffb23b9215ce838b4016fc643468ca4388863132000000000000000000004dd6104cc8126317cccdc7222025' +
      '7cdddcded8015cca569b7114869339baaa9620100000000'
    ),
  },
  'epictetus': {
    src: epictetus, duration: 6.75,
    cues: [
      {at: 0, text: 'He’s turned away from the page.'},
      {at: 2.775, text: 'Think of the last sentence that made you put a book down.'},
    ],
    mouth: envelope(
      '003aa645afffedc9aeefd627ba7427ccb97513200000000000000000005ffd65826ffffffd96779ffd76a97443233acca47b' +
      'ba5027514504a7300039975434410000000'
    ),
  },
  'antisthenes': {
    src: antisthenes, duration: 7.96,
    cues: [
      {at: 0, text: 'What was your first thought about that broken nose?'},
      {at: 3.685, text: 'Did you give the man an injury, or the stone?'},
    ],
    mouth: envelope(
      '0029fdbea9fb3017feb5313afffebbcd729ec40029de815cdfeb977765322210000000000017a6bb44eea327aba9aaa99721' +
      '7cec7bcccba8620000000000000027cddddda6854434db85332200000000'
    ),
  },
  'cynic-cosmopolitan-constellation': {
    src: cynicCosmopolitanConstellation, duration: 6.17,
    cues: [
      {at: 0, text: 'Twenty philosophers in tidy rows.'},
      {at: 2.535, text: 'Who gets to decide whose face belongs on a page like this?'},
    ],
    mouth: envelope(
      '0003bfffa5fffea24824eed75cc5238ca8ca9dda8642110000006feec523599a36cba968ca312ae9213accbbc97cca425cb6' +
      '3696039a8522111000000000'
    ),
  },
  'cynic-hipparchia-crates': {
    src: cynicHipparchiaCrates, duration: 6.74,
    cues: [
      {at: 0, text: 'She’s sitting at the table.'},
      {at: 2.035, text: 'He’s on his feet. Who would you have asked to sit down and listen?'},
    ],
    mouth: envelope(
      '000357a68a849b85624bdb6344300000000000000005fffdbab7699995426fd83112200000000000000005fb7fa28cffd8ad' +
      'b95542678ab35baa9988854464210000000'
    ),
  },
  'cynicism': {
    src: cynicism, duration: 5.38,
    cues: [
      {at: 0, text: 'Try to give the man on the ground a little more sunlight.'},
      {at: 4.095, text: 'Who has to move?'},
    ],
    mouth: envelope(
      '00147ffc79aaa14cbcdccbcbb74acb9877754adc948cddccba7567aa8776531220000000000000000017fdab8439ffeb6210' +
      '00000000'
    ),
  },
  'diogenes': {
    src: diogenes, duration: 7.29,
    cues: [
      {at: 0, text: 'Count the dogs around that lamp.'},
      {at: 3.655, text: 'If a dog could write about this scene, where would it begin?'},
    ],
    mouth: envelope(
      '00017fc405f917ffffb447aa9bdcbcca7446abbba73100000000000000000000000000000387c7dfc612223758edba9ba504' +
      '9523249ba9875420137effedbc34ea04aa952100000000'
    ),
  },
  'lucretius': {
    src: lucretius, duration: 8.96,
    cues: [
      {at: 0, text: 'Find the tall red letter at the top.'},
      {at: 3.945, text: 'Would you rather hear a proof about fear, or a poem?'},
    ],
    mouth: envelope(
      '00003affffe92338ffeeb78ee8269a721499636a52414585200000000000000000000000000000029e96dffeda526dffb7c5' +
      '3adcbcc95640027d9311476aba40115eeea98620000000000000016bcdddb8516eeb853100000000'
    ),
  },
  'epicureanism': {
    src: epicureanism, duration: 7.53,
    cues: [
      {at: 0, text: 'Imagine finding your favorite book in that blackened roll.'},
      {at: 4.625, text: 'What would you risk to read one more line?'},
    ],
    mouth: envelope(
      '004efffc9ffb7fffeedc8103bed95bd503beb412017cdcb840279cb944cda325aeecb8765100000000000000000002aea794' +
      '8c859c9540235a66bb84548abddca9865666775333200000000'
    ),
  },
  'epicurean-herculaneum-afterlife': {
    src: epicureanHerculaneumAfterlife, duration: 6.67,
    cues: [
      {at: 0, text: 'Follow those fine threads down to the roll.'},
      {at: 3.125, text: 'What would you do if every word you uncovered cost you another?'},
    ],
    mouth: envelope(
      '0016ffffdbffb324dfffe803cfeb73114effe968b8cefdb73000000000000002ab776ea7eedb40139a4bc75ab8359ba84235' +
      '2774101326843326788874253100000000'
    ),
  },
  'epicurean-philodemus-library': {
    src: epicureanPhilodemusLibrary, duration: 7.27,
    cues: [
      {at: 0, text: 'Her hand reaches beyond the edge of her cloak.'},
      {at: 4.365, text: 'What could a statue tell you about a library?'},
    ],
    mouth: envelope(
      '000028eb8dffdaec53aa302adccdefeca64ccbfb5c71351139ffc612100000000000000000000000000001325aec55644aa8' +
      '328d9338eebaca7deea30158667ab52666642000000000'
    ),
  },
  'epicurus': {
    src: epicurus, duration: 8.66,
    cues: [
      {at: 0, text: 'Look just behind that beard. There’s a second head.'},
      {at: 5.445, text: 'Which friend would you choose to share a pedestal with?'},
    ],
    mouth: envelope(
      '004de92202ae97743bb7bdb989a82279765310000000000000000000000028858dddd9215c9446acb8325200000000000000' +
      '0000000003ca3535fffd55fb49aeffe8477964345415868caa834953554766754300000000'
    ),
  },
  'sextus-empiricus': {
    src: sextusEmpiricus, duration: 8.16,
    cues: [
      {at: 0, text: 'The little lines behind him run straight across.'},
      {at: 4.195, text: 'Trace one behind his head. Where do you start guessing?'},
    ],
    mouth: envelope(
      '003bdcfffffeeeddb536b55abb957a98768ddba95122235aec6036038987433332000000000000000000126fe8224dedbac5' +
      '8a9886213ab964000000000016ffefebcb733434dfc501486346534200000000'
    ),
  },
  'arcesilaus': {
    src: arcesilaus, duration: 6.19,
    cues: [
      {at: 0, text: 'Two faces share a circle. Both look the same way.'},
      {at: 4.115, text: 'Is that enough to show they agree?'},
    ],
    mouth: envelope(
      '0004cb5afe96cb546bfffd736c9137851000000028ffb23bfa1138238dcbabec9752000000000000000256efb1029bba7100' +
      '2535ba9edc738cda30000000'
    ),
  },
  'pyrrho': {
    src: pyrrho, duration: 7.0,
    cues: [
      {at: 0, text: 'Hold your hand out like his.'},
      {at: 2.475, text: 'Are you feeling for a way forward, or asking someone to wait?'},
    ],
    mouth: envelope(
      '0006fdafffffffedffd99db5037875311000000000000000000017cb70029defed8028ddcbdc6004cc97bba7100000000000' +
      '0000003ab79b7216b945abcb638bdb9520000000'
    ),
  },
  'carneades': {
    src: carneades, duration: 7.29,
    cues: [
      {at: 0, text: 'Imagine the letters on that base were added yesterday.'},
      {at: 4.105, text: 'How could you check that the name belongs to the face?'},
    ],
    mouth: envelope(
      '004efffb7fffedefedffd7224accddc8205ffc5214a65dfecc777cc72236869636410000000000029c58d65c9235b7039704' +
      'bbbbbba99888999840100024413029b610243200000000'
    ),
  },
  'skepticism': {
    src: skepticism, duration: 7.09,
    cues: [
      {at: 0, text: 'That enormous first letter makes me want to read on.'},
      {at: 3.565, text: 'How much confidence would you give a beautifully printed error?'},
    ],
    mouth: envelope(
      '004cd54effffffea3206fd713aedceeeda5115dcaba61149addd9deec854100000000000005eea632239fd65cc9226957a41' +
      '7db6672029ca704b7114a736648cdb975200000000'
    ),
  },
  'proclus-elements-afterlife': {
    src: proclusElementsAfterlife, duration: 6.87,
    cues: [
      {at: 0, text: 'There’s a ring of words around this face.'},
      {at: 3.525, text: 'Whose portrait should travel with a book in translation?'},
    ],
    mouth: envelope(
      '004efdcfdcffffea57bffffd749cdfeeefd943029db63234310000000000000000000005fe9104ce9014a32586225efb7ca7' +
      '823723cc43996125998328a844675200000000'
    ),
  },
  'ficino-late-antique-revival': {
    src: ficinoLateAntiqueRevival, duration: 7.11,
    cues: [
      {at: 0, text: 'A man is sitting inside the first letter.'},
      {at: 3.425, text: 'Who would you put there? The author, or the translator?'},
    ],
    mouth: envelope(
      '004cfffffffea447ffffc9cb558ba6374029b8422799779763000000000000000000005fffa28d73a8028743100000000000' +
      '27539b923aba613a9766139aa745764442000000000'
    ),
  },
  'late-commentary-codex': {
    src: lateCommentaryCodex, duration: 9.03,
    cues: [
      {at: 0, text: 'Trace one loop of that great black initial.'},
      {at: 4.695, text: 'At what point did reading turn into looking at a picture?'},
    ],
    mouth: envelope(
      '00148dffc666cdffffecbdfd820004ca7ce93016cffe81003befc51129dcb867a852000000000000000000000000005ffede' +
      '90015ffea529c446bfec9b8764200125b966a8446abba857db2245565420498515a33454300000000'
    ),
  },
  'boethius-philosophy-in-prison': {
    src: boethiusPhilosophyInPrison, duration: 7.67,
    cues: [
      {at: 0, text: 'A classroom above. A prison below.'},
      {at: 4.035, text: 'What could the teacher upstairs say to the prisoner downstairs?'},
    ],
    mouth: envelope(
      '00264259eda679dedc53a987410000000000037117fd9bb996200003abcddca7300000000000000005ea6ca4b757a637bec6' +
      '367deedcb743027baeb668715cb88a96eeb6555aba853100000000'
    ),
  },
  'hypatia-alexandrian-teaching': {
    src: hypatiaAlexandrianTeaching, duration: 6.89,
    cues: [
      {at: 0, text: 'Look at the band across her hair.'},
      {at: 2.715, text: 'The clearer I picture her, the harder it is to admit I’m guessing.'},
    ],
    mouth: envelope(
      '005fc8a5d78fffffa148fd857d935ceca741000000000000000000048145dfffffc55fb20277147ba66aa9741025436ba9cc' +
      'bab6216ab64aa8427874385234666510000000'
    ),
  },
  'pseudo-dionysius-celestial-hierarchy': {
    src: pseudoDionysiusCelestialHierarchy, duration: 6.48,
    cues: [
      {at: 0, text: 'Try reading those three rows of angels from the bottom up.'},
      {at: 3.925, text: 'Does height always suggest importance?'},
    ],
    mouth: envelope(
      '0015efffffffffc7216efedfffb8c76adb77ba6423bedc934dfebb943a7200000000000000000004a635ac604cb9b9424636' +
      '851114750127527730000000000000'
    ),
  },
  'origen': {
    src: origen, duration: 5.4,
    cues: [
      {at: 0, text: 'Look where his pen touches the page.'},
      {at: 2.445, text: 'Can you remember a sentence you discovered by writing it?'},
    ],
    mouth: envelope(
      '0016829fdcc5137cdb74aa2476369159b8763134300000000028ffecdeedddcfb449c9579614757525c8673bd858b98a8997' +
      '20000000'
    ),
  },
  'augustine': {
    src: augustine, duration: 9.23,
    cues: [
      {at: 0, text: 'Turn that open book toward yourself in your imagination.'},
      {at: 5.495, text: 'Would you expect to find a prayer, or an argument?'},
    ],
    mouth: envelope(
      '0015bffffd54ed54dffc57fe702300000124bffc569679fd824cdcbbbba87568754565554000000000000000000000000000' +
      '00387dc7223a6026504cdddca4023011389888872000000000003bfeca799315a84233310001100000000'
    ),
  },
  'gregory-nyssa': {
    src: gregoryNyssa, duration: 6.76,
    cues: [
      {at: 0, text: 'His hand is raised. The book stays shut.'},
      {at: 3.555, text: 'What could someone teach you with a gesture alone?'},
    ],
    mouth: envelope(
      '004b6458ffffe94576553221110000000039a9d8555cfb669bbc8301100000000000000035125458b79840386b63a9697566' +
      '39427cda8b727aa64bbcfd95443100000000'
    ),
  },
  'pseudo-dionysius': {
    src: pseudoDionysius, duration: 7.69,
    cues: [
      {at: 0, text: 'Match the speaker’s raised hands to a pair in the crowd.'},
      {at: 4.335, text: 'Would you call that an echo, or a reply?'},
    ],
    mouth: envelope(
      '003bfffd74735c646ec46fe8447ffffb3115dfdbba73225ce7134bffea9dd815bb9730000000000000000003ba26b626bd62' +
      '7ba5003bb502751048875420289a9875786650028ba53100000000'
    ),
  },
  'proclus': {
    src: proclus, duration: 7.51,
    cues: [
      {at: 0, text: 'The label gives us a name. The marble gives us a face.'},
      {at: 4.375, text: 'Who has to make the case for putting them together?'},
    ],
    mouth: envelope(
      '0016fffffc7db38ea5bb45dffebaabbcd800000000004effffdbe98c68b94550004da85233320000000000000000000005c6' +
      '98325dffa038225ca4312500278887522325214333100000000'
    ),
  },
  'neoplatonism': {
    src: neoplatonism, duration: 6.91,
    cues: [
      {at: 0, text: 'Follow the curve of that scroll.'},
      {at: 3.815, text: 'Where would you stand to see what the reader sees?'},
    ],
    mouth: envelope(
      '00029fffeba91215efffc524ab439a50122116bb97643310000000000000000000000000000004efdac65ba445cffffa1673' +
      '25ccb797039537ccab943356432111100000000'
    ),
  },
  'plotinus': {
    src: plotinus, duration: 6.76,
    cues: [
      {at: 0, text: 'Look at the damage to the tip of his nose.'},
      {at: 2.735, text: 'How little of a face would you need to recognize a friend?'},
    ],
    mouth: envelope(
      '003bc55ca4b68fdb9865434898527c928739a349976542210000000000000029ffffd73adb6c714cd975437b46bccdcb8774' +
      '110004becc4497cbba944ceb754100000000'
    ),
  },
  'porphyry': {
    src: porphyry, duration: 7.26,
    cues: [
      {at: 0, text: 'Two people below, a whole sky between them and the top.'},
      {at: 5.135, text: 'Which way would you read this picture?'},
    ],
    mouth: envelope(
      '0017ec47fc7cc7afeffda500000000000004b55eea544bdcdeb6824deecacfeffedb73239a96001000000000000000000000' +
      '000278124bc97b81595266402310143011332100000000'
    ),
  },
  'iamblichus': {
    src: iamblichus, duration: 6.77,
    cues: [
      {at: 0, text: 'Find the little red marks across the page.'},
      {at: 2.975, text: 'Even without the language, can you tell where to pause?'},
    ],
    mouth: envelope(
      '00005ffffffffffea9ffd78efe9123826cd71048026a86412210000000004db7fffc78ba4277778a96754212100000000002' +
      '686100498777763301444442000000000000'
    ),
  },
  'shankara-aitareya-bhasya': {
    src: shankaraAitareyaBhasya, duration: 10.13,
    cues: [
      {at: 0, text: 'The teacher holds one hand up. Four people lean in.'},
      {at: 6.375, text: 'How many versions of this lesson will go home?'},
    ],
    mouth: envelope(
      '00005fb49fa3aee86efc45cffffd76dfffc55ea211000000000000000000000003bffec6039b514abb87accb887655200000' +
      '0000000000000000000000000000146affffffc8dfd87dca85243226856972388534565431000148735a9867a96543100000' +
      '000'
    ),
  },
  'madhva-udupi-matha': {
    src: madhvaUdupiMatha, duration: 6.99,
    cues: [
      {at: 0, text: 'Choose a figure high on the tower.'},
      {at: 3.055, text: 'How many other figures did you stop seeing when you picked it?'},
    ],
    mouth: envelope(
      '00148dffb7fa04dd9afea4226cdcccc77ba95147aba99973000000000000000003cffffe93785c713b83ab831484584223ab' +
      '931335aeddcba99aa88ca3039700387510000000'
    ),
  },
  'shankara': {
    src: shankara, duration: 6.82,
    cues: [
      {at: 0, text: 'I keep looking at the two white birds in the water.'},
      {at: 3.885, text: 'Could you draw this lesson from their point of view?'},
    ],
    mouth: envelope(
      '0028717c64c915bba726cb9730256bedca7aeda303bba95258a95788515773000000000000000017b8fa5bec9b855ca58add' +
      'a24cddedc8305ffd629a63445765200000000'
    ),
  },
  'ramanuja': {
    src: ramanuja, duration: 6.13,
    cues: [
      {at: 0, text: 'Look at the two hands meeting.'},
      {at: 2.685, text: 'Where does the pressure of one end, and the other begin?'},
    ],
    mouth: envelope(
      '0029c56949268ec869bbba835cdb6247764200000000000000000029fedb66b9025ac788dd897127cdccefd9863100028cdd' +
      'dc9694875feb62000000000'
    ),
  },
  'madhva': {
    src: madhva, duration: 6.19,
    cues: [
      {at: 0, text: 'The bright arch draws your eye toward a much darker center.'},
      {at: 4.525, text: 'Which did you notice first?'},
    ],
    mouth: envelope(
      '003cb7effd74efd713316ffe99ecadec93138bbaa624cfffc6554cb6159535aba54875200000000000000000000396447b5d' +
      'feb952269620121000000000'
    ),
  },
  'yoga-asavari-ascetic-princess': {
    src: yogaAsavariAsceticPrincess, duration: 6.65,
    cues: [
      {at: 0, text: 'Look for the little snakes among the rocks.'},
      {at: 3.005, text: 'Did finding them change how peaceful this scene felt?'},
    ],
    mouth: envelope(
      '004db215ffffefed75767efe9358cdeddddcdfeb4101223210000000000029d8305eeffecdddc7455accdb62495011384212' +
      '885663443466884027766301200000000'
    ),
  },
  'patanjali': {
    src: patanjali, duration: 8.12,
    cues: [
      {at: 0, text: 'Let your eye follow that long pale garland.'},
      {at: 4.075, text: 'When you get to the bottom, notice where you want to look next.'},
    ],
    mouth: envelope(
      '0027dfc45fffdbfffeeed8028feeddcdcabcb94003679cdddeecccccb72426ddba846ba975554443100000000003bfdad759' +
      '9abba9bbb600000003bdcba7327aa9888752026674127520000000000000000'
    ),
  },
  'patanjali-samkhya-yoga-pramana': {
    src: patanjaliSamkhyaYogaPramana, duration: 5.95,
    cues: [
      {at: 0, text: 'Follow the smallest circle down to knowledge.'},
      {at: 3.075, text: 'What do you know only because someone told you?'},
    ],
    mouth: envelope(
      '004effffffc767fffddea336cc42aec55dcca549cba76652023200000000004ea149cddc9530000027bcb886387224888851' +
      '127a831354200000000'
    ),
  },
  'yoga-six-yogis-banyan': {
    src: yogaSixYogisBanyan, duration: 6.73,
    cues: [
      {at: 0, text: 'Find the small vessel under the tree.'},
      {at: 3.005, text: 'How would you tell which of these people was concentrating?'},
    ],
    mouth: envelope(
      '0004dfefffc77ffffc9fc46cea44cdcedc83514414974300000000000000039fffb5ba5cfecad627a53ab7201484039ba964' +
      '59986321112575237732575353100000000'
    ),
  },
  'yoga-posture-inner-heat': {
    src: yogaPostureInnerHeat, duration: 7.51,
    cues: [
      {at: 0, text: 'You can follow the strap across those folded legs.'},
      {at: 3.965, text: 'Could you tell from a posture how much effort it takes?'},
    ],
    mouth: envelope(
      '004db7fd65ffffdaea433bffd726426ed8315fea213bffc8ebcfecb94111100000000000000000015bdae91249cdb517ec71' +
      '2126311028a856aaa722138503ba98202697300011000000000'
    ),
  },
  'kanada-atomism-dyads': {
    src: kanadaAtomismDyads, duration: 8.23,
    cues: [
      {at: 0, text: 'Find the pair of orange circles on the left.'},
      {at: 4.545, text: 'When do two things together count as one new thing?'},
    ],
    mouth: envelope(
      '00027defff938316abbcb6213bbbced8678adb603899758bcccdcb940000120000000000000000000000000000017fffdb93' +
      '68ffa3bedb53598bea47a730148a84475337dedcccccded9414db987400000000'
    ),
  },
  'kanada': {
    src: kanada, duration: 7.54,
    cues: [
      {at: 0, text: 'Trace a loop in the metal above that hand.'},
      {at: 4.035, text: 'What does a moving thing lose when we draw its path?'},
    ],
    mouth: envelope(
      '001457ffd8449eeccffd50258bffffeecaeeda8974cfc625db40139743442100000000000000000005d62876efffebac933a' +
      'baa9bedca86348caaa5249ccb75512212245421000000000000'
    ),
  },
  'vaiseshika-pramana': {
    src: vaiseshikaPramana, duration: 7.83,
    cues: [
      {at: 0, text: 'There are two blue paths down to knowledge.'},
      {at: 3.225, text: 'If I tell you it’s raining outside, which path did you take?'},
    ],
    mouth: envelope(
      '0028fffa27afebcfe826cfe70004dffe98cefeb865422331000000000000000016a33cefb238ecb9cffc8752000035139fff' +
      'ea8641249977510000000000000157211463001302413420000000000'
    ),
  },
  'nyaya-argument-before-authority': {
    src: nyayaArgumentBeforeAuthority, duration: 5.76,
    cues: [
      {at: 0, text: 'Two people disagree in front of a king.'},
      {at: 2.955, text: 'Would settling the dispute settle the question?'},
    ],
    mouth: envelope(
      '0017ec46fa2aea6c659239edcb9528daaa438955300000000000000000018ea59fedfedcb75c95329ec82126bba756003a73' +
      '3216b82000000000'
    ),
  },
  'nyaya-spitzer-philosophy-fragments': {
    src: nyayaSpitzerPhilosophyFragments, duration: 5.42,
    cues: [
      {at: 0, text: 'Count the people in this photograph.'},
      {at: 2.955, text: 'Did you include the person behind the camera?'},
    ],
    mouth: envelope(
      '0015cfd75a03ad54dffc43cffda9e81129ed9469865300000000000000016a4aeea23affb43149a414bb86aa996249a99bb9' +
      '400000000'
    ),
  },
  'mahavira-kalpasutra-transmission': {
    src: mahaviraKalpasutraTransmission, duration: 7.34,
    cues: [
      {at: 0, text: 'Try describing the reclining figure without naming a feeling.'},
      {at: 5.085, text: 'Which word did you have to leave out?'},
    ],
    mouth: envelope(
      '001348ffeee9426ffc7effdba7123addddc924a53acbaa824dfb30159accddedca5039a75432320000000000000000000000' +
      '004ea125ffc58a35a877400396479978a74200000000000'
    ),
  },
  'jain-tirthankara-stillness': {
    src: jainTirthankaraStillness, duration: 8.26,
    cues: [
      {at: 0, text: 'Begin at the feet. Let your eyes travel slowly up the stone.'},
      {at: 5.045, text: 'At what point did stillness start to feel like work?'},
    ],
    mouth: envelope(
      '004cafffc56b204dc83132000000000000000029c6aeddfffd985afc895447dfededb60399447ddccb940000000000000000' +
      '028a6bc3136a514d924424cdccb7114a712310289888840147a840010000000000'
    ),
  },
  'mahavira': {
    src: mahavira, duration: 6.77,
    cues: [
      {at: 0, text: 'There’s light on the face, and light on the glass.'},
      {at: 3.725, text: 'How would you describe one without the other?'},
    ],
    mouth: envelope(
      '004de86dfffb6dffd604dfffc5455200003afdacdefc54dffc749bba8522564100000000000015cecc86a399528cda5577cb' +
      '9889a6100016a68a53acbb86864100000000'
    ),
  },
  'jain-jambudvipa-moral-geography': {
    src: jainJambudvipaMoralGeography, duration: 8.62,
    cues: [
      {at: 0, text: 'Follow the fish around the edge of that world.'},
      {at: 4.475, text: 'If you drew a map of a life, what would you put at the center?'},
    ],
    mouth: envelope(
      '0005fffffa5b204deb65414cccdccbca303bddb5144238614cdb40289887763110000000000000000000000000364be925ce' +
      'fffdca60028bbfdcddb9972000000000005fecb5bb25cfa394254335a7314543100000000'
    ),
  },
  'jain-samavasarana-open-assembly': {
    src: jainSamavasaranaOpenAssembly, duration: 6.2,
    cues: [
      {at: 0, text: 'Find the animals in the yellow ring.'},
      {at: 3.075, text: 'What would it mean to teach everyone gathered here?'},
    ],
    mouth: envelope(
      '00005fffffc57869baabba964227bb989bbcdb7886542000000000000000002ad65dbb46effedb96356489724514dd73aeb9' +
      'a976bb759126877520000000'
    ),
  },
  'south-upanishad-manuscript-world': {
    src: southUpanishadManuscriptWorld, duration: 6.07,
    cues: [
      {at: 0, text: 'See the two holes in the leaf?'},
      {at: 3.045, text: 'Where would you put a hole in a sentence you wanted to keep?'},
    ],
    mouth: envelope(
      '00016eedd827fc67ccca7effeeedc700000000000000000000000000000002afeee85cfb39db715cba888613873157324888' +
      '9985123038520000000000'
    ),
  },
  'indian-philosophy': {
    src: indianPhilosophy, duration: 6.49,
    cues: [
      {at: 0, text: 'Take the zigzag path toward that dark doorway.'},
      {at: 3.805, text: 'Which of the other routes would you like to come back for?'},
    ],
    mouth: envelope(
      '0004b804efc9ed989ffc30148db7201227affd617ec71017ffc4003addca974431000000000016eb4a829c8fc9a5cb414963' +
      '899732414888b9211279a500000000'
    ),
  },
  'south-sarva-darsana-compendium': {
    src: southSarvaDarsanaCompendium, duration: 6.23,
    cues: [
      {at: 0, text: 'Choose one face under the trees.'},
      {at: 2.495, text: 'If I let that person describe the others, what might I miss?'},
    ],
    mouth: envelope(
      '00028ffa6dfffa3cec637bcb95724adb8521110000000000002799fffd838ffb215b935ab86227c81279db4765421210136a' +
      '68ba99aabc941011100000000'
    ),
  },
  'south-ibadat-khana-plurality': {
    src: southIbadatKhanaPlurality, duration: 7.82,
    cues: [
      {at: 0, text: 'Down at the bottom, there’s a white horse.'},
      {at: 4.325, text: 'Would it have made it into your account of this meeting?'},
    ],
    mouth: envelope(
      '002adcdddb5485b513676530000000026dedc8447968dda732238853123210000000000000000000000000029fdab98efedc' +
      'bfc89ca86688cfffeb8615addb843383389889c942546432100000000'
    ),
  },
  'south-nalanda-learning-network': {
    src: southNalandaLearningNetwork, duration: 8.26,
    cues: [
      {at: 0, text: 'Imagine your voice echoing between those brick walls.'},
      {at: 4.565, text: 'Which conversation from today would you like to begin again?'},
    ],
    mouth: envelope(
      '003bfffd99eefffc735fffea5538a44aceeca82238cccbaba54439b60157bddb96544674000000000000000000016eb47158' +
      '79a46bb88ac504eea3576dfec98a457bcbbdb51343423676437766653100000000'
    ),
  },
};
