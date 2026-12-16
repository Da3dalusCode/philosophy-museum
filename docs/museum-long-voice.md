# Recording the two long visits

The reading copies of [A First Walk Through Philosophy](./museum-first-visit.md) and [The Giants of Philosophy](./museum-giants.md) are the scripts. Each numbered section gets one continuous recording up to its walk. The visitor in the Lucretius room and the visitor at the iron mill share the guide’s recording clock. The [optional questions](../src/data/museum/museumLongVisitQuestions.json) appear as text and the guide answers them aloud. The [short introductions for starting partway through](../src/data/museum/museumLongVisitPickups.json) restore a missing premise. Keep these out of an uninterrupted visit.

## What to watch and listen for

| Recording | Moment |
| --- | --- |
| First Walk 05 | Four seconds to move the H in EARTH. Keep the next caption out of sight until 24.23, when the guide says “Heart.” |
| First Walk 14 | The visitor takes over at 59.77 and the guide returns at 65.83. Leave the space for the objection about the dinners. |
| First Walk 18 | “In the beginning.” After the second attempt let the group supply the last word silently. The four seconds from 55.26 matter. |
| First Walk 19 | The lion wakes at 31.72. Let the dog and the three paths follow in their own time. Leave 55.46–60.46 clear for the test. |
| Giants 09 | Start the table with the recording. “Watch the middle” runs from 0.10 to 1.15, clear of both collisions. At 6.26 the question comes in. Leave the concealed meeting and return stroke clear until 15.95. |
| Giants 14 | Give the dark corner 80.40–84.40. At 88.25 the second visitor asks about dinner. The guide returns at 95.16. |
| Giants 18 | The last word leaves five seconds with the photograph. |

Times are seconds into the finished MP3. The [recording data](../src/data/museum/museumLongVisitRecordings.ts) carry the complete captions and the mouth opening every 50 ms. The [directions](../src/data/museum/museumLongVisitDirections.ts) are seconds in script order, kept separately for the working exhibits. A walk number names its destination. A silent walk uses no sound file. Use the same clock in caption mode. When the first direction begins at zero, its end marks the first line even though the first caption is stored at zero.

## What was measured

| Visit | Numbered recordings | Walk recordings | Numbered time | Speech tracks during walks | Words | Captions | Directions |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| First Walk | 29 | 24 | 33:26.282 | 4:44.475 | 4,974 | 609 | 119 |
| Giants | 19 | 4 | 38:01.482 | 0:38.216 | 5,416 | 624 | 83 |

These are decoded recording durations, including the pauses. Words are counted by spaces. Walking narration fits inside the movement. For [First Walk](./museum-first-visit-notes.md), add 9:10 on foot and 1:08 for arrivals and departures to the numbered recordings. That gives about 43:44. [Giants](./museum-giants-notes.md) allows 1:26 on foot and 1:01 for arrivals and departures, giving about 40:28. Loading, lingering and questions can extend either visit.

The 46 answers add 12:12.478 across both menus. Each lasts 12.5–18.6 seconds. The 21 introductions for separate starts total 3:27.015. Count only the ones a visitor triggers.

Across all 143 recordings the 12,798 words match the source in 1,523 captions. The studio checked the decoded duration, silent intervals, voice changes and 111,075 mouth samples against the MP3s. The files are 24 kHz mono at 80 kb/s, 55,593,795 bytes in all. Integrated loudness runs from −22.34 to −22.00 LUFS. The highest measured true peak is −3.45 dBTP.

Offline recognition helps locate unclear sounds. For instance, joining “want advice” too closely in the Laches passage produced “wanted vice” in transcription. Giving the first word a little more room resolved it. Names, homophones and spelled-out numbers still invite different transcriptions. These checks ran without playback. Accent, expression and ease of listening over a full visit still warrant a listening pass.

Offline transcription covered every track. There were 185 differences over 12,821 normalized tokens, including numbers, name spellings and word boundaries. Review found no confirmed missing phrase. The best listening checks are the welcome in Giants 00, “Writing Capital” at 30.71 in Giants 14, “Chess pieces” in Giants 16 and the names Laches, Śvetaketu, Rāmānuja and Mozi. A recognizer even supplied words during a measured silence in the workshop.

## Local production

The [existing studio](./museum-docent-voice.md#local-studio) supplies the synthetic voices, checked model files, encoder and credits. The guide is `af_heart`. The two visitor lines use `am_michael` in First Walk and `bf_emma` in Giants. The readings use English stage pronunciations. Four-digit years are read in pairs and S in Wittgenstein’s diary is spoken as a letter. The printed names and years stay intact. For “Heart” the isolated word acquired an extra syllable in early tests. Recording it with the next sentence and cutting at the quiet break preserved the initial sound.

The scripts below are optional studio tools. Run them from the repository root in the local environment with the checked Kokoro files, FFmpeg and the offline Whisper model. The site uses the exported MP3s and TypeScript. It needs none of this tooling.

```powershell
$studio = 'artifacts/dec14-voice/.venv/Scripts/python.exe'
& $studio -X utf8 -B scripts/prepareMuseumLongVisitAudio.py first --check
& $studio -X utf8 -B scripts/prepareMuseumLongVisitAudio.py first
& $studio -X utf8 -B scripts/checkMuseumLongVisitAudio.py first
& $studio -X utf8 -B scripts/checkMuseumLongVisitAudio.py first --asr
```

Repeat with `giants`, `answers` and `pickups`. The preparation command writes the MP3s under `src/assets/museum/voices/long-visits` and the two data files. It assembles both indexes from the completed takes in `.vite/long-voice/raw`. Keep the full set there for a partial retake with `--keys`. On a clean workstation run all four batches before using the resulting indexes. The scratch `score.json` includes the direction text and times for rehearsal. Local recognition caches transcripts under the encoded file hashes. It processes whole recordings and groups the short answers in fours and the introductions in sevens.
