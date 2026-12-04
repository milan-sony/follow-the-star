"""Shared helpers for the Malayalam narration generators (tts_ml.py, tts_ml_sarvam.py)."""
import re

import numpy as np


def fnv1a(text: str) -> str:
    h = 0x811C9DC5
    for b in text.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


UNITS = ["", "ഒന്ന്", "രണ്ട്", "മൂന്ന്", "നാല്", "അഞ്ച്", "ആറ്", "ഏഴ്", "എട്ട്", "ഒമ്പത്"]
TEENS = ["പത്ത്", "പതിനൊന്ന്", "പന്ത്രണ്ട്", "പതിമൂന്ന്", "പതിനാല്", "പതിനഞ്ച്", "പതിനാറ്", "പതിനേഴ്", "പതിനെട്ട്", "പത്തൊമ്പത്"]
TENS = {2: ("ഇരുപത്", "ഇരുപത്തി"), 3: ("മുപ്പത്", "മുപ്പത്തി"), 4: ("നാല്പത്", "നാല്പത്തി"), 5: ("അമ്പത്", "അമ്പത്തി"),
        6: ("അറുപത്", "അറുപത്തി"), 7: ("എഴുപത്", "എഴുപത്തി"), 8: ("എൺപത്", "എൺപത്തി"), 9: ("തൊണ്ണൂറ്", "തൊണ്ണൂറ്റി")}
# vowel-initial units take a "y" glide after a tens prefix: ഇരുപത്തി + ഒന്ന് → ഇരുപത്തിയൊന്ന്
GLIDE = {"ഒ": "യൊ", "അ": "യ", "ആ": "യാ", "ഏ": "യേ", "എ": "യെ"}


def ml_number(n: int) -> str:
    """Malayalam words for 0–99 (the MMS model has no glyphs for some digits)."""
    if n == 0:
        return "പൂജ്യം"
    if n < 10:
        return UNITS[n]
    if n < 20:
        return TEENS[n - 10]
    if n < 100:
        whole, prefix = TENS[n // 10]
        u = UNITS[n % 10]
        if not u:
            return whole
        return prefix + (GLIDE[u[0]] + u[1:] if u[0] in GLIDE else u)
    return " ".join(UNITS[int(d)] or "പൂജ്യം" for d in str(n))


def speak_numbers(t: str) -> str:
    # "1:3-ൽ" (chapter:verse with locative) → "ഒന്നാം അദ്ധ്യായം മൂന്നാം വാക്യത്തിൽ"
    t = re.sub(r"(\d+):(\d+)-ൽ", lambda m: f"{ml_number(int(m[1]))}, {ml_number(int(m[2]))} എന്ന ഭാഗത്ത്", t)
    # verse ranges "26-27" → "26 മുതൽ 27 വരെ"
    t = re.sub(r"(\d+)\s*[-–]\s*(\d+)", lambda m: f"{ml_number(int(m[1]))} മുതൽ {ml_number(int(m[2]))} വരെ", t)
    t = re.sub(r"(\d+):(\d+)", lambda m: f"{ml_number(int(m[1]))}, {ml_number(int(m[2]))}", t)
    return re.sub(r"\d+", lambda m: ml_number(int(m[0])), t)


def for_speech(text: str) -> str:
    """The 1910 Bible uses the old dot-reph (U+0D4E); the voice model knows the modern chillu rr (U+0D7C)."""
    t = speak_numbers(text.replace("ൎ", "ർ"))
    # quotes/dashes are not spoken
    for ch in "“”‘’\"'—–()[]":
        t = t.replace(ch, " ")
    return " ".join(t.split())


def trim_and_normalise(wav: np.ndarray, sr: int) -> np.ndarray:
    thr = 0.01 * np.max(np.abs(wav))
    idx = np.where(np.abs(wav) > thr)[0]
    if len(idx):
        pad = int(0.06 * sr)
        wav = wav[max(0, idx[0] - pad) : min(len(wav), idx[-1] + pad)]
    peak = np.max(np.abs(wav)) or 1.0
    wav = wav / peak * 0.89  # about -1 dBFS
    fade = int(0.012 * sr)  # tiny fades: no clicks at clip edges
    if len(wav) > 2 * fade:
        ramp = np.linspace(0, 1, fade)
        wav[:fade] *= ramp
        wav[-fade:] *= ramp[::-1]
    return wav
