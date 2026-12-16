// Original branching dialogues for the museum. Everyone in these scenes is fictional.
import type {MuseumDocentRecording} from './museumDocentScript';
import tapeOpen01 from '../../assets/museum/listening/tape-open-01.mp3';
import tapeOpen02 from '../../assets/museum/listening/tape-open-02.mp3';
import tapeOpen03 from '../../assets/museum/listening/tape-open-03.mp3';
import tapeOpen04 from '../../assets/museum/listening/tape-open-04.mp3';
import tapeOpen05 from '../../assets/museum/listening/tape-open-05.mp3';
import tapeOpen06 from '../../assets/museum/listening/tape-open-06.mp3';
import tapeOpen07 from '../../assets/museum/listening/tape-open-07.mp3';
import tapeOpen08 from '../../assets/museum/listening/tape-open-08.mp3';
import tapeA01 from '../../assets/museum/listening/tape-a-01.mp3';
import tapeA02 from '../../assets/museum/listening/tape-a-02.mp3';
import tapeA03 from '../../assets/museum/listening/tape-a-03.mp3';
import tapeA04 from '../../assets/museum/listening/tape-a-04.mp3';
import tapeA05 from '../../assets/museum/listening/tape-a-05.mp3';
import tapeA06 from '../../assets/museum/listening/tape-a-06.mp3';
import tapeA07 from '../../assets/museum/listening/tape-a-07.mp3';
import tapeA08 from '../../assets/museum/listening/tape-a-08.mp3';
import tapeB01 from '../../assets/museum/listening/tape-b-01.mp3';
import tapeB02 from '../../assets/museum/listening/tape-b-02.mp3';
import tapeB03 from '../../assets/museum/listening/tape-b-03.mp3';
import tapeB04 from '../../assets/museum/listening/tape-b-04.mp3';
import tapeB05 from '../../assets/museum/listening/tape-b-05.mp3';
import tapeB06 from '../../assets/museum/listening/tape-b-06.mp3';
import tapeB07 from '../../assets/museum/listening/tape-b-07.mp3';
import tapeB08 from '../../assets/museum/listening/tape-b-08.mp3';
import violinsOpen01 from '../../assets/museum/listening/violins-open-01.mp3';
import violinsOpen02 from '../../assets/museum/listening/violins-open-02.mp3';
import violinsOpen03 from '../../assets/museum/listening/violins-open-03.mp3';
import violinsOpen04 from '../../assets/museum/listening/violins-open-04.mp3';
import violinsOpen05 from '../../assets/museum/listening/violins-open-05.mp3';
import violinsOpen06 from '../../assets/museum/listening/violins-open-06.mp3';
import violinsOpen07 from '../../assets/museum/listening/violins-open-07.mp3';
import violinsOpen08 from '../../assets/museum/listening/violins-open-08.mp3';
import violinsOpen09 from '../../assets/museum/listening/violins-open-09.mp3';
import violinsA01 from '../../assets/museum/listening/violins-a-01.mp3';
import violinsA02 from '../../assets/museum/listening/violins-a-02.mp3';
import violinsA03 from '../../assets/museum/listening/violins-a-03.mp3';
import violinsA04 from '../../assets/museum/listening/violins-a-04.mp3';
import violinsA05 from '../../assets/museum/listening/violins-a-05.mp3';
import violinsA06 from '../../assets/museum/listening/violins-a-06.mp3';
import violinsA07 from '../../assets/museum/listening/violins-a-07.mp3';
import violinsA08 from '../../assets/museum/listening/violins-a-08.mp3';
import violinsB01 from '../../assets/museum/listening/violins-b-01.mp3';
import violinsB02 from '../../assets/museum/listening/violins-b-02.mp3';
import violinsB03 from '../../assets/museum/listening/violins-b-03.mp3';
import violinsB04 from '../../assets/museum/listening/violins-b-04.mp3';
import violinsB05 from '../../assets/museum/listening/violins-b-05.mp3';
import violinsB06 from '../../assets/museum/listening/violins-b-06.mp3';
import violinsB07 from '../../assets/museum/listening/violins-b-07.mp3';

export type Line = {side: 0 | 1; voice: MuseumDocentRecording};
export type ListeningPlay = {
  id: string;
  title: string;
  premise: string;
  cast: [{name: string; position: string}, {name: string; position: string}];
  opening: Line[];
  choices: [{question: string; reply: Line[]}, {question: string; reply: Line[]}];
  readings: {title: string; url: string}[];
};

function line(side: 0 | 1, src: string, duration: number, cues: MuseumDocentRecording['cues'], hex: string): Line {
  const mouth = Array.from(hex, digit => Number.parseInt(digit, 16)/15);
  return {side, voice: {src,duration,cues,mouth}};
}

export const museumListeningPlays: ListeningPlay[] = [
  {
    id: 'tape',
    title: 'Erase the tape',
    premise: 'An archivist promised to erase the last rehearsal of a village choir. At noon, the promise comes due.',
    cast: [
      {name: 'Ada Vale', position: 'Kantian duty'},
      {name: 'Julian March', position: 'Mill’s utilitarianism'},
    ],
    opening: [
      line(0, tapeOpen01, 5.195, [
        {at: 0, text: 'At noon, I have to erase a village.'},
        {at: 2.647, text: 'It fits on this reel of tape.'},
      ],
        '0004dfb6fffffd965530004dfeeb35aed97baa8885496432247400000000005e8114a64afffd9537cca97225256421000000' +
        '0000'
      ),
      line(1, tapeOpen02, 3.607, [
        {at: 0, text: 'Ada, you promised Rose you’d erase one rehearsal.'},
      ],
        '0004dffdba300016528ffdba814aefd97654755676998896137bb8777438da89621000000'
      ),
      line(0, tapeOpen03, 4.875, [
        {at: 0, text: 'The last one before they flooded the valley.'},
        {at: 2.747, text: 'Rose died this morning.'},
      ],
        '03cffefeca8648ba772498863125bba8475777742211000000000004effeccb9549b7886413877bdba7321110000000000'
      ),
      line(1, tapeOpen04, 5.009, [
        {at: 0, text: 'Twelve of her singers are downstairs.'},
        {at: 2.387, text: 'They hired a bus to come and hear it.'},
      ],
        '0135ffc79589b88a99886787648baa9988628852000230000000004ed87bffecbaa55ceb88334259987752159a9520000000' +
        '0'
      ),
      line(0, tapeOpen05, 3.972, [
        {at: 0, text: 'She only let me take this box because I gave her my word.'},
      ],
        '0169adffffffd86c845a9302765038765321464000004a7ecfdb9dec84bcc9898557752111000000'
      ),
      line(1, tapeOpen06, 5.785, [
        {at: 0, text: 'I know what that’s worth. Break it,'},
        {at: 2.297, text: 'and the next family leaves their tapes in the attic.'},
      ],
        '00017ddddffd9d704ba7836cfd6101100000000016dfe815a62000003bccbdd9aa45baa98776687666497438796459889862' +
        '49ce831000000000'
      ),
      line(0, tapeOpen07, 6.585, [
        {at: 0, text: 'You’re counting future donors.'},
        {at: 2.167, text: 'I’m thinking of Rose, deciding whether to open her hand.'},
      ],
        '03bff9146cffb6798623995777589a8421256400000000003affa36b76efea4469bcb95334674000029d979edeeffdcba9a5' +
        '773be937976762399753223300000000'
      ),
      line(1, tapeOpen08, 5.62, [
        {at: 0, text: 'There are thirty voices on that tape.'},
        {at: 2.637, text: 'Did we ask the other twenty-nine?'},
      ],
        '003afffd7325dfd99655aeebaa8555688888961266da400000000000017c8b53befdb902655cb6953639756699aabc831000' +
        '0000000000000'
      ),
    ],
    choices: [
      {
        question: 'What about one secret hearing?',
        reply: [
          line(1, tapeA01, 5.135, [
            {at: 0, text: 'Their pianist died before his daughter was born.'},
            {at: 3.457, text: 'She’s downstairs.'},
          ],
            '0005efa134addcaa725beeeda86347448988645cffd99667535cffeb620000000000017ca9746fedca9a7399731001430000' +
            '000'
          ),
          line(0, tapeA02, 2.002, [
            {at: 0, text: 'Has she ever heard him speak?'},
          ],
            '029fd88989ecba68b86a988631597410000000000'
          ),
          line(1, tapeA03, 8.051, [
            {at: 0, text: 'Never. Four seconds, Ada. Just his voice counting to four.'},
            {at: 4.487, text: 'We shut the door. Nobody else need know.'},
          ],
            '016adfd9a83125bddaaaaeb3157544389974410000000005deb75a6547deda9851379985577444216edb731000000000148a' +
            'ebbd603735cffd8410000016befb6a887888774887658acc73000000000000'
          ),
          line(0, tapeA04, 2.923, [
            {at: 0, text: 'What if I’d asked Rose to make that exception?'},
          ],
            '04dffed938bb79a9740127effda865beb60288653356852653222100000'
          ),
          line(1, tapeA05, 1.949, [
            {at: 0, text: 'She might have said no.'},
          ],
            '0039a89abceb984667ca83479bdd83100000000'
          ),
          line(0, tapeA06, 3.587, [
            {at: 0, text: 'That’s the answer I had to leave her free to give.'},
          ],
            '04dffe73866d62afec97542100003bd77ec7cd9affc5583239b766227973211000000000'
          ),
          line(1, tapeA07, 4.699, [
            {at: 0, text: 'Then you tell his daughter why she has to pay for your promise.'},
          ],
            '0028ffeca9439bda8a96549fffb643100000015cfdcbc89bc9456137cb84456674124bbed621025520000000000000'
          ),
          line(0, tapeA08, 4.374, [
            {at: 0, text: 'I will. Send her up, Julian.'},
            {at: 1.837, text: 'Will you stay with me?'},
          ],
            '0014cfdb99b983210000000137affeceddb5039b976666785029feeb967cbc97612874221000000000000000'
          ),
        ],
      },
      {
        question: 'Could the choir make a new recording?',
        reply: [
          line(0, tapeB01, 4.377, [
            {at: 0, text: 'At noon, I erase this tape. At one, we give them the gallery.'},
          ],
            '0015cd88ffeefc754228b9986999983677435210000000000002ad9deeeda88b7db5bdb75878863211100000'
          ),
          line(1, tapeB02, 2.885, [
            {at: 0, text: 'Twelve people trying to sound like thirty.'},
          ],
            '0246fffb213584265345a99878aa899aaa8779840139ddc73200000000'
          ),
          line(0, tapeB03, 3.079, [
            {at: 0, text: 'Exactly. I’d cross a city to hear that.'},
          ],
            '02affeb8db8301433200000004dd65cfc89967bbb75748c966543212000000'
          ),
          line(1, tapeB04, 5.298, [
            {at: 0, text: 'When they forget a verse, someone will sing a word.'},
            {at: 3.217, text: 'Someone else will correct it.'},
          ],
            '00028cbb836949da955afd8458500138cebaa8767798787778659ddc8300000000000015bfedcbabca9725731578ba402520' +
            '000000'
          ),
          line(0, tapeB05, 1.373, [
            {at: 0, text: 'What would you do then?'},
          ],
            '03cffc8bc68b8885388632220000'
          ),
          line(1, tapeB06, 2.078, [
            {at: 0, text: 'I’d leave the tape running.'},
          ],
            '0002affb58ab97346498c94015aeeb841000000000'
          ),
          line(0, tapeB07, 2.043, [
            {at: 0, text: 'Would they want you to?'},
          ],
            '03affc7cfeb8aa943558437565211100000000000'
          ),
          line(1, tapeB08, 8.699, [
            {at: 0, text: 'May I borrow your pencil, Ada?'},
            {at: 2.177, text: 'This time I’d like the instructions on that box in twelve different hands.'},
          ],
            '00003afffebcc77ddefdca8686136ba8896520000004cfdb9641000000000000016ffd7269dfedb9647bc859a95025799ac5' +
            '5eb46a8987988898326ddea53687864528edb83488456449bb941000252000000000000000'
          ),
        ],
      },
    ],
    readings: [
      {title: 'Kant · Groundwork, sections I and II', url: 'https://www.gutenberg.org/cache/epub/5682/pg5682-images.html'},
      {title: 'Mill · Utilitarianism, chapters II and V', url: 'https://www.gutenberg.org/cache/epub/11224/pg11224-images.html'},
    ],
  },
  {
    id: 'violins',
    title: 'Two violins',
    premise: 'Two instruments arrive for one exhibition. Both have a claim to the same name and the same catalogue number.',
    cast: [
      {name: 'Lena Ward', position: 'Continuity through change'},
      {name: 'Tom Reed', position: 'The original material'},
    ],
    opening: [
      line(0, violinsOpen01, 5.157, [
        {at: 0, text: 'There’s a violin in the lift.'},
        {at: 1.817, text: 'According to our catalogue, it’s already upstairs.'},
      ],
        '00029febcc55feeeddcbba78a99acc8211241000000003728eeccb88eb3499579aa961464789ad97a944778a986545630000' +
        '0000'
      ),
      line(1, violinsOpen02, 3.34, [
        {at: 0, text: 'One of them’s got the wrong number, then.'},
      ],
        '03bffdccaacbbbcb852029d504cdddbaacdccbba8875100016dfeda865320000000'
      ),
      line(0, violinsOpen03, 5.164, [
        {at: 0, text: 'The one upstairs belonged to a woman called Nell Gray.'},
        {at: 3.187, text: 'She played it for sixty years.'},
      ],
        '015cddffeb5577efda44dceca7588c87dca852499737bb9649ec974200000000029a64bfeba91368996344668ba965455300' +
        '0000'
      ),
      line(1, violinsOpen04, 3.518, [
        {at: 0, text: 'With a new bridge, a new neck, a new back.'},
      ],
        '03bfeccddbaa77dcbba88663000004dffecbbbba840000016effeca9bba840123200000'
      ),
      line(0, violinsOpen05, 4.436, [
        {at: 0, text: 'Eventually, yes. Every single piece was replaced.'},
        {at: 3.167, text: 'We have the bills.'},
      ],
        '029dafea8b9aa8afd93464100000004dc7bb79cec9a515a7565669715dc9523422888b72789feb98544200000'
      ),
      line(1, violinsOpen06, 5.758, [
        {at: 0, text: 'The workshop saved every old piece in a drawer.'},
        {at: 3.467, text: 'I’ve put them all back together.'},
      ],
        '03afffeb638aea5568ddcccb610003bcbdb43bdccb6116eca76524deda89ddcca7542000000004de916b38da69dcb9cb5017' +
        'cbdb876531000000'
      ),
      line(0, violinsOpen07, 3.602, [
        {at: 0, text: 'Congratulations, Tom. You’ve made a second violin.'},
      ],
        '0015cdcfc5499bfda8978765469ca865100001697eeb78789a23865abbaa9cb7531000000'
      ),
      line(1, violinsOpen08, 6.827, [
        {at: 0, text: 'If I take a violin apart on Monday'},
        {at: 2.707, text: 'and put it together on Friday, have I made another one?'},
      ],
        '04dc6abc9579ea6bcacbbcccbcca537515aba9624cddcbbbbaa995000005e86ec9349baebab629da535bbaca987520000000' +
        '05fd99cdedccbbdedca9b9787432100000000'
      ),
      line(0, violinsOpen09, 3.845, [
        {at: 0, text: 'No. But in this case, what was Nell playing on Wednesday?'},
      ],
        '004cfffffda62388bccbb8726a95364288288addc7139eca78879a98665975310000000000000'
      ),
    ],
    choices: [
      {
        question: 'What if they sound exactly alike?',
        reply: [
          line(0, violinsA01, 4.093, [
            {at: 0, text: 'Try swapping them at the interval.'},
            {at: 1.917, text: 'Would you have to tell the audience?'},
          ],
            '00027affeb877c528aaaa84788dc7656a85100000017ebacaac425657dea698aca7897523553100000'
          ),
          line(1, violinsA02, 5.396, [
            {at: 0, text: 'Of course. They paid to hear the violin Nell played when this hall opened.'},
          ],
            '04dc429fdcb9776400000004cfb5ceb87cd9cecba98bbadcbbbbbccbbcccaa997216dcbba77bcccb9625dcba504dd7149543' +
            '31000000'
          ),
          line(0, violinsA03, 3.035, [
            {at: 0, text: 'So a perfect match in sound settles nothing.'},
          ],
            '0136bfd64bfb48b337cdb6138799779cba98689637757a930396541000000'
          ),
          line(1, violinsA04, 6.303, [
            {at: 0, text: 'Look at this nick in the varnish.'},
            {at: 2.397, text: 'She dropped it on these very steps, opening night.'},
          ],
            '03cffb5b84aea56efeb93000029ffdbbdcbbba76665300000000029eedfd604ca7bccccdca9bdbbbba6534cc931354200004' +
            'eea6cccbbbcca97632310000000'
          ),
          line(0, violinsA05, 2.262, [
            {at: 0, text: 'These steps, Tom? Are you sure?'},
          ],
            '0148eda867e814469eda87326aa886888bdc9630000000'
          ),
          line(1, violinsA06, 2.744, [
            {at: 0, text: 'Quite sure. The third one up.'},
          ],
            '0279eca6688bdccba950005d737ebbcbacccbbbb961011100000000'
          ),
          line(0, violinsA07, 5.183, [
            {at: 0, text: 'We’ve replaced this staircase a little at a time.'},
            {at: 2.977, text: 'Every last stone is new.'},
          ],
            '015bfc7d917fe964386766ee714896479a945a955566aa97664200000003aea6dcdffd645556db987757aa98642000000000' +
            '0000'
          ),
          line(1, violinsA08, 4.674, [
            {at: 0, text: 'Right. Well, I’d better find out who kept the stones.'},
          ],
            '03affdbcc72103cfdccbb720003bfeb9c97d738dbcdcbcba734cd617d5017c865bedddb87555541000000000000000'
          ),
        ],
      },
      {
        question: 'Which violin would you give her daughter?',
        reply: [
          line(1, violinsB01, 3.632, [
            {at: 0, text: 'The one upstairs. Without hesitation.'},
          ],
            '0029fffecba76953544bdccba98630000005ffedb86afdacb516cdcb867c9765420000000'
          ),
          line(0, violinsB02, 2.44, [
            {at: 0, text: 'But you just said this one is Nell’s.'},
          ],
            '0159b6bb6be9568dd6278544aa88758bccb97653310000000'
          ),
          line(1, violinsB03, 7.847, [
            {at: 0, text: 'It is. Look at these cracks. It might last a concert.'},
            {at: 3.877, text: 'I’m less sure about a railway platform in February.'},
          ],
            '03cd65ceddba7203be95b44dfd9418ecb721476300000028cafda44bdba834a417ecca66985220000000003bfffdba7779ed' +
            'cbaabcbbcccddbbccb935c9302aecaa9b9415dbabca87765420000000'
          ),
          line(0, violinsB04, 2.281, [
            {at: 0, text: 'Her daughter’s going on tour?'},
          ],
            '00258fc58ed956797756eecb8788766489997420000000'
          ),
          line(1, violinsB05, 6.561, [
            {at: 0, text: 'She teaches. A different school every morning.'},
            {at: 3.277, text: 'Think of all those small, sticky fingers.'},
          ],
            '015bdd88fc748ceca85200000029ede85ca65544dfdcb739caddddbabcb9765300000004eece959cbbbcca7557eebbbaaa74' +
            '5427c44cc714dedb8865443100000000'
          ),
          line(0, violinsB06, 2.433, [
            {at: 0, text: 'You’d let them wear it out?'},
          ],
            '0037be97de7004baa88ddccc9559998632552200000000000'
          ),
          line(1, violinsB07, 4.8, [
            {at: 0, text: 'I’d count on it. I’d even start a drawer for them.'},
          ],
            '029eeda5137dcbcb724ccbdb742200000016febbcbacbb8644cbb98cc97aeedccb7227edcab976542000000000000000'
          ),
        ],
      },
    ],
    readings: [
      {title: 'Plutarch · Life of Theseus, 23', url: 'https://lexundria.com/plut_thes/23/prr'},
      {title: 'Hobbes · De Corpore, II, chapter 11', url: 'https://rintintin.colorado.edu/~vancecd/phil1020/Hobbes.pdf#page=1'},
    ],
  },
];
