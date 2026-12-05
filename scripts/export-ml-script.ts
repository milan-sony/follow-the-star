/**
 * Exports every sentence the story panels speak (the same buildScript() the site uses), for both
 * languages, de-duplicated by text hash, for the offline recorder (scripts/tts_ml_sarvam.py):
 *   scripts/.tts/ml-segments.json  Malayalam (story text + IRV verses)
 *   scripts/.tts/en-segments.json  English (story text + World English Bible verses)
 *   npx tsx scripts/export-ml-script.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { STORIES } from "../src/content/stories";
import { STORIES_ML } from "../src/content/stories.ml";
import { SCRIPTURE } from "../src/content/scripture";
import { SCRIPTURE_ML } from "../src/content/scripture.ml";
import { buildScript, textHash, type ScriptInput } from "../src/audio/script";

type Seg = { hash: string; text: string; stories: string[] };
const add = (map: Map<string, Seg>, storyId: string, input: ScriptInput, lang: "en" | "ml") => {
  for (const s of buildScript(input, lang)) {
    const hash = textHash(s.text);
    const u = map.get(hash) ?? { hash, text: s.text, stories: [] };
    if (!u.stories.includes(storyId)) u.stories.push(storyId);
    map.set(hash, u);
  }
};

const ml = new Map<string, Seg>();
const en = new Map<string, Seg>();
let missing = 0;
for (const st of STORIES) {
  add(en, st.id, { title: st.title, narration: st.narration, tradition: st.tradition, verses: (st.scripture ?? []).map((k) => ({ key: k, text: SCRIPTURE[k].text, ref: SCRIPTURE[k].ref })) }, "en");
  const m = STORIES_ML[st.id];
  if (!m) {
    missing++;
    continue;
  }
  const verses = (st.scripture ?? []).map((k) => ({ key: k, text: SCRIPTURE_ML[k].text, ref: SCRIPTURE_ML[k].ref }));
  add(ml, st.id, { title: m.title, narration: m.narration, verses, tradition: st.tradition ? m.tradition : undefined }, "ml");
}
mkdirSync("scripts/.tts", { recursive: true });
for (const [lang, map] of [["ml", ml], ["en", en]] as const) {
  writeFileSync(`scripts/.tts/${lang}-segments.json`, JSON.stringify([...map.values()], null, 1), "utf8");
  console.log(`${lang}: ${map.size} unique segments, ${[...map.values()].reduce((n, u) => n + u.text.length, 0)} characters`);
}
console.log(`stories without Malayalam: ${missing}`);
