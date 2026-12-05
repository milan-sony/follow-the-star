"use client";

/**
 * Floating story card: narration, Scripture, tradition notes, spoken narration, activity.
 * English or Malayalam (switch in the panel header). Narration pauses after the heading,
 * between paragraphs and around each verse, and highlights the part being read.
 */
import { useEffect, useState } from "react";
import { useGame } from "@/src/state/store";
import { useContent } from "@/src/content/useContent";
import { narrator, type NarrationState, type Segment } from "@/src/audio/narration";
import { buildScript, sentenceSpans } from "@/src/audio/script";
import { loadClipManifest, clipUrl } from "@/src/audio/mlAudio";
import { audio } from "@/src/audio/engine";
import { PANEL_TEXT, malayalamAvailable, mlStory, mlVerse, type Lang, type LocalVerse } from "@/src/content/i18n";
import { Button, CloseButton, Ornament, useDialog } from "@/src/ui/kit";
import { openChat, useChatAvailable } from "@/src/chat/ChatPanel";
import { CHARACTER_INFO } from "@/src/chat/characters";
import { focusReturn } from "./Hotspot";
import s from "./panels.module.css";

export default function StoryPanel() {
  const storyId = useGame((st) => st.ui.story);
  const { stories } = useContent();
  if (!storyId || !stories[storyId]) return null;
  // keyed: each story mounts a fresh dialog (focus, Escape and the Tab trap are set up on mount)
  return <StoryDialog key={storyId} storyId={storyId} />;
}

function StoryDialog({ storyId }: { storyId: string }) {
  const completed = useGame((st) => st.progress.completed);
  const settingLang = useGame((st) => st.settings.language);
  const { stories, scripture } = useContent();
  const base = stories[storyId];
  const [nar, setNar] = useState<NarrationState>({ speaking: false, block: null, sentence: -1 });
  const [voiceTick, setVoiceTick] = useState(0);
  const [clipsReady, setClipsReady] = useState<Lang | null>(null);

  // Narration ships as recorded clips (same narrator voice in both languages); fetch the list for the language shown.
  useEffect(() => {
    const l: Lang = settingLang === "ml" ? "ml" : "en";
    let alive = true;
    void loadClipManifest(l).then((m) => alive && setClipsReady(m ? l : null));
    return () => {
      alive = false;
    };
  }, [settingLang]);

  useEffect(() => narrator.subscribe(setNar), []);
  useEffect(() => () => narrator.stop(), [storyId, settingLang]);
  // speech voices load asynchronously in some browsers
  useEffect(() => {
    if (!narrator.supported) return;
    const on = () => setVoiceTick((t) => t + 1);
    window.speechSynthesis.addEventListener?.("voiceschanged", on);
    return () => window.speechSynthesis.removeEventListener?.("voiceschanged", on);
  }, []);

  const close = () => {
    narrator.stop();
    audio.sfx("close");
    useGame.getState().setUi({ story: null });
  };
  const ref = useDialog(close, focusReturn.el);
  const chatOn = useChatAvailable();

  if (!base) return null;

  const mlOk = malayalamAvailable();
  const lang: Lang = settingLang === "ml" && mlOk && mlStory(base.id) ? "ml" : "en";
  const ml = lang === "ml" ? mlStory(base.id)! : null;
  const t = PANEL_TEXT[lang];
  const story = {
    kicker: ml?.kicker ?? base.kicker,
    title: ml?.title ?? base.title,
    narration: ml?.narration ?? base.narration,
    tradition: base.tradition ? (ml?.tradition ?? base.tradition) : undefined,
    cta: base.game ? (ml?.cta ?? base.game.cta) : undefined,
  };
  const verses: { key: string; v: LocalVerse }[] = [];
  for (const k of base.scripture ?? []) {
    const en = scripture[k] ? { ...scripture[k], translation: "World English Bible" } : undefined;
    const v = lang === "ml" ? (mlVerse(k) ?? en) : en;
    if (v) verses.push({ key: k, v });
  }

  // Narration script: heading … pause … paragraphs sentence by sentence … verses with references.
  const script: Segment[] = buildScript(
    { title: story.title, narration: story.narration, verses: verses.map(({ key, v }) => ({ key, text: v.text, ref: v.ref })), tradition: story.tradition },
    lang,
  ).map((seg) => (clipsReady === lang ? { ...seg, src: clipUrl(lang, seg.text) } : seg));
  void voiceTick;
  const hasClips = script.some((x) => x.src);
  const voiceOk = hasClips || (narrator.supported && narrator.hasVoice(lang));
  const done = base.game ? completed.includes(base.game.id) : false;
  const chatWith = chatOn ? Object.values(CHARACTER_INFO).find((ch) => ch.story === base.id) : undefined;
  const reading = (b: string) => (nar.speaking && nar.block === b ? "true" : undefined);
  /** Split a block into sentence spans (same splitter as the narration script) so the sentence being spoken is highlighted. */
  const spoken = (b: string, text: string) =>
    sentenceSpans(text).map((sp, j) => (
      <span key={j} className={s.sentence} data-current={nar.speaking && nar.block === b && nar.sentence === j ? "true" : undefined}>
        {sp.display}
      </span>
    ));

  const setLang = (l: Lang) => {
    narrator.stop();
    useGame.getState().setSettings({ language: l });
  };

  return (
    <aside ref={ref} className={s.story} role="dialog" aria-modal="false" aria-labelledby="story-title" tabIndex={-1} data-no-pan data-testid="story-panel" lang={lang === "ml" ? "ml" : "en"} data-lang={lang}>
      <header className={s.head}>
        <p className={s.kicker}>{story.kicker}</p>
        <div className={s.headActions}>
          {mlOk && (
            <div className={s.langSwitch} role="group" aria-label="Story language / കഥയുടെ ഭാഷ">
              <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")} lang="en" data-testid="lang-en">
                English
              </button>
              <button type="button" aria-pressed={lang === "ml"} onClick={() => setLang("ml")} lang="ml" data-testid="lang-ml">
                മലയാളം
              </button>
            </div>
          )}
          <CloseButton onClick={close} />
        </div>
        <h2 id="story-title" className={s.title} data-reading={reading("title")}>
          {story.title}
        </h2>
      </header>
      <Ornament />
      <div className={s.body}>
        <section aria-label={t.story}>
          {story.narration.map((p, i) => (
            <p key={i} className={s.narration} data-reading={reading(`p${i}`)}>
              {spoken(`p${i}`, p)}
            </p>
          ))}
        </section>
        {verses.length > 0 && (
          <section className={s.scriptures} aria-label={t.scripture}>
            {verses.map(({ key, v }) => (
              <figure key={key} className={s.verse} data-reading={reading(`v-${key}`)}>
                <blockquote>{spoken(`v-${key}`, v.text)}</blockquote>
                <figcaption>
                  {v.ref} <span className={s.translation}>{v.translation}</span>
                </figcaption>
              </figure>
            ))}
          </section>
        )}
        {story.tradition && (
          <aside className={s.tradition} data-reading={reading("tradition")}>
            <strong>{t.tradition}</strong>
            <p>{spoken("tradition", story.tradition)}</p>
          </aside>
        )}
      </div>
      <footer className={s.foot}>
        {(narrator.supported || hasClips) && (
          <Button
            variant="ghost"
            aria-pressed={nar.speaking}
            disabled={!voiceOk && !nar.speaking}
            onClick={() => (nar.speaking ? narrator.stop() : narrator.speakSequence(script, lang))}
            data-testid="listen"
          >
            {nar.speaking ? t.stop : t.listen}
          </Button>
        )}
        {chatWith && (
          <Button variant="ghost" onClick={() => openChat(chatWith.id)} data-testid="story-chat">
            💬 Chat with {chatWith.name.replace(/^The /, "the ")}
          </Button>
        )}
        {base.game && (
          <Button
            data-autofocus
            onClick={() => {
              narrator.stop();
              useGame.getState().setUi({ story: null, game: base.game!.id });
            }}
            data-testid="story-game"
          >
            {done ? "✓ " : ""}
            {story.cta}
          </Button>
        )}
      </footer>
      {nar.speaking && (
        <p className={s.speakingNote} role="status">
          {t.playing}
        </p>
      )}
      {!voiceOk && (
        <p className={s.speakingNote} role="note" data-testid="no-voice">
          {t.noVoice}
        </p>
      )}
    </aside>
  );
}
