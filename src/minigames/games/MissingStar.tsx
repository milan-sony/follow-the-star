"use client";

/**
 * Find the Missing Star — three constellations each have an empty ring. The wandering
 * star (slightly more golden, gently pulsing) hides among decoy stars. Drag it to the ring
 * or click it and then click the ring.
 */
import { useEffect, useMemo, useState } from "react";
import { audio } from "@/src/audio/engine";
import { useDrag } from "../useDrag";
import type { GameProps } from "../types";
import { useHint } from "../useHint";
import st from "./games.module.css";
import anim from "@/src/art/anim.module.css";

interface Constellation {
  name: string;
  points: [number, number][];
  lines: [number, number][];
  missing: number; // index of the missing point
  wander: [number, number]; // where the lost star hides
}

const ROUNDS: Constellation[] = [
  {
    name: "The Shepherd’s Crook",
    points: [
      [420, 520],
      [430, 430],
      [440, 340],
      [455, 250],
      [500, 195],
      [565, 200],
      [595, 255],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
    missing: 3,
    wander: [820, 470],
  },
  {
    name: "The Little Lamb",
    points: [
      [380, 330],
      [460, 300],
      [560, 300],
      [640, 330],
      [690, 280],
      [400, 420],
      [620, 420],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [0, 5],
      [3, 6],
    ],
    missing: 2,
    wander: [210, 520],
  },
  {
    name: "The Star of Bethlehem",
    points: [
      [500, 150],
      [530, 300],
      [680, 330],
      [530, 360],
      [500, 520],
      [470, 360],
      [320, 330],
      [470, 300],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 0],
    ],
    missing: 6,
    wander: [860, 160],
  },
];

function decoys(seed: number) {
  let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) % 10000) / 10000;
  return Array.from({ length: 70 }, () => ({ x: 30 + r() * 940, y: 30 + r() * 560, r: 0.8 + r() * 2.2, d: r() * 3 }));
}

export default function MissingStar({ ctl }: GameProps) {
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState(false);
  const [hint, setHint] = useState(0);
  const [placing, setPlacing] = useState(false);
  const c = ROUNDS[Math.min(round, ROUNDS.length - 1)];
  const bg = useMemo(() => decoys(round * 991 + 17), [round]);

  useEffect(() => {
    ctl.setProgress(round, ROUNDS.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  useHint(ctl, (tick) => {
    if (tick === 0) return;
    setHint((h) => h + 1);
    ctl.feedback(
      tick === 1
        ? `Hint: the wandering star is in the ${c.wander[0] > 500 ? "right" : "left"} half of the sky, ${c.wander[1] > 300 ? "low down" : "up high"}.`
        : "Hint: the wandering star is circled in gold.",
      "hint",
    );
  });

  function solve() {
    audio.sfx("star");
    setPlacing(true);
    setSelected(false);
    ctl.feedback(`${c.name} shines complete!`, "good");
    window.setTimeout(() => {
      setPlacing(false);
      setHint(0);
      if (round + 1 >= ROUNDS.length) {
        ctl.setProgress(ROUNDS.length, ROUNDS.length);
        ctl.complete("Every star is home. The sky over the shepherds’ field is complete — just as God set the stars in their places.");
      } else setRound((r) => r + 1);
    }, 1300);
  }

  const { bind, ghost, drag } = useDrag(
    (_item, target) => {
      if (target === "ring") solve();
      else {
        audio.sfx("wrong");
        ctl.feedback("Drop the star inside the empty golden ring.", "try");
      }
    },
    () => (
      <svg width="40" height="40" viewBox="-20 -20 40 40">
        <circle r="14" fill="url(#g-starglow)" />
        <circle r="4" fill="#fff4c4" />
      </svg>
    ),
  );

  const target = c.points[c.missing];
  const starPos = placing ? target : c.wander;

  return (
    <div className={st.starGame}>
      <p className={st.starLegend}>{c.name}</p>
      <svg className={st.starSvg} viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`Night sky showing ${c.name} with one star missing`}>
        {bg.map((b, i) => (
          <circle
            key={i}
            cx={b.x}
            cy={b.y}
            r={b.r}
            fill="#e8eeff"
            className={anim.twinkle}
            style={{ animationDelay: `${b.d}s` }}
            onClick={() => {
              audio.sfx("wrong");
              ctl.feedback("That star is happy where it is. Look for the one glowing a little more golden.", "try");
            }}
          />
        ))}
        <g stroke="#f6d27a" strokeOpacity={0.5} strokeWidth={1.6} strokeDasharray="5 6">
          {c.lines.map(([a, b], i) => (
            <line key={i} x1={c.points[a][0]} y1={c.points[a][1]} x2={c.points[b][0]} y2={c.points[b][1]} />
          ))}
        </g>
        {c.points.map(([x, y], i) =>
          i === c.missing ? null : (
            <g key={i}>
              <circle cx={x} cy={y} r={12} fill="url(#g-starglow)" />
              <circle cx={x} cy={y} r={3.6} fill="#fffaf0" />
            </g>
          ),
        )}
        {/* the empty ring */}
        <g
          data-drop="ring"
          role="button"
          tabIndex={0}
          aria-label="Empty place in the star picture"
          className={st.starBtn}
          onClick={() => (selected ? solve() : ctl.feedback("First find the wandering golden star, then click here.", "info"))}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && selected) {
              e.preventDefault();
              solve();
            }
          }}
          data-testid="star-ring"
        >
          <circle cx={target[0]} cy={target[1]} r={22} fill="rgba(246,210,122,0.08)" stroke="#f6d27a" strokeWidth={drag?.over === "ring" ? 3 : 1.6} strokeDasharray="4 4" className={anim.holyPulse} />
        </g>
        {/* the wandering star */}
        <g
          role="button"
          tabIndex={0}
          aria-label="A wandering golden star"
          aria-pressed={selected}
          className={st.starBtn}
          {...bind("star")}
          style={{ touchAction: "none", transition: "transform 1.1s cubic-bezier(0.22,1,0.36,1)", transform: `translate(${starPos[0]}px, ${starPos[1]}px)` }}
          onClick={() => {
            audio.sfx("found");
            setSelected(true);
            ctl.feedback("You found the wandering star! Now click the empty ring — or drag the star there.", "good");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setSelected(true);
              ctl.feedback("Star selected. Now press Tab to reach the empty ring and press Enter.", "good");
            }
          }}
          data-testid="wander-star"
        >
          <circle r={18} fill="transparent" />
          <circle r={selected ? 16 : 10} fill="url(#g-starglow)" className={anim.twinkle} style={{ animationDuration: "1.8s" }} />
          <circle r={2.8} fill="#fff1c4" />
          {hint >= 2 && !placing && <circle r={28} fill="none" stroke="#f6d27a" strokeWidth={2.5} className={anim.holyPulse} />}
        </g>
      </svg>
      {ghost}
    </div>
  );
}
