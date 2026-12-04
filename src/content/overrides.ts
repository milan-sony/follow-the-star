/**
 * Validation + merge of admin content overrides. Shared by the game (client) and the
 * admin server actions so both accept exactly the same shapes.
 */
import { z } from "zod";
import type { ContentBundle } from "./useContent";

export const storyOverrideSchema = z.object({
  kicker: z.string().min(1).max(80).optional(),
  title: z.string().min(1).max(80).optional(),
  narration: z.array(z.string().min(1).max(600)).min(1).max(5).optional(),
  tradition: z.string().max(600).optional().nullable(),
});

export const scriptureOverrideSchema = z.object({
  ref: z.string().min(3).max(40),
  text: z.string().min(3).max(1200),
  verified: z.boolean(),
});

export const quizQuestionSchema = z
  .object({
    id: z.string().min(1).max(40),
    question: z.string().min(3).max(240),
    options: z.array(z.string().min(1).max(140)).min(2).max(5),
    answer: z.number().int().min(0),
    explanation: z.string().min(1).max(400),
    ref: z.string().max(40).optional(),
  })
  .refine((q) => q.answer < q.options.length, { message: "answer must point at an option" });

export const riddleSchema = z
  .object({
    id: z.string().min(1).max(40),
    riddle: z.string().min(3).max(300),
    options: z.array(z.string().min(1).max(140)).min(2).max(5),
    answer: z.number().int().min(0),
    explanation: z.string().min(1).max(400),
  })
  .refine((q) => q.answer < q.options.length, { message: "answer must point at an option" });

export const contentOverridesSchema = z.object({
  stories: z.record(z.string(), storyOverrideSchema).optional(),
  scripture: z.record(z.string(), scriptureOverrideSchema).optional(),
  quiz: z.array(quizQuestionSchema).min(3).max(20).optional(),
  riddles: z.array(riddleSchema).min(1).max(10).optional(),
});

export type ContentOverrides = z.infer<typeof contentOverridesSchema>;

/** Keys stored in the content_overrides table. */
export const OVERRIDE_KEYS = ["stories", "scripture", "quiz", "riddles"] as const;
export type OverrideKey = (typeof OVERRIDE_KEYS)[number];

export function mergeOverrides(base: ContentBundle, raw: unknown): ContentBundle {
  const parsed = contentOverridesSchema.safeParse(raw);
  if (!parsed.success) return base;
  const o = parsed.data;
  const stories = { ...base.stories };
  for (const [id, patch] of Object.entries(o.stories ?? {})) {
    const cur = stories[id];
    if (!cur) continue;
    stories[id] = {
      ...cur,
      ...(patch.kicker ? { kicker: patch.kicker } : {}),
      ...(patch.title ? { title: patch.title } : {}),
      ...(patch.narration ? { narration: patch.narration } : {}),
      ...(patch.tradition !== undefined ? { tradition: patch.tradition ?? undefined } : {}),
    };
  }
  const scripture = { ...base.scripture };
  for (const [key, v] of Object.entries(o.scripture ?? {})) {
    // only verified edits to existing keys are shown publicly
    if (key in scripture && v.verified) (scripture as Record<string, { ref: string; text: string; translation: "WEB" }>)[key] = { ref: v.ref, text: v.text, translation: "WEB" };
  }
  return {
    ...base,
    stories,
    scripture,
    quiz: o.quiz ?? base.quiz,
    riddles: o.riddles ?? base.riddles,
  };
}
