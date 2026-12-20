// What did you see? One MP3 per scene keeps the guests, guide and
// physical demonstrations on the same clock. See docs/museum-docent-voice.md.
import {envelope, type MuseumDocentRecording} from './museumDocentRecording';
import introWitness from '../../assets/museum/docent/intro-witness.mp3';
import walkWitnessGreekPhilosophyReception from '../../assets/museum/docent/walk-witness-greek-philosophy-reception.mp3';
import witnessGreekPhilosophyReception from '../../assets/museum/docent/witness-greek-philosophy-reception.mp3';
import witnessZenoElea from '../../assets/museum/docent/witness-zeno-elea.mp3';
import witnessSocratesTrialDeath from '../../assets/museum/docent/witness-socrates-trial-death.mp3';
import witnessPlatoCaveBookVii from '../../assets/museum/docent/witness-plato-cave-book-vii.mp3';
import walkWitnessSeneca from '../../assets/museum/docent/walk-witness-seneca.mp3';
import witnessSeneca from '../../assets/museum/docent/witness-seneca.mp3';
import witnessCynicFrankSpeechInPublic from '../../assets/museum/docent/witness-cynic-frank-speech-in-public.mp3';
import witnessEpicureanFourfoldRemedy from '../../assets/museum/docent/witness-epicurean-fourfold-remedy.mp3';
import witnessSkepticalArgumentsPreserved from '../../assets/museum/docent/witness-skeptical-arguments-preserved.mp3';
import walkWitnessAristotleAcrossLanguages from '../../assets/museum/docent/walk-witness-aristotle-across-languages.mp3';
import witnessAristotleAcrossLanguages from '../../assets/museum/docent/witness-aristotle-across-languages.mp3';
import witnessAugustineConfessionsMemoryTime from '../../assets/museum/docent/witness-augustine-confessions-memory-time.mp3';
import witnessPorphyrianTreeClassification from '../../assets/museum/docent/witness-porphyrian-tree-classification.mp3';
import walkWitnessVedanta from '../../assets/museum/docent/walk-witness-vedanta.mp3';
import witnessVedanta from '../../assets/museum/docent/witness-vedanta.mp3';
import witnessPatanjaliYogasutraManuscript from '../../assets/museum/docent/witness-patanjali-yogasutra-manuscript.mp3';
import witnessNyayaSmokeFireInference from '../../assets/museum/docent/witness-nyaya-smoke-fire-inference.mp3';
import witnessJainism from '../../assets/museum/docent/witness-jainism.mp3';
import witnessSouthAshokaPublicDhamma from '../../assets/museum/docent/witness-south-ashoka-public-dhamma.mp3';
import answerWitnessGreekPhilosophyReception from '../../assets/museum/docent/answer-witness-greek-philosophy-reception.mp3';
import answerWitnessZenoElea from '../../assets/museum/docent/answer-witness-zeno-elea.mp3';
import answerWitnessSocratesTrialDeath from '../../assets/museum/docent/answer-witness-socrates-trial-death.mp3';
import answerWitnessPlatoCaveBookVii from '../../assets/museum/docent/answer-witness-plato-cave-book-vii.mp3';
import answerWitnessSeneca from '../../assets/museum/docent/answer-witness-seneca.mp3';
import answerWitnessCynicFrankSpeechInPublic from '../../assets/museum/docent/answer-witness-cynic-frank-speech-in-public.mp3';
import answerWitnessEpicureanFourfoldRemedy from '../../assets/museum/docent/answer-witness-epicurean-fourfold-remedy.mp3';
import answerWitnessSkepticalArgumentsPreserved from '../../assets/museum/docent/answer-witness-skeptical-arguments-preserved.mp3';
import answerWitnessAristotleAcrossLanguages from '../../assets/museum/docent/answer-witness-aristotle-across-languages.mp3';
import answerWitnessAugustineConfessionsMemoryTime from '../../assets/museum/docent/answer-witness-augustine-confessions-memory-time.mp3';
import answerWitnessPorphyrianTreeClassification from '../../assets/museum/docent/answer-witness-porphyrian-tree-classification.mp3';
import answerWitnessVedanta from '../../assets/museum/docent/answer-witness-vedanta.mp3';
import answerWitnessPatanjaliYogasutraManuscript from '../../assets/museum/docent/answer-witness-patanjali-yogasutra-manuscript.mp3';
import answerWitnessNyayaSmokeFireInference from '../../assets/museum/docent/answer-witness-nyaya-smoke-fire-inference.mp3';
import answerWitnessJainism from '../../assets/museum/docent/answer-witness-jainism.mp3';
import answerWitnessSouthAshokaPublicDhamma from '../../assets/museum/docent/answer-witness-south-ashoka-public-dhamma.mp3';

export const witnessScript: Record<string, MuseumDocentRecording> = {
  'intro-witness': {
    src: introWitness, duration: 20.52,
    speakers: [
      {at: 0, actor: 0},
      {at: 7.31, actor: 1},
      {at: 8.92, actor: 2},
      {at: 11.28, actor: 0},
    ],
    cues: [
      {at: 0, text: 'I’m your tour guide. Let’s make a promise to someone who couldn’t come.'},
      {at: 4.075, text: 'We’ll send a postcard. One sentence about what we saw.'},
      {at: 7.31, text: 'One sentence? Easy.'},
      {at: 8.92, text: 'You haven’t seen Jon’s handwriting.'},
      {at: 11.28, text: 'Kit, you can check his work. Pick someone you’d like to write to.'},
      {at: 16.67, text: 'If you want a closer look at anything, go ahead. We’ll wait.'},
    ],
    mouth: envelope(
      '0029defc67cec77a98500000016da467da6833ac9976548accdcbcb98a728c9d61699652000000000029c8aed936eea52698' +
      '6310000003bfeb8beb86a9669aed77d8476688a986200004deb78ee85ca633100003aec7862000039aaeccb535acccba616d' +
      'ddd9439cddba83133320000000138e8012100017da5ed8ac613645bbba610000000000017b48aefeedcddd85dfb2159adb72' +
      '148a8520000000000000000000000000003746effc78437ed847dddd616878873389b600003bffdceb3300000029edbfda50' +
      '12100000000'
    ),
  },
  'walk-witness-greek-philosophy-reception': {
    src: walkWitnessGreekPhilosophyReception, duration: 5.76,
    speakers: [
      {at: 0, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Here’s a game for the first room.'},
      {at: 2.155, text: 'Try to see the painting before you read its name.'},
    ],
    mouth: envelope(
      '0017e9695fedcb9734bc939db624686520000000000049afffd768778beb9a28bcba55875430000000493226effdaa97b996' +
      '4698644200000000'
    ),
  },
  'witness-greek-philosophy-reception': {
    src: witnessGreekPhilosophyReception, duration: 24.67,
    speakers: [
      {at: 0, actor: 0},
      {at: 6.64, actor: 1},
      {at: 7.97, actor: 2},
      {at: 10.7, actor: 1},
      {at: 12.11, actor: 0},
    ],
    cues: [
      {at: 0, text: 'See the patch of blue at the end of all those arches?'},
      {at: 4.69, text: 'Who gets to stand in front of it?'},
      {at: 6.64, text: 'Two men arguing.'},
      {at: 7.97, text: 'How do you know they’re arguing?'},
      {at: 10.7, text: 'Look at their hands.'},
      {at: 12.11, text: 'Plato points up. Aristotle holds a hand out flat.'},
      {at: 16.425, text: 'Raphael put them at the center of a meeting he imagined.'},
      {at: 19.555, text: 'You saw the hands. You supplied the argument.'},
      {at: 22.285, text: 'What else could those gestures mean?'},
    ],
    mouth: envelope(
      '0028a9dfd995388841367228dfec74300000000000001474dfffd74997cb89cb83255442000000000000000000000028c8da' +
      '566aa74cccccab63adb64778521221000026dfdefda83029c8334210000001346bde85d76bbaabbccdedca735bbcb7216bdd' +
      '9227775454200003a94c75ffc75798520000000000016cc828ec428ba84430389510000000029ffc776e9369cb649eb56a79' +
      'ccb9db6126fe930120000000000004dea49ffffe904b73abca6787affc69c99dccb9469bb99aaabb847b9730000000004dda' +
      'bfedba9baa887420000004bb9b64cec64ccba628aa9510000000017fffd9427a24cb637a85578734a8766300000000'
    ),
  },
  'witness-zeno-elea': {
    src: witnessZenoElea, duration: 35.32,
    speakers: [
      {at: 0, actor: 0},
      {at: 13.19, actor: 1},
      {at: 14.01, actor: 0},
      {at: 15.64, actor: 2},
      {at: 16.81, actor: 0},
      {at: 21.55, actor: 1},
      {at: 22.57, actor: 0},
      {at: 26.56, actor: 2},
      {at: 29.9, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Zeno looks as though he’s watching our feet.'},
      {at: 3.825, text: 'Let’s try a version of his puzzle.'},
      {at: 5.465, text: 'Call out when the runner gets halfway.'},
      {at: 13.19, text: 'There.'},
      {at: 14.01, text: 'Half of what’s left?'},
      {at: 15.64, text: 'There.'},
      {at: 16.81, text: 'And again.'},
      {at: 21.55, text: 'He made it.'},
      {at: 22.57, text: 'You saw him finish. Now give me the last halfway point.'},
      {at: 26.56, text: 'Give me a mark, I can still split the gap.'},
      {at: 29.9, text: 'Then why should a list that never ends stop someone from moving?'},
    ],
    mouth: envelope(
      '0028eeffffecc9124ab54dfea8ba630026970267bddcb83115fc5101210000000000000000000028e94469bda7feb9fe84a7' +
      '35ba58a410000000000000000000028ffedcaaca9adb853622376315a9741000000000000000000000000000000000000000' +
      '0000000000000000000000000000000000000000000000000000000000000000016ddca986200000017fea5995bc769ceb51' +
      '1110000000000014becb962000000000000003acddca74aa7542000000000000000000000000000000000000000000000000' +
      '0000000000000000000000000000000015bbaceea44100000000265668ffedaba415b97312431000000000017c717d9afc8e' +
      'cceffd95635ac704ca82267421000000014de84dfffffe978850000000000158439854423986331267113234310000000006' +
      'fffb20000000000267bbbccc9aadc68deddee9466435d9bffdabb34ccba975544101566cc41468bbbb9526989accc7363320' +
      '0000000'
    ),
  },
  'witness-socrates-trial-death': {
    src: witnessSocratesTrialDeath, duration: 30.66,
    speakers: [
      {at: 0, actor: 0},
      {at: 6.14, actor: 2},
      {at: 7.62, actor: 1},
      {at: 10.7, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Find the person on the floor, wrapped in red.'},
      {at: 4.0, text: 'Tell me what that face looks like.'},
      {at: 6.14, text: 'I can’t. It’s covered.'},
      {at: 7.62, text: 'And yet I’d have written, everyone looked heartbroken.'},
      {at: 10.7, text: 'A painter can do that to you.'},
      {at: 13.405, text: 'Plato begins one account of the death of Socrates with a question.'},
      {at: 17.855, text: 'Was the man telling the story there in person?'},
      {at: 21.735, text: 'He says he was. Then he lists the people in the room.'},
      {at: 26.515, text: 'Plato himself? Apparently he was ill.'},
    ],
    mouth: envelope(
      '00029effe95dfc768bcb9326ccb96200000000014be92137cbacd852100000000000000000000000136beffffc9c724bb512' +
      '5ccb8556aa424563100000004817fea3100000025136daa7100002799ceefdcd85cd7463028a78cacd951014ad80242127f9' +
      '002762100000000245dadc768436768856212366763000000000000000000000000029fffb37ccb74a5aca844bffe9379874' +
      '54157bb313379713336a74786269b587444323200000000000000000029d825feffffffdc944aaa986545cdedba69988988b' +
      '826acb8446532000000000000000000000005fc68da6b95cdb863420000000000000000000003bfc7ccbcd8576349227c728' +
      'a99999db86653100000000000000000006ffc55affd88ba979ffd841000000000000000000000000038679ffb5797698999f' +
      'fea52100000000'
    ),
  },
  'witness-plato-cave-book-vii': {
    src: witnessPlatoCaveBookVii, duration: 33.58,
    speakers: [
      {at: 0, actor: 0},
      {at: 7.37, actor: 1},
      {at: 9.19, actor: 2},
      {at: 12.17, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Take the prisoner’s seat for a moment. Watch just the shadows.'},
      {at: 7.37, text: 'The horse is moving.'},
      {at: 9.19, text: 'So is the fire.'},
      {at: 12.17, text: 'Now look at the little brass figures.'},
      {at: 14.705, text: 'Two objects. A horse and a jar.'},
      {at: 18.265, text: 'Can you tell how far they moved from the shadows alone?'},
      {at: 22.58, text: 'In Plato’s cave, turning to face the light hurts.'},
      {at: 26.555, text: 'For a while, the shadows look clearer than the things that cast them.'},
      {at: 30.445, text: 'What would persuade you to keep looking?'},
    ],
    mouth: envelope(
      '0015db214815c98dc9678ab71026876655553100000000000003aeb377429fd9643855697567653221000000000000000000' +
      '000000000000000000000000000000000000000000000000377be958748beb8852000000000000000000005efe749239bba7' +
      '531000000000000000000000000000000000000000003bdeffc66735bcb624643adca65633a8469743420000000000137fed' +
      'e828b7301344200000004c828ffec834437ba638dcca764200000000000000000139ffe9268fffc89db526fffc8abaabddca' +
      '863112577667a8578769abba98753100000000000000000000003ab973004ca35ed86cd8325ba985014affffffb68338db88' +
      '53aabba950000136ccb950269720000015cfffffffecc998caca55cb3134bdeffed84877516a875257134887442395332000' +
      '0000000000000000000002afb7eb128b776adda359cdc836650257316a51342100000000'
    ),
  },
  'walk-witness-seneca': {
    src: walkWitnessSeneca, duration: 5.69,
    speakers: [
      {at: 0, actor: 1},
      {at: 2.45, actor: 2},
    ],
    cues: [
      {at: 0, text: 'I was going to write, I saw a horse.'},
      {at: 2.45, text: 'You still can. Leave room for a few more words.'},
    ],
    mouth: envelope(
      '002aec639fdaa8afea40015bb7469ffdb615ec6224442000004b64bfd648fea87510017ee94afda33adc83028ccbbb976995' +
      '10133200000000'
    ),
  },
  'witness-seneca': {
    src: witnessSeneca, duration: 36.95,
    speakers: [
      {at: 0, actor: 0},
      {at: 2.87, actor: 2},
      {at: 4.94, actor: 1},
      {at: 8.42, actor: 0},
      {at: 29.17, actor: 2},
      {at: 33.47, actor: 1},
      {at: 34.43, actor: 2},
    ],
    cues: [
      {at: 0, text: 'How does this man look to you?'},
      {at: 2.87, text: 'Worried. His mouth’s hanging open.'},
      {at: 4.94, text: 'I saw that name up there and thought, poor Seneca.'},
      {at: 8.42, text: 'That was my first thought too. This face used to pass for Seneca.'},
      {at: 13.275, text: 'Then a different portrait turned up, with his name carved into it.'},
      {at: 16.735, text: 'And on the back of that very same carving?'},
      {at: 19.015, text: 'Socrates. Try reading Seneca instead.'},
      {at: 22.48, text: 'In a letter to a friend he asks how much of our distress comes'},
      {at: 26.505, text: 'from things we imagine are about to happen.'},
      {at: 29.17, text: 'My brother sent a message last night. Call me when you can.'},
      {at: 33.47, text: 'Is he all right?'},
      {at: 34.43, text: 'He wanted Dad’s recipe for soup.'},
    ],
    mouth: envelope(
      '0015ccbb7ca7beddcba639d921148997410000000000000000000000003bcbefd6000005d78ffd724adbbbbaa62786410000' +
      '3747dfdafc527bccbbb5028dcba85204dffb40000000016fc6667ba9438ca510000002875967dda34cd9314cc82268aba841' +
      '0000000029d964cfc878a53627dda653bfda79aed93367400000000000000000005eeb6cb35a51498447a515898677510000' +
      '16dab9dedb95599527952344420000000003cdcbb838e93233ba56efeb78beca858efc77a99a6100028bc535468633441000' +
      '0000000000000149ffddfddfd9dfe938caa855cc73100000004dfffffe828b46ab715cdb996325dcbb877389500259eefffc' +
      '43999adb76a9b85beb7696159cba634ab714cb956cedcbcbb95799753000003ada7db6268763264200004cda7fdcfc55cec7' +
      '8cccc934ba3369663138b96420000000000000000124cffffffeedc9214997532100002786aced847a984000005efffffd64' +
      'bcb8424a94222772266349fb300000000000000'
    ),
  },
  'witness-cynic-frank-speech-in-public': {
    src: witnessCynicFrankSpeechInPublic, duration: 30.43,
    speakers: [
      {at: 0, actor: 0},
      {at: 13.61, actor: 1},
      {at: 15.78, actor: 0},
      {at: 22.59, actor: 2},
      {at: 23.55, actor: 0},
    ],
    cues: [
      {at: 0, text: 'There’s a child’s face, low on the left. Follow the light.'},
      {at: 5.04, text: 'It comes from the lantern of Diogenes, the Cynic.'},
      {at: 8.945, text: 'In a story told long after he lived, he lights it in broad daylight.'},
      {at: 13.61, text: 'Daylight? It looks like midnight.'},
      {at: 15.78, text: 'It does. The painter has his own ideas.'},
      {at: 19.235, text: 'Diogenes says he’s looking for a human being.'},
      {at: 22.59, text: 'In a crowd?'},
      {at: 23.55, text: 'That’s the sting. Imagine him stopping in front of us.'},
      {at: 27.355, text: 'What would you have to do to pass his test?'},
    ],
    mouth: envelope(
      '003bb78378dcdc6443cec83367520000029effebaaabc95100111000000000000029ffecccbb830131000000000000000000' +
      '0144159bcb9753267777679ba87435655302788896257665553221001479bd85100100000000000000000016db657fffc649' +
      'da5afffebced8125436567753000003aa9dfe8147993576205effe805ec96544201200000028efecb86430000000136627d8' +
      '4bde97bb7420000003504ddca65410000000000004916fec9ad8aee935db8defffeb966987654000000003cffffa3beca986' +
      '678b9643865a8038986224bca665235adcb9853bdc975321000015cb425dcbba60000000005fd736658665beb87400000000' +
      '04efffdbffffdca8c44b99726feb745ca9777200000000018a3a968acddb9b9423438deb8641000023158b96656525884353' +
      '010000000'
    ),
  },
  'witness-epicurean-fourfold-remedy': {
    src: witnessEpicureanFourfoldRemedy, duration: 37.87,
    speakers: [
      {at: 0, actor: 0},
      {at: 14.4, actor: 2},
      {at: 18.47, actor: 0},
      {at: 30.59, actor: 1},
      {at: 33.32, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Can you see the rows of letters on the stone at the bottom?'},
      {at: 5.16, text: 'Another man named Diogenes put philosophy on a public wall in Oinoanda.'},
      {at: 10.405, text: 'He wanted strangers to have the benefit of Epicurean arguments.'},
      {at: 14.4, text: 'What could you put on a wall that might help a stranger?'},
      {at: 18.47, text: 'Take the fear of being dead.'},
      {at: 20.915, text: 'Epicurus argued that to suffer you need to feel something.'},
      {at: 25.305, text: 'At death, all feeling stops. Who’s left to suffer?'},
      {at: 30.59, text: 'I’m thinking of all the things I’d miss.'},
      {at: 33.32, text: 'I wonder how many people stood at that wall thinking exactly that.'},
    ],
    mouth: envelope(
      '0005dffda98acbbb99979cccb757a538db437986577558888867866eeccced930004c9278aa24bc810000000000000000000' +
      '00005effb8feb9987778864abcfb5587666420396028cda35616b87687213894b6028eeb9862278635bcdedba98753432000' +
      '0000000005ffffd88a6964afffea88545645757b702883ceea13853424a93614afffec9cda414553027620000159ee718fb2' +
      '7fa0015de946dccdc847ca987899400003ac8cdcc94326a9448433aebdc68763000000147ce8013a824bfecdc897217edb86' +
      '44b985311000000000016b4716efffd78dffb46ced717fb437767bc4039bbc9369abaa9736725efeb6798201575200000000' +
      '00000005c60002affc7200000000005fffb4239cbbbbb86646a84012100000000000003bedc737ab95112676697125850000' +
      '00000000000015984139e84abcea3110003adebda04bb969c7368ce9355200000004efeefedbcb78deeeeda46bb61586544a' +
      'ca628ca426deeb864214bb86aa777699beb4135bc98cb9740000000000'
    ),
  },
  'witness-skeptical-arguments-preserved': {
    src: witnessSkepticalArgumentsPreserved, duration: 36.21,
    speakers: [
      {at: 0, actor: 0},
      {at: 12.31, actor: 2},
      {at: 16.16, actor: 0},
      {at: 29.96, actor: 1},
      {at: 32.6, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Of all the passengers in this storm, one keeps eating.'},
      {at: 5.92, text: 'A pig. At least, that’s how the story goes.'},
      {at: 9.075, text: 'Pyrrho is said to have pointed it out as a model of calm.'},
      {at: 12.31, text: 'Maybe it’s terrified. It just happens to be hungry.'},
      {at: 16.16, text: 'Can we tell?'},
      {at: 17.96, text: 'Centuries later, the skeptic Sextus describes a practice.'},
      {at: 22.035, text: 'Set the reasons on one side against the reasons on the other.'},
      {at: 25.765, text: 'When the two seem equally strong, you may find judgment suspended.'},
      {at: 29.96, text: 'I still want somebody to steer the boat.'},
      {at: 32.6, text: 'Good. You can do that and keep the question open.'},
    ],
    mouth: envelope(
      '003987dfffeca9525b8302577535aaa7489855a99974676328aa87777520000000000000267bffffe815d9258ca64dea6300' +
      '000000000000000000025137ffd5010000000028c68efd8321006ea349c8857beec95674552100000016effffdb9668a5126' +
      'a7015cca535847bb9513669abdec688872245a9742100004cfebbfffa1344320001435cdb714ca8752000000365db520014b' +
      'd65c7459d9ac95776300000014afd659aa73000000000000000000000000159fe9699edb8adc934896315e946646fc303ae9' +
      '14899d715757964438964cee936914990126511210259fa05fc9dffecefdafecbdda8667988751254b8543488aa746559867' +
      'aec55741000000015cdc789fd9bfc56d705dfd9768cb8663000029eefd9115ea998632159734687524555646766443110000' +
      '004cdc94339eda9dd7249c99c9b975336ba98339bed72000000004cd94210015bdedca526caafecfe71330004efd834bb337' +
      '36a546abb7325320000000000'
    ),
  },
  'walk-witness-aristotle-across-languages': {
    src: walkWitnessAristotleAcrossLanguages, duration: 6.23,
    speakers: [
      {at: 0, actor: 2},
      {at: 4.62, actor: 1},
    ],
    cues: [
      {at: 0, text: 'How would you explain that storm to someone who’d never seen the sea?'},
      {at: 4.62, text: 'I’d start with the boat.'},
    ],
    mouth: envelope(
      '0002aeee95ffb33229ffffeb402445aeefedb835425bddddc958c63abcd95ed73325cddccb9964436ccb8432100003b82646' +
      'fc68526228cb7300100000000'
    ),
  },
  'witness-aristotle-across-languages': {
    src: witnessAristotleAcrossLanguages, duration: 32.57,
    speakers: [
      {at: 0, actor: 0},
      {at: 3.38, actor: 2},
      {at: 5.53, actor: 0},
      {at: 18.2, actor: 1},
      {at: 20.37, actor: 0},
    ],
    cues: [
      {at: 0, text: 'On the left page, look between those two faces.'},
      {at: 3.38, text: 'There’s a book open inside the book.'},
      {at: 5.53, text: 'This Arabic book about animals pictures Aristotle as a teacher.'},
      {at: 9.995, text: 'Let’s try translating just one word.'},
      {at: 13.205, text: 'If I asked how many animals were in this room, would you count yourself?'},
      {at: 18.2, text: 'I thought you meant dogs and things.'},
      {at: 20.37, text: 'See how easy it would be to lose an entire species? That’s our example.'},
      {at: 25.445, text: 'Scholars working in Syriac and Arabic faced choices like'},
      {at: 29.075, text: 'that as they translated and taught Greek philosophy.'},
    ],
    mouth: envelope(
      '003beffffd60017ec876423310000017ed604837cffffec7327a44db6458754310002aedeb7fb114dd64b957c944ab95375a' +
      '9200000000029c77527edda5a604b7256ba79cdec99866611593279524dfd966741367777862374822668521000000000000' +
      '29fd9a69fea7aeb8ad7368865a9641237eeb989ca864210000000000000000004eb38deda6dffd8622469fffeca504efffeb' +
      'a8425969ccb8457aaa8520000000000004b98bd7149ec820038734797520000003824ec56bbb830015abffd6122211231000' +
      '110000001368aa56ca34cddc649a6354168751379adfd96cdb548cdc863aa655654442000000005fd6148feb626a87511332' +
      '10000000003776afffe98ffe827a998678bedeca40378bcec58961000000005fea5338eda888557630143101216d76fb348c' +
      'a869ffa35ad857b7334ceb710128e9103ac94442275200000000'
    ),
  },
  'witness-augustine-confessions-memory-time': {
    src: witnessAugustineConfessionsMemoryTime, duration: 38.13,
    speakers: [
      {at: 0, actor: 0},
      {at: 23.79, actor: 2},
      {at: 24.85, actor: 0},
      {at: 28.31, actor: 2},
      {at: 30.3, actor: 0},
    ],
    cues: [
      {at: 0, text: 'A copyist gave this opening letter a great sweep of red and blue.'},
      {at: 4.875, text: 'Augustine’s Confessions begins as a prayer.'},
      {at: 7.865, text: 'Much later he thinks about reciting a psalm he knows by heart.'},
      {at: 12.365, text: 'We can try it with three things we know.'},
      {at: 16.16, text: 'A horse. A jar. A postcard.'},
      {at: 19.87, text: 'Once more. A horse. A jar.'},
      {at: 23.79, text: 'A postcard!'},
      {at: 24.85, text: 'Kit, where was that last word while I was saying jar?'},
      {at: 28.31, text: 'I was already waiting for it.'},
      {at: 30.3, text: 'And now? It’s a memory.'},
      {at: 33.075, text: 'Augustine asks how attention carries expectation into memory.'},
    ],
    mouth: envelope(
      '003629e85bca745115efa24c746fc55cbbbde826ab879937dfe827754cb9501138526cfea3128a749ceca85200000000003b' +
      'b8fc666efc515d916fc67aa985422766eec869785158feb97310000002afc569fffb259854644cc63566ed82655a61377557' +
      'dffc86541027a997339855ba8520000000000000000000029b5dc57feefdb63872114aea43aaa836cefda876531000000000' +
      '0000000000000000000000004a626ffd84355300000000003cb329edcbbb930000000029818ffb536dd9720000000000004d' +
      'd879cfeca7410004d925dfdb834420005c328eeeda730000000000000000000000000000000004717fc5325a775100000015' +
      'a72227fedbba438c737dda6315dcba610015ceddfeb9d9a787788636a98753100003acbbb6ddaadaa9647dca9cc821699998' +
      '50000004bdeedddccca9886300000000000000028b37dfffffecb98400000000000005fffedb755cbba74cfd7424348cb813' +
      '6ee825667333225bccb87b5255893236bb86677655ab86acdb8776310000000'
    ),
  },
  'witness-porphyrian-tree-classification': {
    src: witnessPorphyrianTreeClassification, duration: 31.25,
    speakers: [
      {at: 0, actor: 0},
      {at: 8.92, actor: 2},
      {at: 10.85, actor: 0},
      {at: 18.99, actor: 1},
      {at: 20.49, actor: 2},
      {at: 22.19, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Start at the top. Count down four circles in the middle.'},
      {at: 4.63, text: 'The fourth says animal. Now go down one row and to the right.'},
      {at: 8.92, text: 'Leo. A lion.'},
      {at: 10.85, text: 'A broad kind, animal, and a narrower one, lion.'},
      {at: 14.905, text: 'That’s a genus and a species. Where would you put the horse?'},
      {at: 18.99, text: 'Beside the lion.'},
      {at: 20.49, text: 'Even if it’s made of brass?'},
      {at: 22.19, text: 'This later tree draws on distinctions taught by Porphyry.'},
      {at: 26.095, text: 'Before we give the horse a place,'},
      {at: 27.865, text: 'we need a better account of what we’ve been calling a horse.'},
    ],
    mouth: envelope(
      '00135aec63752527b7000000000015dd824deca62028ffc78cfc426aa66aaaba647520000000000000000000000002625efd' +
      '7115bca523aaa9885100000000000039bb96adb9cfebaaba88dffdb86bba87358799a741012000028dffea86100000000000' +
      '05eddabeb620000000386cffd8226ba99873116bb875554310039babbceffecb978a986541003cfeccb86420000000000005' +
      'e86bb337dfeca8553797886cd944655434200000000000002afffb6d95ea38415feb6322566410000158569ffeca403a88bc' +
      'a75321000004dcafa4834cec9303addb61244200000029d765aeffc6377256aca8642137dedd9689747656c95677b96525ac' +
      '63ada403bea337a986200000000495becc76fb16eb55fe958743aea7988ddecbd65ea47bc626adc984787bd889339a6235bf' +
      'eecb98624cca5125510000000'
    ),
  },
  'walk-witness-vedanta': {
    src: walkWitnessVedanta, duration: 8.22,
    speakers: [
      {at: 0, actor: 0},
    ],
    cues: [
      {at: 0, text: 'We’re crossing into South Asian debates.'},
      {at: 3.345, text: 'The questions travel with us. Each tradition has its own history.'},
    ],
    mouth: envelope(
      '002ad81336b8469baa97a95454469bb93028cda86787566ec94112310000000000005c68fc669ffd647cea9eaaeabd842431' +
      '00000000000016f939628a6ad978b8744667a435ffeb765543423553100000000'
    ),
  },
  'witness-vedanta': {
    src: witnessVedanta, duration: 35.37,
    speakers: [
      {at: 0, actor: 0},
      {at: 13.93, actor: 1},
      {at: 14.81, actor: 0},
      {at: 17.45, actor: 1},
      {at: 18.67, actor: 0},
    ],
    cues: [
      {at: 0, text: 'These long leaves carry part of the Sāmaveda.'},
      {at: 3.645, text: 'The example I want you to try comes from a different text.'},
      {at: 7.195, text: 'I hand you a lump of wet clay. You work your thumb into the middle.'},
      {at: 11.695, text: 'Pinch the rim. What have you got?'},
      {at: 13.93, text: 'A jar.'},
      {at: 14.81, text: 'Now press it flat.'},
      {at: 17.45, text: 'I’ve still got the clay.'},
      {at: 18.67, text: 'Śaṅkara, a thinker in the Vedānta tradition,'},
      {at: 21.825, text: 'asks us to notice a dependence. The jar needs the clay.'},
      {at: 25.265, text: 'The clay can do without the jar.'},
      {at: 27.695, text: 'He uses that distinction to explore how everything depends on Brahman,'},
      {at: 32.285, text: 'the reality underlying all these forms.'},
    ],
    mouth: envelope(
      '003afc87cffffeeeca8554159cba7026bca842550269b9abaaa9537aa853543100000000005fc8dffb6cffedd7458ea34444' +
      '68765226bcb7449b715e81137422364013421000110028c89ffea6ceffffd6027545ab600133799764100000000039ccaffc' +
      '524b7325ba8ba5896228998579a9300000138b63449ddeb9a8100000000015865496efe9011000039938eea84100000003ce' +
      'b529ec7aef91210027ec8301210000000000000000000000002656bd88e72416eca510000013669ffe938a9986420004a75c' +
      'fe96cca97584cfd9544476753366525dfd9842656c967536bcdfd748a6775654539dda56422321454bfffdbcb84441468544' +
      '2000001337ffeb95114a97cfd875887402427a853100000000001129feffc9c77fa38779b7568856b83522affc759cc628ff' +
      'c6a9226564113037a9985349a986315dffda986420000028aefffffa257886100029ddabbdeca87769b988963139a8544321' +
      '00000000'
    ),
  },
  'witness-patanjali-yogasutra-manuscript': {
    src: witnessPatanjaliYogasutraManuscript, duration: 34.42,
    speakers: [
      {at: 0, actor: 0},
      {at: 7.07, actor: 2},
      {at: 10.1, actor: 1},
      {at: 11.32, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Rest your eyes on the dark line between these two pages.'},
      {at: 6.2, text: 'What happened?'},
      {at: 7.07, text: 'I’m still trying to put a handle on that jar.'},
      {at: 10.1, text: 'I gave mine two.'},
      {at: 11.32, text: 'These pages come from a later copy of the Yoga Sūtras,'},
      {at: 15.165, text: 'traditionally attributed to Patañjali.'},
      {at: 18.405, text: 'The text sorts the activities of the mind.'},
      {at: 21.855, text: 'Seeing that line clearly is one thing. Remembering a jar is another.'},
      {at: 26.915, text: 'Even accurate knowledge counts as a movement of the mind.'},
      {at: 31.065, text: 'What would it take to still those movements?'},
    ],
    mouth: envelope(
      '004eeb847ff95ffea997438dca406fffc414accb98766735cb988a965457dc627bb954642354100000000000000000000000' +
      '0000000000000000000000002ac67a917fc64210003afa4326ea513239bcdeea5826eee9239dedcedaaaaba8413488544200' +
      '0003b86ea6ceda62369630000004deb54affc56aa9534216ca64bcdefe97917c5169aa845c639a9de94979cb335654452000' +
      '000028caecbffffb37da76595661317effeb7868630000000000000000000000000004859fc339abdffc42654dd702698834' +
      '777553268bb97654320000000000000000000016cffffebbffdb826dffdcdb843bca7139866300000000000000028fefcadc' +
      'a957dfedb9759aa7224331000000000000000004ddefc3149a55bedb99741341258842459865643002689cdc638a753268a9' +
      '975444211000000000000000000000001565b981249b6000013578634cdcb967ccda755642123310000000000'
    ),
  },
  'witness-nyaya-smoke-fire-inference': {
    src: witnessNyayaSmokeFireInference, duration: 29.25,
    speakers: [
      {at: 0, actor: 0},
      {at: 6.32, actor: 2},
      {at: 8.2, actor: 0},
      {at: 22.36, actor: 1},
      {at: 25.12, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Just below the snowy peaks, there’s a wash of gray. Where’s the fire?'},
      {at: 6.32, text: 'You’re assuming that’s smoke.'},
      {at: 8.2, text: 'I was hoping someone would catch me.'},
      {at: 10.565, text: 'NASA describes winter haze over northern India.'},
      {at: 13.995, text: 'In a classic example from Nyāya,'},
      {at: 16.025, text: 'smoke gives you a reason to infer a fire on a hill.'},
      {at: 19.925, text: 'You have to know smoke goes with fire.'},
      {at: 22.36, text: 'And that you’ve really got smoke on that hill.'},
      {at: 25.12, text: 'Exactly. How much of that can this photograph establish?'},
    ],
    mouth: envelope(
      '00168325edeefa4945acca427b8410122000003be96a9414efb445565017efecb6000000000000000000004efc423826feba' +
      'a8510000000000000000000000028dfd647fffedba7301235ccba6201100000003acda46de828a8545aa9874014973343654' +
      '3000000000017ee947b76644bec9323ae95676aeeca759c97aabba78aacea57653100000000000003cfb47ce9875b968ffe9' +
      '48b63799acdeca8520000136679ffb3116c769efeb9bccea77775357875115ffdca541225baa99987768dc85210000000000' +
      '00039be925ffffffea7556ab9329ee9575139ba865310000279cb5783125bfffc8ea344437cfd5120004b8448a7027620000' +
      '0002664ce911389630000000000004ddb955865cfe92016ded987ed7589fe836866fc6364234200000000'
    ),
  },
  'witness-jainism': {
    src: witnessJainism, duration: 62.77,
    speakers: [
      {at: 0, actor: 0},
      {at: 3.26, actor: 1},
      {at: 8.21, actor: 0},
      {at: 11.06, actor: 2},
      {at: 13.29, actor: 1},
      {at: 17.07, actor: 0},
      {at: 22.43, actor: 1},
      {at: 23.96, actor: 2},
      {at: 25.83, actor: 1},
      {at: 27.86, actor: 0},
      {at: 57.04, actor: 1},
      {at: 60.05, actor: 2},
    ],
    cues: [
      {at: 0, text: 'Jon, take the left screen. What do you see?'},
      {at: 3.26, text: 'A horse. I’d know those ears anywhere.'},
      {at: 8.21, text: 'Kit, on the right?'},
      {at: 11.06, text: 'A jar. Where did the horse go?'},
      {at: 13.29, text: 'Wait. You switched the sculpture.'},
      {at: 17.07, text: 'Watch the middle.'},
      {at: 22.43, text: 'There it is.'},
      {at: 23.96, text: 'Just one sculpture.'},
      {at: 25.83, text: 'And two shadows.'},
      {at: 27.86, text: 'Our museum made this experiment. The lamps explain the shadows.'},
      {at: 32.805, text: 'For Jain philosophers, many-sidedness belongs to things themselves.'},
      {at: 37.305, text: 'Imagine melting the bronze and casting a bell.'},
      {at: 40.765, text: 'The metal persists while the shape changes.'},
      {at: 43.645, text: 'Which of those facts could you leave out?'},
      {at: 50.92, text: 'Try tilting the bronze. What happens to your sentence?'},
      {at: 57.04, text: 'I’ve crossed out the part about you switching it.'},
      {at: 60.05, text: 'Leave the crossing out. That’s the best bit.'},
    ],
    mouth: envelope(
      '002afda752000017c34ddec402448b75430000000017fb3adbdbab8410000000004b84afeb62343103ccaceb8b7439cb753b' +
      'dbb8688531000000000000000000000000000000000000000000000000000000004975cdddccca7520000000000000000000' +
      '0000000000000000000000378efeeec9400000004dfea5b79d94214b98741000003cd7100000000000027989b955ea53015b' +
      'a59e8145400000000000000000000000000000000028b5333bffd86631000000000000000000000000000000000000000000' +
      '000000000000000000000000000000000000000000000000027abccbdb84220000000000000000003bb3257affedb8334bb4' +
      '1369a83000000000028a637fb58dc963001100000000000000000000003acefffea9dcb847bb8348344344ba98a941200000' +
      '00000004cffffd84125875759ffdcba79cd9ab732232000000000000006c6afffe94befb553277543115bfedfc78ddb96457' +
      '5424ccfeb943654b98536658fd8774231000000000000003cfeb6998afec726cdea5bec8666543378424aba5338875bb8421' +
      '00000000000000004efa4b827669e9312245bfd97889a72158cefb555222100000000000028e94ac65fea733cd6100124438' +
      'a8779886ba741000100000000000000000000000000000000000000000000000000000000000000000000000000000000000' +
      '000000000000000000016bdeffa136bea526cccb65eedb8544552000000005fc78a605fc6538ed779eeb3475213200000000' +
      '000000000000000000000000000000000000000001583014ae9437d70250138feb51675dfb32359a86587468354221001000' +
      '003bd75a16fe738aa975200000003ad504a7fb412775100000000000'
    ),
  },
  'witness-south-ashoka-public-dhamma': {
    src: witnessSouthAshokaPublicDhamma, duration: 29.46,
    speakers: [
      {at: 0, actor: 0},
      {at: 4.79, actor: 1},
      {at: 5.49, actor: 0},
      {at: 21.43, actor: 2},
      {at: 27.19, actor: 0},
    ],
    cues: [
      {at: 0, text: 'One last look. Count the lions’ faces you can see.'},
      {at: 4.79, text: 'Three.'},
      {at: 5.49, text: 'There’s a fourth looking away.'},
      {at: 7.515, text: 'These lions crowned a pillar at Sarnath.'},
      {at: 10.615, text: 'In a separate rock edict, the emperor Ashoka asks religious communities'},
      {at: 15.795, text: 'to listen to each other and take care with criticism.'},
      {at: 19.495, text: 'Who’s getting your postcard, Kit?'},
      {at: 21.43, text: 'My brother. He says I always finish his sentences.'},
      {at: 24.765, text: 'I’m leaving him half the card.'},
      {at: 27.19, text: 'Thank you for walking with us.'},
    ],
    mouth: envelope(
      '0028defedc9558a8300000003aeeb66dceddba86526ed84696785279668ba742000000000000000000000000000000000029' +
      'dea5100000039b96613aed831586158889a98630000000000004dec78efda998864327aecba98504bcacb7228b5145afeb77' +
      '75100000000004dba679fa029c57b71387588411110000004d95efe928eeb688678ee8137a8410000004effb54267bede98d' +
      '745cffffa2589754378abcd746b955995267a749730000029da558e9025bffdb96a6138a5667957852000000000000000000' +
      '05fb7ec8ffeb44962257415ca400028dc9cfd8974100003ab6ec8ffefe8114ddd94468336d94685244310000000000005eee' +
      'fdcdbbb98cb415625db641000000000000000000000005fffb327fec9510029dade838aa976641276200000000'
    ),
  },
};

export const witnessQuestions: Record<string, {question: string; answer: MuseumDocentRecording}> = {
  'witness-greek-philosophy-reception': {
    question: 'What if I start somewhere else in the painting?',
    answer: {
      src: answerWitnessGreekPhilosophyReception, duration: 14.09,
      cues: [
        {at: 0, text: 'Try starting with the figure sprawled on the steps.'},
        {at: 3.525, text: 'That’s usually taken to be Diogenes.'},
        {at: 6.495, text: 'He’s found a place to read in the middle of all this.'},
        {at: 9.935, text: 'Suddenly I’m interested in who can afford to ignore the conversation.'},
      ],
      mouth: envelope(
        '00136cb7b84bcb626baaa625304a799566417fecca757a98787397101465200000000005ff901586303aed978b55ab538644' +
        'a74abdfa488877644420000000000003b948feca26dd9456646a75bfdcb967989a848864a9547c9412320000000000000001' +
        '38fecedeecaaa76646cbfd998747fc56cc625ee9235b55dfffffeb8521357ca876bd95666300000000'
      ),
    },
  },
  'witness-zeno-elea': {
    question: 'What could make this race take forever?',
    answer: {
      src: answerWitnessZenoElea, duration: 15.25,
      cues: [
        {at: 0, text: 'Imagine a different race.'},
        {at: 2.285, text: 'At every mark you have to stop for one full second.'},
        {at: 5.905, text: 'Just the pauses would take forever. In the original puzzle,'},
        {at: 10.125, text: 'what stops the time for each stage from shrinking as the distance does?'},
      ],
      mouth: envelope(
        '003adeb54bec85a617d7137535776312210000000005d75fb6dedeedb9402587b6278976aea200039746ffedb614dec9668a' +
        '30253222000000000016fd98504b3125dffc7ad857401672446a50139efd733200000000113afffecdb5beb9426954557620' +
        '00029ea886a7345b36acc97327704dd6256667bec7443564100039a7877cdc63874552000003973496d97346323674222000' +
        '00000'
      ),
    },
  },
  'witness-socrates-trial-death': {
    question: 'How did the storyteller feel at the time?',
    answer: {
      src: answerWitnessSocratesTrialDeath, duration: 16.3,
      cues: [
        {at: 0, text: 'The narrator is Phaedo, a character in Plato’s dialogue.'},
        {at: 4.795, text: 'He remembers a strange mixture of pleasure and pain.'},
        {at: 8.735, text: 'He says the group went from laughing to crying.'},
        {at: 12.625, text: 'That’s a detail I’d miss if I had only this painting.'},
      ],
      mouth: envelope(
        '003cffffccec825985b930003ced738653100000000002aff9137efd615ad943ab637952499aa8763000000000000000005e' +
        'd65ebbb988b842375676425999999756cd52656cc50015ba689545314886544210000000000018ea6bdfec9875322636dfff' +
        'a0139b951004dd9867cfffa2159423346edb96311000000000000269c416db4bb728edccdb529dc832574aa6bc527febbcb6' +
        '39d733038a9733455410000000'
      ),
    },
  },
  'witness-plato-cave-book-vii': {
    question: 'What does Plato think a teacher can do?',
    answer: {
      src: answerWitnessPlatoCaveBookVii, duration: 14.73,
      cues: [
        {at: 0, text: 'Getting used to the light takes practice.'},
        {at: 2.875, text: 'In the Republic, education turns the whole person toward what’s good.'},
        {at: 7.175, text: 'Even the best students have to return to the cave and help govern.'},
        {at: 11.325, text: 'How much would you trust a guide who couldn’t find the way back?'},
      ],
      mouth: envelope(
        '0026527cdeb53367a9ab963113336a51204b60145325840000000000004dffeb34ab49c8301018d8764bb669a659a965a524' +
        'aca24bea6755567779b73893433ad9411000000000016eddfa5dc7a956a7454355127931576526efd8314437da6552004a77' +
        'be7028fb474332000000000000017fecfc676d89eda58ea67a47fec985246c7149d9723ada889ba64ca520000000000'
      ),
    },
  },
  'witness-seneca': {
    question: 'Is it a mistake to act on a warning?',
    answer: {
      src: answerWitnessSeneca, duration: 14.28,
      cues: [
        {at: 0, text: 'Take Kit’s message. You can call back straight away.'},
        {at: 3.575, text: 'Can you do it without inventing a disaster in the meantime?'},
        {at: 6.735, text: 'Seneca lets his friend in on the habit of anticipating sorrow.'},
        {at: 10.145, text: 'There’s a difference between acting'},
        {at: 11.495, text: 'on a possibility and suffering it in advance.'},
      ],
      mouth: envelope(
        '00138930101594145874457631420000002885b76fe98fc3379fc8befd866610000000015cfe99ffd9abffb7bfb7feb58bc9' +
        '699fec6668a99abbaa8336653200000000015cfd9bfd656426edbacbaba967b94ba76578634743269657678cca8631000000' +
        '00039978fa1495325ac89d601599a93385337b971489866bba9556bc339baba9ba934eeb63212200000000'
      ),
    },
  },
  'witness-cynic-frank-speech-in-public': {
    question: 'What gave him the nerve?',
    answer: {
      src: answerWitnessCynicFrankSpeechInPublic, duration: 16.56,
      cues: [
        {at: 0, text: 'Cynics made a practice of needing very little.'},
        {at: 3.525, text: 'Think how much easier it is to challenge'},
        {at: 5.955, text: 'a rich host if you can walk away from the dinner.'},
        {at: 9.985, text: 'The hard question is whether you’re exposing a real vice,'},
        {at: 14.085, text: 'or just enjoying the attention.'},
      ],
      mouth: envelope(
        '00036afffa5bafeca717d8115976675bba8698863239dca998aa5566653100000000000000005e86dffb575afea7bcca5158' +
        '754424577feba88a8bc4566dfc74574110026349824be944cfd71697dffec9512689835ffea6420000000000000000000000' +
        '2766cfffc415b95658a965bc844c95b98deec853364aca79dda67867aefda4498888479741000000003bb57bc87523899657' +
        'abbbccb8799744687433332100000000'
      ),
    },
  },
  'witness-epicurean-fourfold-remedy': {
    question: 'Does Jon have a point about missing out?',
    answer: {
      src: answerWitnessEpicureanFourfoldRemedy, duration: 14.95,
      cues: [
        {at: 0, text: 'Suppose I die the day before my daughter’s wedding.'},
        {at: 3.405, text: 'I won’t sit there feeling left out.'},
        {at: 6.045, text: 'But compare that life with one where I get to dance with her.'},
        {at: 10.345, text: 'Could losing a good thing be a harm even if I never feel the loss?'},
      ],
      mouth: envelope(
        '0013655ceebacbb749a987543547a97431588774388535548866443100000000000027ccfc74558c7029baa6127988889940' +
        '26a98741110000000000038449b49ffb6eda48a976410027829ebabddddd717b4137728eba52349414553200000000000000' +
        '000000028c8beffc8ceea59d8216fda846ffe937fda865420000017ecde98eeffc8d7236ccdea535cbfd731376410000000'
      ),
    },
  },
  'witness-skeptical-arguments-preserved': {
    question: 'How can I act if I suspend judgment?',
    answer: {
      src: answerWitnessSkepticalArgumentsPreserved, duration: 14.87,
      cues: [
        {at: 0, text: 'Sextus says the skeptic still follows appearances.'},
        {at: 3.695, text: 'The deck feels slippery. You reach for a rope.'},
        {at: 6.845, text: 'Hunger, custom, and what you’ve learned to do can all guide you.'},
        {at: 11.785, text: 'How much belief that lets back in is still disputed.'},
      ],
      mouth: envelope(
        '00027fb2226b435a963227534b516b52434afea413bfffc782aecba73354211000000000000464ed51116db85669b4258632' +
        '10000125968fb57834cc96cea500000000000016ceca79863000259564487755bdba88fb5995bffc6447ffea84399429ffe8' +
        '6dddb657731000000000000000017dffe8234bbdcffb2116e937c5146c616fda865a86866bfe9365339853243100000000'
      ),
    },
  },
  'witness-aristotle-across-languages': {
    question: 'Did every book take the same route?',
    answer: {
      src: answerWitnessAristotleAcrossLanguages, duration: 14.86,
      cues: [
        {at: 0, text: 'The picture comes much later than many of those translations.'},
        {at: 3.965, text: 'Some works came into Arabic through Syriac.'},
        {at: 6.695, text: 'Others came directly from Greek.'},
        {at: 8.895, text: 'Sometimes scholars translated a work all over again.'},
        {at: 12.375, text: 'What would make you want a second version?'},
      ],
      mouth: envelope(
        '003737a128915a86543216bca2245acba6257865779abb9723a95213532365444443344200000000149ffeefc51337ca9864' +
        '66cdc9b9212576898cca976400100000004eb6db7536987788b3026425659a4200010000000000039ebafda855eecda535b9' +
        '67db514abefea437beefea4ab75ddda753000000000000005dbfdbea417fffd89dc7326788339957eda545454100000000'
      ),
    },
  },
  'witness-augustine-confessions-memory-time': {
    question: 'Why bring a psalm into a question about time?',
    answer: {
      src: answerWitnessAugustineConfessionsMemoryTime, duration: 16.87,
      cues: [
        {at: 0, text: 'Try beginning a song you know well.'},
        {at: 2.675, text: 'How much of it is present in the first note?'},
        {at: 5.765, text: 'Augustine stretches the example out to a whole life.'},
        {at: 10.295, text: 'Then he asks what it could mean for God'},
        {at: 12.965, text: 'to know time without living through it as we do.'},
      ],
      mouth: envelope(
        '00136bdcaa75ccba978989889999aa978dc9531000000000000000003bffe94579ac774016ed7699867996238c9545699741' +
        '0110000000000003bebafc675beba9986db338a659b526bba527a99864001589623acbba79cb863121000000000000000000' +
        '00000014bffec977bdcfec9545266229dda24aa7eeeddc614a43afeb366137bbbbb8358cb8434442000000002adaeeea44cd' +
        '99a834afda764027a856beb638654100000000'
      ),
    },
  },
  'witness-porphyrian-tree-classification': {
    question: 'Do the branches exist outside the diagram?',
    answer: {
      src: answerWitnessPorphyrianTreeClassification, duration: 16.59,
      cues: [
        {at: 0, text: 'Porphyry left a question open. There are lions.'},
        {at: 4.835, text: 'Does the kind they belong to also exist outside our thoughts?'},
        {at: 10.565, text: 'Putting a word in a circle can make that question look settled.'},
        {at: 15.255, text: 'It’s still there.'},
      ],
      mouth: envelope(
        '00027fe91389986668951034147533136526862012120000000016ddcb84accaabeffd98779b6342000000000000000004ca' +
        '347127dffeffeb5003aed84bbeeedb6447665557ba656998536985761104dda52886888886110004ba873127b95410243100' +
        '0000000000003b97dfda9ffffc668cc9689ffe713465339defd60000005fc514ac6877bccba72269df913432200000000000' +
        '0000016c67a868996dec977410000000'
      ),
    },
  },
  'witness-vedanta': {
    question: 'Would all Vedānta thinkers tell the same story?',
    answer: {
      src: answerWitnessVedanta, duration: 14.83,
      cues: [
        {at: 0, text: 'Rāmānuja offers a different way of thinking about dependence.'},
        {at: 3.995, text: 'He compares the world and the selves in it to the body of Brahman.'},
        {at: 8.805, text: 'On his account each of us can be distinct and real,'},
        {at: 12.545, text: 'while still belonging to that unity.'},
      ],
      mouth: envelope(
        '0016cfffffffe93795488227a64677d504a756a98875138a725a953962252488635430145310000005fa16fb5bca658a68dc' +
        'b99874348aa9bdcdba8545128fda7312314678205fd99ba8765004cba876542000000000000005fe98ea8815aa85221003be' +
        '92864ca4540498aa548777bd9733459cb966afd9743200000003bfc777efd9dffedccba6568b669ddb623653100000000'
      ),
    },
  },
  'witness-patanjali-yogasutra-manuscript': {
    question: 'Is this just a way to concentrate?',
    answer: {
      src: answerWitnessPatanjaliYogasutraManuscript, duration: 15.57,
      cues: [
        {at: 0, text: 'The Yoga Sūtras call for sustained practice and freedom from attachment.'},
        {at: 5.045, text: 'That involves how you treat other people,'},
        {at: 7.085, text: 'as well as how you train attention. The aim is liberation.'},
        {at: 12.035, text: 'Our few seconds with a page barely pose the question.'},
      ],
      mouth: envelope(
        '004dedfffb6d878b943789866436ca438898964bccca5149820267434566438db88974798568436465221000000000000000' +
        '04eedfc9fd957cda9736ab8986615b7038974224745fdb9447875343257765426c933444320000011112221100005fedfffe' +
        'b8766cb8558dc8edcb856654420000000000000000000005fd739eb8ac54aa76a8835bfea743404cfda824aeb54426c76845' +
        '753100000000'
      ),
    },
  },
  'witness-nyaya-smoke-fire-inference': {
    question: 'What would test the connection?',
    answer: {
      src: answerWitnessNyayaSmokeFireInference, duration: 16.45,
      cues: [
        {at: 0, text: 'A kitchen hearth gives you a familiar case of smoke coming from fire.'},
        {at: 5.515, text: 'But one kitchen alone can’t settle whether the connection always holds.'},
        {at: 10.055, text: 'Think what would count against it.'},
        {at: 12.355, text: 'Could you find genuine smoke with no fire at its source?'},
      ],
      mouth: envelope(
        '0000000026337b537bda6affeb731113a73569cca9626cdffeec5258854765865985acc6111489985237514cb98652000000' +
        '000000000029b7efe946b7489cddfedb9545ba5588942698cb667615ab71457747a98987423ab95101210000000000000000' +
        '0005fc524eb8b315afe9545ffc76513853000000000000016cc8dc45cffed943bffeeedda8ba8cec930003944ab9426effdb' +
        'a8424533314668764223200000000'
      ),
    },
  },
  'witness-jainism': {
    question: 'Could a witness still be wrong?',
    answer: {
      src: answerWitnessJainism, duration: 20.07,
      cues: [
        {at: 0, text: 'Jon really saw the outline of a horse on one screen.'},
        {at: 3.195, text: 'He was also wrong about us switching the bronze.'},
        {at: 6.855, text: 'A standpoint picks out an aspect of a thing.'},
        {at: 9.695, text: 'It doesn’t give us a license to say anything we like.'},
        {at: 13.055, text: 'The lamps are our way of asking a question across galleries.'},
        {at: 16.57, text: 'The Jain argument has a history of its own.'},
      ],
      mouth: envelope(
        '0016bcdccc99dcaba6469ca88aab978998756737cb6359878bdb8423643332000000015afeeebdfc657feda500029ffd9986' +
        'cc9587577982457744eec8642100000000000000001466aefd65da63179146aba7aba655a81465526633100000000004b8ec' +
        'a45ca9956549cdfea67975577aedbb7105cc836789bedcca410000000000017fffd98afffffda9dbba98cb833266415b7446' +
        '9864114439c7654a98644322200000003838dfffffc7cca52688523587a7115b8972699cca403bcb61573269a75442000000' +
        '00'
      ),
    },
  },
  'witness-south-ashoka-public-dhamma': {
    question: 'Does listening mean giving up criticism?',
    answer: {
      src: answerWitnessSouthAshokaPublicDhamma, duration: 12.4,
      cues: [
        {at: 0, text: 'The edict allows room for criticism and asks for restraint.'},
        {at: 3.825, text: 'There’s a tension worth keeping in mind.'},
        {at: 6.425, text: 'An emperor is telling communities how to speak to each other.'},
        {at: 9.895, text: 'How freely could they answer him?'},
      ],
      mouth: envelope(
        '003b94bffd9d932448acedc95548ffffc64527a856756543200003aefea667955dbbaca7fd73125100000000000005dba3be' +
        'a8ddfffc44bb4dfeccc97542000015a503add82257873026426987523aeffffc54477545544665b702346454334200000001' +
        '36895235ccaa93487029b9547647564359ed743100000000'
      ),
    },
  },
};
