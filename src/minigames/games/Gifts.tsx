"use client";

/** Arrange the Three Gifts — drag (or click) each gift onto the cushion bearing its name. */
import { useEffect, useMemo, useState } from "react";
import { GIFTS } from "@/src/content/games";
import { audio } from "@/src/audio/engine";
import { ItemIcon } from "../icons";
import { useDrag } from "../useDrag";
import type { GameProps } from "../types";
import { useHint } from "../useHint";
import st from "./games.module.css";

type GiftId = (typeof GIFTS)[number]["id"];
const LOOKS: Record<GiftId, string> = {
  gold: "the shining chest",
  frankincense: "the incense burner with fragrant smoke",
  myrrh: "the dark jar of perfumed resin",
};

export default function Gifts({ ctl }: GameProps) {
  // cushions in a fixed but non-matching order; gifts shuffled differently
  const cushionOrder = useMemo<GiftId[]>(() => ["myrrh", "gold", "frankincense"], []);
  const trayOrder = useMemo<GiftId[]>(() => ["frankincense", "myrrh", "gold"], []);
  const [placed, setPlaced] = useState<Record<string, GiftId>>({}); // cushion -> gift
  const [selected, setSelected] = useState<GiftId | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const [glowCushion, setGlowCushion] = useState<GiftId | null>(null);

  const placedGifts = Object.values(placed);
  const remaining = trayOrder.filter((g) => !placedGifts.includes(g));

  useEffect(() => {
    ctl.setProgress(placedGifts.length, 3);
    if (placedGifts.length === 3) {
      window.setTimeout(() => ctl.complete("Gold, frankincense and myrrh — treasures offered in worship to the newborn King."), 900);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placedGifts.length]);

  useHint(ctl, (tick) => {
    if (tick === 0 || remaining.length === 0) return;
    const g = remaining[0];
    if (tick === 1) ctl.feedback(`Hint: ${GIFTS.find((x) => x.id === g)!.name} is ${LOOKS[g]}.`, "hint");
    else {
      setGlowCushion(g);
      ctl.feedback(`Hint: the glowing cushion is where ${GIFTS.find((x) => x.id === g)!.name.toLowerCase()} belongs.`, "hint");
    }
  });

  function place(gift: GiftId, cushion: GiftId) {
    if (placed[cushion]) return;
    if (gift === cushion) {
      audio.sfx("star");
      setPlaced((p) => ({ ...p, [cushion]: gift }));
      setSelected(null);
      setGlowCushion(null);
      ctl.feedback(`${GIFTS.find((x) => x.id === gift)!.name} placed!`, "good");
    } else {
      audio.sfx("wrong");
      setWrong(cushion);
      window.setTimeout(() => setWrong(null), 450);
      ctl.feedback(`That cushion is for ${GIFTS.find((x) => x.id === cushion)!.name.toLowerCase()} — ${LOOKS[cushion]}. Try another.`, "try");
    }
  }

  const { bind, ghost, drag } = useDrag(
    (item, target) => place(item as GiftId, target as GiftId),
    (item) => <ItemIcon id={item} size={84} />,
  );

  return (
    <div className={st.gifts}>
      <p className={st.small} style={{ textAlign: "center" }}>
        {selected ? `Now choose the cushion for the ${LOOKS[selected]}.` : "Pick up a gift — drag it, or click it and then click a cushion."}
      </p>
      <div className={st.cushions}>
        {cushionOrder.map((c) => {
          const g = placed[c];
          const info = GIFTS.find((x) => x.id === c)!;
          return (
            <button
              key={c}
              type="button"
              className={`${st.cushion} ${drag?.over === c ? st.dropOver : ""} ${glowCushion === c ? st.glow : ""} ${wrong === c ? st.wrongShake : ""}`}
              data-drop={c}
              data-state={g ? "right" : undefined}
              onClick={() => selected && place(selected, c)}
              aria-label={g ? `${info.name} cushion — ${info.name} placed` : `${info.name} cushion${selected ? ` — place selected gift here` : ""}`}
              data-testid={`cushion-${c}`}
            >
              <div style={{ minHeight: 90, display: "grid", placeItems: "end center" }}>{g ? <ItemIcon id={g} size={90} /> : null}</div>
              <div className={st.pillow} aria-hidden="true" />
              <div>
                <div className={st.cushionName}>{info.name}</div>
                <p className={st.meaning}>{g ? info.meaning : " "}</p>
              </div>
            </button>
          );
        })}
      </div>
      <div className={st.giftTray} role="group" aria-label="Gifts to place">
        {remaining.map((g) => (
          <button
            key={g}
            type="button"
            className={st.gift}
            aria-pressed={selected === g}
            {...bind(g)}
            onClick={() => {
              audio.sfx("click");
              setSelected(selected === g ? null : g);
            }}
            aria-label={`Gift: ${LOOKS[g]}`}
            data-testid={`gift-${g}`}
          >
            <ItemIcon id={g} size={80} />
            <span>{LOOKS[g].replace(/^the /, "")}</span>
          </button>
        ))}
        {remaining.length === 0 && <p className={st.small}>All gifts are in place.</p>}
      </div>
      {ghost}
    </div>
  );
}
