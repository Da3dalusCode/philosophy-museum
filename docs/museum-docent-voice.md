# Listening room and earlier tour recordings

The six walks documented here are retained recordings. The [current tour menu](museum-guided-visits.md) offers First Walk and Giants.

[What did you see?](./museum-witness-voice.md) follows the tour guide, Jon and Kit from reception through four galleries. The five shorter walks have new introductions. Across the six walks, visitors can ask 32 different questions. The listening room has two short plays. All seven speakers are fictional, with original dialogue performed by synthetic voices. These interpretations leave the canonical articles, exhibit copy and editorial review records unchanged.

## Where to make a change

- [The recording and caption index](../src/data/museum/museumDocentScript.ts) uses the [short walk](../src/data/museum/museumDocentTours.ts) keys. A walk has one greeting, one main recording per stop and a separate answer per stop. The visitor’s question is text.
- [The continuous route](../src/data/museum/museumWitnessTour.ts) has its own [performances](../src/data/museum/museumWitnessRecordings.ts), including four walking conversations. Each scene has a single clock. The [recording type](../src/data/museum/museumDocentRecording.ts) marks a change of speaker at a caption boundary, during a pause. An omitted speaker list means the tour guide speaks throughout a tour clip.
- [The room guide](../src/data/museum/museumWitnessAsides.ts) uses the IDs of the remaining 84 works along the continuous route. It loads separately. Match a prompt to the installed image, including supplemental exhibits. The catalogue may show other views of the same topic.
- [The two plays](../src/data/museum/museumListeningPlays.ts) have one file per speaker turn. Keep the short silences already in the files. Each choice starts a different ending. Opening plus reply takes 67–75 seconds, excluding the visitor’s decision.
- Each MP3 is mono, 24 kHz at 80 kb/s, with a Xing header. Vite imports its URL so a visitor can load one clip at a time. All caption offsets and durations are seconds. Each hexadecimal digit represents 50 ms of jaw opening or meter activity, from zero to fifteen. This lets a quiet visit use the same animation without decoding sound.

### Cues to preserve when changing the installations

| Stop | In the recording |
| --- | --- |
| Hume’s table | The opening leaves space for contacts at 1.5 and 4.5 seconds. The shutter is closed by 7.56. The third contact fits in the pause around 11.43. |
| Camus | Watch the hands before the fall. The voice rests from 6.10 to 7.70 and returns during the descent. |
| Sartre | The tour guide draws attention to her badge around 18.02–20.63. |
| Husserl | The bells have the room from 1.70 to 8.92. The final note lands in a second opening around 12.75. This demonstration uses an original tune, unrelated to the manuscript on display. |
| Butterfly dream | Start with the sleeper, travel sideways around 3.5–6.6, return around 11.6–14.5 as he wakes. |

## Reading notes

The tour guide uses visual details of the installed works as prompts. A picture or modern mechanism can help someone try an idea. It does not establish what a historical thinker saw or used. For the continuous walk, see [the sixteen displays and their sources](./museum-witness-voice.md). The links below cover the shorter walks and the plays.

| Walk and object | Sources and boundaries |
| --- | --- |
| Sight · brass arm | [Bürgi’s perspective instrument, KK 788](https://www.khm.at/en/artworks/perspective-drawing-device-86987) predates Berkeley. [New Theory of Vision](https://www.gutenberg.org/cache/epub/4722/pg4722-images.html), §§2, 16–20, 45 and 132–37, covers distance and Molyneux’s cube and sphere. The latter is a thought experiment. |
| Sight · billiards | Hume’s [Enquiry](https://www.gutenberg.org/cache/epub/9662/pg9662-images.html), IV part II, V part I and VII, on projection from past trials, habit and necessary connection. The equation is the tour guide’s illustration. |
| Sight · theater | [Treatise](https://www.gutenberg.org/cache/epub/4705/pg4705-images.html), I.iv.6 and the Appendix on personal identity. The tour guide adds a spectator to show how a comparison can mislead. |
| Time · stone | Camus, *The Myth of Sisyphus*, concluding essay on consciousness during the descent. See [Camus](https://plato.stanford.edu/entries/camus/) on revolt and scorn. |
| Time · café | Sartre, *Being and Nothingness*, I.2, the [waiter and bad faith](https://plato.stanford.edu/entries/sartre/). The customer’s insult and the badge are new examples. |
| Time · bells | [Husserl](https://plato.stanford.edu/entries/husserl/), discussion of retention, protention and recollection. The tour guide counts aloud to let the visitor compare retaining a just-heard sound with deliberately recalling it. |
| Dream · horse | [White Horse Dialogue](https://plato.stanford.edu/entries/school-names/), the request for a horse and the reply involving other colors. The stable is one way to challenge the argument. [Han Gan’s horse](https://www.metmuseum.org/art/collection/search/39901) is much later. |
| Dream · cook | [Zhuangzi, chapter 3](https://afe.easia.columbia.edu/ps/cup/zhuangzi_caring_for_life.pdf#page=2), Ding’s caution at a difficult place and the ruler’s lesson about caring for life. No claim about the illustration’s date. |
| Dream · bronze | [Zhuangzi, end of chapter 2](https://scholarworks.iu.edu/iuswrrest/api/core/bitstreams/5dc89a23-c6bf-4190-a1e4-6762dc5359cc/content#page=26), the distinction between butterfly and man and their transformation. |
| Athens · arches | [Vatican Museums, School of Athens](https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/stanze-di-raffaello/stanza-della-segnatura/scuola-di-atene.html). Compare [Aristotle’s years at the Academy](https://plato.stanford.edu/entries/aristotle/) and [Socrates’ death](https://plato.stanford.edu/entries/socrates/). |
| Athens · steps | [Aristotle, Physics VI.9](https://classics.mit.edu/Aristotle/physics.6.vi.html). The successive remaining halves and converging sum use the [modern formulation of the dichotomy, §3.1](https://plato.stanford.edu/entries/paradox-zeno/). |
| Athens · cup | [Plato, Apology](https://classics.mit.edu/Plato/apology.html), 29c–d and 37c–e. Socrates imagines a conditional offer and considers proposing exile. |
| Athens · shadow | [Republic VII](https://classics.mit.edu/Plato/republic.8.vii.html), 514a–517a and 519c–521b. The little horse belongs to the gallery illustration. |
| Meaning · snow | [The Brothers Karamazov](https://www.gutenberg.org/cache/epub/28054/pg28054-images.html), III.6 for Kramskoy’s painting, V.4 for Ivan’s ticket, the bargain and Alyosha’s reply. |
| Meaning · keys | [Klassik Stiftung Weimar](https://www.klassik-stiftung.de/en/home/digital/collection-highlights/friedrich-nietzsches-writing-ball/), NKg/00329 and typescript GSA 71/234. The [German record](https://www.klassik-stiftung.de/startseite/digital/sammlungshighlights/friedrich-nietzsches-schreibkugel/) prints the poem comparing Nietzsche and the machine. |
| Meaning · stone | [The Gay Science](https://www.gutenberg.org/cache/epub/52881/pg52881-images.html), §341, and [Nietzsche, §6.3](https://plato.stanford.edu/entries/nietzsche/) on competing readings. The tour guide supplies the shadow and the connection to Ivan. |

In *Erase the tape*, Ada tests the exception against Rose’s freedom to refuse. [Kant’s Groundwork](https://www.gutenberg.org/cache/epub/5682/pg5682-images.html), I–II, treats deceptive promises and respect for persons. Ada’s promise was sincere when made, so this is an extension. Julian weighs trust in the archive alongside the cost to individual singers. See [Mill’s Utilitarianism](https://www.gutenberg.org/cache/epub/11224/pg11224-images.html), II on veracity and V on justice and expectations.

In *Two violins*, the sequence of repairs adapts [Plutarch, Theseus 23](https://lexundria.com/plut_thes/23/prr). Reassembling the saved pieces adapts [Hobbes, De Corpore II.11](https://rintintin.colorado.edu/`vancecd/phil1020/Hobbes.pdf#page=1). Neither character speaks for those authors. The staircase and the daughter test whether resemblance, history and deciding what to give someone answer the same question.

## Recording counts

See [recording maintenance](museum-voice-production.md) for file locations and checks.

| Material | Recordings | Captions | Seconds |
| --- | ---: | ---: | ---: |
| Six tours, answers and plays | 122 | 496 | 1,757.57 |
| Room observations | 84 | 168 | 591.32 |
| All branches combined | 206 | 664 | 2,348.89 |
