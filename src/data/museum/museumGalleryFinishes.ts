// Light on the common plaster, lower wall band, dressed stone, soffit and lamps.
// Each colour belongs to a place, never to the visitor's current location.
type Motif = 'key' | 'diamond' | 'reed' | 'circle';

function finish(wash: string, band: string, stone: string, ceiling: string, lamp: string, motif: Motif,
  inlay?: 'square' | 'timber' | 'star' | 'octagon' | 'firmament' | 'lotus') {
  return {wash, band, stone, ceiling, lamp, motif, inlay};
}

const amber = '#ffc78c', pearl = '#ffebcb', daylight = '#fff4e0', honey = '#ffdaaa';
const halls: Record<string, ReturnType<typeof finish>> = {
  'mediterranean-beginnings-classical': finish('#ffefd0', '#994536', '#968673', '#567b80', honey, 'key', 'square'),
  'hellenistic-roman-ways':             finish('#cb7a65', '#523737', '#78574a', '#dbad79', amber, 'reed', 'octagon'),
  'late-antiquity-inheritance':        finish('#ac92bd', '#503857', '#655a70', '#71699d', pearl, 'circle', 'firmament'),
  'classical-south-asian-worlds':      finish('#f2b57d', '#79393a', '#8d6351', '#ce885f', honey, 'diamond', 'lotus'),
  'buddhist-philosophies':            finish('#f6dcaf', '#a74f36', '#756556', '#996f54', amber, 'circle'),
  'classical-chinese-traditions':     finish('#9cc9b2', '#27574e', '#80594a', '#b37752', daylight, 'reed', 'timber'),
  'east-asian-continuities':          finish('#a7bfda', '#344c67', '#596577', '#605757', pearl, 'key'),
  'islamic-philosophical-worlds':     finish('#75adbf', '#30496e', '#a79986', '#81a6b1', daylight, 'diamond', 'star'),
  'jewish-philosophy':                finish('#d9bf92', '#354b71', '#66616a', '#a27e64', pearl, 'circle'),
  'latin-christian-scholastic':       finish('#ad7382', '#602f41', '#654d49', '#875e58', amber, 'diamond'),
  'core-questions-forum':             finish('#cbd7df', '#354e70', '#4e4b45', '#8496a9', pearl, 'circle'),
  'renaissance-humanism-new-method':  finish('#85a998', '#28484a', '#88684f', '#ac8056', honey, 'diamond'),
  'rationalism-mind-nature-system':   finish('#d3bbdc', '#654c6d', '#706070', '#685a6e', daylight, 'key'),
  'empiricism-science-political-order': finish('#81aabb', '#2d4855', '#725345', '#856a59', pearl, 'reed'),
  'enlightenment-revolution-kant':    finish('#efd6ae', '#964b3e', '#94836d', '#967a60', honey, 'diamond'),
  'german-idealism-afterlives':       finish('#9fa5c4', '#41466b', '#605a61', '#716e8b', pearl, 'circle'),
  'utility-liberty-history-capital':  finish('#91a88c', '#444e40', '#6c6056', '#8a8474', honey, 'reed'),
  'faith-pessimism-life-value':       finish('#90566b', '#4c2b40', '#594248', '#896079', amber, 'circle'),
  'pragmatism-democratic-inquiry':    finish('#e0c685', '#6a6239', '#83684d', '#bd9863', honey, 'key'),
  'analytic-traditions':              finish('#b1d0d7', '#325563', '#626d79', '#839da7', daylight, 'diamond'),
  'phenomenology-existence-embodiment': finish('#c1c6a1', '#535c42', '#695f4c', '#838d6d', pearl, 'circle'),
  'critique-power-deconstruction':    finish('#b46960', '#5d302f', '#594949', '#a0847c', amber, 'reed'),
  'moral-life-practical-reason':      finish('#85beb5', '#315555', '#817767', '#60776f', pearl, 'key'),
  'justice-democratic-reason':        finish('#7995b3', '#26425e', '#655449', '#748296', daylight, 'reed'),
  'feminist-philosophies':            finish('#d494a4', '#633955', '#785968', '#9d7081', pearl, 'diamond'),
  'colonialism-race-liberation':      finish('#da986d', '#824431', '#775748', '#7b5447', honey, 'circle'),
};

export const returnFinish = finish('#567182', '#25394c', '#555462', '#2b4251', amber, 'circle');
export const galleryFinish = (id: string) => halls[id];
