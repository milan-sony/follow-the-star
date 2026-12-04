"use client";

/** Matching games: characters ↔ stories, and Bible verses ↔ scenes. Click left, then right. */
import { useEffect, useMemo, useState } from "react";
import { CHARACTER_MATCHES, VERSE_MATCHES } from "@/src/content/games";
import { useContent } from "@/src/content/useContent";
import { audio } from "@/src/audio/engine";
import type { GameProps } from "../types";
import { useHint } from "../useHint";
import st from "./games.module.css";

interface Pair {
  id: string;
  left: React.ReactNode;
  leftLabel: string;
  right: React.ReactNode;
  rightLabel: string;
}

/** Deterministic shuffle with no card left directly opposite its partner. */
export function derange<T>(a: readonly T[]): T[] {
  const idx = [...a.keys()].filter((i) => i % 2 === 1).concat([...a.keys()].filter((i) => i % 2 === 0));
  for (let i = 0; i < idx.length; i++) {
    if (idx[i] === i) {
      const j = i === idx.length - 1 ? i - 1 : i + 1;
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
  }
  return idx.map((i) => a[i]);
}

function Matcher({ ctl, pairs, leftTitle, rightTitle, done }: GameProps & { pairs: Pair[]; leftTitle: string; rightTitle: string; done: string }) {
  const rightOrder = useMemo(() => derange(pairs), [pairs]);
  const [sel, setSel] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [glow, setGlow] = useState<string | null>(null);

  useEffect(() => {
    ctl.setProgress(matched.length, pairs.length);
    if (matched.length === pairs.length) window.setTimeout(() => ctl.complete(done), 600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matched.length]);

  useHint(ctl, (tick) => {
    if (tick === 0) return;
    const target = sel ?? pairs.find((p) => !matched.includes(p.id))?.id;
    if (!target) return;
    setSel(target);
    setGlow(target);
    ctl.feedback("Hint: the matching card is glowing.", "hint");
  });

  function pickRight(id: string) {
    if (!sel) {
      ctl.feedback(`First choose from “${leftTitle}”.`, "info");
      return;
    }
    if (id === sel) {
      audio.sfx("found");
      setMatched((m) => [...m, id]);
      setSel(null);
      setGlow(null);
      ctl.feedback("A perfect match!", "good");
    } else {
      audio.sfx("wrong");
      setWrong(id);
      window.setTimeout(() => setWrong(null), 420);
      ctl.feedback("Not that one — try another.", "try");
    }
  }

  return (
    <div className={st.match}>
      <div className={st.col} role="group" aria-label={leftTitle}>
        <h3 className={st.h3small}>{leftTitle}</h3>
        {pairs.map((p) => {
          const isDone = matched.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              className={st.card}
              aria-pressed={sel === p.id}
              data-state={isDone ? "done" : undefined}
              disabled={isDone}
              onClick={() => {
                audio.sfx("click");
                setSel(sel === p.id ? null : p.id);
              }}
              aria-label={`${p.leftLabel}${isDone ? " (matched)" : ""}`}
              data-testid={`left-${p.id}`}
            >
              {isDone && <span className={st.pairTag}>✓ matched</span>}
              {p.left}
            </button>
          );
        })}
      </div>
      <div className={st.col} role="group" aria-label={rightTitle}>
        <h3 className={st.h3small}>{rightTitle}</h3>
        {rightOrder.map((p) => {
          const isDone = matched.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              className={`${st.card} ${glow === p.id ? st.glow : ""}`}
              data-state={isDone ? "done" : wrong === p.id ? "wrong" : undefined}
              disabled={isDone}
              onClick={() => pickRight(p.id)}
              aria-label={`${p.rightLabel}${isDone ? " (matched)" : ""}`}
              data-testid={`right-${p.id}`}
            >
              {p.right}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MatchCharacters({ ctl }: GameProps) {
  const pairs: Pair[] = CHARACTER_MATCHES.map((c) => ({
    id: c.id,
    left: <span className={st.cardName}>{c.name}</span>,
    leftLabel: c.name,
    right: <span>{c.story}</span>,
    rightLabel: c.story,
  }));
  return <Matcher ctl={ctl} pairs={pairs} leftTitle="Characters" rightTitle="Their part in the story" done="You know everyone in the Nativity story — and the part each one played." />;
}

export function MatchVerses({ ctl }: GameProps) {
  const { scripture } = useContent();
  const pairs: Pair[] = VERSE_MATCHES.map((v) => ({
    id: v.id,
    left: <span className={st.cardName}>{v.scene}</span>,
    leftLabel: v.scene,
    right: (
      <span className={st.verseText}>
        {scripture[v.verse].text}
        <span className={st.verseRef}>{scripture[v.verse].ref} · WEB</span>
      </span>
    ),
    rightLabel: `${scripture[v.verse].ref}: ${scripture[v.verse].text}`,
  }));
  return <Matcher ctl={ctl} pairs={pairs} leftTitle="Scenes" rightTitle="Bible verses" done="You have walked through the whole Christmas story in Scripture." />;
}
