"""Check the assembled visits and optionally transcribe them locally, without playback."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from difflib import SequenceMatcher
import hashlib
from pathlib import Path
import re
import subprocess
import unicodedata

import numpy as np
import soundfile as sf

from prepareMuseumLongVisitAudio import AUDIO, RATE, TEXT, WORK, plans, read, studio


def words(s):
    base = unicodedata.normalize("NFD", s.casefold().replace("’", "").replace("'", ""))
    return re.findall(r"\w+", "".join(c for c in base if not unicodedata.combining(c)))


def compare(keys):
    """Recognize complete recordings including pauses, grouping short replies."""
    files = [Path("raw") / (k+".mp3") for k in keys]
    records = [read((WORK / f).with_suffix(".json")) for f in files]
    for f, meta in zip(files, records):
        assert meta["hash"] == hashlib.sha256((WORK / f).read_bytes()).hexdigest()
    batch = len(files) > 1
    key = keys[0]+"-to-"+keys[-1] if batch else keys[0]
    signature = "".join(meta["hash"] for meta in records)
    digest = hashlib.sha256(signature.encode()).hexdigest() if batch else signature
    out = Path("asr") / (key+"-"+digest[:12]+".txt")
    if not (WORK / out).exists():
        source = ["-i", files[0].as_posix()]
        samples = None
        if batch:
            source = ["-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "pipe:0"]
            samples = b"".join(sf.read(WORK / f, dtype="float32")[0].tobytes() for f in files)
        temporary = out.with_suffix(".part")
        temporary_path = WORK / temporary
        temporary_path.unlink(missing_ok=True)
        af = ("whisper=model=../../artifacts/dec14-voice/whisper.bin:language=en:use_gpu=false:"
              "queue=300:destination="+temporary.as_posix()+":format=text")
        subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", "-loglevel", "error", "-threads", "1",
                        "-filter_threads", "2", *source, "-af", af, "-f", "null", "-"],
                       input=samples, cwd=WORK, check=True)
        assert temporary_path.stat().st_size > 0
        temporary_path.replace(WORK / out)
    raw = (WORK / out).read_text(encoding="utf8")
    planned = words(" ".join(c["text"] for record in records for c in record["cues"]))
    heard = words(raw)
    changes = [(" ".join(planned[i:j]), " ".join(heard[k:l]))
               for tag, i, j, k, l in SequenceMatcher(a=planned, b=heard, autojunk=False).get_opcodes()
               if tag != "equal"]
    print("ASR", key, len(planned), " ".join(f"{a!r}→{b!r}" for a, b in changes), flush=True)
    return len(planned), sum(max(len(a.split()), len(b.split())) for a, b in changes)


def inspect(key, rows, score):
    f = AUDIO / (key+".mp3")
    meta = read(WORK / "raw" / (key+".json"))
    assert meta["id"] == key and meta["hash"] == hashlib.sha256(f.read_bytes()).hexdigest(), key
    for name, value in score[key].items():
        if name == "cues":
            for a, b in zip(meta[name], value, strict=True):
                assert a["text"] == b["text"] and abs(a["at"]-b["at"]) < .211, (key, a, b)
        else:
            assert value == meta[name], (key, name)
    expected = [(row["actor"], w) for row in rows if "text" in row for w in row["text"].split()]
    phrases = [(q["actor"], w) for q in meta["phrases"] for w in q["text"].split()]
    assert phrases == expected, key
    heard, cps = [], []
    turns = {change["at"]: change["actor"] for change in meta["speakers"]}
    assert set(turns) <= {c["at"] for c in meta["cues"]}, key
    labels, directions = score[key]["cues"], meta["directions"]
    assert [d["text"] for d in directions] == [r["direction"] for r in rows if "direction" in r], key
    actor = None
    for c, nxt in zip(labels, labels[1:]+[{"at":meta["duration"]}]):
        if c["at"] in turns:
            actor = turns[c["at"]]
            assert meta["mouth"][int(c["at"]*20)] == "0", key
        heard.extend((actor, w) for w in c["text"].split())
        start = c["at"]
        if not start and directions and not directions[0]["at"]:
            start = directions[0]["end"]
        assert start < nxt["at"] and len(c["text"]) <= 72, (key, c)
        cps.append(len(c["text"])/(nxt["at"]-start))
        if cps[-1] > 18.2:
            print("Check caption", key, round(cps[-1], 2), c)
    assert heard == expected, key
    wave, rate = sf.read(f)
    assert rate == RATE and wave.ndim == 1 and abs(len(wave)/rate-meta["duration"]) < .0006, key
    assert meta["mouth"] == studio.mouth_frames(wave), key
    assert meta["mouth"][0] == meta["mouth"][-1] == "0", key
    assert -24 < meta["lufs"] < -20 and meta["peak"] < -3, key
    for m in directions:
        a, b = m["at"], m["end"]
        assert 0 <= a < b <= meta["duration"], (key, m)
        assert np.max(np.abs(wave[round((a+.02)*rate):round((b-.02)*rate)])) < .005, (key, m)
        assert all(abs(p["start"]-b) < .001 or p["start"] >= b or p["stop"] <= a
                   for p in meta["phrases"]), (key, m)
    if key == "giants-09":
        for p, t in zip(meta["phrases"][:3], [.1, 6.26, 15.95]):
            assert abs(p["start"]-t) <= .025, p
    return len(expected), max(cps)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tour", choices=TEXT)
    parser.add_argument("--keys", nargs="+")
    parser.add_argument("--workers", type=int, default=3)
    parser.add_argument("--asr", action="store_true")
    args = parser.parse_args()
    chunks = plans(args.tour)
    keys = args.keys or list(chunks)
    if args.asr:
        (WORK / "asr").mkdir(exist_ok=True)
        size = {"answers": 4, "pickups": 7}.get(args.tour, 1)
        batches = [keys[i:i+size] for i in range(0, len(keys), size)]
        with ThreadPoolExecutor(max_workers=args.workers) as pool:
            metrics = list(pool.map(compare, batches))
        print(len(keys), "recordings (words, differing tokens)", [sum(v) for v in zip(*metrics)])
    else:
        score = read(WORK / "score.json")
        metrics = [inspect(key, chunks[key], score) for key in keys]
        print(len(keys), "recordings,", sum(n for n, _ in metrics), "spoken words,",
              round(max(c for _, c in metrics), 2), "peak caption characters/s")
        print(sum(len(score[key]["cues"]) for key in keys), "captions,",
              sum(len(score[key]["directions"]) for key in keys), "directions,",
              round(sum(score[key]["duration"] for key in keys), 3), "encoded seconds")
        print("LUFS", min(score[key]["lufs"] for key in keys), max(score[key]["lufs"] for key in keys),
              "dBTP", max(score[key]["peak"] for key in keys))


if __name__ == "__main__":
    main()
