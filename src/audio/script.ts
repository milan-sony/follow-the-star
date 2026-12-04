/**
 * Builds the spoken script for a story panel: heading → pause → paragraphs sentence by
 * sentence → each verse with its reference → tradition note. Shared by the in-browser
 * narrator AND the offline Malayalam audio generator (scripts/), so pre-recorded clips line
 * up 1:1 with what is on screen. Pure: no browser APIs.
 */
export interface ScriptSegment {
  text: string;
  /** silence after this segment, in ms */
  pause: number;
  /** on-screen block being read, for highlighting */
  block: string;
  /** index of the sentence inside the block (-1 = the whole block, e.g. a verse reference) */
  sentence: number;
}

export interface ScriptInput {
  title: string;
  narration: string[];
  verses: { key: string; text: string; ref: string }[];
  tradition?: string;
}

/** Pauses (ms). */
export const PAUSE = { afterHeading: 1100, sentence: 320, paragraph: 750, beforeVerse: 900, afterVerse: 800 };

/** Split a paragraph into sentences (English and Malayalam punctuation), keeping the end mark. */
const SENTENCE = /[^.!?।]+[.!?।]+["”’')]*|[^.!?।]+$/g;

export function sentences(text: string): string[] {
  return sentenceSpans(text).map((sp) => sp.sentence);
}

/**
 * The same split as `sentences`, but as consecutive slices of the original string (each slice
 * keeps its trailing space), so joining every `display` gives back the text exactly. Used to
 * highlight the sentence being read without altering what is shown (Scripture especially).
 */
export function sentenceSpans(text: string): { sentence: string; display: string }[] {
  const found: { start: number; sentence: string }[] = [];
  for (const m of text.matchAll(SENTENCE)) {
    const sentence = m[0].trim();
    if (sentence) found.push({ start: m.index, sentence });
  }
  if (!found.length) return text.trim() ? [{ sentence: text.trim(), display: text }] : [];
  return found.map((f, i) => ({ sentence: f.sentence, display: text.slice(i === 0 ? 0 : f.start, i + 1 < found.length ? found[i + 1].start : text.length) }));
}

/** How a reference is read aloud: "Luke 2:10-11" → "Luke 2, verse 10-11". */
export function spokenRef(ref: string, lang: "en" | "ml") {
  return lang === "ml" ? ref.replace(/(\d+):(\d+)/, "$1, $2") : ref.replace(/(\d+):(\d+)/, "$1, verse $2");
}

export function buildScript(s: ScriptInput, lang: "en" | "ml"): ScriptSegment[] {
  const out: ScriptSegment[] = [{ text: s.title, pause: PAUSE.afterHeading, block: "title", sentence: -1 }];
  s.narration.forEach((p, i) => {
    const ss = sentences(p);
    const last = i === s.narration.length - 1;
    ss.forEach((text, j) => out.push({ text, pause: j < ss.length - 1 ? PAUSE.sentence : last ? PAUSE.beforeVerse : PAUSE.paragraph, block: `p${i}`, sentence: j }));
  });
  for (const v of s.verses) {
    sentences(v.text).forEach((text, j) => out.push({ text, pause: PAUSE.sentence, block: `v-${v.key}`, sentence: j }));
    out.push({ text: spokenRef(v.ref, lang), pause: PAUSE.afterVerse, block: `v-${v.key}`, sentence: -1 });
  }
  if (s.tradition) sentences(s.tradition).forEach((text, j) => out.push({ text, pause: PAUSE.sentence, block: "tradition", sentence: j }));
  return out.filter((x) => x.text.trim());
}

/** FNV-1a 32-bit hash of a segment's text (same algorithm in scripts/tts_ml.py) — detects stale audio. */
export function textHash(text: string): string {
  let h = 0x811c9dc5;
  const bytes = new TextEncoder().encode(text);
  for (const b of bytes) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}
