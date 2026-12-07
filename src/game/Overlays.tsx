"use client";

/** Journey map, settings, help and the travel transition. */
import { useEffect, useState } from "react";
import { useGame } from "@/src/state/store";
import { LOCATIONS, STORIES } from "@/src/content/stories";
import { STORIES_ML } from "@/src/content/stories.ml";
import { clipUrl, loadClipManifest } from "@/src/audio/mlAudio";
import { GAME_META } from "@/src/content/games";
import type { LocationId } from "@/src/content/types";
import { narrator } from "@/src/audio/narration";
import { Button, CloseButton, Kbd, Ornament, Slider, Toggle, useDialog } from "@/src/ui/kit";
import { travelTo } from "./HUD";
import { ALL_GAMES, finaleUnlocked, journeyMilestones, storiesAt, travelBlock } from "./progress";
import { audio } from "@/src/audio/engine";
import { useChatAvailable } from "@/src/chat/ChatPanel";
import s from "./overlays.module.css";

export function Modal({ title, onClose, children, wide, testId }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean; testId?: string }) {
  const ref = useDialog(onClose);
  return (
    <div className={s.backdrop} data-no-pan onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className={`${s.modal} ${wide ? s.wide : ""}`} role="dialog" aria-modal="true" aria-labelledby="modal-title" tabIndex={-1} data-testid={testId}>
        <header className={s.head}>
          <h2 id="modal-title" className={s.title}>
            {title}
          </h2>
          <CloseButton onClick={onClose} />
        </header>
        <Ornament />
        <div className={s.body}>{children}</div>
      </div>
    </div>
  );
}

/* ---------------- Journey map ---------------- */

const MAP_POS: Record<string, [number, number]> = {
  nazareth: [180, 90],
  bethlehem: [330, 330],
  shepherds: [560, 380],
  stable: [470, 230],
  crib: [600, 110],
};

export function JourneyMap() {
  const open = useGame((st) => st.ui.map);
  const progress = useGame((st) => st.progress);
  const location = useGame((st) => st.ui.location);
  if (!open) return null;
  const close = () => useGame.getState().setUi({ map: false });
  const ms = journeyMilestones(progress);
  const gamesDone = ALL_GAMES.filter((g) => progress.completed.includes(g));
  return (
    <Modal title="Your Journey" onClose={close} wide testId="journey-map">
      <div className={s.mapGrid}>
        <svg className={s.map} viewBox="0 0 720 460" role="group" aria-label="Map of the journey from Nazareth to Bethlehem">
          <defs>
            <linearGradient id="parch" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#efe2c4" />
              <stop offset="1" stopColor="#d9c39a" />
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="712" height="452" rx="18" fill="url(#parch)" stroke="#a88458" strokeWidth="2" />
          <path d="M40 420 Q140 380 200 410 T380 420 T700 400" stroke="#b89a6a" strokeWidth="2" fill="none" opacity="0.6" />
          <path d="M60 160 q40 -40 80 0 q40 -40 80 0" stroke="#b89a6a" strokeWidth="2" fill="none" opacity="0.6" />
          <text x="60" y="440" fontSize="12" fill="#7a5e3a" fontFamily="var(--font-display)">
            Galilee to Judea
          </text>
          <path
            d="M180 90 C 220 180, 260 260, 330 330 S 470 300, 470 230 M330 330 C 420 400, 500 420, 560 380 M470 230 C 520 170, 560 130, 600 110"
            stroke="#8a5e2a"
            strokeWidth="3"
            strokeDasharray="8 8"
            fill="none"
          />
          {LOCATIONS.map((l, i) => {
            const [x, y] = MAP_POS[l.id];
            const visited = progress.visited.includes(l.id);
            const here = l.id === location;
            const locked = !here && !!travelBlock(progress, l.id);
            const seen = storiesAt(l.id).filter((x) => progress.discovered.includes(x.id)).length;
            const total = storiesAt(l.id).length;
            return (
              <g
                key={l.id}
                role="button"
                tabIndex={0}
                className={s.mapNode}
                aria-label={`Travel to ${l.name}${here ? " (you are here)" : visited ? " (visited)" : locked ? " (locked until every story before it is discovered)" : ""}. ${seen} of ${total} stories discovered.`}
                data-locked={locked ? "true" : "false"}
                onClick={() => travelTo(l.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    travelTo(l.id);
                  }
                }}
                data-testid={`map-${l.id}`}
              >
                {/* one click area over the circle and its labels (the gaps between them are clickable too) */}
                <rect x={x - 78} y={y - 28} width={156} height={110} rx={12} fill="transparent" />
                <circle cx={x} cy={y} r={here ? 26 : 22} fill={here ? "#e8b84a" : visited ? "#1e3a8a" : "#fff4de"} stroke="#7a5212" strokeWidth={2} />
                <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={here ? "#1d1404" : visited ? "#f6d27a" : "#7a5212"}>
                  {visited ? "✦" : locked ? "🔒" : i + 1}
                </text>
                <text x={x} y={y + 44} textAnchor="middle" fontSize="15" fontFamily="var(--font-display)" fontWeight="600" fill="#3a2610">
                  {l.name}
                </text>
                <text x={x} y={y + 60} textAnchor="middle" fontSize="12" fontStyle="italic" fill="#6b5232">
                  {l.subtitle}
                </text>
                <text x={x} y={y + 76} textAnchor="middle" fontSize="11.5" fill={seen === total ? "#7a5212" : "#6b5232"}>
                  {seen === total ? "✦ all stories discovered" : `stories ${seen} / ${total}`}
                </text>
              </g>
            );
          })}
        </svg>
        <div className={s.checklist}>
          <h3 className={s.h3}>Milestones</h3>
          <ul className={s.list}>
            {ms.map((m) => (
              <li key={m.id} data-done={m.done ? "true" : "false"}>
                <span aria-hidden="true">{m.done ? "✦" : "○"}</span> {m.label}
                <span className="sr-only">{m.done ? " — done" : " — not yet"}</span>
              </li>
            ))}
          </ul>
          <h3 className={s.h3}>
            Activities completed: {gamesDone.length} of {ALL_GAMES.length}
          </h3>
          <p className={s.note}>{gamesDone.length ? gamesDone.map((g) => GAME_META[g].title).join(" · ") : "Look for glowing places to discover stories and activities."}</p>
          <p className={s.note}>
            Open every story in a place to unlock the next one (quizzes and games are optional). You can always go back. Press the number keys 1–5 to travel.
          </p>
          {finaleUnlocked(progress) && (
            <Button
              onClick={() => {
                useGame.getState().setUi({ map: false, phase: "finale" });
              }}
            >
              ✦ See the finale
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- Settings ---------------- */

export function SettingsPanel() {
  const open = useGame((st) => st.ui.settings);
  const settings = useGame((st) => st.settings);
  const set = useGame((st) => st.setSettings);
  if (!open) return null;
  /** play the narrator reading the first story's title, in the chosen language */
  const testVoice = async () => {
    const lang = settings.language === "ml" ? "ml" : "en";
    const text = lang === "ml" ? (STORIES_ML[STORIES[0].id]?.title ?? STORIES[0].title) : STORIES[0].title;
    await loadClipManifest(lang);
    narrator.speakSequence([{ text, pause: 0, src: clipUrl(lang, text) }], lang);
  };
  const close = () => useGame.getState().setUi({ settings: false });
  return (
    <Modal title="Settings" onClose={close} testId="settings">
      <div className={s.settings}>
        <h3 className={s.h3}>Sound</h3>
        {!audio.available && <p className={s.note}>Audio isn’t available in this browser. Everything else works normally.</p>}
        <Toggle id="set-mute" label="Sound on" checked={!settings.muted} onChange={(v) => { audio.unlock(); set({ muted: !v }); }} />
        <Slider id="set-master" label="Master volume" value={settings.master} onChange={(v) => set({ master: v })} />
        <Slider id="set-music" label="Music" value={settings.music} onChange={(v) => set({ music: v })} />
        <Toggle id="set-sfx" label="Sound effects & ambience" checked={settings.sfxOn} onChange={(v) => set({ sfxOn: v })} />
        <Slider id="set-sfxvol" label="Effects volume" value={settings.sfx} onChange={(v) => set({ sfx: v })} />
        <h3 className={s.h3}>Narration</h3>
        <Slider id="set-narr" label="Narration volume" value={settings.narration} onChange={(v) => set({ narration: v })} />
        <div className={s.voiceRow}>
          <span>Narrator voice</span>
          <Button variant="ghost" onClick={() => void testVoice()} data-testid="test-voice">
            ♪ Test the voice
          </Button>
        </div>
        <p className={s.note}>
          Every story is read by the same recorded narrator in English and in Malayalam. Choose the language with the English / മലയാളം switch in any story. The full text is always shown on
          screen.
        </p>
        <h3 className={s.h3}>Comfort</h3>
        <Toggle
          id="set-motion"
          label="Reduce motion (fewer animations and camera moves)"
          checked={settings.reducedMotion ?? false}
          onChange={(v) => set({ reducedMotion: v })}
        />
        <h3 className={s.h3}>Progress</h3>
        <p className={s.note}>Your progress is saved only in this browser.</p>
        <Button
          variant="ghost"
          onClick={() => {
            useGame.getState().resetProgress();
            useGame.getState().toast("Progress reset. Your journey begins anew.", "info");
          }}
        >
          Reset my journey
        </Button>
      </div>
    </Modal>
  );
}

/* ---------------- Help ---------------- */

export function HelpPanel() {
  const open = useGame((st) => st.ui.help);
  const chatOn = useChatAvailable();
  if (!open) return null;
  const close = () => useGame.getState().setUi({ help: false });
  return (
    <Modal title="Welcome — how to explore" onClose={close} testId="help">
      <div className={s.help}>
        <ol className={s.steps}>
          <li>
            <strong>Look around.</strong> Drag the scene with your mouse (or use the arrow keys) and zoom with the mouse wheel.
          </li>
          <li>
            <strong>Click anything that glows gold.</strong> People, houses and objects open a story card. A little ✦ sparkle marks stories you haven’t opened yet.
          </li>
          <li>
            <strong>Listen or read.</strong> Each story card has a ♪ Listen button and an English / മലയാളം switch.
          </li>
          <li>
            <strong>Open every story to move on.</strong> The top-left counter shows how many stories you’ve discovered here; when all are open, the next place on the journey unlocks. Press <strong>Show me</strong> beside it to light up the stories still waiting.
          </li>
          <li>
            <strong>Games and quizzes are optional</strong> — every one has a Hint button and can be replayed.
          </li>
          <li>
            {chatOn ? (
              <>
                <strong>At the stable</strong>, chat with the people of the Nativity. Then add your own wish as a star in the shared sky.
              </>
            ) : (
              <>
                <strong>At the end of the journey</strong>, add your own wish as a star in the shared sky.
              </>
            )}
          </li>
        </ol>
        <h3 className={s.h3}>Keyboard</h3>
        <ul className={s.keys}>
          <li>
            <span>Look around</span>
            <span>
              <Kbd>←</Kbd> <Kbd>↑</Kbd> <Kbd>→</Kbd> <Kbd>↓</Kbd> · zoom <Kbd>+</Kbd> <Kbd>−</Kbd>
            </span>
          </li>
          <li>
            <span>Move between places</span>
            <span>
              <Kbd>Tab</Kbd> then <Kbd>Enter</Kbd>
            </span>
          </li>
          <li>
            <span>Journey map</span>
            <span>
              <Kbd>M</Kbd> · travel <Kbd>1</Kbd>–<Kbd>5</Kbd>
            </span>
          </li>
          <li>
            <span>Close a panel</span>
            <span>
              <Kbd>Esc</Kbd>
            </span>
          </li>
          <li>
            <span>Sound · fullscreen · help</span>
            <span>
              <Kbd>S</Kbd> · <Kbd>F</Kbd> · <Kbd>H</Kbd>
            </span>
          </li>
        </ul>
        <details className={s.credits}>
          <summary>Sources & credits</summary>
          <p className={s.note}>
            Bible quotations are from the World English Bible (public domain). Story narration is original; customs and traditions are labelled as such.
          </p>
          <p className={s.note}>
            <span lang="ml">മലയാളം: വേദഭാഗങ്ങൾ ഇന്ത്യൻ റിവൈസ്ഡ് വേർഷൻ (IRV) മലയാളം ബൈബിളിൽ നിന്ന്.</span> Malayalam Bible quotations: Indian Revised Version (IRV)
            Malayalam, © 2017, 2019 Bridge Communication Systems, used under{" "}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">
              CC BY-SA 4.0
            </a>{" "}
            (source:{" "}
            <a href="https://ebible.org/mal/" target="_blank" rel="noopener noreferrer">
              ebible.org/mal
            </a>
            ; quoted unchanged).
          </p>
          <p className={s.note}>Narration voice (English and Malayalam): generated with Sarvam AI (Bulbul v3, voice “Varun”).</p>
        </details>
        <div className={s.helpActions}>
          <Button onClick={close} data-autofocus data-testid="help-start">
            Start exploring ✦
          </Button>
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- Travel transition ---------------- */

export function TravelTransition() {
  const traveling = useGame((st) => st.ui.traveling);
  if (!traveling) return null;
  return <TravelCard key={traveling} to={traveling} />;
}

function TravelCard({ to }: { to: LocationId }) {
  const [stage, setStage] = useState<"in" | "title" | "out">("in");
  useEffect(() => {
    const reduced = document.documentElement.dataset.reducedMotion === "true";
    const t1 = window.setTimeout(
      () => {
        useGame.getState().setUi({ location: to, phase: "world" });
        useGame.getState().markVisited(to);
        setStage("title");
      },
      reduced ? 50 : 650,
    );
    const t2 = window.setTimeout(() => setStage("out"), reduced ? 900 : 1900);
    const t3 = window.setTimeout(() => useGame.getState().setUi({ traveling: null }), reduced ? 1000 : 2600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [to]);
  const meta = LOCATIONS.find((l) => l.id === to)!;
  return (
    <div className={s.travel} data-stage={stage} aria-live="polite" data-testid="travel">
      <div className={s.travelInner}>
        <p className={s.travelKicker}>Following the star to</p>
        <h2 className={s.travelTitle}>{meta.name}</h2>
        <p className={s.travelSub}>{meta.subtitle}</p>
      </div>
    </div>
  );
}
