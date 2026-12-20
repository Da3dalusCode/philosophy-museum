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
      line(0, tapeOpen01, 5.06, [
        {at: 0, text: 'At noon, I have to erase a village. It fits on this reel of tape.'},
      ],
        '03bc67efffffedb6ab98a415ceebaa9634227646ccb9864683000000005c405fb379cefc8524bdddcb951447964100000000' +
        '00'
      ),
      line(1, tapeOpen02, 3.82, [
        {at: 0, text: 'Ada, you promised Rose you’d erase one rehearsal.'},
      ],
        '029dedffd83100000142037cc7358dfffd639b9aaddb500158bdca99a87ab8412431000000000'
      ),
      line(0, tapeOpen03, 5.17, [
        {at: 0, text: 'The last one before they flooded the valley. Rose died this morning.'},
      ],
        '04defffea5229fecb8405c403abb8a8303beb884103aa7ddcba86300000000000000002afffb315c88842533887654320000' +
        '0000'
      ),
      line(1, tapeOpen04, 4.95, [
        {at: 0, text: 'Twelve of her singers are downstairs.'},
        {at: 2.335, text: 'They hired a bus to come and hear it.'},
      ],
        '0124bcb9894685446ceec9523544dcba7434dfec6310000136dca9beffd878417ec7454204735bccb869deeb52100000000'
      ),
      line(0, tapeOpen05, 4.03, [
        {at: 0, text: 'She only let me take this box because I gave her my word.'},
      ],
        '0158ad65ffffffefb5995247c8027a533be921431674a9cb53cedc814aaaba857cbba951000000000'
      ),
      line(1, tapeOpen06, 5.14, [
        {at: 0, text: 'I know what that’s worth. Break it,'},
        {at: 1.955, text: 'and the next family leaves their tapes in the attic.'},
      ],
        '016befffe83850129ddb7441000000000017ffd53aca67bdd8104ceea3224ddefda8bec55cd704bb505deeca852387310000' +
        '000'
      ),
      line(0, tapeOpen07, 5.51, [
        {at: 0, text: 'You’re counting future donors.'},
        {at: 1.675, text: 'I’m thinking of Rose, deciding whether to open her hand.'},
      ],
        '029d849ffc7eb23984a86ccbba86655533afe94bc8beeb6aeedb977500000004b9aefededec9974465861486589758ba9876' +
        '53000000000'
      ),
      line(1, tapeOpen08, 4.65, [
        {at: 0, text: 'There are thirty voices on that tape.'},
        {at: 2.645, text: 'Did we ask the other twenty-nine?'},
      ],
        '04ceed6016ffc538748fda41342555541002431000000000000004cc8ffffea4228eda9538a625766777520000000'
      ),
    ],
    choices: [
      {
        question: 'What about one secret hearing?',
        reply: [
          line(1, tapeA01, 5.03, [
            {at: 0, text: 'Their pianist died before his daughter was born. She’s downstairs.'},
          ],
            '029fd629fffecb83129fffc9641003a616fecb716fd737994105ffec741000000000000005c75dcb7233aa86311110000000' +
            '0'
          ),
          line(0, tapeA02, 2.28, [
            {at: 0, text: 'Has she ever heard him speak?'},
          ],
            '0159dabbfc6ac87b736a85259769823999720100000000'
          ),
          line(1, tapeA03, 6.47, [
            {at: 0, text: 'Never. Four seconds, Ada. Just his voice counting to four.'},
            {at: 4.035, text: 'We shut the door. Nobody else need know.'},
          ],
            '02aefeabe941000003bffa37e934b96876564114a8425d935fffb3214adb54953502ae953237547f94c95eec854300000004' +
            'bedbccfeb823bc8499633100000000'
          ),
          line(0, tapeA04, 2.92, [
            {at: 0, text: 'What if I’d asked Rose to make that exception?'},
          ],
            '028feb58fdbfea4225cfeb723479ab950004ce931148414554200000000'
          ),
          line(1, tapeA05, 1.53, [
            {at: 0, text: 'She might have said no.'},
          ],
            '0015cfffc65139d859bbb8400000000'
          ),
          line(0, tapeA06, 3.48, [
            {at: 0, text: 'That’s the answer I had to leave her free to give.'},
          ],
            '04eb6755ffedb758cbb8578315abbcffec625ba41127effda544539a84211000000000'
          ),
          line(1, tapeA07, 4.74, [
            {at: 0, text: 'Then you tell his daughter why she has to pay for your promise.'},
          ],
            '05ffeda9ffe85aed969714a98515aa7300000000000000003bfe9569ddb53535ceb428969ffb326dc96421100000000'
          ),
          line(0, tapeA08, 3.94, [
            {at: 0, text: 'I will. Send her up, Julian. Will you stay with me?'},
          ],
            '028ddeffd8300000016cfc9dffeb92016cdcca9986310000000014997445abaaa43bcb500000000'
          ),
        ],
      },
      {
        question: 'Could the choir make a new recording?',
        reply: [
          line(0, tapeB01, 4.38, [
            {at: 0, text: 'At noon, I erase this tape. At one, we give them the gallery.'},
          ],
            '05ee93cfffffe9100017ffdaab6225401476300000000005c66efec9200000486b5ab9869eb8765300000000'
          ),
          line(1, tapeB02, 3.01, [
            {at: 0, text: 'Twelve people trying to sound like thirty.'},
          ],
            '0028fffc4129ef903863127dedb84744bdcb9862004cca613531000000000'
          ),
          line(0, tapeB03, 3.15, [
            {at: 0, text: 'Exactly. I’d cross a city to hear that.'},
          ],
            '03979fd70496310000000005fb227ed73576988dc9b741476aa655200000000'
          ),
          line(1, tapeB04, 6.84, [
            {at: 0, text: 'When they forget a verse, someone will sing a word.'},
            {at: 4.435, text: 'Someone else will correct it.'},
          ],
            '04cedee83864ae835a46dcba8522220000000248feeffeddceb72225dcaaa7227788653200000000000000000016feddceed' +
            'a5227bb961015ccb400154100000000000000'
          ),
          line(0, tapeB05, 1.64, [
            {at: 0, text: 'What would you do then?'},
          ],
            '029b8bc66ad969a65cccdb53100000000'
          ),
          line(1, tapeB06, 1.52, [
            {at: 0, text: 'I’d leave the tape running.'},
          ],
            '03a8bfe83629ea42aeb842100000000'
          ),
          line(0, tapeB07, 1.43, [
            {at: 0, text: 'Would they want you to?'},
          ],
            '03a75fdabc8699447ddb500000000'
          ),
          line(1, tapeB08, 6.89, [
            {at: 0, text: 'May I borrow your pencil, Ada? This time I’d like'},
            {at: 3.425, text: 'the instructions on that box in twelve different hands.'},
          ],
            '03bffdadfedcba99ceddc936fe826b9648dda9774000003767845beffa5ab38bb81004dfc8436fb1147ca734accc814ed601' +
            '236a84014bfe96a94a976bdb85322200000000'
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
      line(0, violinsOpen01, 4.82, [
        {at: 0, text: 'There’s a violin in the lift.'},
        {at: 1.625, text: 'According to our catalogue, it’s already upstairs.'},
      ],
        '03a8697eedeedeecba7666773000000012315fedcb76bca413886bcdc82000003613cffeb9bb51346cb85311000000000'
      ),
      line(1, violinsOpen02, 3.46, [
        {at: 0, text: 'One of them’s got the wrong number, then.'},
      ],
        '029fffcaffeb752100000000000017b34c9bffffeeeca774200000003a853100000000'
      ),
      line(0, violinsOpen03, 5.51, [
        {at: 0, text: 'The one upstairs belonged to a woman called Nell Gray.'},
        {at: 3.335, text: 'She played it for sixty years.'},
      ],
        '04efffffa1347eddea24deefda97328ddaafdcba6127a847edbbba638bbb9620000026964bffeb8026636a61249abcca6431' +
        '10000000000'
      ),
      line(1, violinsOpen04, 3.27, [
        {at: 0, text: 'With a new bridge, a new neck, a new back.'},
      ],
        '03bb6efffc55ffd6111000000016cccccc8200000000015bcc7496300000000000'
      ),
      line(0, violinsOpen05, 5.85, [
        {at: 0, text: 'Eventually, yes. Every single piece was replaced. We have the bills.'},
      ],
        '03abfd67ffffc515bffd700000000000000000029c9ce96dffe917feb31113a757723bda311000000000000000000003ab96' +
        '378ab984000000000'
      ),
      line(1, violinsOpen06, 4.85, [
        {at: 0, text: 'The workshop saved every old piece in a drawer.'},
        {at: 3.335, text: 'I’ve put them all back together.'},
      ],
        '03adfa27e8136dfe941128fd88de85bcb8213697312579834aa98730000000000003855b5afffecc80278b75420000000'
      ),
      line(0, violinsOpen07, 3.85, [
        {at: 0, text: 'Congratulations, Tom. You’ve made a second violin.'},
      ],
        '005eefb37fefb35985238bba8400000000000015ada9eefd99466227ba88dfdcccca720000000'
      ),
      line(1, violinsOpen08, 5.68, [
        {at: 0, text: 'If I take a violin apart on Monday'},
        {at: 2.385, text: 'and put it together on Friday, have I made another one?'},
      ],
        '0268fb5ceced88ffffffffb4159987a9abdec9887300000039aa95029c93387dcccdb6004dffd9cba4000267458999878887' +
        '58533100000000'
      ),
      line(0, violinsOpen09, 4.58, [
        {at: 0, text: 'No. But in this case, what was Nell playing on Wednesday?'},
      ],
        '03aefffeec54ec6aedeeea52159aa842222100003ad8115cea56bbcdeeeeeb516b98777777775236875300000000'
      ),
    ],
    choices: [
      {
        question: 'What if they sound exactly alike?',
        reply: [
          line(0, violinsA01, 4.82, [
            {at: 0, text: 'Try swapping them at the interval.'},
            {at: 2.485, text: 'Would you have to tell the audience?'},
          ],
            '015cffd997cfa29ca99868b98724a8efb3578a62100000000016c87bca7ac40145434bb96adefeca63311454100000000'
          ),
          line(1, violinsA02, 4.74, [
            {at: 0, text: 'Of course.'},
            {at: 0.975, text: 'They paid to hear the violin Nell played when this hall opened.'},
          ],
            '00117ffc553000000000000000004da13bffa5dcfda87bddcacdba9abba84138ded979aaa515efecd924a6100000000'
          ),
          line(0, violinsA03, 3.7, [
            {at: 0, text: 'So a perfect match in sound settles nothing.'},
          ],
            '003befb227fe93cfb203aefec623558bc968feb99874777bb44987525aa961564310000000'
          ),
          line(1, violinsA04, 6.35, [
            {at: 0, text: 'Look at this nick in the varnish.'},
            {at: 2.505, text: 'She dropped it on these very steps, opening night.'},
          ],
            '03bfb215c72ad65bdfd6014a887338bbca7530110000000000027beb68ffd704b95017dbcd955437ddeed944389821221000' +
            '00003be85fffffda73000000000'
          ),
          line(0, violinsA05, 2.87, [
            {at: 0, text: 'These steps, Tom? Are you sure?'},
          ],
            '03acb6657fd614315deb7764100000000003abbd9235cdca4200000000'
          ),
          line(1, violinsA06, 2.1, [
            {at: 0, text: 'Quite sure. The third one up.'},
          ],
            '02afb447b6200000004a639fecbeda610000000000'
          ),
          line(0, violinsA07, 5.47, [
            {at: 0, text: 'We’ve replaced this staircase a little at a time.'},
            {at: 3.505, text: 'Every last stone is new.'},
          ],
            '03a87fa05ffe932287224bffa23ad93268bdd62798620026754014bb965300000000003aed79ffffec73237ca87775346655' +
            '3100000000'
          ),
          line(1, violinsA08, 3.45, [
            {at: 0, text: 'Right. Well, I’d better find out who kept the stones.'},
          ],
            '03aec5000000000000003adea45ffe804effefd879515a50265314cb9863110000000'
          ),
        ],
      },
      {
        question: 'Which violin would you give her daughter?',
        reply: [
          line(1, violinsB01, 2.35, [
            {at: 0, text: 'The one upstairs. Without hesitation.'},
          ],
            '05effffc30103998620000028cfdada674aa62210000000'
          ),
          line(0, violinsB02, 2.7, [
            {at: 0, text: 'But you just said this one is Nell’s.'},
          ],
            '0362687de947dc71028b51379877622213aeffd842122100000000'
          ),
          line(1, violinsB03, 8.97, [
            {at: 0, text: 'It is. Look at these cracks. It might last a concert.'},
            {at: 4.815, text: 'I’m less sure about a railway platform in February.'},
          ],
            '03a9dfffa3210000000000005cad65ffe8038b73001100000000000027cbabefb34624b934a7200000000000000266444222' +
            '336dffffeb9fffea21000028babefeeeefb536ab5005edb996205fb6cdb986300000000000000000'
          ),
          line(0, violinsB04, 1.87, [
            {at: 0, text: 'Her daughter’s going on tour?'},
          ],
            '0388bfecd714bba9997339bcc8643100000000'
          ),
          line(1, violinsB05, 5.75, [
            {at: 0, text: 'She teaches. A different school every morning.'},
            {at: 3.075, text: 'Think of all those small, sticky fingers.'},
          ],
            '014ba7fc67521000000000002897fc57ea773bedb98977a99a98510000000029dbdbfffdcfe9456cfeec945535612675039b' +
            'a87546300000000'
          ),
          line(0, violinsB06, 1.99, [
            {at: 0, text: 'You’d let them wear it out?'},
          ],
            '03aa7ce904decbacbbcc724baa96400000000000'
          ),
          line(1, violinsB07, 3.69, [
            {at: 0, text: 'I’d count on it. I’d even start a drawer for them.'},
          ],
            '02affc514affecc96200000000000000005edce96fd8323bb9355239dffa37987410000000'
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
