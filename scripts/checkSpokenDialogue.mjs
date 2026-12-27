// Editorial diagnostic only. Word counts cannot establish delivery time or dramatic quality.
import { readFileSync } from 'node:fs'

function spokenTurns(input) {
  if (!Array.isArray(input) || !input.length) throw Error('Expected a nonempty array of cues or sessions.')
  let cues = input
  if (Array.isArray(input[0]?.lines)) {
    if (!input.every(session => Array.isArray(session?.lines))) throw Error('Expected recording sessions.')
    cues = input.flatMap(session => session.lines).filter(cue => cue?.skip !== true)
    const seen = new Set()
    for (const cue of cues) {
      if (!Number.isSafeInteger(cue?.turn) || cue.turn < 1 || seen.has(cue.turn))
        throw Error('Retained recording cues need unique positive integer turn numbers.')
      seen.add(cue.turn)
    }
    cues.sort((a, b) => a.turn - b.turn)
  }
  if (!cues.length) throw Error('No spoken cues remain.')

  const turns = []
  for (const [i, cue] of cues.entries()) {
    const { who, t } = cue ?? {}
    if (typeof who !== 'string' || !who.trim() || typeof t !== 'string' || !/[\p{L}\p{N}]/u.test(t))
      throw Error(`Cue ${i + 1} needs a speaker (who) and spoken text (t).`)
    const last = turns.at(-1)
    if (last?.who === who.trim()) last.text += ' ' + t
    else turns.push({ who: who.trim(), text: t })
  }
  return turns
}

function summarize(who, speeches) {
  const lengths = speeches.map(s => s.words).sort((a, b) => a - b)
  const middle = Math.floor(lengths.length / 2)
  const first = speeches[0]
  // Allow one brief greeting before a chair handoff. Never search ahead for a long turn.
  const greeting = first.words <= 12 && /^\s*(thanks|thank you|hello|good (morning|afternoon|evening))\b/i.test(first.text)
  const opening = greeting && speeches.length > 1 ? speeches[1] : first
  return {
    who, turns: lengths.length, words: lengths.reduce((a, b) => a + b, 0),
    firstWords: first.words, openingWords: opening.words, maxWords: lengths.at(-1),
    medianWords: lengths.length % 2 ? lengths[middle] : (lengths[middle - 1] + lengths[middle]) / 2,
  }
}

function measure(turns, debate) {
  const bySpeaker = new Map()
  let participantWords = 0, wordsInTurnsUnder40 = 0, run = 0, longestRunUnder25 = 0
  for (const { who, text } of turns) {
    if (who === 'M') {
      run = 0
      continue
    }
    const words = text.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu).length
    if (!bySpeaker.has(who)) bySpeaker.set(who, [])
    bySpeaker.get(who).push({ text, words })
    participantWords += words
    if (words < 40) wordsInTurnsUnder40 += words
    run = words < 25 ? run + 1 : 0
    longestRunUnder25 = Math.max(longestRunUnder25, run)
  }
  const participants = Array.from(bySpeaker, ([who, speeches]) => summarize(who, speeches))
  const flags = []
  if (debate) {
    if (turns[0].who !== 'M') flags.push('The moderator (M) does not open the debate.')
    if (participants.length < 2) flags.push('Fewer than two participants.')
    for (const { who, openingWords } of participants) {
      if (openingWords < 120) flags.push(`${who} opens with fewer than 120 uninterrupted words.`)
    }
    if (wordsInTurnsUnder40 > participantWords / 2) flags.push('Over half the participant words are in turns under 40 words.')
    if (longestRunUnder25 >= 10) flags.push('At least 10 consecutive participant turns are under 25 words each.')
  }
  return { speakerChanges: turns.length - 1, participants, participantWords, wordsInTurnsUnder40, longestRunUnder25, flags }
}

try {
  const [mode, file, ...extra] = process.argv.slice(2)
  if (!['--debate', '--tour'].includes(mode) || !file || extra.length)
    throw Error('Usage: node scripts/checkSpokenDialogue.mjs (--debate|--tour) file.json')
  const input = JSON.parse(readFileSync(file === '-' ? 0 : file, 'utf8').replace(/^\uFEFF/, ''))
  const report = measure(spokenTurns(input), mode === '--debate')
  console.log(JSON.stringify(report, null, 2))
  if (report.flags.length) process.exitCode = 1
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
