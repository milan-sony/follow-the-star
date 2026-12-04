"use client";

/**
 * GRAND FINALE — "Every star tells a story". The camera rises from the village lights to the
 * stable and the shared wish sky; community wishes gather around the Star of Bethlehem, then
 * the closing message, Isaiah 9:6 (WEB) and the Christmas greeting appear.
 * Optional and never gated on completing activities (unlocked once the stable is visited).
 */
import { useEffect, useState } from "react";
import { useGame } from "@/src/state/store";
import { Button } from "@/src/ui/kit";
import { BethlehemStar } from "@/src/art/props";
import { HillBand } from "@/src/art/nature";
import StarField, { SKY_NIGHT } from "@/src/fx/StarField";
import { connectSky, starPosition, useStars } from "@/src/wishes/useStars";
import { useContent } from "@/src/content/useContent";
import { travelTo } from "@/src/game/HUD";
import { useReducedMotion } from "../common";
import s from "./finale.module.css";

const MESSAGE = "Every star tells a story. Every wish carries hope. Every heart has a place in the Christmas story.";

export default function Finale() {
  const reduced = useReducedMotion();
  const stars = useStars((st) => st.stars);
  const total = useStars((st) => st.total);
  const verse = useContent().scripture["isaiah-9-6"];
  const [skipped, setSkipped] = useState(false);
  const [ended, setEnded] = useState(false);
  const instant = reduced || skipped;
  useEffect(() => {
    const t = setTimeout(() => setEnded(true), 13_800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => connectSky(), []);
  useEffect(() => {
    useGame.getState().markFinaleSeen();
  }, []);

  const sky = stars.slice(0, 240);
  const revisit = () => {
    useGame.getState().setUi({ phase: "world" });
    travelTo("bethlehem");
  };

  return (
    <div className={`${s.finale} ${instant ? s.instant : ""}`} data-testid="finale" onClick={() => !instant && !ended && setSkipped(true)}>
      <StarField theme={{ ...SKY_NIGHT, density: 1.2 }} reducedMotion={reduced} />
      <svg className={s.pano} viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g className={s.camera}>
          {/* community stars gather around the Star of Bethlehem */}
          <g className={s.wishes}>
            {sky.map((st, i) => {
              const p = starPosition(st.id);
              const x = 960 + (p.x - 0.5) * 1800;
              const y = 200 + (p.y - 0.4) * 600;
              const r = 2.2 * p.size * (st.featured ? 1.4 : 1);
              return (
                <g key={st.id} transform={`translate(${x} ${y})`}>
                  <g className={s.wishStar} style={{ animationDelay: `${instant ? 0 : 2.2 + (i % 40) * 0.06}s` }}>
                    <circle r={r * 5} fill="url(#g-starglow)" opacity={0.5} />
                    <circle r={r} fill="#fff1c9" />
                  </g>
                </g>
              );
            })}
          </g>
          <g className={s.star}>
            <BethlehemStar x={960} y={200} r={48} beam={700} />
          </g>
          {/* hills, the village lights and the stable */}
          <HillBand y={905} w={1920} color="#18214f" amp={44} seed={41} />
          <g className={s.lights}>
            {Array.from({ length: 34 }).map((_, k) => (
              <rect key={k} x={120 + k * 50 + (k % 3) * 11} y={925 - (k % 5) * 7 - (k > 10 && k < 22 ? 10 : 0)} width={5} height={7} rx={2} fill="#ffcf6b" opacity={k % 4 ? 0.95 : 0.5} />
            ))}
          </g>
          <HillBand y={965} w={1920} color="#121a40" amp={30} seed={43} />
          <g className={s.stable} transform="translate(960 1032) scale(0.85)">
            <ellipse cx={0} cy={6} rx={240} ry={40} fill="url(#g-lightpool)" />
            <path d="M-120 0 L-120 -74 Q-50 -120 0 -120 Q56 -120 120 -78 L120 0 Z" fill="#2a2234" />
            <path d="M-140 -68 L0 -120 L140 -68 L132 -60 L0 -108 L-132 -60 Z" fill="#6b5233" />
            <path d="M-78 0 L-78 -70 Q0 -102 78 -70 L78 0 Z" fill="#f3b75a" />
            <path d="M-78 0 L-78 -70 Q0 -102 78 -70 L78 0 Z" fill="url(#g-holylight)" />
            <circle cx={0} cy={-16} r={10} fill="#fff8e0" />
          </g>
          <path d="M0 1080 L0 1040 Q480 1020 960 1034 Q1440 1020 1920 1040 L1920 1080 Z" fill="#0c1230" />
        </g>
      </svg>

      <section className={s.text} aria-live="polite">
        <p className={`${s.message} ${s.t1}`}>“{MESSAGE}”</p>
        <figure className={`${s.verse} ${s.t2}`}>
          <figcaption className={s.ref}>{verse.ref}</figcaption>
          <blockquote className={s.quote}>“{verse.text}”</blockquote>
          <p className={s.translation}>World English Bible</p>
        </figure>
        <h1 className={`${s.merry} ${s.t3}`}>MERRY CHRISTMAS</h1>
        <p className={`${s.blessing} ${s.t3}`}>MAY THE LIGHT OF CHRIST SHINE IN EVERY HEART.</p>
        <p className={`${s.count} ${s.t4}`}>
          {total > 0 ? (
            <>
              <strong>{total}</strong> {total === 1 ? "wish is" : "wishes are"} shining in the sky above Bethlehem.
            </>
          ) : (
            "The sky above Bethlehem is waiting for its first wish."
          )}
        </p>
        <div className={`${s.buttons} ${s.t4}`} onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" onClick={revisit} data-testid="finale-revisit">
            Revisit the village
          </Button>
          <Button onClick={() => useGame.getState().setUi({ wishForm: true })} data-testid="finale-wish">
            Share a Christmas wish ✦
          </Button>
          <Button variant="ghost" onClick={() => useGame.getState().setUi({ wishList: true })} data-testid="finale-view">
            View community wishes
          </Button>
        </div>
      </section>
      {!instant && !ended && (
        <button type="button" className={s.skip} onClick={() => setSkipped(true)}>
          Show everything
        </button>
      )}
    </div>
  );
}
