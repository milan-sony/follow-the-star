"use client";

/**
 * Form editors for the content overrides. Every save is validated again on the server with
 * the same zod schemas the game uses when it loads the overrides.
 */
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { resetContent, saveContent, type ActionResult } from "@/app/admin/actions";
import type { ContentOverrides, OverrideKey } from "@/src/content/overrides";
import type { QuizQuestion, Riddle } from "@/src/content/types";
import a from "./admin.module.css";

export interface EditorDefaults {
  stories: { id: string; location: string; kicker: string; title: string; narration: string[]; tradition: string | null }[];
  scripture: { key: string; ref: string; text: string }[];
  quiz: QuizQuestion[];
  riddles: Riddle[];
}

type Tab = "stories" | "scripture" | "quiz" | "riddles";
const TABS: { id: Tab; label: string }[] = [
  { id: "stories", label: "Story panels" },
  { id: "scripture", label: "Bible verses" },
  { id: "quiz", label: "Quiz" },
  { id: "riddles", label: "Riddles" },
];

export default function ContentEditor({ defaults, current, updated }: { defaults: EditorDefaults; current: ContentOverrides; updated: Record<string, string> }) {
  const [tab, setTab] = useState<Tab>("stories");
  return (
    <>
      <div className={a.tabs} role="tablist" aria-label="Content type">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            aria-current={tab === t.id ? "page" : undefined}
            className={a.tab}
            style={{ background: tab === t.id ? undefined : "transparent", cursor: "pointer", font: "inherit" }}
            onClick={() => setTab(t.id)}
          >
            {t.label}
            {current[t.id] ? " • edited" : ""}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {updated[tab] && <p className={a.statLabel}>Last saved {new Date(updated[tab]).toLocaleString("en-GB")}</p>}
        {tab === "stories" && <StoriesEditor defaults={defaults.stories} saved={current.stories ?? {}} />}
        {tab === "scripture" && <ScriptureEditor defaults={defaults.scripture} saved={current.scripture ?? {}} />}
        {tab === "quiz" && <QuestionsEditor key="quiz" kind="quiz" initial={current.quiz ?? defaults.quiz} original={defaults.quiz} edited={!!current.quiz} min={3} max={20} />}
        {tab === "riddles" && <QuestionsEditor key="riddles" kind="riddles" initial={current.riddles ?? defaults.riddles} original={defaults.riddles} edited={!!current.riddles} min={1} max={10} />}
      </div>
    </>
  );
}

/* ---------------- shared save/reset bar ---------------- */

function useSaver() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const router = useRouter();
  const run = (fn: () => Promise<ActionResult>, onOk?: () => void) =>
    start(async () => {
      try {
        const r = await fn();
        setResult(r);
        if (r.ok) {
          onOk?.();
          router.refresh();
        }
      } catch {
        setResult({ ok: false, message: "Your session may have expired. Please sign in again." });
      }
    });
  return { pending, result, run, clear: () => setResult(null) };
}

function SaveBar({ saver, onSave, onReset, resetLabel = "Restore original", canReset }: { saver: ReturnType<typeof useSaver>; onSave: () => void; onReset: () => void; resetLabel?: string; canReset: boolean }) {
  const [armed, setArmed] = useState(false);
  return (
    <div className={a.row}>
      <button type="button" className={a.btn} disabled={saver.pending} onClick={onSave} data-testid="content-save">
        {saver.pending ? "Saving…" : "Save"}
      </button>
      {canReset && (
        <button
          type="button"
          className={a.btnDanger}
          data-armed={armed ? "true" : undefined}
          disabled={saver.pending}
          data-testid="content-reset"
          onBlur={() => setArmed(false)}
          onClick={() => {
            if (!armed) return setArmed(true);
            setArmed(false);
            onReset();
          }}
        >
          {armed ? "Click again to confirm" : resetLabel}
        </button>
      )}
      {saver.result && (
        <span className={saver.result.ok ? a.ok : a.err} role="status">
          {saver.result.message}
        </span>
      )}
    </div>
  );
}

/* ---------------- stories ---------------- */

type StoryPatch = NonNullable<ContentOverrides["stories"]>[string];

function StoriesEditor({ defaults, saved }: { defaults: EditorDefaults["stories"]; saved: Record<string, StoryPatch> }) {
  const [id, setId] = useState(defaults[0]?.id ?? "");
  const base = defaults.find((d) => d.id === id)!;
  const patch = saved[id];
  return (
    <div className={a.editor}>
      <label className={a.field}>
        Story panel
        <select className={a.select} value={id} onChange={(e) => setId(e.target.value)} data-testid="story-select">
          {defaults.map((d) => (
            <option key={d.id} value={d.id}>
              {d.location} · {d.title}
              {saved[d.id] ? " (edited)" : ""}
            </option>
          ))}
        </select>
      </label>
      <StoryForm key={id} base={base} patch={patch} saved={saved} />
    </div>
  );
}

function StoryForm({ base, patch, saved }: { base: EditorDefaults["stories"][number]; patch?: StoryPatch; saved: Record<string, StoryPatch> }) {
  const [kicker, setKicker] = useState(patch?.kicker ?? base.kicker);
  const [title, setTitle] = useState(patch?.title ?? base.title);
  const [narration, setNarration] = useState<string[]>(patch?.narration ?? base.narration);
  const [tradition, setTradition] = useState(patch?.tradition !== undefined ? (patch.tradition ?? "") : (base.tradition ?? ""));
  const saver = useSaver();

  const save = () => {
    const next: StoryPatch = { kicker: kicker.trim(), title: title.trim(), narration: narration.map((p) => p.trim()).filter(Boolean) };
    if (base.tradition !== null || tradition.trim()) next.tradition = tradition.trim() || null;
    saver.run(() => saveContent("stories", JSON.stringify({ ...saved, [base.id]: next })));
  };
  const reset = () => {
    const rest = { ...saved };
    delete rest[base.id];
    saver.run(
      () => (Object.keys(rest).length ? saveContent("stories", JSON.stringify(rest)) : resetContent("stories")),
      () => {
        setKicker(base.kicker);
        setTitle(base.title);
        setNarration(base.narration);
        setTradition(base.tradition ?? "");
      },
    );
  };

  return (
    <>
      <label className={a.field}>
        Small label above the title
        <input className={a.input} value={kicker} maxLength={80} onChange={(e) => setKicker(e.target.value)} />
      </label>
      <label className={a.field}>
        Title
        <input className={a.input} value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} data-testid="story-title-input" />
      </label>
      {narration.map((p, i) => (
        <div key={i} className={a.field}>
          <label htmlFor={`para-${i}`}>
            Paragraph {i + 1} ({p.length}/600)
          </label>
          <textarea id={`para-${i}`} className={a.textarea} value={p} maxLength={600} onChange={(e) => setNarration(narration.map((x, j) => (j === i ? e.target.value : x)))} />
          {narration.length > 1 && (
            <button type="button" className={a.btnGhost} style={{ justifySelf: "start", alignSelf: "flex-start" }} onClick={() => setNarration(narration.filter((_, j) => j !== i))}>
              Remove paragraph {i + 1}
            </button>
          )}
        </div>
      ))}
      {narration.length < 5 && (
        <button type="button" className={a.btnGhost} style={{ justifySelf: "start", alignSelf: "flex-start" }} onClick={() => setNarration([...narration, ""])}>
          + Add paragraph
        </button>
      )}
      <label className={a.field}>
        Tradition note (shown separately and labelled as tradition, not Scripture), optional
        <textarea className={a.textarea} value={tradition} maxLength={600} onChange={(e) => setTradition(e.target.value)} />
      </label>
      <p className={a.statLabel}>Original narration is written for this site. Keep Bible quotations in the Bible verses tab so they stay clearly labelled.</p>
      <SaveBar saver={saver} onSave={save} onReset={reset} resetLabel="Restore this story" canReset={!!patch} />
    </>
  );
}

/* ---------------- scripture ---------------- */

type VersePatch = NonNullable<ContentOverrides["scripture"]>[string];

function ScriptureEditor({ defaults, saved }: { defaults: EditorDefaults["scripture"]; saved: Record<string, VersePatch> }) {
  const [key, setKey] = useState(defaults[0]?.key ?? "");
  const base = defaults.find((d) => d.key === key)!;
  return (
    <div className={a.editor}>
      <label className={a.field}>
        Verse
        <select className={a.select} value={key} onChange={(e) => setKey(e.target.value)}>
          {defaults.map((d) => (
            <option key={d.key} value={d.key}>
              {d.ref}
              {saved[d.key] ? (saved[d.key].verified ? " (edited)" : " (draft, not shown)") : ""}
            </option>
          ))}
        </select>
      </label>
      <VerseForm key={key} base={base} saved={saved} />
    </div>
  );
}

function VerseForm({ base, saved }: { base: EditorDefaults["scripture"][number]; saved: Record<string, VersePatch> }) {
  const patch = saved[base.key];
  const [ref, setRef] = useState(patch?.ref ?? base.ref);
  const [text, setText] = useState(patch?.text ?? base.text);
  const [verified, setVerified] = useState(patch?.verified ?? false);
  const saver = useSaver();
  const save = () => saver.run(() => saveContent("scripture", JSON.stringify({ ...saved, [base.key]: { ref: ref.trim(), text: text.trim(), verified } })));
  const reset = () => {
    const rest = { ...saved };
    delete rest[base.key];
    saver.run(
      () => (Object.keys(rest).length ? saveContent("scripture", JSON.stringify(rest)) : resetContent("scripture")),
      () => {
        setRef(base.ref);
        setText(base.text);
        setVerified(false);
      },
    );
  };
  return (
    <>
      <div className={a.compare}>
        <strong>Original (World English Bible):</strong> {base.text}
      </div>
      <label className={a.field}>
        Reference
        <input className={a.input} value={ref} maxLength={40} onChange={(e) => setRef(e.target.value)} />
      </label>
      <label className={a.field}>
        Verse text
        <textarea className={a.textarea} value={text} maxLength={1200} onChange={(e) => setText(e.target.value)} />
      </label>
      <label className={a.check}>
        <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} />I have checked this word for word against the World English Bible.
      </label>
      <p className={a.statLabel}>Unchecked edits are saved as drafts and visitors keep seeing the original verse.</p>
      <SaveBar saver={saver} onSave={save} onReset={reset} resetLabel="Restore this verse" canReset={!!patch} />
    </>
  );
}

/* ---------------- quiz + riddles ---------------- */

type Q = { id: string; text: string; options: string[]; answer: number; explanation: string; ref?: string };

const toItems = (list: (QuizQuestion | Riddle)[]): Q[] =>
  list.map((q) => ({ id: q.id, text: "question" in q ? q.question : q.riddle, options: [...q.options], answer: q.answer, explanation: q.explanation, ref: "ref" in q ? q.ref : undefined }));

function QuestionsEditor({ kind, initial, original, edited, min, max }: { kind: "quiz" | "riddles"; initial: (QuizQuestion | Riddle)[]; original: (QuizQuestion | Riddle)[]; edited: boolean; min: number; max: number }) {
  const [items, setItems] = useState<Q[]>(() => toItems(initial));
  const saver = useSaver();
  const set = (i: number, patch: Partial<Q>) => setItems(items.map((q, j) => (j === i ? { ...q, ...patch } : q)));

  const save = () => {
    const out = items.map((q) => {
      const options = q.options.map((o) => o.trim()).filter(Boolean);
      const base = { id: q.id, options, answer: Math.min(q.answer, Math.max(0, options.length - 1)), explanation: q.explanation.trim() };
      return kind === "quiz" ? { ...base, question: q.text.trim(), ...(q.ref?.trim() ? { ref: q.ref.trim() } : {}) } : { ...base, riddle: q.text.trim() };
    });
    saver.run(() => saveContent(kind as OverrideKey, JSON.stringify(out)));
  };
  const add = () => {
    let n = items.length + 1;
    while (items.some((q) => q.id === `${kind === "quiz" ? "q" : "r"}${n}`)) n++;
    setItems([...items, { id: `${kind === "quiz" ? "q" : "r"}${n}`, text: "", options: ["", ""], answer: 0, explanation: "", ref: "" }]);
  };

  return (
    <div className={a.editor}>
      <p className={a.statLabel}>
        {items.length} {kind === "quiz" ? "questions" : "riddles"} (between {min} and {max}). Write each answer option on its own line and choose which one is correct.
      </p>
      {items.map((q, i) => (
        <fieldset key={q.id} className={a.item}>
          <legend className={a.h2} style={{ margin: 0 }}>
            {kind === "quiz" ? "Question" : "Riddle"} {i + 1}
          </legend>
          <label className={a.field}>
            {kind === "quiz" ? "Question" : "Riddle"}
            <textarea className={a.textarea} style={{ minHeight: 60 }} value={q.text} maxLength={kind === "quiz" ? 240 : 300} onChange={(e) => set(i, { text: e.target.value })} />
          </label>
          <label className={a.field}>
            Answer options, one per line (2 to 5)
            <textarea className={a.textarea} style={{ minHeight: 90 }} value={q.options.join("\n")} onChange={(e) => set(i, { options: e.target.value.split("\n").slice(0, 5) })} />
          </label>
          <label className={a.field}>
            Correct answer
            <select className={a.select} value={q.answer} onChange={(e) => set(i, { answer: Number(e.target.value) })}>
              {q.options.map((o, k) => (
                <option key={k} value={k}>
                  {k + 1}. {o || "(empty)"}
                </option>
              ))}
            </select>
          </label>
          <label className={a.field}>
            Explanation shown after answering
            <textarea className={a.textarea} style={{ minHeight: 60 }} value={q.explanation} maxLength={400} onChange={(e) => set(i, { explanation: e.target.value })} />
          </label>
          {kind === "quiz" && (
            <label className={a.field}>
              Bible reference (optional)
              <input className={a.input} value={q.ref ?? ""} maxLength={40} onChange={(e) => set(i, { ref: e.target.value })} />
            </label>
          )}
          {items.length > min && (
            <button type="button" className={a.btnGhost} style={{ justifySelf: "start", alignSelf: "flex-start" }} onClick={() => setItems(items.filter((_, j) => j !== i))}>
              Remove {kind === "quiz" ? "question" : "riddle"} {i + 1}
            </button>
          )}
        </fieldset>
      ))}
      {items.length < max && (
        <button type="button" className={a.btnGhost} style={{ justifySelf: "start", alignSelf: "flex-start" }} onClick={add}>
          + Add {kind === "quiz" ? "question" : "riddle"}
        </button>
      )}
      <SaveBar saver={saver} onSave={save} onReset={() => saver.run(() => resetContent(kind), () => setItems(toItems(original)))} canReset={edited} />
    </div>
  );
}
