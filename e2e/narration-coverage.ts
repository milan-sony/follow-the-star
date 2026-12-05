/**
 * Every sentence the story panels speak, in both languages, must have a recorded clip that the
 * server returns and that decodes as real audio. Run against a running server:
 *   npx tsx e2e/narration-coverage.ts
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { STORIES } from "../src/content/stories";
import { STORIES_ML } from "../src/content/stories.ml";
import { SCRIPTURE } from "../src/content/scripture";
import { SCRIPTURE_ML } from "../src/content/scripture.ml";
import { buildScript, textHash } from "../src/audio/script";

const BASE = process.env.BASE ?? "http://localhost:3000";
const FFMPEG = join("node_modules", "ffmpeg-static", process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg");
const dir = mkdtempSync(join(tmpdir(), "clips-"));
const problems: string[] = [];
async function main() {
for (const lang of ["en", "ml"] as const) {
  const res = await fetch(`${BASE}/audio/${lang}/manifest.json`);
  const m = (await res.json()) as { version?: string; clips: Record<string, string> };
  if (!m.version) problems.push(`${lang}: manifest has no version`);
  const seen = new Set<string>();
  let segs = 0;
  for (const st of STORIES) {
    const ml = STORIES_ML[st.id];
    const input =
      lang === "en"
        ? { title: st.title, narration: st.narration, tradition: st.tradition, verses: (st.scripture ?? []).map((k) => ({ key: k, ...SCRIPTURE[k] })) }
        : { title: ml.title, narration: ml.narration, tradition: st.tradition ? (ml.tradition ?? st.tradition) : undefined, verses: (st.scripture ?? []).map((k) => ({ key: k, ...SCRIPTURE_ML[k] })) };
    for (const s of buildScript(input, lang)) {
      segs++;
      const f = m.clips[textHash(s.text)];
      if (!f) {
        problems.push(`${lang} NO CLIP [${st.id}] ${s.text.slice(0, 60)}`);
        continue;
      }
      if (seen.has(f)) continue;
      seen.add(f);
      const r = await fetch(`${BASE}/audio/${lang}/${f}?v=${m.version}`);
      if (r.status !== 200) {
        problems.push(`${lang} HTTP ${r.status} ${f}`);
        continue;
      }
      const p = join(dir, f);
      writeFileSync(p, Buffer.from(await r.arrayBuffer()));
      const pcm = execFileSync(FFMPEG, ["-loglevel", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", "8000", "-"], { maxBuffer: 64 << 20 });
      const x = new Float32Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 4));
      const secs = x.length / 8000;
      let peak = 0;
      for (const v of x) peak = Math.max(peak, Math.abs(v));
      if (secs < 0.4 || peak < 0.05) problems.push(`${lang} silent or too short (${secs.toFixed(2)} s, peak ${peak.toFixed(2)}) ${f}: ${s.text.slice(0, 50)}`);
    }
  }
  console.log(`${lang}: ${segs} spoken segments across ${STORIES.length} stories, ${seen.size} distinct clips checked`);
}
console.log(problems.length ? problems.join("\n") : "every segment has a clip that loads and contains audio");
process.exitCode = problems.length ? 1 : 0;
}
void main();
