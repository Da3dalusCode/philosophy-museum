"""Make local recording candidates. See docs/museum-docent-voice.md for the take format.

This optional studio tool has no network or playback step. Run in a scratch
directory containing the two model files, separately from the website build.
"""

import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

from kokoro_onnx import Kokoro
from kokoro_onnx.tokenizer import Tokenizer
import numpy as np
import onnxruntime as ort
import soundfile as sf


RATE = 24000
MODELS = {
    "kokoro-v1.0.onnx": "7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5",
    "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}

# English stage pronunciations. Leave names in the displayed captions intact.
NAMES = {
    "Berkeley": "bˈɑːɹkli", "Hume": "hjˈuːm", "Camus": "kæmˈuː",
    "Sisyphus": "sˈɪsɪfəs", "Sartre": "sˈɑːɹtɹə", "Husserl": "hˈʊsɜːɹl",
    "Gongsun Long": "ɡˌoʊŋ swən lˈoʊŋ", "Zhuangzi": "ʤwˈɑːŋ dzə",
    "Ivan": "iːvˈɑːn", "Alyosha": "əljˈoʊʃə", "Dostoevsky": "dˌɔːstəjˈɛfski",
    "Karamazov": "kˌɑːɹəmˈɑːzɑːv", "Nietzsche": "nˈiːtʃə",
    "Plato": "plˈeɪtoʊ", "Raphael": "ɹˈæfiəl", "Aristotle": "ˈæɹɪstɑːtəl",
    "Diogenes": "daɪˈɑːdʒəniːz", "Oinoanda": "ˌɔɪnoʊˈændə",
    "Pyrrho": "pˈɪɹoʊ", "Augustine": "ˈɔːɡəstɪn", "Porphyry": "pˈɔːɹfəɹi",
    "Vedānta": "veɪdˈɑːntə", "Śaṅkara": "ʃˈʌŋkəɹə", "Rāmānuja": "ɹɑːmˈɑːnʊdʒə",
    "Patañjali": "pətˈʌndʒəli", "Nyāya": "njˈɑːjə", "Sūtras": "sˈuːtɹəz",
    "Sāmaveda": "sˌɑːməvˈeɪdə", "Sarnath": "sˈɑːɹnɑːt", "Brahman": "bɹˈʌhmən",
}

# A guided conversation is one recording with a shared caption and mouth
# clock. Optional fourth field of a phrase: 0 tour guide, 1 Jon, 2 Kit.
WITNESS_VOICES = ("af_heart", "am_michael", "bf_emma")


def studio():
    for name, expected in MODELS.items():
        with Path(name).open("rb") as source:
            digest = hashlib.file_digest(source, "sha256").hexdigest()
        if digest != expected:
            raise ValueError(f"Unexpected model file {name}. Check release and checksum.")
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    session = ort.InferenceSession("kokoro-v1.0.onnx", options, providers=["CPUExecutionProvider"])
    return Kokoro.from_session(session, "voices-v1.0.bin"), Tokenizer()


def speak(model, tokenizer, voice, line, speed=.85):
    line = line.replace("|", " ").replace("’", "'").replace("“", "").replace("”", "")
    language = "en-gb" if voice.startswith("b") else "en-us"
    phones = tokenizer.phonemize(line, lang=language)
    for name, reading in NAMES.items():
        if name in line:
            default = tokenizer.phonemize(name, lang=language)
            if default not in phones:
                raise ValueError(f"Check pronunciation of {name} in {line}")
            phones = phones.replace(default, reading)
    phones = phones.replace("nˈiːtʃəᵻz", "nˈiːtʃəz")
    if tokenizer.known(phones) != phones:
        raise ValueError(f"Check symbols in {phones}")
    audio, rate = model.create(phones, voice, speed=speed, lang=language, is_phonemes=True, trim=False)
    if rate != RATE:
        raise ValueError(f"Unexpected rate {rate}")
    wave = np.asarray(audio, dtype=np.float64)
    activity = np.flatnonzero(np.abs(wave) > .0025)
    wave = wave[max(0, activity[0]-round(.064*RATE)):activity[-1]+round(.077*RATE)]
    taper = np.linspace(0, 1, round(.018*RATE))
    wave[:len(taper)] *= taper
    wave[-len(taper):] *= taper[::-1]
    level = 20*np.log10(np.sqrt(np.mean(wave**2)))
    return wave * 10**(np.clip(.65*(-21.5-level), -2.5, 2.5)/20)


def rms(wave, block):
    padded = np.pad(wave, (0, (-len(wave)) % block))
    return np.sqrt(np.mean(padded.reshape(-1, block)**2, axis=1))


def mouth_frames(wave):
    strength = rms(wave, RATE//20)
    gate = .0075**.7
    opening = np.clip((strength**.7-gate)/(.14**.7-gate), 0, 1)
    opening = .68*opening + .32*np.append(opening[1:], 0)
    return "".join(format(round(x*15), "x") for x in opening)


def assemble(model, tokenizer, voice, lead, takes):
    offset = round(lead*RATE)
    pieces = []
    cues = []
    dialogue = any(len(phrase) == 4 for phrase in takes)
    previous = None
    for text, gap, *direction in takes:
        speed = direction[0] if direction else .85
        actor = direction[1] if len(direction) > 1 else 0
        if len(direction) > 2 or type(actor) is not int or actor not in range(len(WITNESS_VOICES)):
            raise ValueError(f"Check the direction for {text}")
        wave = speak(model, tokenizer, WITNESS_VOICES[actor] if dialogue else voice, text, speed)
        start = offset/RATE
        head, divider, tail = text.partition("|")
        print(f"{start:5.2f} to {start+len(wave)/RATE:5.2f}  {text}")
        cues.append({"at": start-.09 if cues else 0, "text": head})
        if dialogue and actor != previous:
            cues[-1]["actor"] = actor
            previous = actor
        if divider:
            # Look near the specified caption break for a quiet 10 ms window.
            power = rms(wave, RATE//100)
            guess = len(wave)*len(head)/len(text)/RATE
            penalty = np.log10(np.maximum(.0005, power)) + 1.5*((np.arange(len(power))*.01-guess)/.38)**2
            cues.append({"at": start+np.argmin(penalty)*.01-.04, "text": tail})
        pieces.append((offset, wave))
        offset += len(wave)
        if isinstance(gap, dict):
            deadline = round(gap["until"]*RATE)
            if deadline-offset < .12*RATE:
                raise ValueError(f"Next cue at {gap['until']} s is too close to {text}")
            offset = deadline
        else:
            offset += round(gap*RATE)
    track = np.zeros(offset)
    for where, wave in pieces:
        track[where:where+len(wave)] = wave
    return track, cues


def ffmpeg(path, *args):
    return subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostdin", "-threads", "1", "-i", str(path), *args],
        check=True, capture_output=True,
    ).stderr.decode(errors="replace")


def meter(path):
    log = ffmpeg(path, "-af", "loudnorm=I=-22:LRA=8:TP=-3:print_format=json", "-f", "null", "-")
    report = json.loads(re.search(r'{[^{}]*"input_i"[^{}]*}', log)[0])
    return float(report["input_i"]), float(report["input_tp"])


def export(track, cues, path):
    with TemporaryDirectory(dir=path.parent) as work:
        source = Path(work)/"mix.wav"
        sf.write(source, track, RATE, subtype="FLOAT")
        gain = -21.6-meter(source)[0]
        filters = f"highpass=f=65:p=2,volume={gain}dB,alimiter=limit=0.6:attack=4:release=55:level=0:latency=1"
        ffmpeg(source, "-map_metadata", "-1", "-af", filters, "-ar", str(RATE), "-ac", "1",
               "-c:a", "libmp3lame", "-b:a", "80k", "-write_xing", "1", str(path))

    # Measure the encoded file. Some encoders retain 529 samples of priming.
    decoded, rate = sf.read(path)
    delta = len(decoded)-len(track)
    if rate != RATE or delta not in (0, 529):
        raise ValueError(f"Check encoder padding and rate for {path}")
    for cue in cues[1:]:
        cue["at"] = round(cue["at"]+delta/RATE, 3)
    turns = [{"at": cue["at"], "actor": cue.pop("actor")} for cue in cues if "actor" in cue]
    level, peak = meter(path)
    if not (-27 < level < -18 and peak < -1.5):
        raise ValueError(f"Check levels for {path} at {level} LUFS and {peak} dBTP")
    data = {
        "id": path.stem, "duration": round(len(decoded)/RATE, 3), "cues": cues,
        "mouth": mouth_frames(decoded), "lufs": level, "peak": peak,
        "hash": hashlib.sha256(path.read_bytes()).hexdigest(),
    }
    if turns:
        data["speakers"] = turns
    path.with_suffix(".json").write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    print(f"{path}  {data['duration']} s  {level} LUFS  {peak} dBTP")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("takes", type=Path, help="JSON object of recording ids to phrase lists")
    parser.add_argument("--id", help="Prepare just this recording")
    parser.add_argument("--voice", default="af_heart", choices=["af_heart", "af_bella", "am_michael", "bf_emma", "bm_george"])
    parser.add_argument("--lead", type=float, default=.15, help="Seconds of silence before the first phrase")
    parser.add_argument("--output", type=Path, default=Path("candidates"))
    args = parser.parse_args()
    plans = json.loads(args.takes.read_text(encoding="utf-8-sig"))
    if args.id:
        plans = {args.id: plans[args.id]}
    args.output.mkdir(parents=True, exist_ok=True)
    model, tokenizer = studio()
    for key, takes in plans.items():
        if not re.fullmatch("[a-z0-9-]+", key):
            raise ValueError(f"Invalid recording id {key}")
        path = args.output/(key+".mp3")
        if path.exists() or path.with_suffix(".json").exists():
            raise FileExistsError(f"Use a fresh output directory for {key}")
        track, cues = assemble(model, tokenizer, args.voice, args.lead, takes)
        export(track, cues, path)


if __name__ == "__main__":
    main()
