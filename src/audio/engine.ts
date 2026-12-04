/**
 * Procedural audio: every sound is synthesised with the Web Audio API, so there are no
 * audio files and no licensing questions. Music = an arrangement of "Silent Night"
 * (Franz Gruber, 1818 — public domain) and original generative pastoral pieces.
 *
 * The AudioContext is created only after a user gesture (browser autoplay rules).
 */

export type TrackId = "silent-night" | "pastorale" | "field" | "none";
export type AmbienceId = "village" | "field" | "stable" | "nazareth" | "none";
export type SfxId = "hover" | "click" | "open" | "close" | "success" | "found" | "wrong" | "whoosh" | "step" | "star" | "drop" | "reward";

interface Levels {
  master: number;
  music: number;
  sfx: number;
  muted: boolean;
  sfxOn: boolean;
}

const A4 = 440;
const NOTE: Record<string, number> = { C: -9, "C#": -8, Db: -8, D: -7, "D#": -6, Eb: -6, E: -5, F: -4, "F#": -3, Gb: -3, G: -2, "G#": -1, Ab: -1, A: 0, "A#": 1, Bb: 1, B: 2 };
export function freq(n: string): number {
  const m = /^([A-G][#b]?)(\d)$/.exec(n);
  if (!m) return 0;
  return A4 * Math.pow(2, (NOTE[m[1]] + (parseInt(m[2]) - 4) * 12) / 12);
}

/** Silent Night melody in C major, 6/8; durations in eighth notes. */
const SILENT_NIGHT: [string, number][] = [
  ["G4", 1.5], ["A4", 0.5], ["G4", 1], ["E4", 3],
  ["G4", 1.5], ["A4", 0.5], ["G4", 1], ["E4", 3],
  ["D5", 2], ["D5", 1], ["B4", 3],
  ["C5", 2], ["C5", 1], ["G4", 3],
  ["A4", 2], ["A4", 1], ["C5", 1.5], ["B4", 0.5], ["A4", 1],
  ["G4", 1.5], ["A4", 0.5], ["G4", 1], ["E4", 3],
  ["A4", 2], ["A4", 1], ["C5", 1.5], ["B4", 0.5], ["A4", 1],
  ["G4", 1.5], ["A4", 0.5], ["G4", 1], ["E4", 3],
  ["D5", 2], ["D5", 1], ["F5", 1.5], ["D5", 0.5], ["B4", 1],
  ["C5", 3], ["E5", 3],
  ["C5", 1.5], ["G4", 0.5], ["E4", 1], ["G4", 1.5], ["F4", 0.5], ["D4", 1],
  ["C4", 6],
];
/** One chord per 6/8 bar (12 bars). */
const SILENT_NIGHT_CHORDS: string[][] = [
  ["C3", "G3", "E4"], ["C3", "G3", "E4"], ["G2", "D3", "B3"], ["C3", "G3", "E4"],
  ["F2", "C3", "A3"], ["C3", "G3", "E4"], ["F2", "C3", "A3"], ["C3", "G3", "E4"],
  ["G2", "D3", "B3"], ["C3", "G3", "E4"], ["C3", "G3", "E4"], ["C3", "G3", "C4"],
];

const SN_EIGHTH = 0.36; // gentle tempo
/** Silent Night melody split into 6/8 bars: { note, start (eighths into the bar), duration }. */
const SN_BARS: { n: string; at: number; d: number }[][] = (() => {
  const bars: { n: string; at: number; d: number }[][] = SILENT_NIGHT_CHORDS.map(() => []);
  let pos = 0;
  for (const [n, d] of SILENT_NIGHT) {
    const b = Math.floor(pos / 6 + 1e-9);
    (bars[b] ??= []).push({ n, at: pos - b * 6, d });
    pos += d;
  }
  return bars;
})();
const LOOKAHEAD = 1.5; // seconds of music scheduled ahead
function barCount(id: TrackId) {
  return id === "silent-night" ? SILENT_NIGHT_CHORDS.length + 1 : id === "field" ? FIELD_CHORDS.length : PASTORALE_CHORDS.length;
}

/** Original generative pieces: chord loops with gentle pentatonic arpeggios. */
const PASTORALE_CHORDS: string[][] = [
  ["D3", "A3", "F#4"], ["B2", "F#3", "D4"], ["G2", "D3", "B3"], ["A2", "E3", "C#4"],
];
const PASTORALE_SCALE = ["D5", "E5", "F#5", "A5", "B5", "D6", "A4", "B4"];
const FIELD_CHORDS: string[][] = [
  ["A2", "E3", "C4"], ["F2", "C3", "A3"], ["C3", "G3", "E4"], ["G2", "D3", "B3"],
];
const FIELD_SCALE = ["A4", "C5", "D5", "E5", "G5", "A5"];

class AudioEngine {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private ambBus!: GainNode;
  private reverb!: ConvolverNode;
  private reverbSend!: GainNode;
  private duckGain!: GainNode;
  /** each music track plays through its own gain so a track change can fade the old one out */
  private trackOut: GainNode | null = null;
  /** per-track reverb sends (so a fading track's reverb tail fades with it) */
  private revFor = new WeakMap<AudioNode, GainNode>();
  private lastSfx = new Map<SfxId, number>();
  private activeSfx = 0;
  private levels: Levels = { master: 0.8, music: 0.55, sfx: 0.7, muted: false, sfxOn: true };
  private track: TrackId = "none";
  private trackTimer: number | null = null;
  private trackGen = 0;
  private ambience: AmbienceId = "none";
  private ambNodes: { stop: () => void } | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private lastHover = 0;
  available = typeof window !== "undefined" && ("AudioContext" in window || "webkitAudioContext" in window);

  /** Must be called from a user gesture. Safe to call repeatedly. */
  unlock() {
    if (!this.available) return;
    if (!this.ctx) {
      try {
        const Ctor: typeof AudioContext = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        // "playback" = larger output buffer: avoids crackles from buffer underruns while the scene is busy rendering
        this.ctx = new Ctor({ latencyHint: "playback" });
        this.build();
      } catch {
        this.available = false;
        return;
      }
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  get unlocked() {
    return !!this.ctx && this.ctx.state === "running";
  }

  private build() {
    const c = this.ctx!;
    // Signal chain: buses → glue compressor → master volume → brick-wall limiter → speakers.
    // Everything (including reverb) passes the limiter, so overlapping sounds can never clip.
    const limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -3;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.15;
    limiter.connect(c.destination);
    this.master = c.createGain();
    this.master.connect(limiter);
    this.musicBus = c.createGain();
    this.sfxBus = c.createGain();
    this.ambBus = c.createGain();
    this.reverb = c.createConvolver();
    this.reverb.buffer = this.impulse(3.2, 2.4);
    this.reverbSend = c.createGain();
    this.reverbSend.gain.value = 0.55;
    this.reverbSend.connect(this.reverb);
    // gentle glue compression keeps peaks soft
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    this.reverb.connect(comp);
    // music is ducked while narration speaks
    this.duckGain = c.createGain();
    this.musicBus.connect(this.duckGain).connect(comp);
    this.sfxBus.connect(comp);
    this.ambBus.connect(comp);
    comp.connect(this.master);
    this.noiseBuf = this.makeNoise();
    this.applyLevels();
  }

  private impulse(seconds: number, decay: number) {
    const c = this.ctx!;
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  private makeNoise() {
    const c = this.ctx!;
    const buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02; // brown-ish
      d[i] = last * 3.5;
    }
    return buf;
  }

  setLevels(l: Partial<Levels>) {
    this.levels = { ...this.levels, ...l };
    this.applyLevels();
  }

  private applyLevels() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const m = this.levels.muted ? 0 : this.levels.master;
    this.master.gain.setTargetAtTime(m, t, 0.08);
    // overall headroom: individual buses are kept well below full scale
    this.musicBus.gain.setTargetAtTime(this.levels.music * 0.32, t, 0.1);
    this.sfxBus.gain.setTargetAtTime(this.levels.sfxOn ? this.levels.sfx * 0.42 : 0, t, 0.05);
    this.ambBus.gain.setTargetAtTime(this.levels.sfxOn ? this.levels.sfx * 0.28 : 0, t, 0.2);
  }

  /** Lower the music while spoken narration plays, so voices and music don't pile up. */
  duck(on: boolean) {
    if (!this.ctx) return;
    this.duckGain.gain.setTargetAtTime(on ? 0.3 : 1, this.ctx.currentTime, on ? 0.15 : 0.6);
  }

  /* ---------------- instruments ---------------- */

  private voice(type: "celesta" | "harp" | "pad" | "bell" | "flute", f: number, when: number, dur: number, vel: number, bus: AudioNode) {
    // never start a note in the past: its fade-in would be skipped and it would click
    when = Math.max(when, (this.ctx?.currentTime ?? 0) + 0.02);
    const c = this.ctx!;
    const out = c.createGain();
    out.connect(bus);
    const send = c.createGain();
    send.gain.value = type === "pad" ? 0.5 : 0.35;
    out.connect(send);
    send.connect(this.revFor.get(bus) ?? this.reverbSend);
    const g = out.gain;
    const stopAt = when + dur + 3;
    if (type === "pad") {
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 900;
      lp.Q.value = 0.4;
      lp.connect(out);
      for (const det of [-6, 5]) {
        const o = c.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = f;
        o.detune.value = det;
        o.connect(lp);
        o.start(when);
        o.stop(stopAt);
      }
      g.setValueAtTime(0.0001, when);
      g.linearRampToValueAtTime(vel * 0.09, when + Math.min(1.2, dur * 0.4));
      g.setValueAtTime(vel * 0.09, when + dur);
      g.exponentialRampToValueAtTime(0.0001, when + dur + 1.8);
      return;
    }
    if (type === "flute") {
      const o = c.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      const vib = c.createOscillator();
      vib.frequency.value = 5;
      const vg = c.createGain();
      vg.gain.value = f * 0.006;
      vib.connect(vg).connect(o.frequency);
      const o2 = c.createOscillator();
      o2.type = "triangle";
      o2.frequency.value = f * 2;
      const g2 = c.createGain();
      g2.gain.value = 0.12;
      o2.connect(g2).connect(out);
      o.connect(out);
      g.setValueAtTime(0.0001, when);
      g.linearRampToValueAtTime(vel * 0.16, when + 0.09);
      g.setValueAtTime(vel * 0.14, when + Math.max(0.1, dur - 0.05));
      g.exponentialRampToValueAtTime(0.0001, when + dur + 0.35);
      for (const n of [o, o2, vib]) {
        n.start(when);
        n.stop(when + dur + 0.5);
      }
      return;
    }
    const partials: [number, number, OscillatorType][] =
      type === "celesta"
        ? [
            [1, 1, "sine"],
            [2, 0.35, "sine"],
            [4.01, 0.12, "sine"],
          ]
        : type === "bell"
          ? [
              [1, 1, "sine"],
              [2.76, 0.4, "sine"],
              [5.4, 0.18, "sine"],
            ]
          : [
              [1, 1, "triangle"],
              [2, 0.25, "sine"],
            ];
    const decay = type === "harp" ? 1.6 : type === "bell" ? 3.2 : 2.2;
    for (const [mul, amp, wave] of partials) {
      const o = c.createOscillator();
      o.type = wave;
      o.frequency.value = f * mul;
      const pg = c.createGain();
      pg.gain.value = amp;
      o.connect(pg).connect(out);
      o.start(when);
      o.stop(when + decay + 0.2);
    }
    g.setValueAtTime(0.0001, when);
    g.linearRampToValueAtTime(vel * 0.22, when + 0.008);
    g.exponentialRampToValueAtTime(0.0001, when + decay);
  }

  /* ---------------- music ---------------- */

  playTrack(id: TrackId) {
    if (id === this.track) return;
    this.track = id;
    this.trackGen++;
    if (this.trackTimer) window.clearTimeout(this.trackTimer);
    this.trackTimer = null;
    if (!this.ctx) return;
    // fade out the previous track: its already-scheduled notes must not overlap the new one
    const old = this.trackOut;
    this.trackOut = null;
    if (old) {
      const t = this.ctx.currentTime;
      old.gain.cancelScheduledValues(t);
      old.gain.setValueAtTime(old.gain.value, t);
      old.gain.linearRampToValueAtTime(0, t + 1.2);
      const oldRev = this.revFor.get(old);
      if (oldRev) {
        oldRev.gain.cancelScheduledValues(t);
        oldRev.gain.setValueAtTime(oldRev.gain.value, t);
        oldRev.gain.linearRampToValueAtTime(0, t + 1.2);
      }
      window.setTimeout(() => {
        old.disconnect();
        oldRev?.disconnect();
      }, 1500);
    }
    if (id === "none") return;
    const out = this.ctx.createGain();
    out.gain.setValueAtTime(0, this.ctx.currentTime);
    out.gain.linearRampToValueAtTime(1, this.ctx.currentTime + 1.5);
    out.connect(this.musicBus);
    const rev = this.ctx.createGain();
    rev.connect(this.reverbSend);
    rev.gain.setValueAtTime(0, this.ctx.currentTime);
    rev.gain.linearRampToValueAtTime(1, this.ctx.currentTime + 1.5);
    this.revFor.set(out, rev);
    this.trackOut = out;
    const gen = this.trackGen;
    // Look-ahead scheduler: only ~1.5 s of music exists at any time. Building a whole loop at
    // once (hundreds of nodes) while a new scene renders made the first notes start "in the
    // past" at full level, which is heard as a crack. Start a little later than the scene
    // change so the render is over before the first note.
    let bar = 0;
    let next = this.ctx.currentTime + 0.9;
    const tick = () => {
      if (gen !== this.trackGen || !this.ctx) return;
      const now = this.ctx.currentTime;
      if (next < now + 0.06) next = now + 0.12; // fell behind (hidden tab / long task): resync, never play late
      while (next < now + LOOKAHEAD) {
        next += this.scheduleBar(id, bar, next, out);
        bar = (bar + 1) % barCount(id);
      }
      this.trackTimer = window.setTimeout(tick, 250);
    };
    tick();
  }

  /** Schedules one bar of a track starting at t; returns its length in seconds. */
  private scheduleBar(id: TrackId, bar: number, t: number, bus: AudioNode): number {
    if (id === "silent-night") {
      const len = 6 * SN_EIGHTH;
      const ch = SILENT_NIGHT_CHORDS[bar];
      if (!ch) return len; // a bar of rest before the melody repeats
      for (const ev of SN_BARS[bar]) {
        const when = t + ev.at * SN_EIGHTH;
        const dur = ev.d * SN_EIGHTH;
        this.voice("celesta", freq(ev.n), when, dur, 0.75, bus);
        this.voice("flute", freq(ev.n), when, dur * 0.95, 0.35, bus);
      }
      ch.forEach((n) => this.voice("pad", freq(n), t, len, 0.9, bus));
      this.voice("harp", freq(ch[0]), t, 1, 0.5, bus);
      this.voice("harp", freq(ch[1]), t + 3 * SN_EIGHTH, 1, 0.4, bus);
      return len;
    }
    const field = id === "field";
    const chords = field ? FIELD_CHORDS : PASTORALE_CHORDS;
    const scale = field ? FIELD_SCALE : PASTORALE_SCALE;
    const barLen = field ? 5.2 : 4;
    const ch = chords[bar % chords.length];
    let seed = (Math.floor(t * 1000) % 9973) + 1;
    const rand = () => ((seed = (seed * 16807) % 2147483647) % 1000) / 1000;
    ch.forEach((n) => this.voice("pad", freq(n), t, barLen, 0.8, bus));
    const notes = field ? 3 : 5;
    for (let k = 0; k < notes; k++) {
      if (rand() < 0.25) continue;
      const n = scale[Math.floor(rand() * scale.length)];
      this.voice(field ? "bell" : "celesta", freq(n), t + (k * barLen) / notes + rand() * 0.08, 1, 0.45 + rand() * 0.2, bus);
    }
    this.voice("harp", freq(ch[0]) * 2, t, 1.4, 0.4, bus);
    return barLen;
  }

  /* ---------------- ambience ---------------- */

  setAmbience(id: AmbienceId) {
    if (id === this.ambience) return;
    this.ambience = id;
    this.ambNodes?.stop();
    this.ambNodes = null;
    if (!this.ctx || id === "none") return;
    const c = this.ctx;
    const nodes: AudioScheduledSourceNode[] = [];
    const out = c.createGain();
    out.gain.setValueAtTime(0.0001, c.currentTime);
    out.gain.linearRampToValueAtTime(1, c.currentTime + 2);
    out.connect(this.ambBus);
    // wind: looping noise through a slowly sweeping band-pass
    const wind = c.createBufferSource();
    wind.buffer = this.noiseBuf;
    wind.loop = true;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = id === "field" ? 500 : 350;
    bp.Q.value = 0.7;
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoG = c.createGain();
    lfoG.gain.value = 220;
    lfo.connect(lfoG).connect(bp.frequency);
    const wg = c.createGain();
    wg.gain.value = id === "field" ? 0.45 : id === "stable" ? 0.18 : 0.25;
    wind.connect(bp).connect(wg).connect(out);
    wind.start();
    lfo.start();
    nodes.push(wind, lfo);
    // crickets: short high chirps at random intervals
    let alive = true;
    const chirp = () => {
      if (!alive || !this.ctx) return;
      const t = c.currentTime + 0.05;
      const f = 4200 + Math.random() * 600;
      const reps = 2 + Math.floor(Math.random() * 3);
      for (let r = 0; r < reps; r++) {
        const o = c.createOscillator();
        o.frequency.value = f;
        const g = c.createGain();
        const s = t + r * 0.07;
        g.gain.setValueAtTime(0.0001, s);
        g.gain.linearRampToValueAtTime(id === "village" ? 0.012 : 0.02, s + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, s + 0.05);
        o.connect(g).connect(out);
        o.start(s);
        o.stop(s + 0.06);
      }
      window.setTimeout(chirp, 500 + Math.random() * (id === "village" ? 2600 : 1400));
    };
    chirp();
    // village murmur / distant sounds
    let murmur: number | null = null;
    if (id === "village") {
      const tick = () => {
        if (!alive) return;
        this.distantKnock(out);
        murmur = window.setTimeout(tick, 4000 + Math.random() * 7000);
      };
      murmur = window.setTimeout(tick, 2500);
    }
    this.ambNodes = {
      stop: () => {
        alive = false;
        if (murmur) window.clearTimeout(murmur);
        const t = c.currentTime;
        out.gain.cancelScheduledValues(t);
        out.gain.setValueAtTime(out.gain.value, t);
        out.gain.linearRampToValueAtTime(0.0001, t + 1.2);
        nodes.forEach((n) => {
          try {
            n.stop(t + 1.3);
          } catch {
            /* already stopped */
          }
        });
      },
    };
  }

  private distantKnock(out: AudioNode) {
    const c = this.ctx!;
    const t = c.currentTime;
    const n = 2 + Math.floor(Math.random() * 3);
    for (let k = 0; k < n; k++) {
      const s = c.createBufferSource();
      s.buffer = this.noiseBuf;
      const lp = c.createBiquadFilter();
      lp.type = "bandpass";
      lp.frequency.value = 900;
      lp.Q.value = 3;
      const g = c.createGain();
      const st = t + k * 0.32;
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.06, st + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.12);
      s.connect(lp).connect(g).connect(out);
      s.start(st, Math.random());
      s.stop(st + 0.15);
    }
  }

  /* ---------------- sound effects ---------------- */

  sfx(id: SfxId) {
    if (!this.ctx || !this.levels.sfxOn) return;
    const c = this.ctx;
    const t = c.currentTime + 0.04; // small margin so a busy frame can't make the attack start late (click)
    // never stack the same effect within 80 ms, and cap how many effects ring at once
    const prev = this.lastSfx.get(id) ?? -1;
    if (t - prev < 0.08) return;
    if (this.activeSfx >= 6 && id !== "reward" && id !== "success") return;
    this.lastSfx.set(id, t);
    this.activeSfx++;
    window.setTimeout(() => (this.activeSfx = Math.max(0, this.activeSfx - 1)), 700);
    const bus = this.sfxBus;
    switch (id) {
      case "hover": {
        if (t - this.lastHover < 0.09) return;
        this.lastHover = t;
        this.voice("celesta", freq("E6"), t, 0.2, 0.18, bus);
        break;
      }
      case "click":
        this.voice("harp", freq("G5"), t, 0.2, 0.35, bus);
        break;
      case "open":
        this.voice("celesta", freq("C6"), t, 0.3, 0.3, bus);
        this.voice("celesta", freq("G6"), t + 0.07, 0.3, 0.22, bus);
        break;
      case "close":
        this.voice("harp", freq("G5"), t, 0.2, 0.25, bus);
        this.voice("harp", freq("C5"), t + 0.06, 0.2, 0.2, bus);
        break;
      case "found":
        ["E6", "G6", "B6"].forEach((n, k) => this.voice("celesta", freq(n), t + k * 0.06, 0.4, 0.35, bus));
        break;
      case "star":
        ["G5", "D6", "G6", "B6", "D7"].forEach((n, k) => this.voice("bell", freq(n), t + k * 0.08, 0.6, 0.22, bus));
        break;
      case "success":
        ["C5", "E5", "G5", "C6"].forEach((n, k) => this.voice("celesta", freq(n), t + k * 0.11, 0.6, 0.45, bus));
        this.voice("pad", freq("C4"), t, 1.2, 0.8, bus);
        break;
      case "reward":
        ["C5", "E5", "G5", "C6", "E6", "G6"].forEach((n, k) => this.voice("bell", freq(n), t + k * 0.09, 0.8, 0.3, bus));
        ["C3", "G3", "E4"].forEach((n) => this.voice("pad", freq(n), t, 2.2, 1, bus));
        break;
      case "wrong":
        this.voice("harp", freq("E4"), t, 0.3, 0.35, bus);
        this.voice("harp", freq("C4"), t + 0.12, 0.4, 0.3, bus);
        break;
      case "drop":
        this.voice("harp", freq("A4"), t, 0.2, 0.4, bus);
        break;
      case "whoosh": {
        const s = c.createBufferSource();
        s.buffer = this.noiseBuf;
        const f = c.createBiquadFilter();
        f.type = "bandpass";
        f.Q.value = 0.8;
        f.frequency.setValueAtTime(300, t);
        f.frequency.exponentialRampToValueAtTime(1600, t + 0.7);
        f.frequency.exponentialRampToValueAtTime(400, t + 1.4);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.18, t + 0.55);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
        s.connect(f).connect(g).connect(bus);
        s.start(t);
        s.stop(t + 1.6);
        break;
      }
      case "step": {
        for (let k = 0; k < 4; k++) {
          const s = c.createBufferSource();
          s.buffer = this.noiseBuf;
          const f = c.createBiquadFilter();
          f.type = "lowpass";
          f.frequency.value = 380;
          const g = c.createGain();
          const st = t + k * 0.3;
          g.gain.setValueAtTime(0.0001, st);
          g.gain.linearRampToValueAtTime(0.09, st + 0.035);
          g.gain.exponentialRampToValueAtTime(0.0001, st + 0.2);
          s.connect(f).connect(g).connect(bus);
          s.start(st, Math.random());
          s.stop(st + 0.14);
        }
        break;
      }
    }
  }
}

export const audio = new AudioEngine();
