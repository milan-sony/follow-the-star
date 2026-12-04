/**
 * Narration: a queue of short segments (heading, sentences, verses) with real pauses between
 * them, so the heading and the paragraphs never run together.
 *
 * Each segment plays a pre-recorded clip when one is available (Malayalam ships as audio files,
 * because many computers have no Malayalam voice); otherwise the browser's own speech voice
 * reads it. A transcript is always on screen. Short utterances also avoid Chrome cutting off
 * long ones after ~15 s.
 */
import { audio } from "./engine";

export { PAUSE, sentences } from "./script";

export type NarrationLang = "en" | "ml";

export interface Segment {
  /** what is spoken */
  text: string;
  /** silence after this segment, in ms */
  pause: number;
  /** id of the on-screen block being read (for highlighting) */
  block?: string;
  /** sentence index inside the block (-1 = whole block) */
  sentence?: number;
  /** pre-recorded clip for this segment; played instead of the browser voice when present */
  src?: string;
}

export interface NarrationState {
  speaking: boolean;
  block: string | null;
  sentence: number;
}

const IDLE: NarrationState = { speaking: false, block: null, sentence: -1 };
/** how many upcoming clips to download while the current one plays */
const PRELOAD_AHEAD = 3;

type Listener = (s: NarrationState) => void;

class Narrator {
  private listeners = new Set<Listener>();
  private run = 0;
  private timer: number | null = null;
  private clip: HTMLAudioElement | null = null;
  private state: NarrationState = IDLE;
  private preloaded = new Map<string, HTMLAudioElement>();
  volume = 0.9;
  voiceURI: string | null = null;

  /** Browser speech synthesis exists. */
  get supported() {
    return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  }

  /** Voices for a language ("en" → en-*, "ml" → ml-*). */
  voices(lang: NarrationLang = "en"): SpeechSynthesisVoice[] {
    if (!this.supported) return [];
    return window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith(lang));
  }

  /** Whether this computer has a speech voice for the language (voices can load late). */
  hasVoice(lang: NarrationLang) {
    return this.voices(lang).length > 0;
  }

  private pickVoice(lang: NarrationLang): SpeechSynthesisVoice | undefined {
    const vs = this.voices(lang);
    if (lang === "ml") return vs.find((v) => /google|online|natural/i.test(v.name)) ?? vs[0];
    if (this.voiceURI) {
      const v = vs.find((x) => x.voiceURI === this.voiceURI);
      if (v) return v;
    }
    const prefer = [/Google UK English Female/i, /Microsoft (Libby|Sonia|Hazel|Aria|Jenny)/i, /Samantha|Serena|Kate|Daniel/i, /en-GB/i, /en-US/i];
    for (const re of prefer) {
      const v = vs.find((x) => re.test(x.name) || re.test(x.lang));
      if (v) return v;
    }
    return vs[0];
  }

  /** Speak a single line (used by the settings "Test" button). */
  speak(text: string, lang: NarrationLang = "en") {
    this.speakSequence([{ text, pause: 0 }], lang);
  }

  /** Start downloading a clip so it can start the moment its turn comes. */
  private preload(src: string): HTMLAudioElement {
    let el = this.preloaded.get(src);
    if (!el) {
      el = new Audio();
      el.preload = "auto";
      el.src = src;
      el.load();
      this.preloaded.set(src, el);
      if (this.preloaded.size > 24) this.preloaded.delete(this.preloaded.keys().next().value!);
    }
    return el;
  }

  /**
   * Play segments one after another with the given pauses. The highlight moves only when a
   * segment actually starts sounding (clip "playing" / speech "start"), so the text on screen
   * and the voice stay together even when a clip is still downloading.
   */
  speakSequence(segments: Segment[], lang: NarrationLang = "en") {
    this.stop();
    const id = ++this.run;
    const queue = segments.filter((s) => s.text.trim());
    const voice = this.pickVoice(lang);
    const canSpeak = this.supported && this.hasVoice(lang);
    audio.duck(true);
    queue.slice(0, PRELOAD_AHEAD + 1).forEach((q) => q.src && this.preload(q.src));

    const next = () => {
      if (id !== this.run) return;
      const seg = queue.shift();
      if (!seg) {
        this.finish(id);
        return;
      }
      queue.slice(0, PRELOAD_AHEAD).forEach((q) => q.src && this.preload(q.src));
      const show = () => id === this.run && this.set({ speaking: true, block: seg.block ?? null, sentence: seg.sentence ?? -1 });
      const after = (delay = seg.pause) => {
        if (id !== this.run) return;
        this.timer = window.setTimeout(next, delay);
      };
      const speakIt = () => {
        if (id !== this.run) return;
        if (!canSpeak) {
          show();
          return after(600);
        }
        const u = new SpeechSynthesisUtterance(seg.text);
        if (voice) u.voice = voice;
        u.lang = voice?.lang ?? (lang === "ml" ? "ml-IN" : "en-GB");
        u.rate = lang === "ml" ? 0.9 : 0.92;
        u.volume = this.volume;
        u.onstart = show;
        u.onend = () => after();
        u.onerror = (e) => {
          // "interrupted"/"canceled" come from stop(); anything else: move on
          if (e.error === "interrupted" || e.error === "canceled") return;
          after(100);
        };
        window.speechSynthesis.speak(u);
      };
      if (seg.src) {
        const el = this.preload(seg.src);
        this.preloaded.delete(seg.src);
        el.currentTime = 0;
        el.volume = Math.min(1, Math.max(0, this.volume));
        el.onplaying = show;
        el.onended = () => after();
        el.onerror = speakIt;
        this.clip = el;
        el.play().catch(speakIt);
      } else speakIt();
    };

    this.set({ speaking: true, block: null, sentence: -1 });
    next();
  }

  private finish(id: number) {
    if (id !== this.run) return;
    audio.duck(false);
    this.set(IDLE);
  }

  stop() {
    this.run++;
    if (this.timer) window.clearTimeout(this.timer);
    this.timer = null;
    if (this.clip) {
      this.clip.onended = this.clip.onerror = this.clip.onplaying = null;
      this.clip.pause();
      this.clip = null;
    }
    if (this.supported && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.cancel();
    if (this.state.speaking) {
      audio.duck(false);
      this.set(IDLE);
    }
  }

  get speaking() {
    return this.state.speaking;
  }

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    fn(this.state);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private set(s: NarrationState) {
    this.state = s;
    this.listeners.forEach((l) => l(s));
  }
}

export const narrator = new Narrator();
