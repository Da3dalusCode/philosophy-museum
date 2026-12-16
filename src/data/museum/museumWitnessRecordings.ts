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
    src: introWitness, duration: 22.972,
    speakers: [
      {at: 0, actor: 0},
      {at: 8.608, actor: 1},
      {at: 10.695, actor: 2},
      {at: 13.206, actor: 0},
    ],
    cues: [
      {at: 0, text: 'I’m your tour guide. Let’s make a promise to someone who couldn’t come.'},
      {at: 4.533, text: 'We’ll send a postcard. One sentence about what we saw.'},
      {at: 8.608, text: 'One sentence? Easy.'},
      {at: 10.695, text: 'You haven’t seen Jon’s handwriting.'},
      {at: 13.206, text: 'Kit, you can check his work.'},
      {at: 15.336, text: 'Pick someone you’d like to write to.'},
      {at: 18.698, text: 'If you want a closer look at anything, go ahead. We’ll wait.'},
    ],
    mouth: envelope(
      '00028efffec94759b74a97643331000000028fb589e96a128cba9766a99bcbaa99934aaa5248964320000000000016ed978e' +
      'deb615b975322564431000000026bfffd869eda79986577cb86a858657b8753100000000000027dfeb879fd7376323100026' +
      '887765641000000028dbbc9c848acdcb88cfea88649c98ae955796520000000000138fe91104cb6ec878c44b869ca6300000' +
      '00000000017b479aefffedda7bb527878aa622778532200000000000000000000000000000005c68eccffea324ca9b998864' +
      '858cc714555316ecb857a8532100000017ffc9db62255000000000000000'
    ),
  },
  'walk-witness-greek-philosophy-reception': {
    src: walkWitnessGreekPhilosophyReception, duration: 6.018,
    speakers: [
      {at: 0, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Here’s a game for the first room.'},
      {at: 2.364, text: 'Try to see the painting before you read its name.'},
    ],
    mouth: envelope(
      '000015dfebbb7edcbb73887227ea873596433200000000000148fffd9a99bca624aba667655400005b26fdbc9adc87277bb9' +
      '522210000000000000000'
    ),
  },
  'witness-greek-philosophy-reception': {
    src: witnessGreekPhilosophyReception, duration: 27.256,
    speakers: [
      {at: 0, actor: 0},
      {at: 6.626, actor: 1},
      {at: 8.263, actor: 2},
      {at: 10.318, actor: 1},
      {at: 12.575, actor: 0},
    ],
    cues: [
      {at: 0, text: 'See the patch of blue at the end of all those arches?'},
      {at: 4.298, text: 'Who gets to stand in front of it?'},
      {at: 6.626, text: 'Two men arguing.'},
      {at: 8.263, text: 'How do you know they’re arguing?'},
      {at: 10.318, text: 'Look at their hands.'},
      {at: 12.575, text: 'Plato points up. Aristotle holds a hand out flat.'},
      {at: 16.968, text: 'Raphael put them at the center of a meeting he imagined.'},
      {at: 20.844, text: 'You saw the hands. You supplied the argument.'},
      {at: 24.377, text: 'What else could those gestures mean?'},
    ],
    mouth: envelope(
      '0000169ddbb269d828a7227bed974200384a64effc8cdca9b9679b844543235410000000000000000000000005fc9fd7556a' +
      '766caaa89724ded855211000000000000017c999befeb855cec7347741000000000025afd88acdeed85edca9bb836a976442' +
      '00000000138ec57a38a8559bba731026400000000000000000000015fea8ce814cb98976420000000004effd88db98a75adc' +
      '7a945cdcba979a72126b96311310000000000000015cfea24bdb526639975238baaba565430000005cafedeecbdc859a9889' +
      '74532122000000000003bfd88aed9a6cba765664000002ad9a714ceeb7b9bcb5486542310000000000000000016bfecfdb66' +
      '35b65ca7317c954379857c853320000000000000000000'
    ),
  },
  'witness-zeno-elea': {
    src: witnessZenoElea, duration: 35.479,
    speakers: [
      {at: 0, actor: 0},
      {at: 13.212, actor: 1},
      {at: 14.051, actor: 0},
      {at: 15.662, actor: 2},
      {at: 16.888, actor: 0},
      {at: 21.572, actor: 1},
      {at: 22.891, actor: 0},
      {at: 27.585, actor: 2},
      {at: 30.859, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Zeno looks as though he’s watching our feet.'},
      {at: 3.276, text: 'Let’s try a version of his puzzle.'},
      {at: 5.695, text: 'Call out when the runner gets halfway.'},
      {at: 13.212, text: 'There.'},
      {at: 14.051, text: 'Half of what’s left?'},
      {at: 15.662, text: 'There.'},
      {at: 16.888, text: 'And again.'},
      {at: 21.572, text: 'He made it.'},
      {at: 22.891, text: 'You saw him finish. Now give me the last halfway point.'},
      {at: 27.585, text: 'Give me a mark, I can still split the gap.'},
      {at: 30.859, text: 'Then why should a list that never ends stop someone from moving?'},
    ],
    mouth: envelope(
      '0000389cffffeaa8435410029c78ec9aa66bec648a986203863112000000000000016dfb48637ddc98858ddb7ab96485315a' +
      '765322000000000015aeddedb61029eda68defd84854a3598412532210000000000000000000000000000000000000000000' +
      '0000000000000000000000000000000000000000000000000000000000000000001359ffda74200000014afb7cbeb699cb73' +
      '02320000000000004aafffdb83000000000000005dfeda6ab976542000000000000000000000000000000000000000000000' +
      '0000000000000000000000000000000000126bcaadffc9841000000000003bfd9acdcdfb316db6345641000000029eeefb8e' +
      'baeba99bb976436a614a7127b75423100000000000000000000000269fc7deddefffeb731239946b987ab87844c9267ab951' +
      '000000000000000000017effecaabcb898995763345310004a68cdec6ba68aa99988769b75479997469acb62522200000000' +
      '0000000000'
    ),
  },
  'witness-socrates-trial-death': {
    src: witnessSocratesTrialDeath, duration: 30.532,
    speakers: [
      {at: 0, actor: 0},
      {at: 6.538, actor: 2},
      {at: 8.553, actor: 1},
      {at: 12.522, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Find the person on the floor, wrapped in red.'},
      {at: 4.214, text: 'Tell me what that face looks like.'},
      {at: 6.538, text: 'I can’t. It’s covered.'},
      {at: 8.553, text: 'And yet I’d have written, everyone looked heartbroken.'},
      {at: 12.522, text: 'A painter can do that to you.'},
      {at: 14.927, text: 'Plato begins one account of the death of Socrates with a question.'},
      {at: 20.188, text: 'Was the man telling the story there in person?'},
      {at: 23.262, text: 'He says he was. Then he lists the people in the room.'},
      {at: 26.789, text: 'Plato himself? Apparently he was ill.'},
    ],
    mouth: envelope(
      '0000015fffed915bbaccb89a85225ba86442000016ceb7028ada9cb7421100000000000000000000000000259ffffeeb25db' +
      '6028b877697365753100000000000000016dfb37efec856785a46db7fc667400000000000003bdbbfb69ccba7459fe701310' +
      '0000005fc7a98a987882366ae8114983133100000000000000004d9137ddc9aaa624bb9dc9fb438787843210000000000000' +
      '005fc78dffc8c86ddddb62369effd9335887410003a89c58fd727669cd615735576766200039b926eb653642210000000000' +
      '0000005eb9ffedcdda65699aa97776987776998758611386764211000000000000003bd8bfc66baacb854442000004dfffdc' +
      'd853437159639aaa977cc7432000000000000004cea8deefca99b86531000000288135aefd78b97b9a64adb7431000000000' +
      '00000000000'
    ),
  },
  'witness-plato-cave-book-vii': {
    src: witnessPlatoCaveBookVii, duration: 33.275,
    speakers: [
      {at: 0, actor: 0},
      {at: 7.392, actor: 1},
      {at: 9.124, actor: 2},
      {at: 12.192, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Take the prisoner’s seat for a moment.'},
      {at: 2.631, text: 'Watch just the shadows.'},
      {at: 7.392, text: 'The horse is moving.'},
      {at: 9.124, text: 'So is the fire.'},
      {at: 12.192, text: 'Now look at the little brass figures.'},
      {at: 15.014, text: 'Two objects. A horse and a jar.'},
      {at: 17.863, text: 'Can you tell how far they moved from the shadows alone?'},
      {at: 22.248, text: 'In Plato’s cave, turning to face the light hurts.'},
      {at: 25.887, text: 'For a while, the shadows look clearer than the things that cast them.'},
      {at: 30.328, text: 'What would persuade you to keep looking?'},
    ],
    mouth: envelope(
      '000136dd614a16db9dba98888851039bbbded9642220000000000017dffeb5434cb548856bab996444441000000000000000' +
      '0000000000000000000000000000000000000000000000000017c426ffea8942566799a8545200000000037bffdaec649439' +
      'edcba853430000000000000000000000000000000000005fffddedab676398aa539a976743a6355323553000000000000000' +
      '00279fecccb67a74125400028b33bfec9767cb649c9854320000000000016dffd8758ca63100029fb338ec9abbcdc7223886' +
      '67778799889766aa73211000000000000000000000000005ffc34cc97cb852596544200000027bfffd8824ca966798ec7348' +
      'a6214741000000000000016ffeccbcca766100003bcbbcccced88a801215dc99878a9529bbb9786135876632322100000000' +
      '0000000015cfdac55ca976ccd97a85147614a81563320000000000000000000000'
    ),
  },
  'walk-witness-seneca': {
    src: walkWitnessSeneca, duration: 6.193,
    speakers: [
      {at: 0, actor: 1},
      {at: 2.739, actor: 2},
    ],
    cues: [
      {at: 0, text: 'I was going to write, I saw a horse.'},
      {at: 2.739, text: 'You still can. Leave room for a few more words.'},
    ],
    mouth: envelope(
      '000003aec977bec96668dda610017ba989887304cd83015530000000029ec99ce826ced9751015bfb56cfd9637a248a9aa98' +
      'deda61464100000000000000'
    ),
  },
  'witness-seneca': {
    src: witnessSeneca, duration: 40.801,
    speakers: [
      {at: 0, actor: 0},
      {at: 3.086, actor: 2},
      {at: 5.679, actor: 1},
      {at: 9.359, actor: 0},
      {at: 32.084, actor: 2},
      {at: 35.904, actor: 1},
      {at: 37.47, actor: 2},
    ],
    cues: [
      {at: 0, text: 'How does this man look to you?'},
      {at: 3.086, text: 'Worried. His mouth’s hanging open.'},
      {at: 5.679, text: 'I saw that name up there and thought, poor Seneca.'},
      {at: 9.359, text: 'That was my first thought too.'},
      {at: 11.436, text: 'This face used to pass for Seneca.'},
      {at: 14.189, text: 'Then a different portrait turned up, with his name carved into it.'},
      {at: 18.323, text: 'And on the back of that very same carving? Socrates.'},
      {at: 22.687, text: 'Try reading Seneca instead.'},
      {at: 24.954, text: 'In a letter to a friend he asks how much of our distress'},
      {at: 28.244, text: 'comes from things we imagine are about to happen.'},
      {at: 32.084, text: 'My brother sent a message last night. Call me when you can.'},
      {at: 35.904, text: 'Is he all right?'},
      {at: 37.47, text: 'He wanted Dad’s recipe for soup.'},
    ],
    mouth: envelope(
      '0000149fea7da54c88bcaaa9a92266654222000000000000000000000000000029effdcb86415b9aefedb725747a9988aa60' +
      '386530000000000003acbbbfdbc9568999850388764100278439ffc30000013798a88a985113200000000000028eeb8aadfc' +
      '539c97649862266b9532100000000015bfc6525feb8431028ea5876ac9423856acdb61453210000000000029ffdcb74b95a5' +
      '126b6575254876774100000004bbbedeedddcb724afdb639a97554214200000000002affffebaeb64859b9537caa9778aa97' +
      '349b956444300000000269ea34a7266643346410000000000000000016bedea8cbada779a983386599655a85210000000000' +
      '05fffedfdbc957a831399755541000000004ca8aba7643425beefe828aac8477645a843652149988865389516ded86bcbaa8' +
      'ab6577643898599634546741321100000000000000003bfe96fc7a8bdb87aca6877798db656798632410000027ffedb9ad99' +
      '6248ba76420000000000004db84899bdca67cda410000000000138edcffd89b527ffeeb657ac67642786248778b852000000' +
      '00000000000000000'
    ),
  },
  'witness-cynic-frank-speech-in-public': {
    src: witnessCynicFrankSpeechInPublic, duration: 31.479,
    speakers: [
      {at: 0, actor: 0},
      {at: 13.27, actor: 1},
      {at: 15.706, actor: 0},
      {at: 22.606, actor: 2},
      {at: 24.116, actor: 0},
    ],
    cues: [
      {at: 0, text: 'There’s a child’s face, low on the left. Follow the light.'},
      {at: 4.798, text: 'It comes from the lantern of Diogenes, the Cynic.'},
      {at: 8.655, text: 'In a story told long after he lived, he lights it in broad daylight.'},
      {at: 13.27, text: 'Daylight? It looks like midnight.'},
      {at: 15.706, text: 'It does. The painter has his own ideas.'},
      {at: 18.844, text: 'Diogenes says he’s looking for a human being.'},
      {at: 22.606, text: 'In a crowd?'},
      {at: 24.116, text: 'That’s the sting. Imagine him stopping in front of us.'},
      {at: 28.257, text: 'What would you have to do to pass his test?'},
    ],
    mouth: envelope(
      '00015cfda9699bdd96735865567415beeffdaba877ba620012000000005eeeddab989864113000000000000000000000005c' +
      '548fed86cfeca8abcc868ba87649b9abdc67764433452000015b879dc8310000000000000004efecb98dcddb75698448acee' +
      'dc94257665755311200000004dfefd7499726da538a9ba33aa97554211300000000016effecedb720004b88ea8a7a6249b85' +
      '88410000000000004d74dfec9541003844affc69975797988beca9549974234520000000000000017fed88ddd99bb9766777' +
      '976554000029e99d75cc728b8426eddb749aa7421100000000000015bffa359fedbba777620000000000159fc76539655cb7' +
      '443100000029ffecdc7bedaca857da64a99734bdc774244200000000000000000003afecdccebad72796b9755347aa768644' +
      '8a6334301000000000000000000000'
    ),
  },
  'witness-epicurean-fourfold-remedy': {
    src: witnessEpicureanFourfoldRemedy, duration: 37.128,
    speakers: [
      {at: 0, actor: 0},
      {at: 15.023, actor: 2},
      {at: 18.481, actor: 0},
      {at: 28.951, actor: 1},
      {at: 32.241, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Can you see the rows of letters on the stone at the bottom?'},
      {at: 4.643, text: 'Another man named Diogenes put philosophy on a public wall in Oinoanda.'},
      {at: 10.401, text: 'He wanted strangers to have the benefit of Epicurean arguments.'},
      {at: 15.023, text: 'What could you put on a wall that might help a stranger?'},
      {at: 18.481, text: 'Take the fear of being dead.'},
      {at: 20.861, text: 'Epicurus argued that to suffer you need to feel something.'},
      {at: 24.659, text: 'At death, all feeling stops. Who’s left to suffer?'},
      {at: 28.951, text: 'I’m thinking of all the things I’d miss.'},
      {at: 32.241, text: 'I wonder how many people stood at that wall thinking exactly that.'},
    ],
    mouth: envelope(
      '000128fffc778abcb6adcdc877249a644445410003cfeb777bedda753557a79743221000000000000000000000000005fffd' +
      'aeefebbcccbaaa96588767bca69854324884000000028914aabca8a9615765796137859404aba854303bc55ddcca879a8542' +
      '000000000005ffefedb96967cbcb7665556300014989dd76b7deec5387238347a57614a99ab97ac946532257300000000000' +
      '0016cfa1689816b7adcb76bfedb76b7adc636bc527a99eba9898852000000000000000027add724b634adddc63abaa85dea6' +
      '32100000000000000004da4a35cffd854cdc8478740003bb427988bd64bcdfdc95426a8668cb62553320000000000004cc58' +
      'fda427bdd739daaa8569965314530000003bfcafe8028a78d72764320000000000000000000000000017fea35da55787634c' +
      'fffc666126a87766328bb845995126740000000000000005effeecc99ceedc71486278997cb882498558bca755100000029f' +
      'b6ed9868acc8314a748541132000000000000000000'
    ),
  },
  'witness-skeptical-arguments-preserved': {
    src: witnessSkepticalArgumentsPreserved, duration: 37.441,
    speakers: [
      {at: 0, actor: 0},
      {at: 11.575, actor: 2},
      {at: 15.367, actor: 0},
      {at: 30.335, actor: 1},
      {at: 33.519, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Of all the passengers in this storm, one keeps eating.'},
      {at: 4.461, text: 'A pig. At least, that’s how the story goes.'},
      {at: 7.797, text: 'Pyrrho is said to have pointed it out as a model of calm.'},
      {at: 11.575, text: 'Maybe it’s terrified. It just happens to be hungry.'},
      {at: 15.367, text: 'Can we tell?'},
      {at: 17.551, text: 'Centuries later, the skeptic Sextus describes a practice.'},
      {at: 21.579, text: 'Set the reasons on one side against the reasons on the other.'},
      {at: 25.563, text: 'When the two seem equally strong, you may find judgment suspended.'},
      {at: 30.335, text: 'I still want somebody to steer the boat.'},
      {at: 33.519, text: 'Good. You can do that and keep the question open.'},
    ],
    mouth: envelope(
      '0002ad9aefdba26ad967bb7799867ba977678766750000003bffb45a6455bb873221000000000000000000000004c9126ded' +
      '84200005ebafea53203be938ac8966baa857dc9544553000000000000015beeffec77baab938a6104cdc887978664000003a' +
      'cdfecaadca9731249632210000000000016effebbee93866bfe926dba88633000005b6cd9759b35a97675a76bcb88ca74100' +
      '000000000026dfffc996b97554000000000000000000000000000138ffc8deb7cdb98774000003bd77dd53a636ba3239b623' +
      'a754addb77715cc602542232000000000015ba4ba9dca8bba865ba989eed8898554200279cd955889ba77988523acca79b65' +
      '310000000000017ffb578db878aaa6389238986665a98755400000028fffc55fdccc838dd758a63556743abb853200000000' +
      '000000000028db849fe98dea52668ca98a86553267525775636eea200000000000000000016efffc5200029d77fdbdb9dba8' +
      '50028c748703616c8868b969c825433200000000000000000'
    ),
  },
  'walk-witness-aristotle-across-languages': {
    src: walkWitnessAristotleAcrossLanguages, duration: 7.217,
    speakers: [
      {at: 0, actor: 2},
      {at: 4.903, actor: 1},
    ],
    cues: [
      {at: 0, text: 'How would you explain that storm to someone who’d never seen the sea?'},
      {at: 4.903, text: 'I’d start with the boat.'},
    ],
    mouth: envelope(
      '000014affedaacc64534efdba9b71557ccb866568ca888535859dc8966788875466886421000000000000000000000000000' +
      '003adc9a86ddc83453556bdc720000000000000000000'
    ),
  },
  'witness-aristotle-across-languages': {
    src: witnessAristotleAcrossLanguages, duration: 34.703,
    speakers: [
      {at: 0, actor: 0},
      {at: 3.824, actor: 2},
      {at: 6.31, actor: 0},
      {at: 18.8, actor: 1},
      {at: 21.238, actor: 0},
    ],
    cues: [
      {at: 0, text: 'On the left page, look between those two faces.'},
      {at: 3.824, text: 'There’s a book open inside the book.'},
      {at: 6.31, text: 'This Arabic book about animals pictures Aristotle as a teacher.'},
      {at: 11.224, text: 'Let’s try translating just one word.'},
      {at: 13.975, text: 'If I asked how many animals were in this room, would you count yourself?'},
      {at: 18.8, text: 'I thought you meant dogs and things.'},
      {at: 21.238, text: 'See how easy it would be to lose an entire species?'},
      {at: 24.89, text: 'That’s our example.'},
      {at: 26.409, text: 'Scholars working in Syriac and Arabic faced choices like that'},
      {at: 30.549, text: 'as they translated and taught Greek philosophy.'},
    ],
    mouth: envelope(
      '00003cffffdcfc401487665344000015ce703847fecb97658b539a865543354100000000000000029fece86fb359fd727a97' +
      '9cbabacc8475ad941221000000002afd854deedac503983257cb529defea8777640000000059379dfb523bccc967ba769877' +
      '8764595665321000000000000028efa3865afd946bb9878b989975aa6425acddb85322000000000004cb5bdda58ab9763135' +
      'affffc68cdfeb9864898888527655740000003ac9d9148da579789b95300000000000000000000004da37fb3588a95116ddd' +
      'ed964578615ca6200254000000015bdabfd604ced8aca666586877bcda7ba974448cba963288644422233000000000000000' +
      '2afd83aceda58bcc8265420000000014767ffffffd957c936ca8aa888abbdeeca538a67bcb754201000000003bec953137be' +
      'c779866695039987400000005ea8fb47ded976bddccc944ac844ac70128d81139aaba66631432200000000000000000'
    ),
  },
  'witness-augustine-confessions-memory-time': {
    src: witnessAugustineConfessionsMemoryTime, duration: 39.472,
    speakers: [
      {at: 0, actor: 0},
      {at: 23.807, actor: 2},
      {at: 25.957, actor: 0},
      {at: 29.58, actor: 2},
      {at: 31.996, actor: 0},
    ],
    cues: [
      {at: 0, text: 'A copyist gave this opening letter a great sweep of red and blue.'},
      {at: 5.043, text: 'Augustine’s Confessions begins as a prayer.'},
      {at: 8.247, text: 'Much later he thinks about reciting a psalm he knows by heart.'},
      {at: 13.22, text: 'We can try it with three things we know.'},
      {at: 16.171, text: 'A horse. A jar. A postcard.'},
      {at: 19.885, text: 'Once more. A horse. A jar.'},
      {at: 23.807, text: 'A postcard!'},
      {at: 25.957, text: 'Kit, where was that last word while I was saying jar?'},
      {at: 29.58, text: 'I was already waiting for it.'},
      {at: 31.996, text: 'And now? It’s a memory.'},
      {at: 34.52, text: 'Augustine asks how attention carries expectation into memory.'},
    ],
    mouth: envelope(
      '00027827afd64bbb86656dd95aa74bc79ddba99786338416cb749a86841000005d868beffc744ab769952110000000000000' +
      '0005ffc9b57eeb649944ca6666566410029a7feefd8876504a964210000000000004dfd9988eeda85300004c65ec979bdb65' +
      '87789aaabb87778ba9765650000003affedcb843a875379411320000000000000028ea5cfd967efeca9404620149b924bab9' +
      '78a996432200000000000000004de715fffd85587303bc77becba973276014beb87433764431000000000000000000000001' +
      '4bffda99ffdb8630039714deb7446641289468ccaa75311000000000000000000000000000000016eb4bfeb8865bdcc95510' +
      '000000000000000000000137fd61420016eeed88ea68bbb9652587763116cbcb9989babcc8699653210000000000002affed' +
      'caddcdaa88fd63888538cbb841431000000000000003affecaaa9630004a8eddccdb7542242000000000000000004efc9d76' +
      'bfc78998664320003afd845bed78b972399aaa658544362149b8668645a96abcdc853210000000000000000000'
    ),
  },
  'witness-porphyrian-tree-classification': {
    src: witnessPorphyrianTreeClassification, duration: 34.549,
    speakers: [
      {at: 0, actor: 0},
      {at: 9.668, actor: 2},
      {at: 11.601, actor: 0},
      {at: 19.936, actor: 1},
      {at: 21.495, actor: 2},
      {at: 24.066, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Start at the top. Count down four circles in the middle.'},
      {at: 4.835, text: 'The fourth says animal. Now go down one row and to the right.'},
      {at: 9.668, text: 'Leo. A lion.'},
      {at: 11.601, text: 'A broad kind, animal, and a narrower one, lion.'},
      {at: 15.339, text: 'That’s a genus and a species.'},
      {at: 18.023, text: 'Where would you put the horse?'},
      {at: 19.936, text: 'Beside the lion.'},
      {at: 21.495, text: 'Even if it’s made of brass?'},
      {at: 24.066, text: 'This later tree draws on distinctions taught by Porphyry.'},
      {at: 28.45, text: 'Before we give the horse a place, we need a better account'},
      {at: 31.95, text: 'of what we’ve been calling a horse.'},
    ],
    mouth: envelope(
      '00002678fed958466b9741000000000017efb58eddc813aedb88aa4399779cbbdda843200000000000000000000000000003' +
      'bb337dee946abba849a98643320000000005efec79fd9bcbbb98ceecaba98523aa86777975213620000000000000000028ce' +
      'ffffc625bacecb998755630000000000005d628c9bc554686677894039ccca64320005ffeddcdeecc9589863676432110000' +
      '0000000004bfa4cb79ffec9632128ca7339a8446543323100000000000000027bfffcbc8b924863844bb8435762000000000' +
      '017eb9cdcb57979bbcb852100000000015cfebbedb65b859bddb7923bfec7346421000000000000000028dd987deecd82545' +
      'aa76420000014bffffb9fc98655ba6788886435ba42896128c82254321000000000000016d65dfdcb6cc44944bb987414544' +
      '577200000005fffffeb43becbcb9413589875330029a58ec69a53ab8349b998854ab83268730000000000000000'
    ),
  },
  'walk-witness-vedanta': {
    src: walkWitnessVedanta, duration: 7.981,
    speakers: [
      {at: 0, actor: 0},
    ],
    cues: [
      {at: 0, text: 'We’re crossing into South Asian debates.'},
      {at: 2.864, text: 'The questions travel with us. Each tradition has its own history.'},
    ],
    mouth: envelope(
      '00005eb227feb67aa87867669dca437bb9bca879952014300000000000017b36fc556efec625bfecba853963353000000000' +
      '5fb57437c9fd879988869a8a666ceec8ac65456433210000000000000000'
    ),
  },
  'witness-vedanta': {
    src: witnessVedanta, duration: 39.982,
    speakers: [
      {at: 0, actor: 0},
      {at: 15.398, actor: 1},
      {at: 16.754, actor: 0},
      {at: 19.076, actor: 1},
      {at: 21.319, actor: 0},
    ],
    cues: [
      {at: 0, text: 'These long leaves carry part of the Sāmaveda.'},
      {at: 3.475, text: 'The example I want you to try comes from a different text.'},
      {at: 7.701, text: 'I hand you a lump of wet clay.'},
      {at: 10.203, text: 'You work your thumb into the middle. Pinch the rim.'},
      {at: 13.87, text: 'What have you got?'},
      {at: 15.398, text: 'A jar.'},
      {at: 16.754, text: 'Now press it flat.'},
      {at: 19.076, text: 'I’ve still got the clay.'},
      {at: 21.319, text: 'Śaṅkara, a thinker in the Vedānta tradition,'},
      {at: 24.479, text: 'asks us to notice a dependence.'},
      {at: 27.25, text: 'The jar needs the clay. The clay can do without the jar.'},
      {at: 31.535, text: 'He uses that distinction to explore how everything depends on Brahman,'},
      {at: 36.405, text: 'the reality underlying all these forms.'},
    ],
    mouth: envelope(
      '00015bfe99efffedb965432542114aab8138c854127789abb749875410000000000000016cfea9bffd93aa88cb9ba66a8635' +
      '49a9865540000003affd75dea79258335941135420000000000000003cd75ceedbcb966bdc748437c70123a9743210000000' +
      '00000004cfdbfb25a712adbaa9659aa97643000000027fdab75c8cdb7442000000000000000000039cfedb8c76c976414730' +
      '0000000000003cd769afeeec73211000000004dffedd716c9996014a964314200000000000000000000003bfc8b73cfb68db' +
      '4145145cdb841100000000000000037affc78dda740016a204efd65ca8bdb89c87cbb76725768a7655444000000003aded97' +
      '549c756cfdbbaa878666136cec74212651000000000000028e98cfedfeedbcdb7b862368643430000000049345cee936dcad' +
      'c98ab626659b99753200000000000000005fedfd9ab879d71588648ca77765442268b6487428bcc957ca305fb4a813bdc971' +
      '47aa999855c9225433300000000005edfffffedda98623cedbcaaaa99a9404bbc87a86439974222464000000000000000000'
    ),
  },
  'witness-patanjali-yogasutra-manuscript': {
    src: witnessPatanjaliYogasutraManuscript, duration: 35.446,
    speakers: [
      {at: 0, actor: 0},
      {at: 7.927, actor: 2},
      {at: 10.917, actor: 1},
      {at: 12.929, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Rest your eyes on the dark line between these two pages.'},
      {at: 6.208, text: 'What happened?'},
      {at: 7.927, text: 'I’m still trying to put a handle on that jar.'},
      {at: 10.917, text: 'I gave mine two.'},
      {at: 12.929, text: 'These pages come from a later copy of the Yoga Sūtras,'},
      {at: 16.739, text: 'traditionally attributed to Patañjali.'},
      {at: 20.048, text: 'The text sorts the activities of the mind.'},
      {at: 23.094, text: 'Seeing that line clearly is one thing. Remembering a jar is another.'},
      {at: 28.303, text: 'Even accurate knowledge counts as a movement of the mind.'},
      {at: 32.405, text: 'What would it take to still those movements?'},
    ],
    mouth: envelope(
      '00014afc767c939bbb98765535cca6add8027976554200396bfedda5466b614aa64542353100000000000000000000000000' +
      '000000000000000000000000004cefe958c924976577100000000000000003affecb9cfd868eda74258856addb9c9a899723' +
      '9aca8652000000000000004dc58fd959cbba85887a84100000000000000015cfea525bcb75899766425dea7adc99ccbb535a' +
      'fd6256533834968dec798788832354335510000000017ea6ed99cfeeeb686246d9ccaa446424134aed975332100000000000' +
      '00029b479fc425300149eea466dea427cbacbb97859bbba8433310000000000027acddddcea57aaa951338bb978644973699' +
      '7237421210000000018fffffdadddc859b99a8668989a966300000000000000000003cebbe83ab615ac959aaa86763641258' +
      '875588300004dcffffea6bd96339aa9974221220000000000028bfcaea545a93157655bba8ba86bfd8355434520000000000' +
      '000000000'
    ),
  },
  'witness-nyaya-smoke-fire-inference': {
    src: witnessNyayaSmokeFireInference, duration: 31.396,
    speakers: [
      {at: 0, actor: 0},
      {at: 6.398, actor: 2},
      {at: 8.824, actor: 0},
      {at: 23.79, actor: 1},
      {at: 26.553, actor: 0},
    ],
    cues: [
      {at: 0, text: 'Just below the snowy peaks, there’s a wash of gray.'},
      {at: 4.001, text: 'Where’s the fire?'},
      {at: 6.398, text: 'You’re assuming that’s smoke.'},
      {at: 8.824, text: 'I was hoping someone would catch me.'},
      {at: 11.167, text: 'NASA describes winter haze over northern India.'},
      {at: 15.078, text: 'In a classic example from Nyāya, smoke gives you a reason'},
      {at: 18.808, text: 'to infer a fire on a hill.'},
      {at: 21.223, text: 'You have to know smoke goes with fire.'},
      {at: 23.79, text: 'And that you’ve really got smoke on that hill.'},
      {at: 26.553, text: 'Exactly. How much of that can this photograph establish?'},
    ],
    mouth: envelope(
      '000146afc624dedaa768dbba7325631354000004ddbeb9dfeb6786215bcc95331000000000000000004cdffeb98724ca9964' +
      '44300000000000000000000000000027bfffd8789eeccb99bc73777bcb9622210000000000000018feda56dd74ba9979ccba' +
      '8335aa65655332000000000002affeb779b58864cba7445c9676458654446300003ad8cecddaac75deb65531000000000000' +
      '0002affa2415fea78849659b8437436899986533320000000159bdffc404dc69bed96abb9adb9789983129ba976104b9aa88' +
      '74887427a6320000000000000029fdaea26cfeb98989eb93029ca9556029b87432100000000000016defc4686348dd975ab8' +
      '5bb87cfc42687776228d93000000000004eea9bfd9314644300000015cffffd78b68c97205bb9744dcba58ca613777999845' +
      '3465300000000000000000000000'
    ),
  },
  'witness-jainism': {
    src: witnessJainism, duration: 63.31,
    speakers: [
      {at: 0, actor: 0},
      {at: 3.237, actor: 1},
      {at: 8.232, actor: 0},
      {at: 11.082, actor: 2},
      {at: 13.246, actor: 1},
      {at: 17.092, actor: 0},
      {at: 22.452, actor: 1},
      {at: 23.966, actor: 2},
      {at: 25.917, actor: 1},
      {at: 27.925, actor: 0},
      {at: 57.062, actor: 1},
      {at: 59.948, actor: 2},
    ],
    cues: [
      {at: 0, text: 'Jon, take the left screen. What do you see?'},
      {at: 3.237, text: 'A horse. I’d know those ears anywhere.'},
      {at: 8.232, text: 'Kit, on the right?'},
      {at: 11.082, text: 'A jar. Where did the horse go?'},
      {at: 13.246, text: 'Wait. You switched the sculpture.'},
      {at: 17.092, text: 'Watch the middle.'},
      {at: 22.452, text: 'There it is.'},
      {at: 23.966, text: 'Just one sculpture.'},
      {at: 25.917, text: 'And two shadows.'},
      {at: 27.925, text: 'Our museum made this experiment.'},
      {at: 30.137, text: 'The lamps explain the shadows.'},
      {at: 32.168, text: 'For Jain philosophers, many-sidedness belongs to things themselves.'},
      {at: 37.339, text: 'Imagine melting the bronze and casting a bell.'},
      {at: 40.772, text: 'The metal persists while the shape changes.'},
      {at: 43.685, text: 'Which of those facts could you leave out?'},
      {at: 50.932, text: 'Try tilting the bronze. What happens to your sentence?'},
      {at: 57.062, text: 'I’ve crossed out the part about you switching it.'},
      {at: 59.948, text: 'Leave the crossing out. That’s the best bit.'},
    ],
    mouth: envelope(
      '000135affefec956b529bae92564497655520000017dbcbca889843100000000000039735effc549720029d97bdd86a87523' +
      '56776249a9744310000000000000000000000000000000000000000000000000000137fb45bfeb9cb9642551000000000000' +
      '00000000000000000000000017da8effeda636ec796a56b97976cca974100000000014affe941368878b4525754cea246653' +
      '100000000000000000000000000000000000000000004ccfeb946979ddb88544100000000000000000000000000000000000' +
      '000000000000000000000000000000000000000000000000000138fedcb637dea5225530000000000279bfd7659eecb868fd' +
      '5279ba86652000000000029de948b9787aeddbb84111320000000000000005fffec78cccb999954955436428897433221000' +
      '000005feffeb645625439cba967bba64323320000000003bc7bffed839aacb74540254444410000004effffeb67abaa87587' +
      '533899bdcbb7457339aaa6577646b853213310000000000005ffecca6aedcbcb728aa8439866555785000028c73579666ab7' +
      '5a75321000000000017ffffede8148557b84320233a958568a73135abdc754323200000000004ceaac67fea748d951452595' +
      '8ca9b95a65410000000000000000000000000000000000000000000000000000000000000000000000000000000000000000' +
      '00000000000000000000027cffd6268d83bdca84ab98644565300000003cc69ec7bfb679a8679cc946754244200000000000' +
      '0000000000000000000000000000000000000000000015dfb215cffd98bb94252249ed952569974467985873876420000000' +
      '028effd87b59d989bbcec9634204cc677687d85524dd83242000000000000000000'
    ),
  },
  'witness-south-ashoka-public-dhamma': {
    src: witnessSouthAshokaPublicDhamma, duration: 34.332,
    speakers: [
      {at: 0, actor: 0},
      {at: 5.389, actor: 1},
      {at: 6.782, actor: 0},
      {at: 23.952, actor: 2},
      {at: 31.574, actor: 0},
    ],
    cues: [
      {at: 0, text: 'One last look. Count the lions’ faces you can see.'},
      {at: 5.389, text: 'Three.'},
      {at: 6.782, text: 'There’s a fourth looking away.'},
      {at: 9.346, text: 'These lions crowned a pillar at Sarnath.'},
      {at: 12.35, text: 'In a separate rock edict, the emperor Ashoka asks religious communities'},
      {at: 17.44, text: 'to listen to each other and take care with criticism.'},
      {at: 21.616, text: 'Who’s getting your postcard, Kit?'},
      {at: 23.952, text: 'My brother. He says I always finish his sentences.'},
      {at: 28.171, text: 'I’m leaving him half the card.'},
      {at: 31.574, text: 'Thank you for walking with us.'},
    ],
    mouth: envelope(
      '00015aefeddedca643674101000000027ee85dbdddcbba8515ca856a75695487777786321000000000000000000000000000' +
      '00000000000246acfec985210000000000000039fecc9223acea51027816ba988cb742210000000000000000028fec9becdc' +
      'b878763038cdc7125a897644689aba64321100000000000005ffec98ad64d959ddd702566542012000000003995bfd78cccb' +
      '779dd82688630004cdd964344aa8bfc7bb526ffedb86777542698bb78b97578537977774000000017fc55c71148baa986004' +
      'ab9766654433100000000000000000000003beb57fdcfea526b975149973014b831420000000000002affe94deb8d9300397' +
      '9fc9ed98fdab9547ca8885668ca8566445985332000000000000000000000000016befffeedaab86aa736dd6246647bba987' +
      '4410000000000000000000000000000000005ffc65bc837b89ec43998865953576200000000000000000000'
    ),
  },
};

export const witnessQuestions: Record<string, {question: string; answer: MuseumDocentRecording}> = {
  'witness-greek-philosophy-reception': {
    question: 'What if I start somewhere else in the painting?',
    answer: {
      src: answerWitnessGreekPhilosophyReception, duration: 15.106,
      cues: [
        {at: 0, text: 'Try starting with the figure sprawled on the steps.'},
        {at: 3.36, text: 'That’s usually taken to be Diogenes.'},
        {at: 6.268, text: 'He’s found a place to read in the middle of all this.'},
        {at: 9.79, text: 'Suddenly I’m interested in who can afford to ignore the conversation.'},
      ],
      mouth: envelope(
        '000017effd857eccbbbcb953714dc668546623adddccc98546a62024300000000000017ff9377cfc9dea257a43986567b86c' +
        'a98bdd879753223630000000000005fd87dfeb615b965667659ba97510005efffedea885aaaa675226640000000000000027' +
        'aefeefeb996000004efd9bea7a765665200003be96da4ad8113bdb738aa55ccdeda7258a7677888776422100000000000000' +
        '000'
      ),
    },
  },
  'witness-zeno-elea': {
    question: 'What could make this race take forever?',
    answer: {
      src: answerWitnessZenoElea, duration: 15.037,
      cues: [
        {at: 0, text: 'Imagine a different race.'},
        {at: 2.044, text: 'At every mark you have to stop for one full second.'},
        {at: 5.401, text: 'Just the pauses would take forever.'},
        {at: 8.24, text: 'In the original puzzle, what stops the time for each stage'},
        {at: 11.71, text: 'from shrinking as the distance does?'},
      ],
      mouth: envelope(
        '00028fffebda58cb7665944953796325762000000004dd728fb6effea96003a988328977c985027a8adec34b978993243222' +
        '000000000004bfc855b25cffc8ac965a7255c81238bdd87522000000000000000017fffffecdea8dfeb615b9676443000000' +
        '003be8588efa2679759bbbb727616b638769b99963438986659ee948766459668799447a7433a95334310000000000000000' +
        '0'
      ),
    },
  },
  'witness-socrates-trial-death': {
    question: 'How did the storyteller feel at the time?',
    answer: {
      src: answerWitnessSocratesTrialDeath, duration: 15.322,
      cues: [
        {at: 0, text: 'The narrator is Phaedo, a character in Plato’s dialogue.'},
        {at: 4.393, text: 'He remembers a strange mixture of pleasure and pain.'},
        {at: 7.955, text: 'He says the group went from laughing to crying.'},
        {at: 11.003, text: 'That’s a detail I’d miss if I had only this painting.'},
      ],
      mouth: envelope(
        '00004cffffddec9a9539bb823aa87533200000039546dea239a78b613a968a854baab86654211000000000000005eefffece' +
        'c7679745abcee96aa53536753671004da688732784379742210000000000004debdec65b5beb5015b514bbaadc813aa86413' +
        '8b9853221000000000000017fa3ba7ca8669998623bca6bb74487300004a9cda8cb79fefeb8a63139bb86432210000000000' +
        '0000000'
      ),
    },
  },
  'witness-plato-cave-book-vii': {
    question: 'What does Plato think a teacher can do?',
    answer: {
      src: answerWitnessPlatoCaveBookVii, duration: 16.29,
      cues: [
        {at: 0, text: 'Getting used to the light takes practice.'},
        {at: 2.65, text: 'In the Republic, education turns the whole person toward what’s good.'},
        {at: 7.49, text: 'Even the best students have to return to the cave and help govern.'},
        {at: 11.928, text: 'How much would you trust a guide who couldn’t find the way back?'},
      ],
      mouth: envelope(
        '000149ffebefffe9679a99cb7315843304ba30364345300000000005fffecbc616db47731000000003cc8ba25dc989a9745b' +
        'ccc96927ddb51398687765678b957a6653a953100000000000004dfdcffc8beb8a979d9897646a327a9757acb77744897666' +
        '300000003be98ed516ec67423200000000000000014affffe9576b799466b8868339a99865641000004c87fd825ddefc9996' +
        '5b953000000000000000000000'
      ),
    },
  },
  'witness-seneca': {
    question: 'Is it a mistake to act on a warning?',
    answer: {
      src: answerWitnessSeneca, duration: 17.561,
      cues: [
        {at: 0, text: 'Take Kit’s message. You can call back straight away.'},
        {at: 3.756, text: 'Can you do it without inventing a disaster in the meantime?'},
        {at: 7.746, text: 'Seneca lets his friend in on the habit of anticipating sorrow.'},
        {at: 12.097, text: 'There’s a difference between acting on a possibility'},
        {at: 15.117, text: 'and suffering it in advance.'},
      ],
      mouth: envelope(
        '000137dd6016b83adda765553442000004ca6fd66cfebaec83577acababca643200000000000014afffc68cbba730000397e' +
        'fb6dd65eb88a8664879bb976758888889ba8534211100000000000000159effe828da9c72798527a888961003bffd54cda74' +
        '7cd9960386b8668987258788767a764321000000000028ffcac55ea38b754477cc629ba504cccb9538b6666ab97453200000' +
        '0029fda9afa15ccba953bca56dc9521464100000000000000000'
      ),
    },
  },
  'witness-cynic-frank-speech-in-public': {
    question: 'What gave him the nerve?',
    answer: {
      src: answerWitnessCynicFrankSpeechInPublic, duration: 16.085,
      cues: [
        {at: 0, text: 'Cynics made a practice of needing very little.'},
        {at: 3.053, text: 'Think how much easier it is to challenge a rich host'},
        {at: 6.533, text: 'if you can walk away from the dinner.'},
        {at: 9.316, text: 'The hard question is whether you’re exposing a real vice,'},
        {at: 13.206, text: 'or just enjoying the attention.'},
      ],
      mouth: envelope(
        '000027affe8368eca814ad61598869cdb7977624bcbbb987553100000000000005fd7348fffe94637cdaaa876553004ca774' +
        '76579ccbcdea56855b935549c842575100000005b4ac56ffede93adabaa6378865a8532100000000000000004ca7cfe7116b' +
        '65357654104ca68fdcda996427734bcdb8ab867448cedb66c8542376200000003bffd9429b645aeb669dceddddba96134ab9' +
        '6532210000000000000000'
      ),
    },
  },
  'witness-epicurean-fourfold-remedy': {
    question: 'Does Jon have a point about missing out?',
    answer: {
      src: answerWitnessEpicureanFourfoldRemedy, duration: 15.198,
      cues: [
        {at: 0, text: 'Suppose I die the day before my daughter’s wedding.'},
        {at: 3.684, text: 'I won’t sit there feeling left out.'},
        {at: 6.089, text: 'But compare that life with one where I get to dance with her.'},
        {at: 10.317, text: 'Could losing a good thing be a harm even if I never feel the loss?'},
      ],
      mouth: envelope(
        '000028ca16dffd954ab64cb9cb9b599653115615edcb86a88888744cc86311000000000000028efedfd74999b34b8239a9aa' +
        '9aa615a7531120000000000029c46cea35bdc9fb57aba841277139ba87860000004dffeaa94987acdcba5523421000000000' +
        '0000000016fc8cfebcfc7746d9139a9759a834ac9655640000004edaefd64bbcbca88239975767a874269840000000000000' +
        '0000'
      ),
    },
  },
  'witness-skeptical-arguments-preserved': {
    question: 'How can I act if I suspend judgment?',
    answer: {
      src: answerWitnessSkepticalArgumentsPreserved, duration: 15.374,
      cues: [
        {at: 0, text: 'Sextus says the skeptic still follows appearances.'},
        {at: 3.706, text: 'The deck feels slippery. You reach for a rope.'},
        {at: 7.038, text: 'Hunger, custom, and what you’ve learned to do can all guide you.'},
        {at: 11.324, text: 'How much belief that lets back in is still disputed.'},
      ],
      mouth: envelope(
        '0000138e9236d957fb438546c604832336db962006fdcdc97814bded9445433200000000000028ec9fd6114dba9a99726444' +
        '52000015edaeb7864cca9eea620000000000000000015bffeceb7200027c9b87865530000004dfeea4ab56bdc9668ba515a5' +
        '4ccc66b9ab945521100000000000018fffe9654cccda404b899344adc724987640003ac866ddc89a7624aa75311000000000' +
        '00000000'
      ),
    },
  },
  'witness-aristotle-across-languages': {
    question: 'Did every book take the same route?',
    answer: {
      src: answerWitnessAristotleAcrossLanguages, duration: 16.394,
      cues: [
        {at: 0, text: 'The picture comes much later than many of those translations.'},
        {at: 4.306, text: 'Some works came into Arabic through Syriac.'},
        {at: 7.156, text: 'Others came directly from Greek.'},
        {at: 9.741, text: 'Sometimes scholars translated a work all over again.'},
        {at: 13.574, text: 'What would make you want a second version?'},
      ],
      mouth: envelope(
        '00005916b5379d726bb978dfa2559ba86532000005efffffffea24cb85358876659985543223430000000000159cfffffd63' +
        '646ddc97714abdc7a50003aca88897666753000000000003bffefda746dca7a87db327b738a857a951000000000000000159' +
        'ffc57bccdc7300256eedcaaa86368a9788ba99a7895113aacdd849746742210000000000016bfc7acee925aa7bca67899737' +
        '966ba86532210000000000000000'
      ),
    },
  },
  'witness-augustine-confessions-memory-time': {
    question: 'Why bring a psalm into a question about time?',
    answer: {
      src: answerWitnessAugustineConfessionsMemoryTime, duration: 15.623,
      cues: [
        {at: 0, text: 'Try beginning a song you know well.'},
        {at: 2.814, text: 'How much of it is present in the first note?'},
        {at: 6.176, text: 'Augustine stretches the example out to a whole life.'},
        {at: 9.707, text: 'Then he asks what it could mean for God to know time'},
        {at: 12.867, text: 'without living through it as we do.'},
      ],
      mouth: envelope(
        '000026becc7496dcb8457999aacdbca987996321000000000000000000027cffffd79b9ba99630015ed9a8416b9503a9767a' +
        'a7521210000000000000000004dffb8c66cfdb978b539c76cd956a97567789730146b9416dcc9887410000000000000018ff' +
        'fb6b889a9897654c9527a8dedc934638caba567a998664876557400000003bdcfd86dc8fd8027cc983268767975521000000' +
        '0000000000000'
      ),
    },
  },
  'witness-porphyrian-tree-classification': {
    question: 'Do the branches exist outside the diagram?',
    answer: {
      src: answerWitnessPorphyrianTreeClassification, duration: 14.009,
      cues: [
        {at: 0, text: 'Porphyry left a question open.'},
        {at: 2.676, text: 'There are lions. Does the kind they belong to'},
        {at: 5.546, text: 'also exist outside our thoughts?'},
        {at: 8.128, text: 'Putting a word in a circle can make that question look settled.'},
        {at: 12.105, text: 'It’s still there.'},
      ],
      mouth: envelope(
        '000015ffb35cdc9327dc538439b786bc89e9265333100000000000017effefdaa9acc843345520000000017fd65a47beffed' +
        'a6b9bccb9663bb87aca7456ab6445a835799887304a753036410000000000000005ffeeee97ccddb89888887336543000005' +
        'dffe915eb304aa667bba972579b854221000000000004ee96967eec9ba76553000000000000000000'
      ),
    },
  },
  'witness-vedanta': {
    question: 'Would all Vedānta thinkers tell the same story?',
    answer: {
      src: answerWitnessVedanta, duration: 15.732,
      cues: [
        {at: 0, text: 'Rāmānuja offers a different way of thinking about dependence.'},
        {at: 4.608, text: 'He compares the world and the selves in it to the body of Brahman.'},
        {at: 9.226, text: 'On his account each of us can be distinct and real,'},
        {at: 12.656, text: 'while still belonging to that unity.'},
      ],
      mouth: envelope(
        '00004bffffeeec677530000005eea338bba87623a94a86abba6128b7266553376b7344135cc751279510000000000003bb4b' +
        'ea48ddc879a57a987655310000004dfebaadecc9678a961277888b9a9a985127b61253121000000000000005ffebccbc6348' +
        'aa9621003ab78bbad9635c97757788637cb82130399769bba6542000000003cea979ec99eccdecba97689b846bda63421000' +
        '000000000000000'
      ),
    },
  },
  'witness-patanjali-yogasutra-manuscript': {
    question: 'Is this just a way to concentrate?',
    answer: {
      src: answerWitnessPatanjaliYogasutraManuscript, duration: 16.916,
      cues: [
        {at: 0, text: 'The Yoga Sūtras call for sustained practice and freedom from attachment.'},
        {at: 5.325, text: 'That involves how you treat other people,'},
        {at: 8.045, text: 'as well as how you train attention.'},
        {at: 10.845, text: 'The aim is liberation.'},
        {at: 12.635, text: 'Our few seconds with a page barely pose the question.'},
      ],
      mouth: envelope(
        '00015dedfffc8ea67ac64796426ca9851388777646cdee715c940277653000003cfa127cdcd9653017db7349a53544311100' +
        '00000000159fdc74dfb7dbcba8476249ddbc83759a52897a4146224320000000028ec9bfdbcb836bcba9465aaa964245cd97' +
        '542220000000000000029d63bfeefedb627da9bb7b998766533320000000004de826ec9bd83ab76873369988633005edddab' +
        'b6126cb977626ea655532200000000000000000'
      ),
    },
  },
  'witness-nyaya-smoke-fire-inference': {
    question: 'What would test the connection?',
    answer: {
      src: answerWitnessNyayaSmokeFireInference, duration: 16.728,
      cues: [
        {at: 0, text: 'A kitchen hearth gives you a familiar case of smoke coming from fire.'},
        {at: 4.831, text: 'But one kitchen alone can’t settle whether the connection always holds.'},
        {at: 9.938, text: 'Think what would count against it.'},
        {at: 12.372, text: 'Could you find genuine smoke with no fire at its source?'},
      ],
      mouth: envelope(
        '00027828b4bdea5bfea63000003bd99adba638ccdeedda34987755998dca5010028cba7368504c9964321000000000000029' +
        'c7adffed926a69bdb98bdb86553000000136fe9379adb9b98bc9d97459a95378b956ccbaca734a9532137400000000000000' +
        '0005ffd74bdab8237bcba76bcca756422300000000000000016edad75eddda47acceecb9878ba974000003978fffc415ebba' +
        '98986426687642254200000000000000000'
      ),
    },
  },
  'witness-jainism': {
    question: 'Could a witness still be wrong?',
    answer: {
      src: answerWitnessJainism, duration: 20.863,
      cues: [
        {at: 0, text: 'Jon really saw the outline of a horse on one screen.'},
        {at: 3.711, text: 'He was also wrong about us switching the bronze.'},
        {at: 6.777, text: 'A standpoint picks out an aspect of a thing.'},
        {at: 9.869, text: 'It doesn’t give us a license to say anything we like.'},
        {at: 13.493, text: 'The lamps are our way of asking a question across galleries.'},
        {at: 17.354, text: 'The Jain argument has a history of its own.'},
      ],
      mouth: envelope(
        '00004bfddeda8ddbca789ba7639cb449abb857316c94256413aba9adec95253100000000000005ffdaedb58da7abbcca8986' +
        '65655977bcc838aa74333441000000000000029ea8bfffc44bba721039959fdbb53bba7745a42687603b9522200000000003' +
        'ba4edbca8bc8c67979cb8446544200027a8bdb62affd77baa997874100000000000000004eedfffd836734cddedadded88ab' +
        '9744cd9338b6548864327a7546a99743323551000000000016e97cffffdadc848a9ba500015dbb9217c764898888859dc843' +
        '210000000000000000'
      ),
    },
  },
  'witness-south-ashoka-public-dhamma': {
    question: 'Does listening mean giving up criticism?',
    answer: {
      src: answerWitnessSouthAshokaPublicDhamma, duration: 14.474,
      cues: [
        {at: 0, text: 'The edict allows room for criticism and asks for restraint.'},
        {at: 4.759, text: 'There’s a tension worth keeping in mind.'},
        {at: 7.578, text: 'An emperor is telling communities how to speak to each other.'},
        {at: 11.742, text: 'How freely could they answer him?'},
      ],
      mouth: envelope(
        '00015bb6dede9135aaceeeda657cefeb54604aba65755445400000016fc8bcc96544399786755aa63112000000000000006f' +
        'ec858ada78a87535bec6013673aaa99abba63322200000000000029fb5cfc56ba97304a7557bbcc835cdeec8555556100015' +
        'cfd9975882147a638a9442100000000000000149fe93249cdcd81585b847bca8a8744433200000000000000000'
      ),
    },
  },
};
