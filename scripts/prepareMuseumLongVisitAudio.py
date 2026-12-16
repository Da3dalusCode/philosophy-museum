"""Prepare the two long visits from their reading copies. Local CPU studio only.

See docs/museum-long-voice.md. Run from the repository root with the same
environment as prepareMuseumDocentAudio. The site only needs the MP3s and TS.
"""
import argparse
from concurrent.futures import ProcessPoolExecutor
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
from tempfile import TemporaryDirectory
from time import monotonic

import numpy as np
import soundfile as sf

import prepareMuseumDocentAudio as studio


ROOT = Path(__file__).resolve().parents[1]
MODEL = ROOT / "artifacts/dec14-voice"
WORK = ROOT / ".vite/long-voice"
AUDIO = ROOT / "src/assets/museum/voices/long-visits"
INDEX = ROOT / "src/data/museum/museumLongVisitRecordings.ts"
MARKS = INDEX.with_name("museumLongVisitDirections.ts")
RATE = studio.RATE
TEXT = {"first": "museum-first-visit", "giants": "museum-giants",
        "answers": "museumLongVisitQuestions", "pickups": "museumLongVisitPickups"}

# Stage readings. The source text stays intact in the captions. Match whole
# names, including possessives, before passing unfamiliar spellings to eSpeak.
NAMES = {
    **studio.NAMES,
    "Miletus": "maɪlˈiːtəs", "Anaximander": "ənˌæksɪmˈændɚ",
    "Hesiod": "hˈɛsiəd", "Thales": "θˈeɪliːz", "Timaeus": "taɪmˈiːəs",
    "Parmenides": "pɑːɹmˈɛnɪdiːz", "Elea": "ˈɛliə", "Zeno": "zˈiːnoʊ",
    "Rouen": "ɹuːˈɑːn", "Velázquez": "vəlˈæskɛz",
    "Leucippus": "luːsˈɪpəs", "Democritus": "dɪmˈɑːkɹɪtəs",
    "Fabre": "fˈɑːbɹə", "Laches": "lˈækiːz", "Delium": "dˈiːliəm",
    "Lyceum": "laɪsˈiːəm", "Indus": "ˈɪndəs", "stoa": "stˈoʊə",
    "Aurelius": "ɔːɹˈiːliəs", "Epictetus": "ˌɛpɪktˈiːtəs",
    "Citium": "sˈɪtiəm", "Crates": "kɹˈeɪtiːz", "Hipparchia": "hɪpˈɑːɹkiə",
    "Epicurus": "ˌɛpɪkjˈʊɹəs", "Epicureans": "ˌɛpɪkjʊɹˈiːənz",
    "Epicurean": "ˌɛpɪkjʊɹˈiːən", "Metrodorus": "mˌɛtɹədˈɔːɹəs",
    "Cicero": "sˈɪsəɹoʊ", "Lucretius": "luːkɹˈiːʃəs",
    "Aulus": "ˈɔːləs", "Gellius": "dʒˈɛliəs", "Boethius": "boʊˈiːθiəs",
    "Abū Bishr Mattā": "əbˈuː bˈɪʃɹ mætˈɑː", "Syriac": "sˈɪɹiæk",
    "Plotinus": "ploʊtˈaɪnəs", "Milan": "mɪlˈɑːn",
    "Vedas": "vˈeɪdəz", "Vedic": "vˈeɪdɪk", "Upanishads": "ˌʊpənɪʃˈɑːdz",
    "Upanishad": "ˌʊpənɪʃˈɑːd", "Chāndogya": "tʃɑːndˈoʊɡjə",
    "Śvetaketu": "ʃvˌeɪtəkˈeɪtuː", "al-Bīrūnī": "æl biːɹˈuːniː",
    "Vaiśeṣika": "vaɪʃˈeɪʃɪkə", "Kaṇāda": "kənˈɑːdə",
    "Mahāvīra": "məhɑːvˈiːɹə", "Jina": "dʒˈiːnə",
    "Akbar": "ˈækbɑːɹ", "Mughal": "mˈuːɡəl", "Hīravijaya": "hˌiːɹəvɪdʒˈʌjə",
    "BC": "bˌiː sˈiː", "AD": "ˌeɪ dˈiː", "H": "ˈeɪtʃ",
    "red A": "ɹˈɛd ˈeɪ", "EARTH": "ˈɜːɹθ", "HEART": "hˈɑːɹt",
    "he read some": "hiː ɹˈɛd sˌʌm",
    "René": "ɹənˈeɪ", "Descartes": "deɪkˈɑːɹt", "Elisabeth": "ɪlˈɪzəbəθ",
    "Palatinate": "pəlˈætənət", "pineal": "pˈɪniəl",
    "Zhou": "dʒˈoʊ", "Lu": "lˈuː", "Mozi": "mˈoʊ dzə",
    "Guodian": "ɡwˌɔː djˈɛn", "Dao De Jing": "dˌaʊ də dʒˈɪŋ",
    "Daoist": "dˈaʊɪst", "Laozi": "lˈaʊ dzə", "Glaucon": "ɡlˈaʊkɑːn",
    "Gautama": "ɡˈaʊtəmə", "Gandhara": "ɡəndˈɑːɹə", "Nāgārjuna": "nɑːɡˈɑːɹdʒʊnə",
    "Ibn Sīnā": "ˈɪbən sˌiːnˈɑː", "Avicenna": "ˌævɪsˈɛnə", "Bukhara": "buːkˈɑːɹə",
    "Baruch": "bəɹˈuːk", "Spinoza": "spɪnˈoʊzə", "Chardin": "ʃɑːɹdˈæn",
    "Jean-Jacques": "ʒˌɑːn ʒˈɑːk", "Rousseau": "ɹuːsˈoʊ",
    "Caspar": "kˈæspɚ", "Friedrich": "fɹˈiːdɹɪk", "Immanuel": "ɪmˈɑːnjuəl",
    "Kant": "kˈɑːnt", "Königsberg": "kˈɜːnɪɡzbɜːɹɡ", "Hegel": "hˈeɪɡəl",
    "Søren": "sˈɜːɹən", "Kierkegaard": "kˈɪɹkəɡˌɑːɹd",
    "Johannes de Silentio": "joʊhˈɑːnəs də sɪlˈɛntsiˌoʊ",
    "Caravaggio": "kˌæɹəvˈɑːdʒiˌoʊ", "Menzel": "mˈɛntsəl",
    "Oedipus": "ˈɛdɪpəs", "Basel": "bˈɑːzəl", "Apollonian": "ˌæpəlˈoʊniən",
    "Dionysian": "dˌaɪənˈɪziən", "Ludwig": "lˈʊdvɪɡ", "Wittgenstein": "vˈɪtɡənʃtˌaɪn",
    "Tractatus": "tɹæktˈɑːtəs", "S": "ˈɛs", "Freiburg": "fɹˈaɪbɜːɹɡ",
    "Heidegger": "hˈaɪdɛɡɚ", "Jean-Paul": "ʒˌɑːn pˈɔːl",
    "Simone de Beauvoir": "sɪmˈoʊn də boʊvwˈɑːɹ", "Beauvoir": "boʊvwˈɑːɹ",
    "Renault": "ɹənˈoʊ", "Frantz Fanon": "fɹˈænts fænˈɑːn",
    "Analects": "ˈænəlˌɛkts", "every bow": "ˈɛvɹi bˈaʊ",
    "Descartes' problem": "deɪkˈɑːɹts pɹˈɑːbləm", "uses the breakdown": "jˈuːzɪz ðə bɹˈeɪkdaʊn",
    "atomists": "ˈætəmɪsts", "atomist": "ˈætəmɪst",
    "Putnam": "pˈʌtnəm",
}
NAME = re.compile(r"(?<!\w)(" + "|".join(map(re.escape, sorted(NAMES, key=len, reverse=True))) + r")('s)?(?!\w)")
YEARS = {
    "1643": "sixteen forty-three", "1656": "sixteen fifty-six", "1831": "eighteen thirty-one",
    "1843": "eighteen forty-three", "1872": "eighteen seventy-two", "1927": "nineteen twenty-seven",
    "1929": "nineteen twenty-nine", "1933": "nineteen thirty-three", "1949": "nineteen forty-nine",
    "1993": "nineteen ninety-three",
}


class Lexicon:
    def __init__(self, base):
        self.base = base
        self.known = base.known
        self.markers = {}

    def phonemize(self, text, lang):
        voiced = []

        def substitute(m):
            ipa = NAMES[m[1]]
            if m[2]:
                ipa += "ɪz" if ipa[-1] in "ʃʒsz" else "s" if ipa[-1] in "pkftθ" else "z"
            marker = "Oakland" if ipa.lstrip("ˌˈ")[0] in "aeiouɛʊɑæɔɪə" else "Boston"
            if (lang, marker) not in self.markers:
                self.markers[lang, marker] = self.base.phonemize(marker, lang=lang)
            voiced.append((self.markers[lang, marker], ipa))
            return marker

        # Let the t finish before the next vowel in the Laches passage.
        text = text.replace("Two fathers want advice", "Two fathers want, advice")
        marked = NAME.sub(substitute, re.sub(r"\d+", lambda m: YEARS[m[0]], text))
        if re.search(r"[^\x00-\x7f…—]", marked):
            raise ValueError("Unprepared name in " + marked)
        out = self.base.phonemize(marked, lang=lang)
        for marker, ipa in voiced:
            if marker not in out:
                raise ValueError((text, marker, out))
            out = out.replace(marker, ipa, 1)
        if not out or self.known(out) != out:
            raise ValueError((text, out))
        return out


def save(path, obj):
    temp = path.with_suffix(f".{os.getpid()}.part")
    temp.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf8", newline="\n")
    temp.replace(path)


def read(path):
    return json.loads(path.read_text(encoding="utf8"))


def plans(tour):
    if tour == "pickups":
        data = read(INDEX.with_name(TEXT[tour]+".json"))
        assert all(re.fullmatch(r"pickup-(first|giants)-\d\d", k) and line.strip() for k, line in data.items())
        return {key: [{"actor": 0, "text": line}] for key, line in data.items()}
    if tour == "answers":
        data = read(INDEX.with_name(TEXT[tour]+".json"))
        expected = {f"answer-{name}-{n:02}" for name, last in (("first", 28), ("giants", 18))
                    for n in range(1, last+1)}
        assert data.keys() == expected
        return {key: [{"actor": 0, "text": record["answer"]}] for key, record in data.items()}
    raw = (ROOT / "docs" / (TEXT[tour]+".md")).read_text(encoding="utf8")
    chunks = {}
    for section in raw.split("\n## ")[1:]:
        head, *lines = section.splitlines()
        n = int(head[:2])
        key = f"{tour}-{n:02}"
        chunks[key] = []
        for line in map(str.strip, lines):
            if not line:
                continue
            if line.startswith("*Walk ·"):
                key = f"walk-{tour}-{n+1:02}"
                chunks[key] = []
            if line.startswith("*") and line.endswith("*"):
                chunks[key].append({"direction": line[1:-1]})
            else:
                visitor = line.startswith("**Visitor** ")
                text = line.removeprefix("**Visitor** ")
                assert "*" not in text and not text.startswith("#"), text
                chunks[key].append({"text": text, "actor": (1 if tour == "first" else 2) if visitor else 0})
    return {key: rows for key, rows in chunks.items() if any("text" in row for row in rows)}


# Preserve short dependent clauses and the cadence of a whole sentence.
# Longer takes can carry several captions without re-starting the voice.
def parts(text):
    result = []
    for s in re.split(r'(?<=[.?!]) +', text):
        if result and result[-1] not in BEATS and len(result[-1]) + len(s) < 82 and min(len(result[-1]), len(s)) < 28:
            result[-1] += " " + s
        else:
            result.append(s)
    return result


# Let a sentence continue across captions without breaking up these thoughts.
# Match only a prefix, then fit the remainder in the usual way.
BREAK_AFTER = (
    "Any reason you give", "People have read a whole argument",
    "In three ninety-nine BC an Athenian jury convicted him",
    "Well, says Socrates, even the Spartans",
    "A young man from northern Greece", "His interests ran from the beating heart",
    "Before you decide how long to hold your ground,",
    "For Aristotle, happiness is a lifetime", "At the very end of the Ethics he proposes",
    "In Aristotle’s lifetime Alexander the Great", "By the second century AD,",
    "nearly five hundred years after those first meetings on the porch,",
    "The Epicureans counted friendship", "In the first century BC the Roman poet Lucretius",
    "When they scatter at death,", "You’re asking whether losing something",
    "Out of the man’s bag came", "A sudden fright can take the color out of your face",
    "We still have that bit of it because somebody",
    "In that sense even a world", "In ancient India a student could spend years",
    "In the Yoga Sūtras of Patañjali", "For the next school, Nyāya, a mistake about who you are",
    "He persuaded Akbar to issue an order",
    "I’m going to take you to meet some of the people", "Here in Gallery Six, follow the row",
    "He looked to the music and ceremonies of the Zhou court",
    "One of the finest rulers in this book", "Plato learned philosophy from Socrates,",
    "And there’s a part of you that can get quite angry",
    "this French philosopher hoped to explain",
    "Descartes told Elisabeth we experience", "This man who so prized being left alone wrote",
    "In a drought, each of us would like", "Caspar David Friedrich painted him",
    "Kant also wrote about the peculiar pleasure",
    "After Hegel died in 1831, readers would put that demand to work",
    "His duty as a father is to protect", "When he came back to philosophy",
    "In 1933 he joined the Nazi Party and helped bring",
    "You could teach a whole course on the ideal city", "or go on into the last gallery,",
    "You might think we’ve found out something",
)


def captions(text):
    if len(text) <= 71:
        return [text]
    for start in BREAK_AFTER:
        if text.startswith(start+" "):
            return [start, *captions(text[len(start)+1:])]
    def score(i):
        bonus = 23 if text[i-1] in ".,?!" else 13 if text[i+1:].split()[0] in (
            "and", "or", "when", "while", "that", "for", "from", "in", "how", "to", "as", "because", "with", "but") else 0
        if text[:i].split()[-1] in ("a", "an", "the", "of", "at", "on", "in", "from", "to", "and", "his", "her"):
            bonus -= 22
        return abs(i - len(text)/2) - bonus
    choices = [i for i, x in enumerate(text) if x == " " and i >= 18 and i <= 71 and 18 <= len(text)-i-1 <= 71]
    if not choices:
        choices = [i for i, x in enumerate(text) if x == " " and 40 < i <= 71]
    pos = min(choices, key=score)
    return [text[:pos], *captions(text[pos+1:])]


BEATS = {
    "Heart.": (.8, .85),
    "In the beginning.": (.78, .65),
    "In the…": (.78, .65),
    "Wake the lion.": (.81, .38),
    "Now the dog.": (.8, .48),
    "Let’s tip it.": (.8, .44),
    "What keeps the Earth from falling?": (.8, .45),
    "And what should you teach a child?": (.8, .73),
    "You’ve just put a thief in charge of your happiness.": (.84, .66),
    "Then he tells his son, “You are that.”": (.79, .56),
    "I’d still have lost all the dinners I could have had with them.": (.86, .6),
    "Two fathers want advice about educating their boys.": (.82, .39),
    "I’d be in trouble.": (.84, .69),
    "Thanks for walking with me.": (.8, 1.15),
    "A man who helped pay for it could get a load off his back.": (.77, .42),
    "In the book as it came down to us there’s a chapter you can try right here.": (.793, .6),
    "Somebody’s forgotten to leave a hole for the door.": (.84, .73),
    "By then you could trust me with the ring.": (.81, .75),
    "You might think we’ve found out something about the word “author” and left the man sitting there quite untouched.": (.767, .57),
    "Would you still be aware of yourself?": (.78, .7),
    "You haven’t got any eyes.": (.795, .9),
    "That’s the thought behind the famous line in his Discourse on Method.": (.83, .44),
    "“I think, therefore I am.”": (.77, .84),
    "Watch the middle.": (.865, .47),
    "Which ball will come out?": (.78, .51),
    "Think of our billiard table.": (.8, .61),
    "Now from the clouds to the monk.": (.8, .61),
    "Who brought them their dinner?": (.82, .67),
    "Now one of these builders calls out, “Slab!”": (.81, .79),
    "On the enrollment sheet, one of them declined.": (.803, .87),
    "In go the olives, the cheese, the figs.": (.81, .75),
    "Thank you for walking with me.": (.79, .46),
    "I’ll leave you with the picture.": (.8, .94),
}


def pace(phrase, walk, final):
    speed = .87 if walk else .845
    if phrase.endswith("?"):
        speed -= .025
    if len(phrase) < 32:
        speed -= .025
    pause = (.46 if walk else .57) if final else (.27 if walk else .33)
    if phrase.endswith("?"):
        pause += .15
    return BEATS.get(phrase, (round(speed, 3), pause))


def hold(key, direction, cursor):
    # Match the museum's moving table. FFmpeg retains 529 priming samples.
    if key == "giants-09":
        if direction.startswith("Begin with"):
            return .1 - 529/RATE
        if direction.startswith("Two collisions"):
            return 6.26 - 529/RATE - cursor
        if direction.startswith("Leave the prediction"):
            return 15.95 - 529/RATE - cursor
    timed = re.search(r"(\d+|two|three|four|five|six|seven|eight|nine|ten|twelve) seconds", direction.lower())
    if timed:
        return int(timed[1]) if timed[1].isdigit() else (
            "zero one two three four five six seven eight nine ten eleven twelve".split().index(timed[1]))
    if direction.startswith("Walk ·"):
        return .18
    if key == "walk-first-09":
        return max(1.3, 16.7 - cursor)
    if key == "walk-first-16":
        return max(1.25, 11.6 - cursor)
    if direction.startswith("Turn") or direction == "Return to the teacher.":
        return 1.55
    return .72 if key != "first-00" else .38


def prepare():
    global model, voice
    os.chdir(MODEL)
    model, tokenizer = studio.studio()
    voice = Lexicon(tokenizer)
    # The process-local lexicon already includes the docent guide's readings.
    studio.NAMES.clear()


def take(text, actor, speed):
    speaker = studio.WITNESS_VOICES[actor]
    lang = "en-gb" if speaker.startswith("b") else "en-us"
    # The model adds a voiced pickup to the one-word "Heart." in isolation.
    # Record with the next sentence for context and cut at the quiet break.
    line = "Heart. The English is ours." if text == "Heart." else text
    ipa = voice.phonemize(line.replace("’", "'").replace("“", "").replace("”", ""), lang)
    name = hashlib.sha256((speaker + str(speed) + ipa).encode()).hexdigest()
    path = WORK / "waves" / (name + ".npy")
    if not path.exists():
        audio = studio.speak(model, voice, speaker, line, speed)
        temp = path.with_suffix(f".{os.getpid()}.npy")
        np.save(temp, audio)
        temp.replace(path)
    wave = np.load(path)
    if text == "Heart.":
        assert speaker == "af_heart" and 2.09 < len(wave)/RATE < 2.12
        wave = wave[:round(.62*RATE)]
        taper = round(.015*RATE)
        assert np.max(np.abs(wave[-taper:])) < .01
        wave[-taper:] *= np.linspace(1, 0, taper)
        ipa = voice.phonemize(text, lang)
    return wave, ipa


def assemble(item):
    key, lines = item
    started = monotonic()
    print("Preparing", key, flush=True)
    jobs, actions = [], []
    walk = key.startswith("walk-")
    cursor = 0
    for n, row in enumerate(lines):
        if "direction" in row:
            if jobs and "direction" not in lines[n-1]:
                cursor = jobs[-1]["stop"] + int(.085 * RATE)
            start = cursor
            cursor += round(hold(key, row["direction"], cursor/RATE)*RATE)
            assert cursor > start, (key, row["direction"])
            actions.append({"at": start/RATE, "end": cursor/RATE, "text": row["direction"]})
            continue
        if not cursor:
            cursor = int(.2*RATE)
        phrases = parts(row["text"])
        for i, phrase in enumerate(phrases):
            speed, gap = pace(phrase, walk, i == len(phrases)-1)
            wave, phones = take(phrase, row["actor"], speed)
            stop = cursor + len(wave)
            jobs.append(dict(text=phrase, actor=row["actor"], start=cursor, stop=stop,
                             wave=wave, speed=speed, phones=phones))
            cursor = stop + round(gap*RATE)

    track = np.zeros(cursor)
    cues = []
    actor = -1
    starts = {round(a["end"]*RATE) for a in actions}
    for j in jobs:
        x = j.pop("wave")
        track[j["start"]:j["stop"]] = x
        initial = j["start"]/RATE
        label = {"at": (initial if j["start"] in starts and j["actor"] == actor else initial-.078) if cues else 0}
        if j["actor"] != actor:
            actor = label["actor"] = j["actor"]
        blocks = captions(j["text"])
        if len(blocks) > 1:
            energy = np.log10(np.maximum(.0005, studio.rms(x, RATE//100)))
            timeline = np.arange(len(energy)) * .01
        for i, block in enumerate(blocks):
            if i:
                guess = len(x)/RATE * len(" ".join(blocks[:i]))/len(j["text"])
                penalty = energy + 1.6*((timeline-guess)/.48)**2
                # Keep either side readable when several breaths are plausible.
                lower = max(initial, cues[-1]["at"])+len(cues[-1]["text"])/18
                upper = initial+len(x)/RATE+.17-sum(map(len, blocks[i:]))/18
                moment = initial+np.argmin(penalty)*.01-.044
                label = {"at": min(upper, max(lower, moment)) if lower <= upper else moment}
            cues.append({**label, "text": block})
    target = WORK / "raw" / (key+".mp3")
    with TemporaryDirectory(dir=target.parent) as d:
        mp3 = Path(d) / target.name
        studio.export(track, cues, mp3)
        meta = read(mp3.with_suffix(".json"))
        delta = (sf.info(mp3).frames-len(track))/RATE
        if not target.exists() or target.read_bytes() != mp3.read_bytes():
            mp3.replace(target)
    for a in actions:
        a["at"] = round(a["at"] + delta if a["at"] else 0, 3)
        a["end"] = round(a["end"] + delta, 3)
    for j in jobs:
        j["start"] = round(j["start"]/RATE + delta, 3)
        j["stop"] = round(j["stop"]/RATE + delta, 3)
    assert " ".join(c["text"] for c in meta["cues"]) == " ".join(r["text"] for r in lines if "text" in r)
    meta.update(directions=actions, phrases=jobs)
    save(target.with_suffix(".json"), meta)
    print("Ready", key, meta["duration"], "s in", round(monotonic()-started, 2), "s", flush=True)
    return key


def reading_times(meta):
    """Borrow up to 210 ms from a neighboring caption, never from a direction."""
    cues = meta["cues"]
    anchors = {t["at"] for t in meta["speakers"]} | {a["end"] for a in meta["directions"]}
    t = [c["at"] for c in cues] + [meta["duration"]]
    wiggle = [0 if at in anchors else .21 for at in t[:-1]] + [0]
    if meta["directions"] and meta["directions"][0]["at"] == 0:
        t[0] = meta["directions"][0]["end"]
    need = [len(c["text"])/18 for c in cues]
    latest = [at+d for at, d in zip(t, wiggle)]
    for i in range(len(cues)-1, -1, -1):
        latest[i] = max(t[i]-wiggle[i], min(latest[i], latest[i+1]-need[i]))
    prev = t[0]
    for i in range(1, len(cues)):
        prev = min(t[i]+wiggle[i], max(min(t[i], latest[i]), prev+need[i-1]))
        cues[i]["at"] = round(prev, 3)


def publish():
    rows = {}
    header = ("// Recorded from the two approved reading copies. See docs/museum-long-voice.md.\n"
              "import {envelope, type MuseumDocentRecording} from './museumDocentRecording';\n")
    body = "\nexport const longVisitRecordings: Record<string, MuseumDocentRecording> = {\n"
    marks = "\nexport const longVisitDirections: Record<string, {at: number; end: number}[]> = {\n"
    for path in sorted((WORK/"raw").glob("*.json")):
        meta = read(path)
        if "phrases" not in meta:
            continue
        reading_times(meta)
        key = path.stem
        mp3 = path.with_suffix(".mp3")
        assert meta["id"] == key and meta["hash"] == hashlib.sha256(mp3.read_bytes()).hexdigest()
        target = AUDIO/mp3.name
        if not target.exists() or target.read_bytes() != mp3.read_bytes():
            shutil.copyfile(mp3, target)
        name = key.replace("-", "_")
        header += f"import {name} from '../../assets/museum/voices/long-visits/{key}.mp3';\n"
        body += f"  '{key}': {{\n    src: {name}, duration: {meta['duration']},\n"
        if len(meta["speakers"]) > 1:
            body += "    speakers: ["+", ".join(
                f"{{at: {t['at']}, actor: {t['actor']}}}" for t in meta["speakers"])+"],\n"
        body += "    cues: [\n"+"".join(
            f"      {{at: {c['at']}, text: {json.dumps(c['text'], ensure_ascii=False)}}},\n"
            for c in meta["cues"])+"    ],\n    mouth: envelope(\n"
        mouth = meta["mouth"]
        body += " +\n".join(f"      '{mouth[i:i+100]}'" for i in range(0, len(mouth), 100))+"\n    ),\n  },\n"
        if meta["directions"]:
            marks += f"  '{key}': ["+", ".join(
                f"{{at: {c['at']}, end: {c['end']}}}" for c in meta["directions"])+"],\n"
        rows[key] = {k: v for k, v in meta.items() if k not in ["mouth", "phrases"]}
    save(WORK/"score.json", rows)
    tmp = INDEX.with_suffix(f".{os.getpid()}.part")
    tmp.write_text(header+"export {longVisitDirections} from './museumLongVisitDirections';\n"+body+"};\n", encoding="utf8", newline="\n")
    tmp.replace(INDEX)
    tmp = MARKS.with_suffix(f".{os.getpid()}.part")
    tmp.write_text("// Seconds from the start of each recording, in script direction order.\n"+
                   marks.strip()+"\n};\n", encoding="utf8", newline="\n")
    tmp.replace(MARKS)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tour", choices=TEXT)
    parser.add_argument("--keys", nargs="+")
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--publish", action="store_true")
    args = parser.parse_args()
    for folder in (AUDIO, WORK/"waves", WORK/"raw"):
        folder.mkdir(exist_ok=True, parents=True)
    tracks = plans(args.tour)
    if args.keys:
        tracks = {k: tracks[k] for k in args.keys}
    if args.check:
        lex = Lexicon(studio.Tokenizer())
        for key, rows in tracks.items():
            for row in rows:
                if "text" not in row:
                    continue
                for text in parts(row["text"]):
                    phones = lex.phonemize(text.replace("’", "'").replace("“", "").replace("”", ""), "en-gb" if row["actor"] == 2 else "en-us")
                    print(key, "|".join(captions(text)), phones)
        return
    if args.publish:
        publish()
        return
    with ProcessPoolExecutor(max_workers=args.workers, initializer=prepare) as pool:
        for key in pool.map(assemble, tracks.items()):
            print("Finished", key, flush=True)
    publish()


if __name__ == "__main__":
    main()
