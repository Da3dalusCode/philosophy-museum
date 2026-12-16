// Each URL points to one local recording. Only the current clip needs to load.
// Timings are seconds from the decoded MP3. See docs/museum-docent-voice.md.
import {envelope, type MuseumDocentRecording} from './museumDocentRecording';
import {witnessQuestions, witnessScript} from './museumWitnessRecordings';
import introSight from '../../assets/museum/docent/intro-sight.mp3';
import berkeleyVisionLearnedDistance from '../../assets/museum/docent/berkeley-vision-learned-distance.mp3';
import humeCausationBilliardTable from '../../assets/museum/docent/hume-causation-billiard-table.mp3';
import humeSelfTheatreWithoutSpectator from '../../assets/museum/docent/hume-self-theatre-without-spectator.mp3';
import introTime from '../../assets/museum/docent/intro-time.mp3';
import camusAbsurdRevolt from '../../assets/museum/docent/camus-absurd-revolt.mp3';
import sartreBadFaith from '../../assets/museum/docent/sartre-bad-faith.mp3';
import husserlTimeConsciousness from '../../assets/museum/docent/husserl-time-consciousness.mp3';
import introDream from '../../assets/museum/docent/intro-dream.mp3';
import chinaGongsunLongWhiteHorse from '../../assets/museum/docent/china-gongsun-long-white-horse.mp3';
import chinaZhuangziCookDing from '../../assets/museum/docent/china-zhuangzi-cook-ding.mp3';
import chinaZhuangziButterflyDream from '../../assets/museum/docent/china-zhuangzi-butterfly-dream.mp3';
import introAthens from '../../assets/museum/docent/intro-athens.mp3';
import greekPhilosophyReception from '../../assets/museum/docent/greek-philosophy-reception.mp3';
import zenoElea from '../../assets/museum/docent/zeno-elea.mp3';
import socratesTrialDeath from '../../assets/museum/docent/socrates-trial-death.mp3';
import platoCaveBookVii from '../../assets/museum/docent/plato-cave-book-vii.mp3';
import introMeaning from '../../assets/museum/docent/intro-meaning.mp3';
import dostoevskyBrothersKaramazov from '../../assets/museum/docent/dostoevsky-brothers-karamazov.mp3';
import nietzscheWritingMachine from '../../assets/museum/docent/nietzsche-writing-machine.mp3';
import nietzscheEternalRecurrence from '../../assets/museum/docent/nietzsche-eternal-recurrence.mp3';
import answerBerkeleyVisionLearnedDistance from '../../assets/museum/docent/answer-berkeley-vision-learned-distance.mp3';
import answerHumeCausationBilliardTable from '../../assets/museum/docent/answer-hume-causation-billiard-table.mp3';
import answerHumeSelfTheatreWithoutSpectator from '../../assets/museum/docent/answer-hume-self-theatre-without-spectator.mp3';
import answerCamusAbsurdRevolt from '../../assets/museum/docent/answer-camus-absurd-revolt.mp3';
import answerSartreBadFaith from '../../assets/museum/docent/answer-sartre-bad-faith.mp3';
import answerHusserlTimeConsciousness from '../../assets/museum/docent/answer-husserl-time-consciousness.mp3';
import answerChinaGongsunLongWhiteHorse from '../../assets/museum/docent/answer-china-gongsun-long-white-horse.mp3';
import answerChinaZhuangziCookDing from '../../assets/museum/docent/answer-china-zhuangzi-cook-ding.mp3';
import answerChinaZhuangziButterflyDream from '../../assets/museum/docent/answer-china-zhuangzi-butterfly-dream.mp3';
import answerGreekPhilosophyReception from '../../assets/museum/docent/answer-greek-philosophy-reception.mp3';
import answerZenoElea from '../../assets/museum/docent/answer-zeno-elea.mp3';
import answerSocratesTrialDeath from '../../assets/museum/docent/answer-socrates-trial-death.mp3';
import answerPlatoCaveBookVii from '../../assets/museum/docent/answer-plato-cave-book-vii.mp3';
import answerDostoevskyBrothersKaramazov from '../../assets/museum/docent/answer-dostoevsky-brothers-karamazov.mp3';
import answerNietzscheWritingMachine from '../../assets/museum/docent/answer-nietzsche-writing-machine.mp3';
import answerNietzscheEternalRecurrence from '../../assets/museum/docent/answer-nietzsche-eternal-recurrence.mp3';

export type {MuseumDocentRecording};

export const museumDocentScript: Record<string, MuseumDocentRecording> = {
  ...witnessScript,
  'intro-sight': {
    src: introSight, duration: 6.91,
    cues: [
      {at: 0, text: 'Think of the last door you opened.'},
      {at: 2.816, text: 'How did your hand know just when to reach for the handle?'},
    ],
    mouth: envelope(
      '0000005fc8b7ddceec9886aa998996ad72554444300000000000000000027dfdaa8c85ab99972017eee938dd9824a9876777' +
      '8942743977315cdec6743200000000000000000'
    ),
  },
  'berkeley-vision-learned-distance': {
    src: berkeleyVisionLearnedDistance, duration: 25.052,
    cues: [
      {at: 0, text: 'Follow that long brass arm. See the little curl underneath?'},
      {at: 4.467, text: 'This tool helped artists put depth on a flat surface.'},
      {at: 7.912, text: 'George Berkeley wondered how we manage the trick in reverse.'},
      {at: 12.064, text: 'How can a patch of color tell me how far to reach?'},
      {at: 16.022, text: 'His answer starts with touch. We reach, we miss, we try again.'},
      {at: 20.795, text: 'Think how many doors have given you a lesson in distance.'},
    ],
    mouth: envelope(
      '0000005edddd85da548bcceefd88a877975433341000000028cdbdbec7135bcb77ca99bc94100000000000000002afd74aff' +
      'ffc7ae8134cccbb633249438eb50004ba639cb6268bb6263234200000000158effb5529fc504a9758ced764410000004bfff' +
      'fecbced97537355a5137a9864ab6214872000000000135bfffa5dfa134897369921225ca76531255ceec98bdea35cb75765a' +
      'b84127630000000000000003beaabffc79c977dc84437116bc601541000000016fdaced8355204cfffd96549a56aedcc9597' +
      '544310000000000000029fd72138efffeb69dbba87655614cbbedca969ea6766543029c97b76565322552000000000000000' +
      '00'
    ),
  },
  'hume-causation-billiard-table': {
    src: humeCausationBilliardTable, duration: 29.294,
    cues: [
      {at: 0, text: 'Watch the red ball.'},
      {at: 2.332, text: 'Now watch where your eyes go.'},
      {at: 7.492, text: 'Even with the shutter closed, I can almost see the next move.'},
      {at: 11.602, text: 'David Hume asks us to look for something much harder.'},
      {at: 15.21, text: 'We see one ball strike another. We see the second move.'},
      {at: 18.988, text: 'Can you see anything that makes the second movement inevitable?'},
      {at: 23.594, text: 'Every repetition trains the spectator. We learn to expect what happens next.'},
    ],
    mouth: envelope(
      '00015ceb9997caddb65b754430000000000000000000000005ffeec9c985575a887889a974a7422100000000000000000000' +
      '000000000000000000000000000000000000000000000000000003bfdbcedd827887adba7127a75544421000003a95dbdfff' +
      'd9788a8aaa6245b953210000000000000016bfeb9c4239fec98740004cdb74599658a9a8113878b856a9a95354ac95421000' +
      '00000028fd878cdbaeeebaedc96769c8448897553200000029ea78caaa68b4476bc84220000000000017fffd988aa73beec6' +
      '288778cb98400000017fc68538879c34969974797337cbda597354210000000000000000004dd9bdcec68758b777776447bb' +
      'cb7585383136985443000000003afffffeb8cc64744da4015c86bd74a977bda51013431000000000000000'
    ),
  },
  'hume-self-theatre-without-spectator': {
    src: humeSelfTheatreWithoutSpectator, duration: 31.224,
    cues: [
      {at: 0, text: 'Choose a seat under those chandeliers. Let’s put our walk on stage.'},
      {at: 4.745, text: 'The door handle. That curl of brass. A flash of red.'},
      {at: 8.763, text: 'Hume compares the mind to a theater. Even he worries about that image.'},
      {at: 13.621, text: 'See what I’ve done? I’ve smuggled in a spectator.'},
      {at: 17.294, text: 'Look inward. There’s a memory, a sound, perhaps an itch.'},
      {at: 21.402, text: 'Can you catch the person having them, apart from the experiences themselves?'},
      {at: 26.684, text: 'Hume couldn’t. Yet here you are, remembering how we began.'},
    ],
    mouth: envelope(
      '0000279fd9b9769ca66cba86ccc9678998775643333310000003afa2515defdcfe924998645a97433232000000000000029c' +
      'affec54bded96443000002ac4259eedc327a8654598404a525ddb99a749ca6321000000000000126dfec97db58ccb96bcbbb' +
      'bbba8767500399644320000000003aeb9e98e98edb999aa9a933ba66cb63225630000000000169cdceddda34c86555300000' +
      '03cd889aefebaea69ca65771145aa76421000000000000003ad749ffeb8664000000003bdcffffeed8654202689abb9abb82' +
      '2676ac64788883026530000000000017fffb348cb6663704a9679865aec796544353000000028a025cfe9104dedca54633bc' +
      'bcdb879966998679b9642144200000000000148fed937ec97478000000029e946adbadc999864103bdeeffdbca8647ba7975' +
      '6498532100000000000000000'
    ),
  },
  'intro-time': {
    src: introTime, duration: 9.833,
    cues: [
      {at: 0, text: 'Before we begin, let’s leave a little silence.'},
      {at: 5.443, text: 'How long did that take?'},
      {at: 7.51, text: 'Remember how it felt.'},
    ],
    mouth: envelope(
      '00004eb4aeddba66ca8765000017ee9577cdbab988668bbb7532254200000000000000000000000000000000000000000000' +
      '00000000000136bfebcdeffea54b844a7753011000000000000027bfffdccab7459998411497420383000000000000000'
    ),
  },
  'camus-absurd-revolt': {
    src: camusAbsurdRevolt, duration: 29.041,
    cues: [
      {at: 0, text: 'Sisyphus has one job. Get that stone to the top.'},
      {at: 3.987, text: 'Keep an eye on his hands.'},
      {at: 7.632, text: 'For a moment, they’re empty.'},
      {at: 10.001, text: 'It’s this walk down the mountain that fascinates Albert Camus.'},
      {at: 14.112, text: 'We want all that effort to mean something.'},
      {at: 16.586, text: 'The mountain gives no answer. Camus calls that clash the absurd.'},
      {at: 21.371, text: 'Sisyphus knows exactly what awaits him, yet he goes on.'},
      {at: 25.735, text: 'Can you imagine him happy on the way down?'},
    ],
    mouth: envelope(
      '0000158dd8993ac964389679cefebab765442000000004ca4cea4768eddb8768449b9640000000000016d95fb7bdddcaa975' +
      '38a96335651000000000000000000000000000000000000000000001249fffffedea62139866aa6148432100000000000000' +
      '005d9868d9749de803acbbbbaadeb665444100004c9015eba79bdb96454aa9982149bb8422100000000028fdbfeb504bcb8d' +
      'a649537539aa999aaa95135221000000004dffeddb87bca7b947accb7698656543200000000016dfffc536dca766b31228cb' +
      '967459954788974210000000000000259d8893bb67becbaa964485558ee9228ca9ba86ba6343444300000004ec7a87fdc9ad' +
      'a743210000000000017fffeffdcc8aa97963359831331003abb88a987975321100000000000000000'
    ),
  },
  'sartre-bad-faith': {
    src: sartreBadFaith, duration: 24.683,
    cues: [
      {at: 0, text: 'Find the waiter’s white apron. Now look for him in the mirror.'},
      {at: 4.458, text: 'Sartre describes a man playing the waiter a little too perfectly.'},
      {at: 8.914, text: 'There’s a tray to balance. The job makes real demands.'},
      {at: 12.93, text: 'Bad faith creeps in when I pretend my role decides everything for me.'},
      {at: 17.956, text: 'Look at my badge. It tells you what I do.'},
      {at: 20.972, text: 'Could it tell you what I’ll choose to do next?'},
    ],
    mouth: envelope(
      '0000016eeecddaccb9aa9ab436cd9316860134232000000004cfffdab524797b969cabbcb863210000000000000158bfd87b' +
      'b6a965edb78bbb999985139bceeda9bca75420000003cccec83789c821497255012432000000000017eeb982555bcb957899' +
      '76443355200000029b5afeefb5dc735445bdedb76ccb963345410000000003aeed715dec8210137b53876bb86540000004df' +
      'e849676dfeefeb7bcba84899abaa8664dc6a934754257642110000000000004ce97cafea8c87654463000005a377cdc9acab' +
      'aba76a9532200000000000038ffc3256bffc987535bccdc72667cba752798a9acb7300354110000000000000000000'
    ),
  },
  'husserl-time-consciousness': {
    src: husserlTimeConsciousness, duration: 32.545,
    cues: [
      {at: 0, text: 'Follow the bells.'},
      {at: 8.852, text: 'Did that silence feel different from the one we started with?'},
      {at: 13.114, text: 'Husserl asks how a whole melody can fit into a moment.'},
      {at: 17.554, text: 'Each note carries a trace of the one just gone.'},
      {at: 21.062, text: 'And it opens a space for the next.'},
      {at: 24.204, text: 'Think of those empty hands on the way down the mountain.'},
      {at: 28.578, text: 'How much of the next climb could you already feel?'},
    ],
    mouth: envelope(
      '0000016feefc9a6ca86445763000000000000000000000000000000000000000000000000000000000000000000000000000' +
      '000000000000000000000000000000000000000000000000000000000000000000000000000000028c9fec83889baccbbb75' +
      '6303aa86530028e915ea315cdca9baaa8678ba98a62363100000000000000000029ea9bdeec726987656635410003bffc305' +
      'fedefecba97454214884004c8aa7699abcca632124000000000004df93988ffffd830038a9abb7752448ba877576a99cbb86' +
      'a85313bcb9532210000000016efd9ceb74efa3acb9787634b8655404b86aacb620123211000000000000000029fb8d94afdd' +
      'b8517db7027753488654568830000028ffffd89cccb99b988888aca864321100000000000027cfffff93ab66dcbb62387413' +
      'a97777633898c85cbbb99521389964320000000000000000000'
    ),
  },
  'intro-dream': {
    src: introDream, duration: 8.593,
    cues: [
      {at: 0, text: 'Picture an animal for me.'},
      {at: 2.178, text: 'Any animal.'},
      {at: 4.369, text: 'How many decisions did you just make without noticing?'},
    ],
    mouth: envelope(
      '000016b47aaefc54bdefeb9547985322000000000000015befe949cddb7544000000000000000000000000000039efffeda9' +
      '9779ea78666653000029c8d94ad944bdc82277aeb68abba9555532210000000000000000'
    ),
  },
  'china-gongsun-long-white-horse': {
    src: chinaGongsunLongWhiteHorse, duration: 22.592,
    cues: [
      {at: 0, text: 'Look at that horse straining against the post.'},
      {at: 3.035, text: 'Here’s an old puzzle associated with Gongsun Long.'},
      {at: 6.736, text: 'A white horse, the argument goes, isn’t a horse.'},
      {at: 10.652, text: 'If I ask for a horse,'},
      {at: 12.182, text: 'you could bring me a black one.'},
      {at: 14.322, text: 'If I ask for a white horse, that black one won’t do.'},
      {at: 18.396, text: 'What did that one word change? The animal, or the task?'},
    ],
    mouth: envelope(
      '00015dc8c9bfc549b975413546defffec86aa8645239a73134310000000000014cfebafc9dc9115986775300003aa8afd967' +
      'bc98a547316dba865abaacca62220000000018fdaeeb5139b965564116a9eea6ceb526a987775300005ecffd64bb73366410' +
      '0000000000000004dc58dda79bba7327a835b9666984000005ea7d65defffb58bb94025533200000000000003bd75ddb9bcb' +
      '9614ab97aca413985469950000029d728ddb605eedcdc8339b953210000000000000002aea499dea8ddbab95476764555410' +
      '000003a95dfffffdda57b97365a9743785000000000000000000'
    ),
  },
  'china-zhuangzi-cook-ding': {
    src: chinaZhuangziCookDing, duration: 28.373,
    cues: [
      {at: 0, text: 'See the figure on the right? What can the cook see that we can’t?'},
      {at: 4.27, text: 'At first, Cook Ding could see only the whole ox.'},
      {at: 7.686, text: 'Years of practice taught him to notice the spaces between the joints.'},
      {at: 12.414, text: 'In the Zhuangzi, his work has the rhythm of a dance.'},
      {at: 16.175, text: 'My favorite moment comes when that rhythm changes.'},
      {at: 19.851, text: 'At a difficult spot, even this master slows down.'},
      {at: 23.951, text: 'Think of something you’re good at. What tells you when to pause?'},
    ],
    mouth: envelope(
      '000027abedab215ebaedbabaa97aa87533100000016cb37efa17b7378accba77248ca6424300000000000003ae813afec974' +
      '100017d505db98658599b74efffda74aba87986301563000000000003bdfffea9b204bd71268644325bfb577762000017fff' +
      'fedc6339643aba7568742466aba856bc9632143100000000004dfffa59bdeeeeb65565300000005d969eb4259964966ca6ec' +
      '875747985312763000000000018fe9128ec86eb6aba97752200014bfdbba64bcca45a9a97577acc855325850000000000004' +
      'dfeb8c6869b5653a97653120000003bfdafffc88cca855787868baa9635b997432310000000000000004deed98adfc54deca' +
      '835dc9a7651000000016dc537aeda9dcaba864027ba8534652000000000000000000'
    ),
  },
  'china-zhuangzi-butterfly-dream': {
    src: chinaZhuangziButterflyDream, duration: 26.236,
    cues: [
      {at: 0, text: 'Find the sleeper on the folds of bronze.'},
      {at: 3.018, text: 'In the Zhuangzi, he dreams he’s a butterfly.'},
      {at: 8.132, text: 'While he’s flying, he knows nothing of being a man.'},
      {at: 11.548, text: 'Then he wakes. Which way did the dream go?'},
      {at: 14.799, text: 'Did the man dream those wings?'},
      {at: 16.94, text: 'Or is a butterfly dreaming the man?'},
      {at: 20.041, text: 'Remember the animal I asked you to picture?'},
      {at: 23.01, text: 'For a moment, let it picture you.'},
    ],
    mouth: envelope(
      '0000017fefddb977b5278635ba8205eccb77823aba743345520000000000003cffd779bddedea66764200000028b69dddca7' +
      '58a9948b9973147653210000000000000000000000000000000000000000000004dd77da639ccc9654430000005fffedaacc' +
      'cb33a986259788897432100000000000015bfecdbeda512686100004cc765ccca9959457abba87cb8653200000000000004c' +
      'acffdbbdc93599a988a87439a732225630000000006ffea7ceb43aa9a84337854310268deedcaaa974212100000000000000' +
      '0003cfffecbeca725aaba97652003a97ba98758950253266553100000000000136effffffeec8755400029eb712551477897' +
      '5542220000000000000000000'
    ),
  },
  'intro-athens': {
    src: introAthens, duration: 6.564,
    cues: [
      {at: 0, text: 'Today you get the best view in the house.'},
      {at: 3.084, text: 'I want you to notice who chose it for you.'},
    ],
    mouth: envelope(
      '000159daffda53ac8d83844cea6438cca9856a86335640000000000000000003affdacfe84bdcdcba85645762299587cddb9' +
      '93137769953210000000000000000000'
    ),
  },
  'greek-philosophy-reception': {
    src: greekPhilosophyReception, duration: 26.929,
    cues: [
      {at: 0, text: 'Follow those arches, one inside another, all the way back.'},
      {at: 4.626, text: 'Who’s walking right toward us? Plato, with one finger raised.'},
      {at: 9.058, text: 'Beside him, Aristotle holds his hand out flat.'},
      {at: 12.805, text: 'Nobody ever saw this gathering.'},
      {at: 15.135, text: 'Raphael brought centuries of thinkers together on a wall in the Vatican.'},
      {at: 20.397, text: 'Before we’ve heard a word of the argument,'},
      {at: 23.067, text: 'a painter has told us who belongs at the center.'},
    ],
    mouth: envelope(
      '0000005eddcda8ddb769952765445740000028cffffeb9aaa98987555530005ddcadaaa977a6410000000000000000005fd9' +
      'aefb27dbabc8455888655368500000003aeb879b98740039747bffd74cdaaa79aa7433442200000000005ebacccd95866630' +
      '0004cffd88cc96a834cca58b625baaa87aa50128a631121000000000004efffdabdab82003bd99b9a9a99968875597645333' +
      '221000000000002affb438cec64bb8479bdc979ba8713ada368766778a87985139bba66befda8643adb75b99861232210000' +
      '00000000004db24bffcaec624adcab759bbdca73888b9624666633000000003a9148edb79b86786457b97a657514a6bb9cef' +
      'eded87602788abb864321000000000000000000'
    ),
  },
  'zeno-elea': {
    src: zenoElea, duration: 24.112,
    cues: [
      {at: 0, text: 'A much later artist imagined Zeno looking down.'},
      {at: 3.813, text: 'I like to think he’s watching our feet.'},
      {at: 6.745, text: 'Try a version of his puzzle, passed down by Aristotle.'},
      {at: 10.752, text: 'To get here, we first had to go halfway.'},
      {at: 13.644, text: 'Then half the distance left. Then half again.'},
      {at: 17.639, text: 'Our list of stages has no last item.'},
      {at: 20.873, text: 'So how did we manage to finish the walk?'},
    ],
    mouth: envelope(
      '00017fffa5879ccbc84a853346520004cfdbba59ec768adda874476169768743211000000000002affeee914a803a8520002' +
      'afda9cfd84acba85137963024000000000000257eddcbc88febaeb878514aa87544000000026cca744eddfeba9639baa7658' +
      '543322000000000004deb9fa25ca86400018fb24cfc97589576c956cd7137643210000000003bffd758cb6105c6bb864a988' +
      '857bc94101220000014affc758ed72796ab9544300000000000000029fedba668655b973666655200005c9efffeccca63359' +
      'a975332100000000000038bfd757dfdac8dca99abb654554ba8754857ba730000000000000000000000'
    ),
  },
  'socrates-trial-death': {
    src: socratesTrialDeath, duration: 26.833,
    cues: [
      {at: 0, text: 'Find the figure in red, on the floor. That face is hidden.'},
      {at: 4.245, text: 'The painter gives us a clear view of Socrates, holding the cup.'},
      {at: 8.711, text: 'Here’s the moment I wish we could see instead.'},
      {at: 12.06, text: 'In Plato’s account, Socrates imagines the jury offering him a bargain.'},
      {at: 17.465, text: 'His freedom, if he stops questioning people. He says he’d refuse.'},
      {at: 22.669, text: 'What does a citizen owe a city that wants him quiet?'},
    ],
    mouth: envelope(
      '0000015ffffc54dc6ac97bb9accb966bb9424a9764420000000028fc415dca988954c9642210000000000002ab49fed89ba7' +
      '5bb69b8751214cbdd96acba7479ec7047354544346300000005ffddfd9539c60000000000000015cffda65efedca87642000' +
      '03bcabd965955947799887645ca63210000000000005ffb14ce827bc97741347665212000000038cfd629948bcb8adbabb69' +
      'eec64a46898887429da526a988aa8756baa535321000000000003cd96239ddceb9962684a857eeda24315d7427ba97449726' +
      '54300000000016fc9efe955ca699216cca53354100000000000000027cc799a977acac9655555400003afffd9678babbbca4' +
      '69b85798403bca74311200000000000000000'
    ),
  },
  'plato-cave-book-vii': {
    src: platoCaveBookVii, duration: 26.541,
    cues: [
      {at: 0, text: 'There’s a little horse above the wall. Find its shadow.'},
      {at: 4.005, text: 'The prisoners can see the shadow. You can see who makes it.'},
      {at: 7.959, text: 'In Plato’s story, one prisoner makes a painful climb into daylight.'},
      {at: 12.959, text: 'Then comes the difficult part. Going back down to help govern.'},
      {at: 17.366, text: 'Remember that splendid view I promised you?'},
      {at: 20.327, text: 'If you’d spent your life facing that wall,'},
      {at: 22.777, text: 'why would you trust someone who claimed to see more?'},
    ],
    mouth: envelope(
      '00015afdbcbabc9204eea878665b814a88875444000000005fefe96998a9a67432100000000000000018b328ebafecb9526a' +
      '867a97878cb95655410000003bb5bfc879aadeccc714564111000000000005ffb14dd838ba899788654443000000026bffd7' +
      '5cdbdcbbbb85774123aee84b7148cb998876766aa9776321210000000000028bffd935beeeea4a7a65469403774225400000' +
      '0017ffffeceb614abaa9775598303bc85633310000000000018fffeda9d96a7499428bcca9327aa7686214bba86553210000' +
      '000000003ae84cea687dd65ba9cdc950004dd9789a9898647aba75430000000027ceeecac8c8456c96667a98887669149cbb' +
      '867879bcb6432100000000000000000'
    ),
  },
  'intro-meaning': {
    src: introMeaning, duration: 8.61,
    cues: [
      {at: 0, text: 'What moment in your life would you love to live again?'},
      {at: 5.579, text: 'Have you got one? Keep it with you.'},
    ],
    mouth: envelope(
      '00014afb4afffffc87698769975311003ab69cb857cdb5388789775474311100000000000000000000000000000000000000' +
      '00000000000000159dc9ec8dedc76987773000038db6c8871486532000000000000000000'
    ),
  },
  'dostoevsky-brothers-karamazov': {
    src: dostoevskyBrothersKaramazov, duration: 27.466,
    cues: [
      {at: 0, text: 'See that narrow strip of snow at his feet?'},
      {at: 2.943, text: 'Dostoevsky describes this painting in The Brothers Karamazov.'},
      {at: 7.855, text: 'Later in the novel, Ivan asks his brother to imagine a bargain.'},
      {at: 12.528, text: 'You could build a world where everyone would finally be happy.'},
      {at: 16.703, text: 'The price of admission is one child’s suffering.'},
      {at: 20.557, text: 'Ivan would give his ticket back.'},
      {at: 23.419, text: 'Who could possibly agree to pay on that child’s behalf?'},
    ],
    mouth: envelope(
      '0000148ddcfc6bdcbcdda65587254667bcceeb7753277420110000000000018feb66adfd743157531598756ccdb554963139' +
      'dc95554430000002affc7afb7eca6327baaba9a8685331000000000000028dfecadcdecaa988525431000000029fc8edee96' +
      '999897579604b96a7489a9988859bb739996242110000000000003bd88ea36edbcc66a98754565000004cc44eb6cdbcba985' +
      '435baceda99636558a72142100000000000016a15ceb79cd8acdb876655300003cd888cefd966bbaa86789b8126532210000' +
      '000000000000014cfea9feeec96217b44bc78a98757288329a7520000000000000000005fb7fb20224adcaba589853a64aee' +
      'c826bbbbbb83488bbb96627646a74100000000000000000000'
    ),
  },
  'nietzsche-writing-machine': {
    src: nietzscheWritingMachine, duration: 23.423,
    cues: [
      {at: 0, text: 'Imagine typing the word yes on this.'},
      {at: 3.052, text: 'Those little stems are keys on Nietzsche’s writing ball.'},
      {at: 6.999, text: 'His eyesight was poor. He hoped to type by touch.'},
      {at: 10.697, text: 'He kept having to correct mistakes by hand.'},
      {at: 13.777, text: 'After six weeks and nearly sixty pages, he set it aside.'},
      {at: 18.302, text: 'I keep thinking how comforting it is'},
      {at: 20.582, text: 'to be able to cross a word out.'},
    ],
    mouth: envelope(
      '00029fffebcc5799752349967cdb87a8626ca6767654323662000000000000028ffeb79dba767caaa9678213499754455100' +
      '004deeefc559ba658ccbaaa967654210000000000005febcdeda89dba7587303aa744310000005fedfa16a658cb528b8545b' +
      '731463000000000005d67db325bc9ec87515bcd8126ca987aeb5443aa857dc8532310000000003bfd54dd967c82459b72235' +
      'cedcba96479234a737a9556665310000005fb59fedba47eba74320000000000000003cfd637da104dd75a976ab5137fd6497' +
      '6567510000004ee96a9dbdc9b68426fda799979a99a86420230000000000000000000'
    ),
  },
  'nietzsche-eternal-recurrence': {
    src: nietzscheEternalRecurrence, duration: 32.215,
    cues: [
      {at: 0, text: 'Take the moment you chose when we met.'},
      {at: 2.85, text: 'Now listen to the fine print.'},
      {at: 5.23, text: 'In The Gay Science, Nietzsche invites you to imagine a demon.'},
      {at: 9.403, text: 'It tells you that everything will return.'},
      {at: 12.324, text: 'Every joy. Every mistake. Even this patch of shadow on the stone.'},
      {at: 17.398, text: 'Over and over, in exactly this order. No corrections.'},
      {at: 21.901, text: 'Could you welcome the whole of your life?'},
      {at: 24.73, text: 'Then I think of the child in that bargain.'},
      {at: 28.214, text: 'Whose pain do I get to include in my yes?'},
    ],
    mouth: envelope(
      '000147cc624efffffee9337667997667627888ab95113100000000000004cffefdadb99987766315c9aba614963144000000' +
      '00000018ffd73cdc9889b9655435630000003cfe9379dabd76fe9458846a9aaaa669a8469ba6422100000000005e8388deda' +
      '99cb87d7005ec6ca34bbaab8685374aa743320000000000016fb6db68ccba87740016eb7dffc9865853200000000003cfdbf' +
      'fea515aa6576679baa9bbb89a87765cca632210000000000005ffc6abaec8ce95875205ed857afd7128b9797757644320000' +
      '00003bfffc46acc639864335751000000000000017ecdfd8afe924798874017dccb86977a8632121000000000000000015af' +
      'fffc63bb7117da973876b97a99864444bcba9515a9b9444222000000000000000004efc60138dfffda9977a849c6479a7214' +
      'bcb9758ba998645cd9424762000000000000000000000'
    ),
  },
};

export const museumDocentQuestions: Record<string, {question: string; answer: MuseumDocentRecording}> = {
  ...witnessQuestions,
  'berkeley-vision-learned-distance': {
    question: 'What if someone could see for the first time?',
    answer: {
      src: answerBerkeleyVisionLearnedDistance, duration: 14.814,
      cues: [
        {at: 0, text: 'Imagine someone born blind who knows a cube and a sphere by touch.'},
        {at: 5.313, text: 'Give them sight. Could they pick out the cube before touching either?'},
        {at: 10.378, text: 'Berkeley thought they’d have to learn which look went with which feel.'},
      ],
      mouth: envelope(
        '00018fffeec69eea9baaaa639bccc958ba965445200000004efffeb8941348bb9830016b9898329bba7895345a6202542000' +
        '00000000278cfc65afeccbadb97522400000000016fc8fd715a75ec555247dcb9415936b6446b6278ba74afea87542000000' +
        '000000000149ffb14cb504dca82004ca7a927ba9cedb9752495979d9027dd935614948538974310000000000000000000'
      ),
    },
  },
  'hume-causation-billiard-table': {
    question: 'Can’t physics prove what happens next?',
    answer: {
      src: answerHumeCausationBilliardTable, duration: 16.002,
      cues: [
        {at: 0, text: 'An equation tells us what follows if the law holds.'},
        {at: 3.945, text: 'How do we know it’ll hold tomorrow? Because it always has?'},
        {at: 8.202, text: 'There we go, using the past to predict the future.'},
        {at: 11.951, text: 'That’s the very step Hume wants us to explain.'},
      ],
      mouth: envelope(
        '0002affa015dddbaca854877666554117b303beddbba96449129a8abcc739a6332263000000000000149feccbeffec77b995' +
        '14ba8467ca9975444540000000386ecc5adddddb7369864236751000000000000029efecb7dffea863000003bffdcffe8358' +
        'bb96664583596a7002514a837664310000000000029ffc6655d88decccb8766ab500039caaaa76cfc67767995364049cb843' +
        '320000000000000000000'
      ),
    },
  },
  'hume-self-theatre-without-spectator': {
    question: 'Then who remembers opening the door?',
    answer: {
      src: answerHumeSelfTheatreWithoutSpectator, duration: 15.245,
      cues: [
        {at: 0, text: 'Let me turn that around. Could memory help make you one person?'},
        {at: 4.856, text: 'For Hume, remembering lets you trace connections between experiences.'},
        {at: 9.932, text: 'Later, he admitted he still couldn’t quite explain what held them together.'},
      ],
      mouth: envelope(
        '000029eea8ca878deeca76768864334430000000015dedfffffeca757da33bb615a969bbb513798bb7433200000000000000' +
        '16c635bfeea7750000003cfffffedfecbabe8389746a975359995366877632659a8526428a99875564433442000000000000' +
        '15cffeeeb74000003bfebdfdab82003aba76ddb65aa82015eb96399527aa9877678448c95898655b83521100000000000000' +
        '00000'
      ),
    },
  },
  'camus-absurd-revolt': {
    question: 'Isn’t it cruel to ask him to be happy?',
    answer: {
      src: answerCamusAbsurdRevolt, duration: 14.824,
      cues: [
        {at: 0, text: 'I wouldn’t tell anyone carrying that stone to cheer up.'},
        {at: 4.217, text: 'For Camus, the gods can decide where the stone goes.'},
        {at: 7.899, text: 'They can’t decide what Sisyphus thinks of them.'},
        {at: 11.219, text: 'On that walk down, he can scorn them.'},
      ],
      mouth: envelope(
        '00004dfc9dcc7659cb86adca887531238aaabcddca9853aa78c98775446768987784100000000000000000005b26befffea6' +
        '4000004b8fecdc6636c8878aaab94774667abba86ab9532354100000000029fc547fec638a658ecaaa83118c5469c7882785' +
        '423be95982363331000000000003afffedb85ac94226c977777500003867edda53addddc7542310000000000000000000'
      ),
    },
  },
  'sartre-bad-faith': {
    question: 'Should he drop the tray, then?',
    answer: {
      src: answerSartreBadFaith, duration: 14.79,
      cues: [
        {at: 0, text: 'I hope he won’t. I’ve just ordered coffee.'},
        {at: 3.543, text: 'Suppose a guest insults his colleague. Speaking up might cost him a shift.'},
        {at: 8.927, text: 'Pretending the apron has already chosen his response is the trap.'},
      ],
      mouth: envelope(
        '00003bfea6cd75cc9b974462000003afa7dea45bdcc7237da51465431000000000000000015ac58ffdadaadb854215efd99e' +
        'b73696338b975555310000000001354ae85dfecd729cee9226dc646aa8679ca4100110000000000004da479fffeffdb63ada' +
        '403665662000005ebbcfeeeb84779cdc9798767b64587635cb9753463002ac7777435b96310000000000000000000000'
      ),
    },
  },
  'husserl-time-consciousness': {
    question: 'Isn’t that just memory?',
    answer: {
      src: answerHusserlTimeConsciousness, duration: 15.288,
      cues: [
        {at: 0, text: 'Try this with me.'},
        {at: 1.896, text: 'One, two, three.'},
        {at: 3.845, text: 'As I said three, two was still fading.'},
        {at: 7.135, text: 'Husserl calls that retention.'},
        {at: 9.668, text: 'Going back now to recall how I said two is a different act.'},
      ],
      mouth: envelope(
        '0000267cfffc9d9754954b96542000000000000016bddffedb54b8aa741256898532100000000003cfecbcdc878bb820038b' +
        'b965420000377fdcb76bc8413aabba85332000000000005dd989deda425acb87bc7376247dea6543320000000000000258ff' +
        'ffffecdb832697655575000028cbc7126deea57ccaa9999852586aa9642000004decd64c914b957974100242000000000000' +
        '000000'
      ),
    },
  },
  'china-gongsun-long-white-horse': {
    question: 'But wouldn’t a white horse get me home?',
    answer: {
      src: answerChinaGongsunLongWhiteHorse, duration: 15.422,
      cues: [
        {at: 0, text: 'Absolutely. Imagine a stable with six horses. Two are white.'},
        {at: 5.381, text: 'How many stalls do we need? Six, of course.'},
        {at: 8.806, text: 'The same animal can go on two different lists,'},
        {at: 11.866, text: 'and still need only one place to sleep.'},
      ],
      mouth: envelope(
        '00029efb479dcdd944645400000004dfffed8affc656cb96b989535771434ba855444453100000268fedcb979ca742120000' +
        '000000000026affffc758fddc847c8999975532000000148eb2579215cfc74454200000000000018eb9aeddd739aaa976652' +
        '0005ecaffeda7655c97a43846b942430132000027dfd869ecdda8741003bfeeeda7cdb823875455677557520000000000000' +
        '000000000'
      ),
    },
  },
  'china-zhuangzi-cook-ding': {
    question: 'What good is this outside a kitchen?',
    answer: {
      src: answerChinaZhuangziCookDing, duration: 13.603,
      cues: [
        {at: 0, text: 'The listener in the story hears a lesson in caring for life.'},
        {at: 4.477, text: 'I think of a difficult conversation.'},
        {at: 7.126, text: 'There’s a point when pushing harder just closes it.'},
        {at: 10.851, text: 'Can you hear that point coming?'},
      ],
      mouth: envelope(
        '000027eccfc89dfea7ab87768866444300000006fdbdabea677776428b7226aabb72676aa8310000000000000003bfe904db' +
        '69a9b404eb5859c525a9798aaa86644331000000000026afdbd8114cfea73120004dd715cb89cc969eb9b846974127bb9777' +
        '5543111000000000000268fffd946ceb9da4004ba72126ca7433200000000000000000000'
      ),
    },
  },
  'china-zhuangzi-butterfly-dream': {
    question: 'Is he saying nothing’s real?',
    answer: {
      src: answerChinaZhuangziButterflyDream, duration: 14.948,
      cues: [
        {at: 0, text: 'The story insists there’s a difference between man and butterfly.'},
        {at: 4.669, text: 'It ends by naming a transformation.'},
        {at: 7.839, text: 'So here’s a stranger question.'},
        {at: 10.109, text: 'Could both lives feel entirely real from the inside?'},
      ],
      mouth: envelope(
        '00005eb88fefffc88b9778c7441121004ebab7c82796432635baaabbbaaaa83004cdadcab831477542100000000000028fd5' +
        '3adddb877762004ccdccdeedb645a77739a99986643110000000000000026afd65bec99a9746ccdeb89415a4424433320000' +
        '000000017d66fea417dfddca5648db87cb634349cbbcb9ba9547deec975139a98898888a875322100000000000000000000'
      ),
    },
  },
  'greek-philosophy-reception': {
    question: 'Did Plato and Aristotle ever meet?',
    answer: {
      src: answerGreekPhilosophyReception, duration: 15.472,
      cues: [
        {at: 0, text: 'They did. Aristotle spent about twenty years at Plato’s Academy.'},
        {at: 4.864, text: 'But Socrates died before Aristotle was born.'},
        {at: 8.88, text: 'You can put all three in the same tradition.'},
        {at: 11.878, text: 'To put them in one room, you need a painter.'},
      ],
      mouth: envelope(
        '000139fd96cdc84200000004dffd98be9689864cbaaab71244dedbacca98774027966a8774236aa774322000000000000001' +
        '6fc9abe934c9277bb854ac99866521000005c59e93cdcc768b866998a623cdc743320000000000016eb6dd66e805fec40158' +
        'ba742028ca999aabc935859a77542210000000029c727c44edcba9aedc9876554000002affed9136aaa9a774100000000000' +
        '0000000000'
      ),
    },
  },
  'zeno-elea': {
    question: 'Don’t all those halves just add up?',
    answer: {
      src: answerZenoElea, duration: 16.105,
      cues: [
        {at: 0, text: 'Yes. Try timing one step.'},
        {at: 2.604, text: 'Half a second. Then a quarter. Then an eighth.'},
        {at: 6.289, text: 'The whole infinite series adds up to one second.'},
        {at: 10.631, text: 'An endless list of intervals can fit inside a single tick.'},
      ],
      mouth: envelope(
        '000038affda65630026dda378cdecba9aaa76863000000000000001468ce939dbbac6237765303beb414cfc975530000003a' +
        'fffd74dfc730000000000000000029d725dfffe948fe827ca7337789765556540000004ddee97ca027a77bccd97788325422' +
        '1200000000000018ffb23cfffd9bc8655a955796ab7775365554410000005ed7105fb34dfd978ccbb977677bcb8a74133894' +
        '10000000000000000000000'
      ),
    },
  },
  'socrates-trial-death': {
    question: 'Couldn’t he have asked to go into exile?',
    answer: {
      src: answerSocratesTrialDeath, duration: 13.092,
      cues: [
        {at: 0, text: 'He considers it in Plato’s account.'},
        {at: 2.864, text: 'If Athens won’t put up with his questions, why would another city?'},
        {at: 7.485, text: 'He pictures himself an old man, forever packing up and moving on.'},
      ],
      mouth: envelope(
        '000005d77fea9cdbeb86665204ca538a76ba775135a97411300000000004dd743acc704cbb968ea304abb6266387415c7645' +
        '655676300000015adefecedffdba97889a76321000000000000016ea1378279bcaacbbbaca714a77a964a975334400000000' +
        '06fdcfddb3358c614cea7a83028ddeeb6cb99b853221000000000000000000'
      ),
    },
  },
  'plato-cave-book-vii': {
    question: 'Why go back if nobody will believe you?',
    answer: {
      src: answerPlatoCaveBookVii, duration: 15.119,
      cues: [
        {at: 0, text: 'Who made your climb possible?'},
        {at: 2.516, text: 'In Plato’s imagined city, the community gave you your education.'},
        {at: 7.336, text: 'Now you owe your neighbors a turn at governing.'},
        {at: 10.533, text: 'How much of your life can a city fairly ask in return?'},
      ],
      mouth: envelope(
        '000005ffffeb7b81239baaa984249a88a84553210000000000003bfd639ea668cba778baabde969a98a98743320000000038' +
        '5affffecbb823acd939baaaa65642576664311100000000005ffedee99b87eeb8ba98744446a6253834bcca6316c94853211' +
        '000000000000016cffffd99a8bb8aa75200003bda98ac9a74104cbbbaab85898767527b97525399632210000000000000000' +
        '000'
      ),
    },
  },
  'dostoevsky-brothers-karamazov': {
    question: 'What does his brother say?',
    answer: {
      src: answerDostoevskyBrothersKaramazov, duration: 15.79,
      cues: [
        {at: 0, text: 'I’m always struck by how quietly he answers.'},
        {at: 3.516, text: 'His brother, Alyosha, says he wouldn’t agree to the bargain.'},
        {at: 7.62, text: 'Then he speaks up for his faith in Christ.'},
        {at: 10.452, text: 'The brothers can share that refusal and still be worlds apart.'},
      ],
      mouth: envelope(
        '00005ffc9efdceb8758a6200039867a82003abcc85886866aca765422354100000000000005ea605eeddb85128a9acdc9876' +
        '654200000015bfd99caecfd737c967786abca5453220000000000028ffffd734c836be7016a97524ca85015a844bd9532332' +
        '1000000000029e84bfb7edb8644a9889aaaa9ab62751029dda77654300000005feca65ddb88dc96aba974751249742021000' +
        '0000000000000000'
      ),
    },
  },
  'nietzsche-writing-machine': {
    question: 'What did he actually type?',
    answer: {
      src: answerNietzscheWritingMachine, duration: 14.882,
      cues: [
        {at: 0, text: 'A little poem comparing himself to the machine.'},
        {at: 3.484, text: 'In the poem they’re both made of iron.'},
        {at: 6.154, text: 'They travel badly. Both need patient handling.'},
        {at: 10.004, text: 'I think it’s one of the most endearing self-portraits in this museum.'},
      ],
      mouth: envelope(
        '00018ecdffb314beca76530003bc635bcedddbabbc722579987889a732110000000000005ffe927ffec98538a833bca5359a' +
        '887379799643210000000000028fd998dec8da6baa9524443000000027ffb539ed8124abaaa8425bdeb65422100000000000' +
        '004efb328da5575545dc96ccca6414effb5acbbcba878bea4004a6244412535cca866ba779963221000000000000000000'
      ),
    },
  },
  'nietzsche-eternal-recurrence': {
    question: 'Did he think it would really happen?',
    answer: {
      src: answerNietzscheEternalRecurrence, duration: 15.191,
      cues: [
        {at: 0, text: 'Readers still disagree. Listen to the way he poses it.'},
        {at: 4.5, text: 'Would you curse the demon, or would you welcome the news?'},
        {at: 8.488, text: 'You could spend a lifetime on that question.'},
        {at: 11.527, text: 'Or just see what it does to the rest of today.'},
      ],
      mouth: envelope(
        '000049bffdbfec977659eca799667335764331000000003cfc78dfc89bcbda88426aba757645641110000000000029fdbd83' +
        '7cb8968638aca7544530000004effdaca7bb9dfb535a8889bc96322574000000000000004dea6ec8b67fedc89bdc92124488' +
        '9a87bcb83039a663454332000000000005fffd75bc7777ccbcb825b9874326ab9cc745641575ab9532100000000000000000' +
        '0000'
      ),
    },
  },
};
