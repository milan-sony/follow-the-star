"use client";

/**
 * Shared frame for every activity: intro card → play (objective, progress, hint, restart,
 * feedback) → success celebration. Hidden-object hunts start in the world instead.
 */
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { useGame } from "@/src/state/store";
import { GAME_META, HUNTS } from "@/src/content/games";
import type { GameId } from "@/src/content/types";
import { audio } from "@/src/audio/engine";
import { Button, CloseButton, useDialog } from "@/src/ui/kit";
import { focusReturn } from "@/src/game/Hotspot";
import type { FeedbackTone, GameCtl, GameProps } from "./types";
import s from "@/src/game/panels.module.css";
import GoldBurst from "./GoldBurst";

const GAMES: Partial<Record<GameId, ComponentType<GameProps>>> = {
  basket: lazy(() => import("./games/Basket")),
  quiz: lazy(() => import("./games/Quiz").then((m) => ({ default: m.BibleQuiz }))),
  "inn-question": lazy(() => import("./games/Quiz").then((m) => ({ default: m.InnQuestion }))),
  "journey-question": lazy(() => import("./games/Quiz").then((m) => ({ default: m.JourneyQuestion }))),
  riddle: lazy(() => import("./games/Riddle")),
  gifts: lazy(() => import("./games/Gifts")),
  decode: lazy(() => import("./games/Decode")),
  "match-characters": lazy(() => import("./games/Match").then((m) => ({ default: m.MatchCharacters }))),
  "match-verses": lazy(() => import("./games/Match").then((m) => ({ default: m.MatchVerses }))),
  "missing-star": lazy(() => import("./games/MissingStar")),
};

export function isHunt(id: GameId): id is keyof typeof HUNTS {
  return id in HUNTS;
}

export default function GameShell() {
  const id = useGame((st) => st.ui.game);
  if (!id) return null;
  return <ShellInner key={id} id={id} />;
}

function ShellInner({ id }: { id: GameId }) {
  const meta = GAME_META[id];
  const alreadyDone = useGame((st) => st.progress.completed.includes(id));
  const [phase, setPhase] = useState<"intro" | "play" | "done">("intro");
  const [round, setRound] = useState(0);
  const hintTick = useRef(0);
  const hintFn = useRef<((tick: number) => void) | null>(null);
  const [progress, setProg] = useState<[number, number]>([0, 1]);
  const [fb, setFb] = useState<{ text: string; tone: FeedbackTone }>({ text: "", tone: "info" });
  const [doneMsg, setDoneMsg] = useState<string>("");

  const close = useCallback(() => {
    audio.sfx("close");
    useGame.getState().setUi({ game: null });
  }, []);
  const ref = useDialog(close, focusReturn.el);

  const ctl: GameCtl = useMemo(
    () => ({
      registerHint: (fn) => {
        hintFn.current = fn;
      },
      setProgress: (d, t) => setProg([d, t]),
      feedback: (text, tone = "info") => setFb({ text, tone }),
      complete: (message) => {
        audio.sfx("reward");
        useGame.getState().completeGame(id);
        setDoneMsg(message ?? "");
        setPhase("done");
      },
    }),
    [id],
  );

  // Move focus into each new phase (the previously focused button may have unmounted).
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    // play: focus the dialog itself so Tab enters the board; intro/done: the primary button
    const target = phase === "play" ? root : root.querySelector<HTMLElement>("[data-autofocus]");
    target?.focus({ preventScroll: true });
  }, [phase, round, ref]);

  const Game = GAMES[id];
  const hunt = isHunt(id);

  const start = () => {
    if (hunt) {
      useGame.getState().setUi({ game: null, story: null, hunt: { id, found: [], hintItem: null } });
      useGame.getState().toast(`Search started: ${meta.title}. Use the list on the left — hints are there too.`, "info");
      return;
    }
    setPhase("play");
  };

  const restart = () => {
    setRound((r) => r + 1);
    hintTick.current = 0;
    setProg([0, 1]);
    setFb({ text: "", tone: "info" });
    setPhase("play");
  };

  const pct = Math.round((progress[0] / Math.max(1, progress[1])) * 100);

  return (
    <div className={s.gameBackdrop} data-no-pan>
      <div ref={ref} className={s.game} role="dialog" aria-modal="true" aria-labelledby="game-title" tabIndex={-1} data-testid={`game-${id}`}>
        <header className={s.gameHead}>
          <div>
            <p className={s.kicker} style={{ margin: 0 }}>
              {meta.location}
            </p>
            <h2 id="game-title" className={s.gameTitle}>
              {meta.title}
            </h2>
          </div>
          {phase === "play" && (
            <div className={s.objective}>
              <span>{meta.objective}</span>
              <div className={s.progressBar} role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={progress[1]} aria-valuenow={progress[0]}>
                <span style={{ width: `${pct}%` }} />
              </div>
              <span aria-hidden="true">
                {progress[0]}/{progress[1]}
              </span>
            </div>
          )}
          <CloseButton onClick={close} label="Close activity" />
        </header>

        <div className={s.gameBody}>
          {phase === "intro" && (
            <div className={s.intro}>
              <GoldBurst small />
              <p className={s.introText}>{meta.intro}</p>
              <span className={s.objectivePill}>Goal: {meta.objective}</span>
              <p className={s.howTo}>
                <strong>How to play: </strong>
                {meta.howTo}
              </p>
              <div className={s.successActions}>
                <Button data-autofocus onClick={start} data-testid="game-start">
                  {hunt ? "Start searching" : alreadyDone ? "Play again" : "Begin"}
                </Button>
                <Button variant="quiet" onClick={close}>
                  Maybe later
                </Button>
              </div>
            </div>
          )}
          {phase !== "intro" && Game && (
            // kept mounted under the success card (so "Play again" is instant) but hidden and inert
            <div inert={phase === "done"} style={phase === "done" ? { visibility: "hidden" } : undefined}>
              <Suspense fallback={<p style={{ padding: 32 }}>Loading…</p>}>
                <Game key={round} ctl={ctl} />
              </Suspense>
            </div>
          )}
          {phase === "done" && (
            <div className={s.success} role="status" aria-live="polite" data-testid="game-success">
              <GoldBurst />
              <h3 className={s.successTitle}>Well done!</h3>
              <p className={s.successText}>{doneMsg || meta.reward}</p>
              <div className={s.successActions}>
                <Button data-autofocus onClick={close} data-testid="game-continue">
                  Continue exploring
                </Button>
                <Button variant="ghost" onClick={restart}>
                  Play again
                </Button>
              </div>
            </div>
          )}
        </div>

        {phase === "play" && (
          <footer className={s.gameFoot}>
            <p className={s.feedback} data-tone={fb.tone} role="status" aria-live="polite">
              {fb.text}
            </p>
            <Button
              variant="ghost"
              onClick={() => {
                hintTick.current += 1;
                audio.sfx("open");
                hintFn.current?.(hintTick.current);
              }}
              data-testid="game-hint"
            >
              ✦ Hint
            </Button>
            <Button variant="quiet" onClick={restart} data-testid="game-restart">
              ↺ Restart
            </Button>
          </footer>
        )}
      </div>
    </div>
  );
}
