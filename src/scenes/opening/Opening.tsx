"use client";

/**
 * Opening cinematic (~11 s, skippable): stars appear → the Star of Bethlehem glows →
 * the camera descends over the hills → Bethlehem's lights → the stable → title.
 * While it plays, the first scenes are preloaded and real progress is shown.
 */
import { useEffect, useState } from "react";
import StarField from "@/src/fx/StarField";
import { BethlehemStar } from "@/src/art/props";
import { HillBand, Palm, Cypress, Sheep } from "@/src/art/nature";
import { StableBack, StableFront } from "@/src/art/buildings";
import { BabyInManger, Figure } from "@/src/art/figures";
import { useGame } from "@/src/state/store";
import { audio } from "@/src/audio/engine";
import { Button, IconButton } from "@/src/ui/kit";
import { SCENE_LOADERS } from "@/src/game/Game";
import { travelTo } from "@/src/game/HUD";
import s from "./opening.module.css";

export default function Opening() {
  const reduced = typeof window !== "undefined" && document.documentElement.dataset.reducedMotion === "true";
  const [done, setDone] = useState(reduced); // cinematic finished or skipped (reduced motion: show the end state)
  const [loaded, setLoaded] = useState(0);
  const muted = useGame((st) => st.settings.muted);
  const music = useGame((st) => st.settings.music);
  const setSettings = useGame((st) => st.setSettings);

  // Preload the first scenes + fonts, report real progress.
  useEffect(() => {
    const tasks: Promise<unknown>[] = [SCENE_LOADERS.nazareth(), SCENE_LOADERS.bethlehem(), SCENE_LOADERS.stable(), document.fonts?.ready ?? Promise.resolve()];
    let n = 0;
    tasks.forEach((t) =>
      t
        .catch(() => undefined)
        .finally(() => {
          n++;
          setLoaded(n / tasks.length);
        }),
    );
  }, []);

  useEffect(() => {
    if (reduced) return;
    const t = window.setTimeout(() => setDone(true), 10500);
    return () => window.clearTimeout(t);
  }, [reduced]);

  const ready = loaded >= 1;

  const enter = () => {
    audio.unlock();
    useGame.getState().markIntroSeen();
    travelTo("nazareth");
  };

  return (
    <div className={s.opening} data-done={done ? "true" : "false"} data-testid="opening">
      <div className={s.sky}>
        <StarField reducedMotion={reduced} parallax={0} />
      </div>
      <svg className={s.pano} viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* the star stays fixed in the sky while the land rises into view */}
        <g className={s.star}>
          <BethlehemStar x={1500} y={150} r={40} beam={0} />
        </g>
        <g className={s.camera}>
          <HillBand y={720} w={1920} color="#1b2556" amp={70} seed={2} />
          {/* distant Bethlehem on its hill */}
          <g className={s.town}>
            <path d="M560 760 Q760 640 980 690 Q1140 650 1260 740 L1260 800 L560 800 Z" fill="#202b5e" />
            {TOWN.map(([x, w, h], i) => (
              <g key={i}>
                <rect x={x} y={760 - h - (i % 3) * 8} width={w} height={h + 40} fill={i % 2 ? "#2c3570" : "#26306a"} />
                <rect x={x} y={760 - h - (i % 3) * 8 - 4} width={w} height={4} fill="#323c7a" />
              </g>
            ))}
            <g className={s.lights}>
              {TOWN.map(([x, w, h], i) => (
                <rect key={i} x={x + w * 0.35} y={760 - h - (i % 3) * 8 + h * 0.35} width={5} height={7} rx={1.5} fill="#ffcf6b" />
              ))}
            </g>
          </g>
          <HillBand y={800} w={1920} color="#151e48" amp={60} seed={6} />
          <g>
            <Cypress x={420} y={850} s={0.9} />
            <Cypress x={455} y={858} s={0.7} />
            <Palm x={1580} y={880} s={1.1} />
          </g>
          {/* the stable on the near hillside */}
          <path d="M0 1080 L0 900 Q300 840 700 880 Q1100 820 1400 900 Q1700 860 1920 920 L1920 1080 Z" fill="#101836" />
          <g className={s.stable} transform="translate(1180 930) scale(0.42)">
            <StableBack x={0} y={0} />
            <Figure x={-110} y={110} size={150} look="mary" pose="kneelPray" />
            <Figure x={240} y={100} size={170} look="joseph" pose="staff" flip />
            <BabyInManger x={60} y={130} scale={1.4} />
            <StableFront x={0} y={0} />
          </g>
          <Sheep x={980} y={1010} s={1} />
          <Sheep x={1030} y={1030} s={0.9} flip />
          <Sheep x={900} y={1040} s={0.85} />
        </g>
      </svg>
      <div className={s.vignette} />

      <div className={s.titleBlock} data-show={done ? "true" : "false"}>
        <h1 className={s.title}>FOLLOW THE STAR</h1>
        <p className={s.subtitle}>A Living Bethlehem Experience</p>
        <p className={s.tagline}>An unforgettable journey through the story of the first Christmas.</p>
        <Button onClick={enter} disabled={!ready} className={s.enter} data-testid="enter-village" data-autofocus>
          {ready ? "ENTER THE VILLAGE" : "Preparing the village…"}
        </Button>
        <div className={s.progress} role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(loaded * 100)} data-ready={ready ? "true" : "false"}>
          <span style={{ width: `${Math.round(loaded * 100)}%` }} />
        </div>
      </div>

      <div className={s.controls}>
        {!done && (
          <Button variant="ghost" onClick={() => setDone(true)} data-testid="skip-intro">
            Skip intro ›
          </Button>
        )}
        <div className={s.sound}>
          <IconButton
            label={muted ? "Turn sound on" : "Turn sound off"}
            active={!muted}
            onClick={() => {
              audio.unlock();
              setSettings({ muted: !muted });
            }}
            data-testid="opening-sound"
          >
            {muted ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 9h4l5-4v14l-5-4H4z M17 9l5 6 M22 9l-5 6" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 9h4l5-4v14l-5-4H4z M17 8a5 5 0 010 8 M19.5 5.5a9 9 0 010 13" strokeLinejoin="round" />
              </svg>
            )}
          </IconButton>
          <label className={s.vol}>
            <span className="sr-only">Music volume</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(music * 100)}
              onChange={(e) => {
                audio.unlock();
                setSettings({ music: Number(e.target.value) / 100 });
              }}
              aria-label="Music volume"
            />
          </label>
        </div>
      </div>
      <p className={s.audioNote}>{audio.unlocked ? "" : "Sound starts when you press a button."}</p>
    </div>
  );
}

// [x, width, height] of distant houses
const TOWN: [number, number, number][] = [
  [640, 34, 30], [676, 28, 44], [706, 40, 36], [748, 30, 58], [780, 44, 40], [826, 30, 66], [858, 38, 48], [898, 30, 38],
  [930, 46, 54], [978, 32, 42], [1012, 40, 60], [1054, 30, 40], [1086, 38, 34], [1126, 30, 28], [1158, 36, 22],
];
