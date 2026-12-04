"use client";

/**
 * Content access for the game. Bundled typed defaults are always available; editors'
 * overrides (saved from the admin dashboard) are fetched once and merged on top after
 * validation. If the fetch fails or data is invalid, the defaults are used.
 */
import { create } from "zustand";
import { SCRIPTURE, type Scripture, type ScriptureKey } from "./scripture";
import { STORY_BY_ID } from "./stories";
import { QUIZ, RIDDLES, INN_QUESTION, JOURNEY_QUESTION } from "./games";
import type { QuizQuestion, Riddle, Story } from "./types";
import { mergeOverrides, type ContentOverrides } from "./overrides";

export interface ContentBundle {
  stories: Record<string, Story>;
  scripture: Record<ScriptureKey, Scripture>;
  quiz: QuizQuestion[];
  riddles: Riddle[];
  innQuestion: QuizQuestion[];
  journeyQuestion: QuizQuestion[];
}

export const DEFAULT_CONTENT: ContentBundle = {
  stories: STORY_BY_ID,
  scripture: SCRIPTURE,
  quiz: QUIZ,
  riddles: RIDDLES,
  innQuestion: INN_QUESTION,
  journeyQuestion: JOURNEY_QUESTION,
};

interface ContentStore {
  content: ContentBundle;
  loaded: boolean;
  load: () => Promise<void>;
}

export const useContentStore = create<ContentStore>((set, get) => ({
  content: DEFAULT_CONTENT,
  loaded: false,
  load: async () => {
    if (get().loaded) return;
    set({ loaded: true });
    try {
      const res = await fetch("/api/content", { headers: { accept: "application/json" } });
      if (!res.ok) return;
      const data = (await res.json()) as { overrides?: ContentOverrides };
      if (data.overrides) set({ content: mergeOverrides(DEFAULT_CONTENT, data.overrides) });
    } catch {
      /* offline or backend not configured — keep defaults */
    }
  },
}));

export function useContent() {
  return useContentStore((s) => s.content);
}
