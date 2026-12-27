import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./checkSpokenDialogue.mjs', import.meta.url))
function check(cues, expected = 0, mode = '--debate') {
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, mode, '-'], {
    input: JSON.stringify(cues), encoding: 'utf8',
  })
  assert.equal(status, expected, stderr || stdout)
  return expected === 2 ? stderr : JSON.parse(stdout)
}

const cue = (who, words) => ({ who, t: 'word '.repeat(words) })
const chair = cue('M', 1)
const debate = [chair, cue('K', 120), cue('N', 120)]
const exchange = lengths => lengths.map((words, i) => cue(i % 2 ? 'N' : 'K', words))

test('flat cues retain file order, join split speeches and allow one greeting', () => {
  const report = check([chair, { who: 'Ada', t: 'Thank you.' }, chair,
    { ...cue('Ada', 60), turn: 3 }, cue('Ada', 60), { ...cue('Ben', 121), turn: 1 }])
  assert.equal(report.speakerChanges, 4)
  assert.equal(report.participantWords, 243)
  assert.deepEqual(report.participants[0], {
    who: 'Ada', turns: 2, words: 122, firstWords: 2, openingWords: 120, maxWords: 120, medianWords: 61,
  })
})

test('session order, cuts and chair interruptions preserve the actual short opening', () => {
  const report = check([
    { lines: [{ ...cue('K', 125), turn: 4 }, { ...cue('K', 119), turn: 2 }] },
    { lines: [{ ...chair, turn: 3 }, { skip: true }, { ...chair, turn: 1 }, { ...cue('N', 120), turn: 5 }] },
  ], 1)
  assert.equal(report.participants[0].openingWords, 119)
  assert.equal(report.flags.length, 1)
  assert.match(report.flags[0], /120/)
})

test('Ruth print-shop opening, preserving the first ten original turn lengths independently of future recordings', () => {
  const report = check(exchange([13, 3, 8, 4, 3, 21, 11, 3, 4, 3]), 1)
  assert.equal(report.flags.length, 5)
  assert.equal(report.longestRunUnder25, 10)
  assert.equal(report.wordsInTurnsUnder40, report.participantWords)
})

test('short turns are weighted by words and must exceed half', () => {
  const half = [...debate, ...exchange(Array(8).fill(30))]
  check(half)
  check([...half, cue('K', 40)])
  assert.equal(check([...half, cue('K', 39)], 1).flags.length, 1)
})

test('a chair or a 25-word speech breaks a rapid run', () => {
  const five = exchange(Array(5).fill(20))
  assert.equal(check([...debate, ...five, chair, ...five]).longestRunUnder25, 5)
  assert.equal(check([...debate, ...five, cue('N', 25), ...five]).longestRunUnder25, 5)
  assert.equal(check([...debate, ...exchange(Array(10).fill(24))], 1).flags.length, 1)
})

test('tours measure short speech without debate warnings, malformed input still fails', () => {
  const tour = [{ who: 'Anna', t: 'Let’s look closer.' }]
  assert.equal(check(tour, 0, '--tour').participantWords, 3)
  assert.match(check([chair, cue('K', 120)], 1).flags[0], /two participants/)
  check([{ who: 'Anna' }], 2, '--tour')
  check([{ lines: [{ ...chair, turn: 1 }, { ...cue('K', 7), turn: 1 }] }], 2)
  check([], 2)
})
