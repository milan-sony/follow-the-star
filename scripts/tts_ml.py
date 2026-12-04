"""
Generate Malayalam narration clips with Meta's MMS text-to-speech model (facebook/mms-tts-mal,
CC-BY-NC 4.0 — non-commercial use with attribution; see ASSET_REGISTER.md).

    npx tsx scripts/export-ml-script.ts
    .venv-tts/Scripts/python scripts/tts_ml.py            # only new/changed sentences
    .venv-tts/Scripts/python scripts/tts_ml.py --force    # regenerate everything

Writes public/audio/ml/<hash>.mp3 and public/audio/ml/manifest.json. <hash> is the FNV-1a hash
of the sentence text (same function as src/audio/script.ts textHash), so edited text never
plays a stale clip.
"""
import json
import os
import re
import subprocess
import sys
import tempfile
from datetime import date

import numpy as np
import scipy.io.wavfile as wavfile
import torch
from transformers import AutoTokenizer, VitsModel

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ml_text import fnv1a, for_speech, trim_and_normalise  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEGMENTS = os.path.join(ROOT, "scripts", ".tts", "ml-segments.json")
OUT = os.path.join(ROOT, "public", "audio", "ml")
FFMPEG = os.path.join(ROOT, "node_modules", "ffmpeg-static", "ffmpeg.exe" if os.name == "nt" else "ffmpeg")
MODEL = "facebook/mms-tts-mal"


def main():
    force = "--force" in sys.argv
    redo_digits = "--redo-digits" in sys.argv  # regenerate only sentences containing numbers
    if not os.path.exists(FFMPEG):
        sys.exit(f"ffmpeg not found at {FFMPEG} (npm i -D ffmpeg-static)")
    segs = json.load(open(SEGMENTS, encoding="utf-8"))
    os.makedirs(OUT, exist_ok=True)
    torch.set_num_threads(max(1, (os.cpu_count() or 2) - 1))
    tok = AutoTokenizer.from_pretrained(MODEL)
    model = VitsModel.from_pretrained(MODEL).eval()
    sr = model.config.sampling_rate
    vocab = set(tok.get_vocab().keys())
    torch.manual_seed(7)  # deterministic voice across runs

    clips, unknown = {}, set()
    for n, s in enumerate(segs, 1):
        h, text = s["hash"], s["text"]
        assert fnv1a(text) == h, f"hash mismatch for {text[:30]}"
        mp3 = os.path.join(OUT, f"{h}.mp3")
        clips[h] = f"{h}.mp3"
        if os.path.exists(mp3) and not force and not (redo_digits and re.search(r"\d", text)):
            continue
        spoken = for_speech(text)
        unknown |= {c for c in spoken if c not in vocab and c != " "}
        inputs = tok(spoken, return_tensors="pt")
        with torch.no_grad():
            wav = model(**inputs).waveform[0].numpy().astype(np.float32)
        wav = trim_and_normalise(wav, sr)
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f:
            tmp = f.name
        wavfile.write(tmp, sr, (wav * 32767).astype(np.int16))
        subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", tmp, "-ac", "1", "-ar", "22050", "-codec:a", "libmp3lame", "-b:a", "48k", mp3], check=True)
        os.remove(tmp)
        print(f"[{n}/{len(segs)}] {h} {len(wav) / sr:.1f}s", flush=True)

    # drop clips no longer referenced
    for f in os.listdir(OUT):
        if f.endswith(".mp3") and f not in clips.values():
            os.remove(os.path.join(OUT, f))
    manifest = {
        "voice": "Meta MMS-TTS Malayalam (facebook/mms-tts-mal)",
        "license": "CC-BY-NC 4.0 — non-commercial use, attribution required",
        "generated": date.today().isoformat(),
        "clips": clips,
    }
    json.dump(manifest, open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(f"done: {len(clips)} clips. characters the model does not know (dropped): {''.join(sorted(unknown)) or 'none'}")


if __name__ == "__main__":
    main()
