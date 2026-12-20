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
    src: introSight, duration: 6.93,
    cues: [
      {at: 0, text: 'Think of the last door you opened.'},
      {at: 3.145, text: 'How did your hand know just when to reach for the handle?'},
    ],
    mouth: envelope(
      '0002afe8123aa33bcbccb8661017fedcba966ab868a83145432100000000000017ccab5cea679bcefc9dffeedb97328c9652' +
      '1136ccced88b8cb535389769bcb664200000000'
    ),
  },
  'berkeley-vision-learned-distance': {
    src: berkeleyVisionLearnedDistance, duration: 23.5,
    cues: [
      {at: 0, text: 'Follow that long brass arm. See the little curl underneath?'},
      {at: 4.825, text: 'This tool helped artists put depth on a flat surface.'},
      {at: 8.665, text: 'George Berkeley wondered how we manage the trick in reverse.'},
      {at: 11.905, text: 'How can a patch of color tell me how far to reach?'},
      {at: 14.975, text: 'His answer starts with touch. We reach, we miss, we try again.'},
      {at: 19.64, text: 'Think how many doors have given you a lesson in distance.'},
    ],
    mouth: envelope(
      '00003aabb8b968ccaa848cb9643489876542000000000000028ffdab8b4349ffebaa75aefeb73000000000000000000004eb' +
      '437dd86da137cb64554245039405fe701497427c8259fd62663232100000000000017fe933afd824bcabdca8c933699abbbb' +
      'b84247468c449cbcb58fedb84232100000000003a939e85e9387127bffc55aedeb7cc614cfc62778aa612651000000000000' +
      '3abffe959a75afd62371269b711353100000017b75afc6026421004bbcfea466410000003aa7bffb6dfd851000000004cfe8' +
      '35aeffeed76fec9864326924c97efeedccb66789886216984375764775236520000000'
    ),
  },
  'hume-causation-billiard-table': {
    src: humeCausationBilliardTable, duration: 29.35,
    cues: [
      {at: 0, text: 'Watch the red ball.'},
      {at: 2.32, text: 'Now watch where your eyes go.'},
      {at: 7.48, text: 'Even with the shutter closed, I can almost see the next move.'},
      {at: 11.59, text: 'David Hume asks us to look for something much harder.'},
      {at: 15.445, text: 'We see one ball strike another. We see the second move.'},
      {at: 19.305, text: 'Can you see anything that makes the second movement inevitable?'},
      {at: 23.695, text: 'Every repetition trains the spectator.'},
      {at: 26.625, text: 'We learn to expect what happens next.'},
    ],
    mouth: envelope(
      '016dc526724dcaed9114dda9752000000000000000000004dfeeb9988cd71345cfeec75abbcc942149876300000000000000' +
      '0000000000000000000000000000000000000000000000000029dccedca14978b726625bfdba95211000003a65a44dfffeda' +
      '578889ca8645baa42459dd931000000027bba86237ba863389621036324aa94002558a4277889b6275224898746642000000' +
      '00000000016dbabbc88fedcbdecb968549a6149ab8377420004a856786556630265678765310000000000017ffedc958cded' +
      'db639baa96227a58ddc627843687ac327bbcbca4389748cea552126553000000000000000005fe84affedfa28759c767a764' +
      '57cb998524734b5159a5135321000000028ffefffda59d738845fd51349d848615b858cca51000210000000'
    ),
  },
  'hume-self-theatre-without-spectator': {
    src: humeSelfTheatreWithoutSpectator, duration: 37.53,
    cues: [
      {at: 0, text: 'Choose a seat under those chandeliers.'},
      {at: 2.745, text: 'Let’s put our walk on stage. The door handle. That curl of brass.'},
      {at: 9.525, text: 'A flash of red. Hume compares the mind to a theater.'},
      {at: 15.595, text: 'Even he worries about that image. See what I’ve done?'},
      {at: 20.305, text: 'I’ve smuggled in a spectator. Look inward.'},
      {at: 24.585, text: 'There’s a memory, a sound, perhaps an itch.'},
      {at: 28.09, text: 'Can you catch the person having them,'},
      {at: 30.075, text: 'apart from the experiences themselves? Hume couldn’t.'},
      {at: 34.515, text: 'Yet here you are, remembering how we began.'},
    ],
    mouth: envelope(
      '00136acb779668a73026998664997546986567776421000000000003ab425ecffd8bbb6124ba856cdb963121000000000000' +
      '0000000000000003a78fffb68a9757765200000000000025410249cdccba51029cccb974112332100000000000013116ea57' +
      'ab46cda851100000000000000000000025afffeca64ab89ffc76fffffeba9875557db34dfe72566420000000000000000000' +
      '00000000000015cfc9fe96cffdabfeca96563aa943985589877313420000000000000000000000148edfefc45feb98620000' +
      '00000003cb69aefb5997ddb8645d6317cb6135752000000000004bc513aeecaaa7321000000000000000000000003ab7abcd' +
      'c99a998300000156679a987666410000000002789c636acd94013420000000015bdd738b61422415a9559869a79a66753211' +
      '2315cb603abcea4223abbb953466236657bbcc9410100000000000000000149efc75866786000000000000000003ad658abc' +
      'a9effeb8400000002affffdbdb86ab9895375caa96300000000'
    ),
  },
  'intro-time': {
    src: introTime, duration: 8.24,
    cues: [
      {at: 0, text: 'Before we begin, let’s leave a little silence.'},
      {at: 5.07, text: 'How long did that take? Remember how it felt.'},
    ],
    mouth: envelope(
      '003955effda976eb966413ab535efecc87a679eb855531354100000000000000000000000000000000000000000000000000' +
      '0016cdeffdaa64940036852110000000018efffeb77add9325cd9520100000000'
    ),
  },
  'camus-absurd-revolt': {
    src: camusAbsurdRevolt, duration: 32.12,
    cues: [
      {at: 0, text: 'Sisyphus has one job. Get that stone to the top.'},
      {at: 4.685, text: 'Keep an eye on his hands.'},
      {at: 7.62, text: 'For a moment, they’re empty.'},
      {at: 10.535, text: 'It’s this walk down the mountain that fascinates Albert Camus.'},
      {at: 15.305, text: 'We want all that effort to mean something.'},
      {at: 18.685, text: 'The mountain gives no answer. Camus calls that clash the absurd.'},
      {at: 24.605, text: 'Sisyphus knows exactly what awaits him, yet he goes on.'},
      {at: 29.295, text: 'Can you imagine him happy on the way down?'},
    ],
    mouth: envelope(
      '002789d89925da55884346dfffea7ca73012100000000000029d7029b43887ada9875200267542799410220000000016eb5d' +
      'feeedbb87cedb8666861000000000000000000000000000000000005fffffffffd986212100027a973399730234431000000' +
      '000000000003cc6669d9a748defc41129eeffffffedba862588775002797677aa9733635ba96693125777665543000000000' +
      '00000005ffd9effc8eeb9bc8017ed726e7269cdeffffea79a731398752000000000000000038abbbee96aed96d83448999a9' +
      '85343432000000000000000268cfffd627c945a82014ac944653000289734768ca97653100000000000000000000038cdaa6' +
      '7c8769accddc8487347983015868a887664245464310000016dfc7b84aedb767765321000000000000000004cdcccbcc959d' +
      'eedc89a5026754101578889ba648876543100000000'
    ),
  },
  'sartre-bad-faith': {
    src: sartreBadFaith, duration: 24.67,
    cues: [
      {at: 0, text: 'Find the waiter’s white apron. Now look for him in the mirror.'},
      {at: 4.995, text: 'Sartre describes a man playing the waiter a little too perfectly.'},
      {at: 8.945, text: 'There’s a tray to balance. The job makes real demands.'},
      {at: 13.055, text: 'Bad faith creeps in when I pretend my role decides everything for me.'},
      {at: 17.94, text: 'Look at my badge. It tells you what I do.'},
      {at: 21.04, text: 'Could it tell you what I’ll choose to do next?'},
    ],
    mouth: envelope(
      '00016ceeec64b8bc83364128a940375101542100000000000038ccbbdc432452333100000000017fedeeeca8420000000000' +
      '0027ffd65a98864dfe927bccffedb9328a988776dc9314775598672495257a8339fd613301554200000000002764325ab942' +
      '33996653012100000002537fd64ab9413229cc94378bc9743211110000000000003bffc404dfe910015dc7136afec987aecc' +
      '62516cecb75afffffdcffec944547fec7259b447125530265444320000017db27c8dfe86fec97344200000000157017efda4' +
      '6a99549b639ba64100000137ffe8268ffdcbaa9862000137cfc338204dd8598dc8544886cbbcc95112320000000000'
    ),
  },
  'husserl-time-consciousness': {
    src: husserlTimeConsciousness, duration: 32.47,
    cues: [
      {at: 0, text: 'Follow the bells.'},
      {at: 8.84, text: 'Did that silence feel different from the one we started with?'},
      {at: 13.1, text: 'Husserl asks how a whole melody can fit into a moment.'},
      {at: 17.285, text: 'Each note carries a trace of the one just gone.'},
      {at: 21.195, text: 'And it opens a space for the next.'},
      {at: 24.635, text: 'Think of those empty hands on the way down the mountain.'},
      {at: 28.705, text: 'How much of the next climb could you already feel?'},
    ],
    mouth: envelope(
      '003aeec876dba753210000000000000000000000000000000000000000000000000000000000000000000000000000000000' +
      '000000000000000000000000000000000000000000000000000000000000000000000000000000595ea47afeeed942424cff' +
      'dcb72017b413984004befffebcd845aca54736dc60000000000000000000000398aaefedc857876455233237bdd71103aeec' +
      'cdcaa83587503773027b72358635a89a965531121000000000000000000003bfa38bfffda731330149cdd9773658fc635763' +
      '398aa9757654b8753200000000000000016eebcfd65fdbc7845ea6325773000000000038aefe920147621000000000000000' +
      '0004dfd993affc414ca537867bca6202541000000169a977cb998528aaabbbccba9643334200000000016beffffb558835ff' +
      'fe837514aa9776303776cded97cfb573114acc852100000000'
    ),
  },
  'intro-dream': {
    src: introDream, duration: 8.12,
    cues: [
      {at: 0, text: 'Picture an animal for me. Any animal.'},
      {at: 4.17, text: 'How many decisions did you just make without noticing?'},
    ],
    mouth: envelope(
      '000495279eddcbb975212555410000000000000000000004efffd975543200000000000000000000000028effffffa5957dc' +
      '77987634672447bc74bd8545ba9840110003addec65aed84667753200000000'
    ),
  },
  'china-gongsun-long-white-horse': {
    src: chinaGongsunLongWhiteHorse, duration: 23.05,
    cues: [
      {at: 0, text: 'Look at that horse straining against the post.'},
      {at: 3.255, text: 'Here’s an old puzzle associated with Gongsun Long.'},
      {at: 6.895, text: 'A white horse, the argument goes, isn’t a horse.'},
      {at: 11.095, text: 'If I ask for a horse, you could bring me a black one.'},
      {at: 14.255, text: 'If I ask for a white horse, that black one won’t do.'},
      {at: 18.02, text: 'What did that one word change? The animal, or the task?'},
    ],
    mouth: envelope(
      '0029c89aad7234adca7588758bcbcca985ab853225149a8647721000000000000029fdacfffe90136c97bcba53668cb58dd9' +
      '55438218edc989dcbcfdc9862000000000000029a879ecb41415eeeda6366410003beec6588649bab7310000029eabffc7c8' +
      '15ffec7367520000000000376efffd74149fb305ffea559635ba414603a88aaa739fc30138864100000001696eefeb7214df' +
      'd958cda4233a98978a60000279204dd920389887203bc745bdca6200000003a829b14ced920000015adfedddeecb8238cdb9' +
      '874342100000005e95cffda997510000004dffe83637fd831110000000000'
    ),
  },
  'china-zhuangzi-cook-ding': {
    src: chinaZhuangziCookDing, duration: 29.07,
    cues: [
      {at: 0, text: 'See the figure on the right? What can the cook see that we can’t?'},
      {at: 5.135, text: 'At first, Cook Ding could see only the whole ox.'},
      {at: 9.175, text: 'Years of practice taught him to notice the spaces between the joints.'},
      {at: 13.655, text: 'In the Zhuangzi, his work has the rhythm of a dance.'},
      {at: 16.355, text: 'My favorite moment comes when that rhythm changes.'},
      {at: 20.9, text: 'At a difficult spot, even this master slows down.'},
      {at: 25.135, text: 'Think of something you’re good at. What tells you when to pause?'},
    ],
    mouth: envelope(
      '000369dc924ca6eb78887799862121000000000000003afa15dfb24bc302589cfeb97755cb414ada85322200000000000000' +
      '00025304eed9575205da017eb86522328988a988758ecbddda639525cec986457630136530000000000147aefffd9a9015b7' +
      '01497445435de97a8559bca5584356855eca56ab6325234aaa965bda752365200000000003bffc69feda7bffd857a637ffd7' +
      '148a55988fb5eed97b894bdb9621477400000000003ac81214dfffc79ec7bdcaaa842379aaa867526b98a8437da4aba7468b' +
      'cca67a85465200000027a6576c6475bc527615fea30110016ffebdfffdaea678cdb854376567ccb9635bba97530000000000' +
      '0003a838b79da42afeeeffd64b837652010000000004c627de947ffdcdd9523016b975446200000000'
    ),
  },
  'china-zhuangzi-butterfly-dream': {
    src: chinaZhuangziButterflyDream, duration: 27.65,
    cues: [
      {at: 0, text: 'Find the sleeper on the folds of bronze.'},
      {at: 3.055, text: 'In the Zhuangzi, he dreams he’s a butterfly.'},
      {at: 8.12, text: 'While he’s flying, he knows nothing of being a man.'},
      {at: 11.56, text: 'Then he wakes. Which way did the dream go?'},
      {at: 15.945, text: 'Did the man dream those wings? Or is a butterfly dreaming the man?'},
      {at: 21.835, text: 'Remember the animal I asked you to picture?'},
      {at: 24.655, text: 'For a moment, let it picture you.'},
    ],
    mouth: envelope(
      '0003beffffb79865ab9338abba9503aba72574029a88888644100000000003affd8afffea7dfec83377216addcba965327a8' +
      '5672884441158775310000000000000000000000000000000000000000000002afffeb57d8524aaab97667641003cfffc8de' +
      'd828daa715feb9989a9866664000000027ccedaab978aa93000121000000000000000000004bb446dec95963855aedeea8dc' +
      'a95210000000000000017a24b9999878a95469a9889aa734898789534300000000000000004dffc9b429c437426766652039' +
      'ecbbaaabdca755310000000000000000000003bfffebbdffffda978abbde83268424b7014533200000000000000000000006' +
      'ffffffedb7543120000000017fb7723a9017b97ab853200000000'
    ),
  },
  'intro-athens': {
    src: introAthens, duration: 6.44,
    cues: [
      {at: 0, text: 'Today you get the best view in the house.'},
      {at: 3.375, text: 'I want you to notice who chose it for you.'},
    ],
    mouth: envelope(
      '001478effec6027a85da3168204cb7653559cdca539bbb99954348601111110000017ffeb67939dfedc737a865425cc73a9b' +
      'cb86860015ffec968643200000000'
    ),
  },
  'greek-philosophy-reception': {
    src: greekPhilosophyReception, duration: 26.36,
    cues: [
      {at: 0, text: 'Follow those arches, one inside another, all the way back.'},
      {at: 4.345, text: 'Who’s walking right toward us? Plato, with one finger raised.'},
      {at: 9.485, text: 'Beside him, Aristotle holds his hand out flat.'},
      {at: 13.325, text: 'Nobody ever saw this gathering.'},
      {at: 14.855, text: 'Raphael brought centuries of thinkers together on a wall in the Vatican.'},
      {at: 19.29, text: 'Before we’ve heard a word of the argument,'},
      {at: 22.935, text: 'a painter has told us who belongs at the center.'},
    ],
    mouth: envelope(
      '0003aacd97c847a95136a96210015ceddee938da546bcb8bcb75876129baabaca669500000000000000000004de85ec54bda' +
      '648eeb50015774afd845422453000000000000003beb5156642100396359dcb824aaa9979b97543231000000002688bbb847' +
      '999940003a976878c5359a8304cffb5458549dddbfd920139deb6101101100000005ffedfeda6b89ca7547a743453221003a' +
      'd74dfffd75cffb3138aacfea667bdb75504dd83874567ad85a979987deba987668977ea2331232100000002534bfeccd727c' +
      'ddb637ca77bfffeb976753adccb6145443213100000000000000000003839fffc79b9b9316cfea9b7434203bdddc99ecbcba' +
      '987546733757aa86366200000000'
    ),
  },
  'zeno-elea': {
    src: zenoElea, duration: 21.17,
    cues: [
      {at: 0, text: 'A much later artist imagined Zeno looking down.'},
      {at: 3.735, text: 'I like to think he’s watching our feet.'},
      {at: 6.285, text: 'Try a version of his puzzle, passed down by Aristotle.'},
      {at: 9.545, text: 'To get here, we first had to go halfway.'},
      {at: 12.455, text: 'Then half the distance left. Then half again.'},
      {at: 15.725, text: 'Our list of stages has no last item.'},
      {at: 18.26, text: 'So how did we manage to finish the walk?'},
    ],
    mouth: envelope(
      '003cffb426aed8477bdd70486237abca56cba66bcccaa988a70378865cb87653200000000005fffffd525428841376476135' +
      '77785129c95212100000000000145cffb5dfe97cd96b6228d85863028ffd834bdca88bbbbbb854486113430000015a9de827' +
      'ffda521028616ffc46d9255bd957cc7028c9510000000000005efc56efd70398b6336425ba5100000000005eb77aa5276aed' +
      '9530000000000003bfedc4346359ed844863376368aaaaa8448aa6023210000000000004bee969de94ce84bddca9a9534351' +
      '7d87434a79a9851100000000'
    ),
  },
  'socrates-trial-death': {
    src: socratesTrialDeath, duration: 23.99,
    cues: [
      {at: 0, text: 'Find the figure in red, on the floor. That face is hidden.'},
      {at: 3.955, text: 'The painter gives us a clear view of Socrates, holding the cup.'},
      {at: 7.895, text: 'Here’s the moment I wish we could see instead.'},
      {at: 10.575, text: 'In Plato’s account, Socrates imagines the jury offering him a bargain.'},
      {at: 15.415, text: 'His freedom, if he stops questioning people. He says he’d refuse.'},
      {at: 20.5, text: 'What does a citizen owe a city that wants him quiet?'},
    ],
    mouth: envelope(
      '0039deffd84ac79b87ba8ab8631100015bb9549db86420000005fb314ced97785129a4776430000156148ca955963a958a45' +
      '741239ded87dffd9665889b514636876434cea9886248b50000000110005efc57ffffec9aeeb9bfd877737658aaa8657aeb8' +
      '5220001211005ffd66dffc69db65236864433231014ae96b979db636effe95adb648a39ffedca9a725ddcbdb96613afedb53' +
      '6443310004b7626ffb6b98657539b7856d6146359c5557888612652037520001000000003ab9a9afeb8544a8497214cd9653' +
      '354100000003aea304b98a69d96989dd74beec967ab47987876bb779bd8487cccb96212400000000'
    ),
  },
  'plato-cave-book-vii': {
    src: platoCaveBookVii, duration: 32.4,
    cues: [
      {at: 0, text: 'There’s a little horse above the wall. Find its shadow.'},
      {at: 5.795, text: 'The prisoners can see the shadow. You can see who makes it.'},
      {at: 11.425, text: 'In Plato’s story, one prisoner makes a painful climb into daylight.'},
      {at: 17.735, text: 'Then comes the difficult part. Going back down to help govern.'},
      {at: 23.575, text: 'Remember that splendid view I promised you?'},
      {at: 26.15, text: 'If you’d spent your life facing that wall,'},
      {at: 29.395, text: 'why would you trust someone who claimed to see more?'},
    ],
    mouth: envelope(
      '0015ccaddb8596214deb9631222110002755fc40388bfeb8543000000000000005ddcccdc833861477569753543100000000' +
      '000000000000000015414aeb8ca85313542001479867779eda755455434421000000000000000126cffd713787768986339b' +
      'a99bed6024433100100000000000000000000004cc54dfb6decbc86efeb864200149ffffb26fc7799867a841432631225bde' +
      'da25c7159ca998877623874465aa96654201210000000000000000014afffeb8ccdd86a89b5968c514885312630000000000' +
      '00000000016efffec9e9303bdcb9776645768a83016a84542210000000000000000000018edfeddece93a63cecbab34affeb' +
      '8779939dcb546cc830000000584afc895bda639cccbbb961104b8567667896126ba86555300000000000000000003adecbc6' +
      'a828cb69bcbabca88b645bba847aaacbbcdc984200000000'
    ),
  },
  'intro-meaning': {
    src: introMeaning, duration: 9.61,
    cues: [
      {at: 0, text: 'What moment in your life would you love to live again?'},
      {at: 6.36, text: 'Have you got one? Keep it with you.'},
    ],
    mouth: envelope(
      '0026a9505ffeeedcb848bbbcccbaa8520000000000029a49effebcefc8621223699a6484dda6210000000000000000000000' +
      '00000000000000000000000000004aafb7fc58ba8674000000000000000000000006e805b603bfa14aa4100000000'
    ),
  },
  'dostoevsky-brothers-karamazov': {
    src: dostoevskyBrothersKaramazov, duration: 24.47,
    cues: [
      {at: 0, text: 'See that narrow strip of snow at his feet?'},
      {at: 3.395, text: 'Dostoevsky describes this painting in The Brothers Karamazov.'},
      {at: 7.185, text: 'Later in the novel, Ivan asks his brother to imagine a bargain.'},
      {at: 10.945, text: 'You could build a world where everyone would finally be happy.'},
      {at: 15.045, text: 'The price of admission is one child’s suffering.'},
      {at: 18.795, text: 'Ivan would give his ticket back.'},
      {at: 20.88, text: 'Who could possibly agree to pay on that child’s behalf?'},
    ],
    mouth: envelope(
      '001468deefd88b73799aba85773474145389879aa9875556624a631010000000000029c669ffe9476339977864bec8568a51' +
      '2576546788753cc787424aa89cb86a9730000000000018fea37cd899cfa39a98403ab9cedbb869ed853459713bfb38986335' +
      'a98abc946a8614ddca83565410000003995cb5bffd8aa7efedb9833a923cfb46bcbddbbba21139bdeedcaa74a73466227a97' +
      '3000000000005a23afffd98897a99ed9776888538eea865acb7257779603785310000000000017dc9cedc989828b669438a7' +
      '25328b74200000000028fb38b2268b8aa55dfc64beeb6264149cdcba9aabb7238bec733865aba6310000000000'
    ),
  },
  'nietzsche-writing-machine': {
    src: nietzscheWritingMachine, duration: 24.45,
    cues: [
      {at: 0, text: 'Imagine typing the word yes on this.'},
      {at: 3.255, text: 'Those little stems are keys on Nietzsche’s writing ball.'},
      {at: 6.865, text: 'His eyesight was poor. He hoped to type by touch.'},
      {at: 11.505, text: 'He kept having to correct mistakes by hand.'},
      {at: 14.565, text: 'After six weeks and nearly sixty pages, he set it aside.'},
      {at: 18.53, text: 'I keep thinking how comforting it is to be able to cross a word out.'},
    ],
    mouth: envelope(
      '003bfffd78fe957ca56cdbabccb847dea5359a6103acbb85337500000000000005ffd88c5597968eb9986545cb414adbaa85' +
      '514bbabb7346846ed855686464553100000000000005d989ffda9afe73983139da73100000000000003ceeffc427b26ab515' +
      '9515ab5014420000000000000000002887b257cbcd8664aeeb227756adb72123bb77cc9742100000000000000004dc45b89c' +
      'a268fd9414533bceedbb889aa255a74acb759b85553027657873545655887763000000026748fa05ffc56cb9873000000000' +
      '0028d70278bfc315949da87a99866ab5000000125afee96d826203878bb45add9cccb97a98752014310000000'
    ),
  },
  'nietzsche-eternal-recurrence': {
    src: nietzscheEternalRecurrence, duration: 33.57,
    cues: [
      {at: 0, text: 'Take the moment you chose when we met. Now listen to the fine print.'},
      {at: 5.495, text: 'In The Gay Science, Nietzsche invites you to imagine a demon.'},
      {at: 10.045, text: 'It tells you that everything will return. Every joy.'},
      {at: 14.335, text: 'Every mistake. Even this patch of shadow on the stone.'},
      {at: 18.225, text: 'Over and over, in exactly this order. No corrections.'},
      {at: 24.14, text: 'Could you welcome the whole of your life?'},
      {at: 27.415, text: 'Then I think of the child in that bargain.'},
      {at: 30.175, text: 'Whose pain do I get to include in my yes?'},
    ],
    mouth: envelope(
      '00147de81114eedcb9888523696276799a98658988888763026200000000000000027bbaabda99fc569a33aeb96249852110' +
      '00000000004effa5dfea9aaedb98743850000028ffc55bffb8eea6fe848aa7369baa99635775237127aaa988852000000000' +
      '0286267aa8547a739940000000003bdc844893127999999a977745389876554000003bb7ba438bfedca87625e95aba99deb8' +
      'cfc50110111004dffdcffffd740159a515bc8abfc9aba98766979ca8641000000000000039dfffdaadcb824eeb523bddb54a' +
      'a5216aa612777ae920028d85bb65239a99667532000000000000003aeffb47efd51674332222000000002787cfdefeb338cc' +
      'cb8235cfedcba627dcceed9410000000000000000000000005fffe75eea664a557dffedb7677872279852344320000000000' +
      '0000000004efc63149ddccc96bbb85971359ba735ceb9779777778cd9302686300000000'
    ),
  },
};

export const museumDocentQuestions: Record<string, {question: string; answer: MuseumDocentRecording}> = {
  ...witnessQuestions,
  'berkeley-vision-learned-distance': {
    question: 'What if someone could see for the first time?',
    answer: {
      src: answerBerkeleyVisionLearnedDistance, duration: 13.29,
      cues: [
        {at: 0, text: 'Imagine someone born blind who knows a cube and a sphere by touch.'},
        {at: 5.235, text: 'Give them sight. Could they pick out the cube before touching either?'},
        {at: 9.105, text: 'Berkeley thought they’d have to learn which look went with which feel.'},
      ],
      mouth: envelope(
        '003cfffb6bfebcfffeed85cdcba74adcb988874103abcca8697135bfffd889ba9b64cfdba63000003aa4158fc31474000000' +
        '000004eb4aecbcd940130000000000002545b72664ad835247cc9313428b625635799a989c820000000000000004cca40473' +
        '16a84287244215adeffeb9767ca4457dfc4126ea426932892334ada73100000000'
      ),
    },
  },
  'hume-causation-billiard-table': {
    question: 'Can’t physics prove what happens next?',
    answer: {
      src: answerHumeCausationBilliardTable, duration: 13.97,
      cues: [
        {at: 0, text: 'An equation tells us what follows if the law holds.'},
        {at: 4.065, text: 'How do we know it’ll hold tomorrow? Because it always has?'},
        {at: 7.955, text: 'There we go, using the past to predict the future.'},
        {at: 10.975, text: 'That’s the very step Hume wants us to explain.'},
      ],
      mouth: envelope(
        '0028b7348fd978987437a974785774114c9103adcbb96313bc62114cbceca64adc96312541000000002aeddeffeeed849955' +
        'ac8359ffffda652000002776bcadccbc8459bb9553000000000000000003adb98934dfffda62128cb9bab7138cb84355474b' +
        '92025027a723579741005fe9553656eeda6768d70139effedc967887445b93644efd974200000000'
      ),
    },
  },
  'hume-self-theatre-without-spectator': {
    question: 'Then who remembers opening the door?',
    answer: {
      src: answerHumeSelfTheatreWithoutSpectator, duration: 13.64,
      cues: [
        {at: 0, text: 'Let me turn that around. Could memory help make you one person?'},
        {at: 4.385, text: 'For Hume, remembering lets you trace connections between experiences.'},
        {at: 9.435, text: 'Later, he admitted he still couldn’t'},
        {at: 11.245, text: 'quite explain what held them together.'},
      ],
      mouth: envelope(
        '00377a837beed869aaa976541000000000000015ba29eddfdba8aa65a95139edc86bffda6bda56ac720000000000003bb36f' +
        'ffea874005dfffffdbdb889d936659aa842547fc75438dc52668622448984234cba853455311000000000000028fe839ecbf' +
        'fc8c7268226645559fd725dc7235fd9542339da875435cb348db4675334a7375200000000'
      ),
    },
  },
  'camus-absurd-revolt': {
    question: 'Isn’t it cruel to ask him to be happy?',
    answer: {
      src: answerCamusAbsurdRevolt, duration: 14.67,
      cues: [
        {at: 0, text: 'I wouldn’t tell anyone carrying that stone to cheer up.'},
        {at: 4.465, text: 'For Camus, the gods can decide where the stone goes.'},
        {at: 7.885, text: 'They can’t decide what Sisyphus thinks of them.'},
        {at: 11.265, text: 'On that walk down, he can scorn them.'},
      ],
      mouth: envelope(
        '0028dffec658bcbbbcdba9753489987667755864998764448a8400004aa8addcabcb97520000000000000004b849cdfffc88' +
        '63cfe98c639b857999cdca626cb845653897652028cba84114401222104db326cfec525878adddb629ea568ac77427957621' +
        '8e9347771265310000000000004effffc68efe7015baabcc930000000000005c65a9668733bfeca766543100000000'
      ),
    },
  },
  'sartre-bad-faith': {
    question: 'Should he drop the tray, then?',
    answer: {
      src: answerSartreBadFaith, duration: 11.74,
      cues: [
        {at: 0, text: 'I hope he won’t. I’ve just ordered coffee.'},
        {at: 2.935, text: 'Suppose a guest insults his colleague.'},
        {at: 5.125, text: 'Speaking up might cost him a shift.'},
        {at: 7.505, text: 'Pretending the apron has already chosen his response is the trap.'},
      ],
      mouth: envelope(
        '002787bc438dacba730000004c65ba66bc85424a914b8300000000000001686feca66fd62369647ea3468326db8531100000' +
        '0001447fa6effc53ade9216a845998779fc30001000000000016a48ffffffea43afd7016c98887cdca75437bc84675654477' +
        '5ac853551027a9724826affb30010000000'
      ),
    },
  },
  'husserl-time-consciousness': {
    question: 'Isn’t that just memory?',
    answer: {
      src: answerHusserlTimeConsciousness, duration: 15.28,
      cues: [
        {at: 0, text: 'Try this with me. One, two, three.'},
        {at: 4.935, text: 'As I said three, two was still fading. Husserl calls that retention.'},
        {at: 10.925, text: 'Going back now to recall how I said two is a different act.'},
      ],
      mouth: envelope(
        '00135bca8aa42266014432000000000000000159cbbc92000000000000000026448aaa9887530000000003adca7431000003' +
        '88ab8989e8011127deb544420000000267beecbaba6659c72129dccb89642100000000017c67bffb237fe946ea401462159d' +
        '93354542100000000017ffebae959cdeffffec9632466236b954658effedd745684147aec888767755c416967bb610011200' +
        '000000'
      ),
    },
  },
  'china-gongsun-long-white-horse': {
    question: 'But wouldn’t a white horse get me home?',
    answer: {
      src: answerChinaGongsunLongWhiteHorse, duration: 12.64,
      cues: [
        {at: 0, text: 'Absolutely. Imagine a stable with six horses.'},
        {at: 3.675, text: 'Two are white. How many stalls do we need? Six, of course.'},
        {at: 7.335, text: 'The same animal can go on two different lists,'},
        {at: 9.695, text: 'and still need only one place to sleep.'},
      ],
      mouth: envelope(
        '0027857cbabcca54786304cfea6aca9a87bca5997754989a326327743444355200000000014aeffc78962011000000017daa' +
        'ba666ffb5356777653000003ae815751049a944420000004bacffffffda998624a99ffc96368effc9a14a67deb6354135339' +
        '877657ffdbbbca69da99965cda8626c9534567646641000000000'
      ),
    },
  },
  'china-zhuangzi-cook-ding': {
    question: 'What good is this outside a kitchen?',
    answer: {
      src: answerChinaZhuangziCookDing, duration: 14.58,
      cues: [
        {at: 0, text: 'The listener in the story hears a lesson in caring for life.'},
        {at: 4.995, text: 'I think of a difficult conversation.'},
        {at: 8.505, text: 'There’s a point when pushing harder just closes it.'},
        {at: 12.435, text: 'Can you hear that point coming?'},
      ],
      mouth: envelope(
        '003998666dcbbba96447cccba986349aaa857a8863569998752238aaa9976512689a96411100000000000000000000000000' +
        '28fe83bd95756ceb51004c84637937a96668dd9667754100000000000000000000000027b9c59ffe96cfc85ad88bca7afffc' +
        '8dd937964215bfeda5874653012100000000000000000000016efffe946bffd9993026ca72159b97321100000000'
      ),
    },
  },
  'china-zhuangzi-butterfly-dream': {
    question: 'Is he saying nothing’s real?',
    answer: {
      src: answerChinaZhuangziButterflyDream, duration: 12.31,
      cues: [
        {at: 0, text: 'The story insists there’s a difference between man and butterfly.'},
        {at: 4.125, text: 'It ends by naming a transformation. So here’s a stranger question.'},
        {at: 8.155, text: 'Could both lives feel entirely real from the inside?'},
      ],
      mouth: envelope(
        '0015545deedb76a85589553134685443a714a7333253389879dfdb963676794321364310000000000004aaffd859cabcba98' +
        '75347633589a878653100000000000000014aeeffc7b976cca7538868556431000000000015cc405fe914cfecba759514dee' +
        'da69a647ddbba8affda7436baadefeb8785443000000000'
      ),
    },
  },
  'greek-philosophy-reception': {
    question: 'Did Plato and Aristotle ever meet?',
    answer: {
      src: answerGreekPhilosophyReception, duration: 14.21,
      cues: [
        {at: 0, text: 'They did. Aristotle spent about twenty years at Plato’s Academy.'},
        {at: 4.975, text: 'But Socrates died before Aristotle was born.'},
        {at: 7.965, text: 'You can put all three in the same tradition.'},
        {at: 11.255, text: 'To put them in one room, you need a painter.'},
      ],
      mouth: envelope(
        '002885cb9500000000003bca73497246323a851243aba500017cd93488ceca966405c934c84526a756544100000000000000' +
        '37569836a346875439b9655322314ba6885336227766215996311000000000000015754cd718b49c8303acb9862366522467' +
        '44443200000000000000000001365016c65fedaacb878effffd920005ffffdab4dffe99fc620000000000'
      ),
    },
  },
  'zeno-elea': {
    question: 'Don’t all those halves just add up?',
    answer: {
      src: answerZenoElea, duration: 13.24,
      cues: [
        {at: 0, text: 'Yes. Try timing one step. Half a second. Then a quarter.'},
        {at: 4.895, text: 'Then an eighth. The whole infinite series adds up to one second.'},
        {at: 9.435, text: 'An endless list of intervals can fit inside a single tick.'},
      ],
      mouth: envelope(
        '003ac637730000000000028dfc68fffffdafda7446b93011000002afc549aa514642110028973126aa6258ba998427765328' +
        'cc94000000001004b55bfea513ad9404ca848aecaa97630278965bd71579547acddb8ba9614986520000000005fa5ffffed9' +
        '8bfc799ceea457b95448615da324dc8769a83279aabefdbea455cb40010000000'
      ),
    },
  },
  'socrates-trial-death': {
    question: 'Couldn’t he have asked to go into exile?',
    answer: {
      src: answerSocratesTrialDeath, duration: 12.61,
      cues: [
        {at: 0, text: 'He considers it in Plato’s account.'},
        {at: 2.405, text: 'If Athens won’t put up with his questions, why would another city?'},
        {at: 7.515, text: 'He pictures himself an old man, forever packing up and moving on.'},
      ],
      mouth: envelope(
        '002885ceddbdbdacb78823aa54ab8514aa8642320000000000002865dfb45ffedba932aea315aec500278495157787278434' +
        '68400000000039cffdbdafeeb8abaa9343432100000000000003b97c43cc8ab89ac924aaaaa964aba98887524addc88ec700' +
        '0000014ad927cbba830049887410039dffc9cabba986300000000'
      ),
    },
  },
  'plato-cave-book-vii': {
    question: 'Why go back if nobody will believe you?',
    answer: {
      src: answerPlatoCaveBookVii, duration: 14.19,
      cues: [
        {at: 0, text: 'Who made your climb possible?'},
        {at: 2.725, text: 'In Plato’s imagined city, the community gave you your education.'},
        {at: 6.925, text: 'Now you owe your neighbors a turn at governing.'},
        {at: 10.055, text: 'How much of your life can a city fairly ask in return?'},
      ],
      mouth: envelope(
        '0004dfedfeed749efd7137bbba985136454338630000000000000003a943bfb49ea7bcd946876775359b940027728efffffd' +
        '825798525bca53a98bba844149a75555310000039ffec868efedb9ca9adee9378644223126888733bc889854210000000000' +
        '0017efefc438a66ffddffea400039976abac635987520004effedd75bbcb6548a8a836bc963100000000'
      ),
    },
  },
  'dostoevsky-brothers-karamazov': {
    question: 'What does his brother say?',
    answer: {
      src: answerDostoevskyBrothersKaramazov, duration: 12.81,
      cues: [
        {at: 0, text: 'I’m always struck by how quietly he answers.'},
        {at: 3.125, text: 'His brother, Alyosha, says he wouldn’t agree to the bargain.'},
        {at: 6.385, text: 'Then he speaks up for his faith in Christ.'},
        {at: 8.825, text: 'The brothers can share that refusal and still be worlds apart.'},
      ],
      mouth: envelope(
        '0027ceffffeb64437a73013876785124abba6489668888743566443000000004dc63cffc9ebbbddefe957776678736bab986' +
        '5dea3343486413321000000000004cebb834cb528fa02777533bc7226874389642343100000005c8fecd8439cabefeb8da33' +
        '823aeea556420000028b989febaca8cffec726529ca73001200000000'
      ),
    },
  },
  'nietzsche-writing-machine': {
    question: 'What did he actually type?',
    answer: {
      src: answerNietzscheWritingMachine, duration: 13.75,
      cues: [
        {at: 0, text: 'A little poem comparing himself to the machine.'},
        {at: 3.515, text: 'In the poem they’re both made of iron.'},
        {at: 5.975, text: 'They travel badly. Both need patient handling.'},
        {at: 9.475, text: 'I think it’s one of the most endearing self-portraits in this museum.'},
      ],
      mouth: envelope(
        '0029dc57814ac9765315b938eedba9a7667763001588a9879deb63320001110000000029ffd739ffda87513b924dfc4139aa' +
        '97626bcba7653330000038568bd9ca5efb45aba830000005ee8238b95147b97874479a988887620000000000005fb4cfc7b7' +
        '46efd74dfffffb766eea5afdcca9878ab6004a9425b951366accc9679ba68bba85310000000'
      ),
    },
  },
  'nietzsche-eternal-recurrence': {
    question: 'Did he think it would really happen?',
    answer: {
      src: answerNietzscheEternalRecurrence, duration: 15.21,
      cues: [
        {at: 0, text: 'Readers still disagree. Listen to the way he poses it.'},
        {at: 4.175, text: 'Would you curse the demon, or would you welcome the news?'},
        {at: 8.675, text: 'You could spend a lifetime on that question.'},
        {at: 12.555, text: 'Or just see what it does to the rest of today.'},
      ],
      mouth: envelope(
        '0017cedaea9759ffea5a8885aeda851000000000005dcab77bedfeee838936efd8567a940100000000003bc8bc5147fffc55' +
        '69749bbbba776239bbcbb958848a8cfc569babccdc963452000000000000000000000000015dfa27b674adb9886114679bb9' +
        '51137765431000266775125522245420000000000000000000017a698628bcdcceefc416eda75279aad944582477ca742000' +
        '00000'
      ),
    },
  },
};
