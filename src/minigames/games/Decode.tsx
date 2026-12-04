"use client";

/** Decode the Angels' Message — rebuild Luke 2:14 (WEB) from scattered word tiles. */
import { useEffect, useMemo, useState } from "react";
import { DECODE_WORDS } from "@/src/content/games";
import { useContent } from "@/src/content/useContent";
import { audio } from "@/src/audio/engine";
import { useDrag } from "../useDrag";
import type { GameProps } from "../types";
import { useHint } from "../useHint";
import st from "./games.module.css";

function shuffle(n: number, seed = 7) {
  const a = Array.from({ length: n }, (_, i) => i);
  let s = seed;
  for (let i = n - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function nextWordIs(placed: number, tile: number) {
  return tile === placed;
}

export default function Decode({ ctl }: GameProps) {
  const { scripture } = useContent();
  const order = useMemo(() => shuffle(DECODE_WORDS.length), []);
  const [placed, setPlaced] = useState(0); // number of words placed in order
  const [wrong, setWrong] = useState<number | null>(null);
  const [glow, setGlow] = useState<number | null>(null);

  useEffect(() => {
    ctl.setProgress(placed, DECODE_WORDS.length);
    if (placed === DECODE_WORDS.length) {
      window.setTimeout(() => ctl.complete(`“${DECODE_WORDS.join(" ")}” — ${scripture["luke-2-14"].ref}. The sky rings with praise!`), 700);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placed]);

  useHint(ctl, (tick) => {
    if (tick === 0 || placed >= DECODE_WORDS.length) return;
    if (tick === 1 && placed === 0) {
      ctl.feedback("Hint: the angels begin by giving glory to God.", "hint");
      return;
    }
    setGlow(placed);
    ctl.feedback(`Hint: the next word is glowing.`, "hint");
  });

  function tryTile(tile: number) {
    if (tile < placed) return;
    if (nextWordIs(placed, tile)) {
      audio.sfx("found");
      setPlaced((p) => p + 1);
      setGlow(null);
      ctl.feedback(placed + 1 < DECODE_WORDS.length ? "Yes!" : "", "good");
    } else {
      audio.sfx("wrong");
      setWrong(tile);
      window.setTimeout(() => setWrong(null), 420);
      ctl.feedback(`“${DECODE_WORDS[tile]}” comes later. Which word comes next?`, "try");
    }
  }

  const { bind, ghost, drag } = useDrag(
    (item, target) => {
      if (target === "sentence") tryTile(Number(item));
    },
    (item) => <span className={st.word}>{DECODE_WORDS[Number(item)]}</span>,
  );

  return (
    <div className={st.decode}>
      <div className={`${st.sentence} ${drag?.over === "sentence" ? st.dropOver : ""}`} data-drop="sentence" aria-label="The angels' message" aria-live="polite">
        {placed === 0 && <span className={st.slotHint}>Place the first word here…</span>}
        {DECODE_WORDS.slice(0, placed).map((w, i) => (
          <span key={i} className={st.word} data-state="placed">
            {w}
          </span>
        ))}
      </div>
      <div className={st.pool} role="group" aria-label="Scattered words">
        {order
          .filter((i) => i >= placed)
          .map((i) => (
            <button
              key={i}
              type="button"
              className={`${st.word} ${glow === i ? st.glow : ""}`}
              data-state={wrong === i ? "wrong" : undefined}
              {...bind(String(i))}
              onClick={() => tryTile(i)}
              data-testid={`word-${i}`}
            >
              {DECODE_WORDS[i]}
            </button>
          ))}
      </div>
      <p className={st.small} style={{ textAlign: "center" }}>
        Luke 2:14 · World English Bible
      </p>
      {ghost}
    </div>
  );
}
