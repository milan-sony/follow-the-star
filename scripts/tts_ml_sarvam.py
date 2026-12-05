"""
Generate the narration clips (Malayalam and English) with Sarvam AI's Bulbul v3 voice.
Runs offline on a developer machine only; the website just plays the saved MP3 files and never
calls Sarvam. Needs SARVAM_API_KEY in .env.local (never commit it).

    npx tsx scripts/export-ml-script.ts
    .venv-tts/Scripts/python scripts/tts_ml_sarvam.py --samples            # a few test lines in several voices
    .venv-tts/Scripts/python scripts/tts_ml_sarvam.py --speaker varun              # Malayalam (only new/changed clips)
    .venv-tts/Scripts/python scripts/tts_ml_sarvam.py --speaker varun --lang en    # English

Cost: Sarvam bills per character (about 13,400 characters for the whole script). Re-runs only
send sentences whose text changed or that were made with a different voice/settings.
Writes public/audio/<lang>/<hash>.mp3 + manifest.json; progress in scripts/.tts/sarvam-done-<lang>.json.
"""
import base64
import hashlib
import io
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from datetime import date

import numpy as np
import scipy.io.wavfile as wavfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ml_text import fnv1a, speak_numbers, trim_and_normalise  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FFMPEG = os.path.join(ROOT, "node_modules", "ffmpeg-static", "ffmpeg.exe" if os.name == "nt" else "ffmpeg")
API = "https://api.sarvam.ai/text-to-speech"
MODEL = "bulbul:v3"


def api_key() -> str:
    key = os.environ.get("SARVAM_API_KEY", "")
    env = os.path.join(ROOT, ".env.local")
    if not key and os.path.exists(env):
        for line in open(env, encoding="utf-8"):
            if line.startswith("SARVAM_API_KEY="):
                key = line.split("=", 1)[1].strip().strip('"').strip("'")
    if not key:
        sys.exit("SARVAM_API_KEY is not set (.env.local)")
    return key


def for_sarvam(text: str) -> str:
    """Numbers as Malayalam words (verse references), old dot-reph → chillu; keep punctuation for natural phrasing."""
    t = speak_numbers(text.replace("ൎ", "ർ"))
    for ch in "“”‘’\"'()[]":
        t = t.replace(ch, "")
    t = t.replace("—", ", ").replace("–", ", ")
    t = " ".join(t.split()).replace(" ,", ",")
    # headings have no full stop; without one the voice sometimes slurs the end or adds a stray sound
    return t if not t or t[-1] in ".?!।," else t + "."


def for_sarvam_en(text: str) -> str:
    """English: "Luke 2, verse 10–11" → "Luke 2, verses 10 to 11"; quotes/brackets dropped, dashes become pauses."""
    t = re.sub(r"\bverse (\d+)\s*[–-]\s*(\d+)", r"verses \1 to \2", text)
    for ch in "“”\"()[]":
        t = t.replace(ch, "")
    t = t.replace("—", ", ").replace("–", ", ")
    t = " ".join(t.split()).replace(" ,", ",")
    return t if not t or t[-1] in ".?!," else t + "."


def synth(key: str, text: str, speaker: str, pace: float, temperature: float, language: str = "ml-IN") -> tuple[np.ndarray, int]:
    body = json.dumps(
        {
            "text": text,
            "language_code": language,
            "model": MODEL,
            "speaker": speaker,
            "pace": pace,
            "temperature": temperature,
            "speech_sample_rate": 24000,
        }
    ).encode("utf-8")
    for attempt in range(6):
        req = urllib.request.Request(API, data=body, method="POST", headers={"api-subscription-key": key, "content-type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                data = json.load(r)
            wav_bytes = base64.b64decode("".join(data["audios"]))
            sr, wav = wavfile.read(io.BytesIO(wav_bytes))
            wav = wav.astype(np.float32)
            if wav.ndim > 1:
                wav = wav.mean(axis=1)
            if np.max(np.abs(wav)) > 1.5:  # int16 PCM
                wav /= 32768.0
            return wav, sr
        except urllib.error.HTTPError as e:
            msg = e.read().decode("utf-8", "replace")[:300]
            if e.code in (429, 500, 502, 503, 504) and attempt < 5:
                time.sleep(2 * (attempt + 1))
                continue
            sys.exit(f"Sarvam API error {e.code}: {msg}")
        except (urllib.error.URLError, TimeoutError) as e:
            if attempt < 5:
                time.sleep(2 * (attempt + 1))
                continue
            sys.exit(f"network error: {e}")
    sys.exit("giving up after retries")


def save_mp3(wav: np.ndarray, sr: int, path: str):
    wav = trim_and_normalise(wav, sr)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f:
        tmp = f.name
    wavfile.write(tmp, sr, (wav * 32767).astype(np.int16))
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", tmp, "-ac", "1", "-ar", "24000", "-codec:a", "libmp3lame", "-b:a", "64k", path], check=True)
    os.remove(tmp)


def arg(name: str, default: str) -> str:
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def main():
    if not os.path.exists(FFMPEG):
        sys.exit(f"ffmpeg not found at {FFMPEG}")
    key = api_key()
    lang = arg("--lang", "ml")
    if lang not in ("ml", "en"):
        sys.exit("--lang must be ml or en")
    language = {"ml": "ml-IN", "en": "en-IN"}[lang]
    prep = for_sarvam if lang == "ml" else for_sarvam_en
    tts_dir = os.path.join(ROOT, "scripts", ".tts")
    SEGMENTS = os.path.join(tts_dir, f"{lang}-segments.json")
    DONE = os.path.join(tts_dir, f"sarvam-done-{lang}.json")
    OUT = os.path.join(ROOT, "public", "audio", lang)
    legacy = os.path.join(tts_dir, "sarvam-done.json")  # before English existed, Malayalam used this name
    if lang == "ml" and os.path.exists(legacy) and not os.path.exists(DONE):
        os.replace(legacy, DONE)
    segs = json.load(open(SEGMENTS, encoding="utf-8"))
    pace = float(arg("--pace", "0.95"))
    temperature = float(arg("--temperature", "0.5"))

    if "--samples" in sys.argv:
        out = arg("--out", os.path.join(ROOT, "voice-samples"))
        os.makedirs(out, exist_ok=True)
        speakers = arg("--speakers", "kavitha,roopa,gokul,vijay").split(",")
        # a heading, a story sentence and a verse with its reference
        picks = [segs[0], next(s for s in segs if len(s["text"]) > 60), next(s for s in segs if any(c.isdigit() for c in s["text"]))]
        chars = 0
        for sp in speakers:
            for n, s in enumerate(picks, 1):
                wav, sr = synth(key, for_sarvam(s["text"]), sp, pace, temperature)
                save_mp3(wav, sr, os.path.join(out, f"{sp}-{n}.mp3"))
                chars += len(s["text"])
            print(f"{sp}: 3 samples", flush=True)
        with open(os.path.join(out, "samples.txt"), "w", encoding="utf-8") as f:
            for n, s in enumerate(picks, 1):
                f.write(f"{n}: {s['text']}\n")
        print(f"done: samples in {out} (about {chars} characters billed)")
        return

    speaker = arg("--speaker", "")
    if not speaker:
        sys.exit("choose a voice: --speaker <name>")
    settings = f"{MODEL}:{speaker}:{pace}:{temperature}"
    done = json.load(open(DONE, encoding="utf-8")) if os.path.exists(DONE) else {}
    os.makedirs(OUT, exist_ok=True)
    clips, chars, made = {}, 0, 0
    for n, s in enumerate(segs, 1):
        h, text = s["hash"], s["text"]
        assert fnv1a(text) == h, f"hash mismatch for {text[:30]}"
        mp3 = os.path.join(OUT, f"{h}.mp3")
        clips[h] = f"{h}.mp3"
        if done.get(h) == settings and os.path.exists(mp3):
            continue
        wav, sr = synth(key, prep(text), speaker, pace, temperature, language)
        save_mp3(wav, sr, mp3)
        done[h] = settings
        chars += len(text)
        made += 1
        json.dump(done, open(DONE, "w", encoding="utf-8"), indent=0)  # resumable
        print(f"[{n}/{len(segs)}] {h} {len(wav) / sr:.1f}s", flush=True)

    for f in os.listdir(OUT):
        if f.endswith(".mp3") and f not in clips.values():
            os.remove(os.path.join(OUT, f))
    done = {h: v for h, v in done.items() if h in clips}
    json.dump(done, open(DONE, "w", encoding="utf-8"), indent=0)
    manifest = {
        "voice": f"Sarvam AI Bulbul v3, speaker {speaker} ({language})",
        "license": "Generated with Sarvam AI; see ASSET_REGISTER.md for the usage terms",
        "generated": date.today().isoformat(),
        # a fingerprint of every clip's audio: changes whenever any clip is re-recorded or replaced, and the
        # site adds it to clip URLs so browsers never play a cached old recording with the same file name
        "version": hashlib.sha1(b"".join(open(os.path.join(OUT, f), "rb").read() for f in sorted(clips.values()))).hexdigest()[:10],
        "clips": clips,
    }
    json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(f"done: {len(clips)} clips, {made} generated now (about {chars} characters billed)")


if __name__ == "__main__":
    main()
