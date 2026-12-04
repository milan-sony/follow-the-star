/**
 * Exports every Malayalam sentence the story panels will speak (same buildScript() the site
 * uses), de-duplicated by text hash, to scripts/.tts/ml-segments.json for scripts/tts_ml.py.
 *   npx tsx scripts/export-ml-script.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { STORIES } from "../src/content/stories";
import { STORIES_ML } from "../src/content/stories.ml";
import { SCRIPTURE_ML } from "../src/content/scripture.ml";
import { buildScript, textHash } from "../src/audio/script";

const unique = new Map<string, { hash: string; text: string; stories: string[] }>();
let missing = 0;
for (const st of STORIES) {
  const ml = STORIES_ML[st.id];
  if (!ml) {
    missing++;
    continue;
  }
  const verses = (st.scripture ?? []).map((k) => ({ key: k, text: SCRIPTURE_ML[k].text, ref: SCRIPTURE_ML[k].ref }));
  const segs = buildScript({ title: ml.title, narration: ml.narration, verses, tradition: st.tradition ? ml.tradition : undefined }, "ml");
  for (const s of segs) {
    const hash = textHash(s.text);
    const u = unique.get(hash) ?? { hash, text: s.text, stories: [] };
    if (!u.stories.includes(st.id)) u.stories.push(st.id);
    unique.set(hash, u);
  }
}
mkdirSync("scripts/.tts", { recursive: true });
writeFileSync("scripts/.tts/ml-segments.json", JSON.stringify([...unique.values()], null, 1), "utf8");
console.log(`segments: ${unique.size} unique, characters: ${[...unique.values()].reduce((n, u) => n + u.text.length, 0)}, stories without Malayalam: ${missing}`);
