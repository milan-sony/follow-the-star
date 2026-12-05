/**
 * Game state. `progress` and `settings` persist to localStorage (no account needed);
 * everything under `ui` is transient.
 */
import type { ChatCharacter } from "@/src/chat/characters";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { GameId, LocationId } from "@/src/content/types";

export interface Settings {
  master: number; // 0..1
  music: number;
  sfx: number;
  narration: number;
  muted: boolean;
  sfxOn: boolean;
  narrationAuto: boolean;
  reducedMotion: boolean | null; // null = follow the OS setting
  voiceURI: string | null;
  /** language of story panels and narration (menus and games stay English) */
  language: "en" | "ml";
}

export interface Progress {
  introSeen: boolean;
  /** the "how to explore" card was shown automatically once */
  helpSeen: boolean;
  visited: LocationId[];
  discovered: string[]; // story ids opened
  completed: GameId[];
  wishSubmitted: boolean;
  finaleSeen: boolean;
}

export interface HuntState {
  id: GameId;
  found: string[];
  hintItem: string | null;
}

export interface Toast {
  id: number;
  text: string;
  tone: "info" | "success" | "reward" | "notice";
}

export interface UiState {
  phase: "opening" | "world" | "finale";
  location: LocationId;
  traveling: LocationId | null;
  story: string | null;
  game: GameId | null;
  hunt: HuntState | null;
  map: boolean;
  settings: boolean;
  help: boolean;
  wishForm: boolean;
  wishList: boolean;
  /** the character being chatted with on the stable page */
  chat: ChatCharacter | null;
  toasts: Toast[];
}

interface Store {
  progress: Progress;
  settings: Settings;
  ui: UiState;
  setSettings: (s: Partial<Settings>) => void;
  setUi: (u: Partial<UiState>) => void;
  markVisited: (l: LocationId) => void;
  markDiscovered: (storyId: string) => void;
  completeGame: (g: GameId) => void;
  markWishSubmitted: () => void;
  markIntroSeen: () => void;
  markHelpSeen: () => void;
  markFinaleSeen: () => void;
  toast: (text: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: number) => void;
  resetProgress: () => void;
}

export const DEFAULT_SETTINGS: Settings = {
  master: 0.8,
  music: 0.55,
  sfx: 0.7,
  narration: 0.9,
  muted: false,
  sfxOn: true,
  narrationAuto: false,
  reducedMotion: null,
  voiceURI: null,
  language: "en",
};

const EMPTY_PROGRESS: Progress = {
  introSeen: false,
  helpSeen: false,
  visited: [],
  discovered: [],
  completed: [],
  wishSubmitted: false,
  finaleSeen: false,
};

const INITIAL_UI: UiState = {
  phase: "opening",
  location: "bethlehem",
  traveling: null,
  story: null,
  game: null,
  hunt: null,
  map: false,
  settings: false,
  help: false,
  wishForm: false,
  wishList: false,
  chat: null,
  toasts: [],
};

let toastSeq = 1;

export const useGame = create<Store>()(
  persist(
    (set) => ({
      progress: EMPTY_PROGRESS,
      settings: DEFAULT_SETTINGS,
      ui: INITIAL_UI,
      setSettings: (s) => set((st) => ({ settings: { ...st.settings, ...s } })),
      setUi: (u) => set((st) => ({ ui: { ...st.ui, ...u } })),
      markVisited: (l) =>
        set((st) => (st.progress.visited.includes(l) ? st : { progress: { ...st.progress, visited: [...st.progress.visited, l] } })),
      markDiscovered: (id) =>
        set((st) => (st.progress.discovered.includes(id) ? st : { progress: { ...st.progress, discovered: [...st.progress.discovered, id] } })),
      completeGame: (g) =>
        set((st) => (st.progress.completed.includes(g) ? st : { progress: { ...st.progress, completed: [...st.progress.completed, g] } })),
      markWishSubmitted: () => set((st) => ({ progress: { ...st.progress, wishSubmitted: true } })),
      markIntroSeen: () => set((st) => ({ progress: { ...st.progress, introSeen: true } })),
      markHelpSeen: () => set((st) => ({ progress: { ...st.progress, helpSeen: true } })),
      markFinaleSeen: () => set((st) => ({ progress: { ...st.progress, finaleSeen: true } })),
      toast: (text, tone = "info") =>
        // the same message again replaces the old one (and restarts its timer) instead of stacking up
        set((st) => ({ ui: { ...st.ui, toasts: [...st.ui.toasts.filter((t) => t.text !== text).slice(-2), { id: toastSeq++, text, tone }] } })),
      dismissToast: (id) => set((st) => ({ ui: { ...st.ui, toasts: st.ui.toasts.filter((t) => t.id !== id) } })),
      resetProgress: () => set((st) => ({ progress: EMPTY_PROGRESS, ui: { ...st.ui, hunt: null, game: null, story: null } })),
    }),
    {
      name: "fts-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (st) => ({ progress: st.progress, settings: st.settings }),
      version: 1,
      // deep-merge saved data over defaults so settings added later (e.g. language) get their default
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<{ progress: Progress; settings: Settings }>;
        return { ...current, progress: { ...current.progress, ...p.progress }, settings: { ...current.settings, ...p.settings } };
      },
    },
  ),
);

/** Overlay that blocks world interaction (panels, games, menus). */
export function anyOverlayOpen(ui: UiState) {
  return !!(ui.story || ui.game || ui.map || ui.settings || ui.help || ui.wishForm || ui.wishList || ui.chat || ui.traveling);
}
