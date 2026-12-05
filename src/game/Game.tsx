"use client";

/**
 * The game root (loaded only on desktop/laptop). Owns phase switching
 * (opening → world → finale), scene loading, global shortcuts and audio sync.
 */
import { lazy, Suspense, useEffect, type ComponentType } from "react";
import { useGame, anyOverlayOpen } from "@/src/state/store";
import type { LocationId } from "@/src/content/types";
import { useContentStore } from "@/src/content/useContent";
import { audio, type AmbienceId, type TrackId } from "@/src/audio/engine";
import { narrator } from "@/src/audio/narration";
import Defs from "@/src/art/Defs";
import BootScreen from "@/src/ui/BootScreen";
import { camera } from "./camera";
import HUD, { travelTo } from "./HUD";
import StoryPanel from "./StoryPanel";
import GameShell from "@/src/minigames/GameShell";
import { HelpPanel, JourneyMap, SettingsPanel, TravelTransition } from "./Overlays";
import { WishForm, WishList } from "@/src/wishes/WishPanels";
import { ChatLauncher, ChatPanel } from "@/src/chat/ChatPanel";
import SmallWindowNotice from "./SmallWindowNotice";
import s from "./game.module.css";

export const SCENE_LOADERS: Record<LocationId, () => Promise<{ default: ComponentType }>> = {
  nazareth: () => import("@/src/scenes/nazareth/Nazareth"),
  bethlehem: () => import("@/src/scenes/bethlehem/Bethlehem"),
  shepherds: () => import("@/src/scenes/shepherds/Shepherds"),
  stable: () => import("@/src/scenes/stable/Stable"),
  crib: () => import("@/src/scenes/crib/Crib"),
};

const SCENES: Record<LocationId, ComponentType> = {
  nazareth: lazy(SCENE_LOADERS.nazareth),
  bethlehem: lazy(SCENE_LOADERS.bethlehem),
  shepherds: lazy(SCENE_LOADERS.shepherds),
  stable: lazy(SCENE_LOADERS.stable),
  crib: lazy(SCENE_LOADERS.crib),
};

const Opening = lazy(() => import("@/src/scenes/opening/Opening"));
const Finale = lazy(() => import("@/src/scenes/finale/Finale"));

const SCENE_AUDIO: Record<LocationId, [TrackId, AmbienceId]> = {
  nazareth: ["pastorale", "nazareth"],
  bethlehem: ["pastorale", "village"],
  shepherds: ["field", "field"],
  stable: ["silent-night", "stable"],
  crib: ["silent-night", "stable"],
};

const ORDER: LocationId[] = ["nazareth", "bethlehem", "shepherds", "stable", "crib"];

export default function Game() {
  const phase = useGame((st) => st.ui.phase);
  const location = useGame((st) => st.ui.location);
  const settings = useGame((st) => st.settings);
  const loadContent = useContentStore((st) => st.load);

  // First time in the village: show the "how to explore" card once the travel animation has finished.
  const traveling = useGame((st) => st.ui.traveling);
  const helpSeen = useGame((st) => st.progress.helpSeen);
  useEffect(() => {
    if (phase !== "world" || traveling || helpSeen) return;
    const t = window.setTimeout(() => {
      const st = useGame.getState();
      if (st.ui.phase !== "world" || st.ui.traveling || st.progress.helpSeen) return;
      st.markHelpSeen();
      st.setUi({ help: true });
    }, 400);
    return () => window.clearTimeout(t);
  }, [phase, traveling, helpSeen]);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  // Sync audio levels and narration volume with settings.
  useEffect(() => {
    audio.setLevels({ master: settings.master, music: settings.music, sfx: settings.sfx, muted: settings.muted, sfxOn: settings.sfxOn });
    narrator.volume = settings.muted ? 0 : settings.narration * settings.master;
    narrator.voiceURI = settings.voiceURI;
  }, [settings]);

  // Reduced motion: explicit setting wins, otherwise follow the OS.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      const r = settings.reducedMotion ?? mq.matches;
      document.documentElement.dataset.reducedMotion = r ? "true" : "false";
      camera.reducedMotion = r;
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [settings.reducedMotion]);

  // Music + ambience follow the location.
  useEffect(() => {
    if (phase === "opening") {
      audio.playTrack("silent-night");
      audio.setAmbience("none");
    } else if (phase === "finale") {
      audio.playTrack("silent-night");
      audio.setAmbience("stable");
    } else {
      const [t, a] = SCENE_AUDIO[location];
      audio.playTrack(t);
      audio.setAmbience(a);
    }
  }, [phase, location]);

  // Keep the "visited" list in sync with where we are (e.g. after a reload).
  useEffect(() => {
    if (phase === "world") useGame.getState().markVisited(location);
  }, [phase, location]);

  // Global keyboard shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select") || e.ctrlKey || e.metaKey || e.altKey) return;
      const st = useGame.getState();
      if (st.ui.phase !== "world") return;
      const k = e.key.toLowerCase();
      if (k === "s") {
        audio.unlock();
        st.setSettings({ muted: !st.settings.muted });
        return;
      }
      if (k === "f") {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen?.().catch(() => undefined);
        return;
      }
      if (anyOverlayOpen(st.ui)) return;
      if (k === "m") st.setUi({ map: true });
      else if (k === "h" || k === "?") st.setUi({ help: true });
      else if (/^[1-5]$/.test(k)) travelTo(ORDER[Number(k) - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Any first interaction unlocks audio (autoplay policy).
  useEffect(() => {
    const unlock = () => audio.unlock();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const Scene = SCENES[location];

  return (
    <div className={s.root}>
      <Defs />
      {phase === "opening" && (
        <Suspense fallback={<BootScreen />}>
          <Opening />
        </Suspense>
      )}
      {phase === "world" && (
        <>
          <main className={s.stage} aria-label="Bethlehem world">
            <Suspense fallback={<BootScreen label="Walking on…" />}>
              <Scene key={location} />
            </Suspense>
          </main>
          <HUD />
          <StoryPanel />
          <GameShell />
          <JourneyMap />
          <SettingsPanel />
          <HelpPanel />
          <ChatLauncher />
          <ChatPanel />
        </>
      )}
      {phase === "finale" && (
        <Suspense fallback={<BootScreen />}>
          <Finale />
        </Suspense>
      )}
      <WishForm />
      <WishList />
      <TravelTransition />
      <SmallWindowNotice />
    </div>
  );
}
