"use client";

/** Heads-up display: location, journey progress, controls, hunt tracker, toasts, tooltip. */
import { useEffect, useState } from "react";
import { useGame } from "@/src/state/store";
import { LOCATIONS } from "@/src/content/stories";
import { GAME_META, HUNTS } from "@/src/content/games";
import type { GameId, LocationId } from "@/src/content/types";
import { audio } from "@/src/audio/engine";
import { camera, huntPositions } from "./camera";
import { useTooltip, useGuide, guideToStories } from "./Hotspot";
import { Button, IconButton } from "@/src/ui/kit";
import { HUNT_ICONS } from "@/src/art/huntItems";
import { journeyMilestones, finaleUnlocked, travelBlock, travelBlockMessage, storiesAt } from "./progress";
import s from "./hud.module.css";

export function travelTo(loc: LocationId) {
  const st = useGame.getState();
  if (st.ui.location === loc && st.ui.phase === "world") {
    st.setUi({ map: false });
    return;
  }
  const block = travelBlock(st.progress, loc);
  if (block) {
    audio.sfx("wrong");
    st.setUi({ map: false, story: null });
    const here = block.at === st.ui.location;
    st.toast(travelBlockMessage(block, here), "notice");
    // light up what still needs opening: the stories here, or the earlier place in the journey bar
    if (here) guideToStories(block.missing.map((m) => m.id));
    else useGuide.getState().show([], block.at);
    return;
  }
  // arriving where the guide pointed: keep its unopened stories lit up there
  const guide = useGuide.getState();
  if (guide.place === loc) guide.show(storiesAt(loc).filter((x) => !st.progress.discovered.includes(x.id)).map((x) => x.id));
  else guide.clear();
  audio.sfx("whoosh");
  st.setUi({ traveling: loc, map: false, story: null, hunt: st.ui.hunt && HUNTS[st.ui.hunt.id as keyof typeof HUNTS]?.location === loc ? st.ui.hunt : null });
}

export default function HUD() {
  const location = useGame((st) => st.ui.location);
  const settings = useGame((st) => st.settings);
  const setSettings = useGame((st) => st.setSettings);
  const setUi = useGame((st) => st.setUi);
  const meta = LOCATIONS.find((l) => l.id === location)!;
  const [fs, setFs] = useState(false);

  useEffect(() => {
    const on = () => setFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  const toggleFs = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => undefined);
  };

  return (
    <div className={s.hud} data-no-pan>
      <div className={s.topLeft}>
        <div className={s.logo} aria-hidden="true">
          <svg viewBox="-12 -12 24 24" width="26" height="26">
            <path d="M0 -11 L2.2 -2.2 L11 0 L2.2 2.2 L0 11 L-2.2 2.2 L-11 0 L-2.2 -2.2 Z" fill="#f6d27a" />
          </svg>
          <span>Follow the Star</span>
        </div>
        <div className={s.location} aria-live="polite">
          <span className={s.locName}>{meta.name}</span>
          <span className={s.locSub}>{meta.subtitle}</span>
          <StoryCount />
        </div>
      </div>

      <nav className={s.topRight} aria-label="Game controls">
        <IconButton label="Journey map" shortcut="M" onClick={() => setUi({ map: true })} data-testid="btn-map">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14" strokeLinejoin="round" />
          </svg>
        </IconButton>
        <IconButton label="Wishing sky" onClick={() => travelTo("crib")} data-testid="btn-wishes">
          <svg viewBox="-12 -12 24 24">
            <path d="M0 -10 L2.4 -2.4 L10 0 L2.4 2.4 L0 10 L-2.4 2.4 L-10 0 L-2.4 -2.4 Z" fill="currentColor" />
          </svg>
        </IconButton>
        <IconButton
          label={settings.muted ? "Unmute sound" : "Mute sound"}
          shortcut="S"
          active={!settings.muted}
          onClick={() => {
            audio.unlock();
            setSettings({ muted: !settings.muted });
          }}
          data-testid="btn-sound"
        >
          {settings.muted ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 9h4l5-4v14l-5-4H4z M17 9l5 6 M22 9l-5 6" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 9h4l5-4v14l-5-4H4z M17 8a5 5 0 010 8 M19.5 5.5a9 9 0 010 13" strokeLinejoin="round" />
            </svg>
          )}
        </IconButton>
        <IconButton label="Settings" onClick={() => setUi({ settings: true })} data-testid="btn-settings">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4 7h10 M18 7h2 M4 17h4 M12 17h8" strokeLinecap="round" />
            <circle cx="16" cy="7" r="2" />
            <circle cx="10" cy="17" r="2" />
          </svg>
        </IconButton>
        <IconButton label="Help" shortcut="H" onClick={() => setUi({ help: true })} data-testid="btn-help">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="9" />
            <path d="M9.5 9.5a2.5 2.5 0 015 0c0 2-2.5 2-2.5 4 M12 17h.01" strokeLinecap="round" />
          </svg>
        </IconButton>
        <IconButton label={fs ? "Exit fullscreen" : "Fullscreen"} shortcut="F" onClick={toggleFs}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            {fs ? <path d="M9 4v5H4 M15 4v5h5 M9 20v-5H4 M15 20v-5h5" /> : <path d="M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5" />}
          </svg>
        </IconButton>
      </nav>

      <JourneyBar />
      <HuntTracker />
      <ZoomControls />
      <Toasts />
      <SceneTooltip />
    </div>
  );
}

/** "Stories here: 3 of 6" — the gate to the next place opens when every story here has been opened. */
function StoryCount() {
  const location = useGame((st) => st.ui.location);
  const discovered = useGame((st) => st.progress.discovered);
  const here = storiesAt(location);
  if (!here.length) return null;
  const seen = here.filter((x) => discovered.includes(x.id)).length;
  const all = seen === here.length;
  const showMe = () => {
    audio.sfx("click");
    guideToStories(here.filter((x) => !discovered.includes(x.id)).map((x) => x.id));
  };
  return (
    <span className={s.storyRow}>
      <span className={s.storyCount} data-complete={all ? "true" : "false"} data-testid="story-count">
        {all ? "✦ All stories here discovered" : `Stories discovered here: ${seen} of ${here.length}`}
      </span>
      {!all && (
        <button type="button" className={s.showMe} onClick={showMe} data-testid="btn-show-stories" aria-label="Show me the stories still waiting here">
          Show me
        </button>
      )}
    </span>
  );
}

function JourneyBar() {
  const progress = useGame((st) => st.progress);
  const location = useGame((st) => st.ui.location);
  const items = journeyMilestones(progress);
  const done = items.filter((i) => i.done).length;
  const finale = finaleUnlocked(progress);
  const guidePlace = useGuide((st) => st.place);
  return (
    <div className={s.journey}>
      <ol className={s.nodes} aria-label="Journey">
        {LOCATIONS.map((l, i) => {
          const visited = progress.visited.includes(l.id);
          const here = l.id === location;
          const locked = !here && !!travelBlock(progress, l.id);
          return (
            <li key={l.id}>
              {i > 0 && <span className={s.link} data-on={visited ? "true" : "false"} aria-hidden="true" />}
              <button
                type="button"
                className={s.node}
                data-here={here ? "true" : "false"}
                data-visited={visited ? "true" : "false"}
                data-locked={locked ? "true" : "false"}
                data-guide={guidePlace === l.id && !here ? "true" : "false"}
                onClick={() => travelTo(l.id)}
                aria-label={`${l.name}${here ? " (you are here)" : visited ? " (visited)" : locked ? " (opens after you discover every story before it)" : ""}. Press ${i + 1} to travel.`}
                aria-current={here ? "location" : undefined}
                title={`${l.name} (${i + 1})`}
                data-testid={`node-${l.id}`}
              >
                <span aria-hidden="true">{visited ? "✦" : locked ? <LockIcon /> : i + 1}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <span className={s.journeyCount}>
        {done}/{items.length} milestones
      </span>
      {finale && (
        <Button
          variant="ghost"
          className={s.finaleBtn}
          onClick={() => {
            audio.sfx("star");
            useGame.getState().setUi({ phase: "finale", story: null, game: null, hunt: null });
          }}
          data-testid="btn-finale"
        >
          ✦ Every Star Tells a Story
        </Button>
      )}
    </div>
  );
}

function HuntTracker() {
  const hunt = useGame((st) => st.ui.hunt);
  const location = useGame((st) => st.ui.location);
  useEffect(() => {
    if (!hunt) return;
    const def = HUNTS[hunt.id as keyof typeof HUNTS];
    if (hunt.found.length === def.items.length) {
      const st = useGame.getState();
      audio.sfx("reward");
      st.completeGame(hunt.id);
      st.toast(`✦ ${def.title} complete! ${def.reward}`, "reward");
      st.setUi({ hunt: null });
    }
  }, [hunt]);
  if (!hunt) return null;
  const def = HUNTS[hunt.id as keyof typeof HUNTS];
  const elsewhere = def.location !== location;
  const hint = () => {
    const next = def.items.find((i) => !hunt.found.includes(i.id));
    if (!next) return;
    useGame.getState().setUi({ hunt: { ...hunt, hintItem: next.id } });
    useGame.getState().toast(`Hint: ${next.hint}`, "info");
    const pos = huntPositions.get(`${hunt.id}:${next.id}`);
    if (pos) camera.flyTo(pos.x, pos.y, Math.max(camera.cam.zoom, 1.25), 1200);
  };
  return (
    <section className={s.hunt} aria-label={`${def.title} checklist`} data-testid="hunt-tracker">
      <h2 className={s.huntTitle}>{def.title}</h2>
      <p className={s.huntMeta}>
        Found {hunt.found.length} of {def.items.length}
      </p>
      <ul className={s.huntList}>
        {def.items.map((it) => {
          const f = hunt.found.includes(it.id);
          return (
            <li key={it.id} data-found={f ? "true" : "false"}>
              <HuntIcon id={`${hunt.id}:${it.id}`} found={f} />
              <span className={s.huntLabel}>{it.label}</span>
              <span className="sr-only">{f ? " — found" : " — not yet found"}</span>
            </li>
          );
        })}
      </ul>
      {elsewhere && <p className={s.huntMeta}>These objects are in {LOCATIONS.find((l) => l.id === def.location)!.name}.</p>}
      <div className={s.huntActions}>
        <Button variant="ghost" onClick={hint} data-testid="hunt-hint">
          ✦ Hint
        </Button>
        <Button
          variant="quiet"
          onClick={() => {
            useGame.getState().setUi({ hunt: null });
          }}
        >
          Stop search
        </Button>
      </div>
    </section>
  );
}

/** Small picture of what to look for (the same drawing as in the scene), ticked once found. */
function HuntIcon({ id, found }: { id: string; found: boolean }) {
  const icon = HUNT_ICONS[id];
  return (
    <span className={s.huntIcon} data-found={found ? "true" : "false"} aria-hidden="true">
      {icon && (
        <svg viewBox={`${-icon[1]} ${-icon[1]} ${icon[1] * 2} ${icon[1] * 2}`} width="34" height="34">
          {icon[0]}
        </svg>
      )}
      {found && <span className={s.huntTick}>✓</span>}
    </span>
  );
}

function ZoomControls() {
  return (
    <div className={s.zoom} role="group" aria-label="Camera">
      <button type="button" aria-label="Zoom in (+)" title="Zoom in (+)" onClick={() => camera.zoomAt(1.2)}>
        +
      </button>
      <button type="button" aria-label="Zoom out (−)" title="Zoom out (−)" onClick={() => camera.zoomAt(1 / 1.2)}>
        −
      </button>
    </div>
  );
}

function Toasts() {
  const toasts = useGame((st) => st.ui.toasts);
  const dismiss = useGame((st) => st.dismissToast);
  // the wishing sky and the stable have a second row of controls above the journey bar
  const raised = useGame((st) => st.ui.location === "crib" || st.ui.location === "stable");
  useEffect(() => {
    if (toasts.length === 0) return;
    const t = toasts[0];
    const h = window.setTimeout(() => dismiss(t.id), t.tone === "notice" ? 8000 : t.tone === "reward" ? 6500 : 4800);
    return () => window.clearTimeout(h);
  }, [toasts, dismiss]);
  return (
    <div className={s.toasts} role="status" aria-live="polite" data-raised={raised ? "true" : "false"}>
      {toasts.map((t) => (
        <div key={t.id} className={s.toast} data-tone={t.tone}>
          {t.text}
          <button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

function SceneTooltip() {
  const tip = useTooltip((st) => st.tip);
  if (!tip) return null;
  return (
    <div className={s.tooltip} style={{ left: tip.x, top: tip.y }} role="tooltip">
      <strong>{tip.label}</strong>
      {tip.hint && <span>{tip.hint}</span>}
    </div>
  );
}

export function LockIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor" />
      <path d="M5 7V5a3 3 0 016 0v2" stroke="currentColor" strokeWidth="1.8" fill="none" />
    </svg>
  );
}

export const gameTitle = (id: GameId) => GAME_META[id].title;
