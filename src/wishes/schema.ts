/**
 * Wish validation + light moderation, shared by the wish form (client) and /api/wishes
 * (server). The server is authoritative; the client uses the same rules for instant feedback.
 * Visitor text is untrusted: it is only ever rendered as React text nodes, never as HTML.
 */
import { z } from "zod";

export const WISH_CATEGORIES = ["general", "prayer", "hope", "family", "peace", "gratitude", "blessing"] as const;
export type WishCategory = (typeof WISH_CATEGORIES)[number];

export const CATEGORY_LABEL: Record<WishCategory, string> = {
  general: "General Christmas wish",
  prayer: "Prayer",
  hope: "Hope",
  family: "Family",
  peace: "Peace",
  gratitude: "Gratitude",
  blessing: "Blessing",
};

export const NAME_MAX = 40;
export const MESSAGE_MIN = 3;
export const MESSAGE_MAX = 280;
/** Humans take a few seconds to write a wish; instant submissions are bots. */
export const MIN_FILL_MS = 2500;

/** NFKC, strip control/zero-width/bidi-override characters, collapse whitespace. */
export function cleanText(input: string): string {
  return input
    .normalize("NFKC")
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/g, "")
    .replace(/[​-‏‪-‮⁠-⁩﻿]/g, "")
    .replace(/[ \t\r\n]+/g, " ")
    .trim();
}

export const wishInputSchema = z.object({
  name: z
    .string()
    .max(200)
    .optional()
    .transform((v) => (v ? cleanText(v) : ""))
    .pipe(z.string().max(NAME_MAX, `Please keep your name under ${NAME_MAX} characters.`)),
  message: z
    .string()
    .max(2000)
    .transform(cleanText)
    .pipe(
      z
        .string()
        .min(MESSAGE_MIN, "Please write a few words for your wish.")
        .max(MESSAGE_MAX, `Please keep your wish under ${MESSAGE_MAX} characters.`),
    ),
  category: z.enum(WISH_CATEGORIES),
  /** honeypot: hidden from people, filled by bots */
  website: z.string().max(200).optional().default(""),
  /** ms between opening the form and submitting */
  elapsedMs: z.number().int().min(0).max(86_400_000),
});
export type WishInput = z.input<typeof wishInputSchema>;
export type WishClean = z.output<typeof wishInputSchema>;

// ---------------------------------------------------------------------------
// Moderation
// ---------------------------------------------------------------------------

const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(com|net|org|io|co|in|ru|xyz|info|biz|me|ly|gg|app|site|online|top|link)\b)/i;
const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const PHONE = /(?:\+?\d[\s().-]?){9,}/;
const HTMLISH = /<\s*\/?\s*[a-z!][^>]*>/i;
const REPEAT = /(.)\1{9,}/;

/** Clear abuse: rejected outright. Kept short and specific to avoid false positives. */
const BLOCK = ["fuck", "fucking", "motherfucker", "cunt", "nigger", "nigga", "faggot", "retard", "whore", "slut", "rape", "kill yourself", "kys"];
/** Possibly hurtful or off-topic: accepted but flagged for an admin to look at first. */
const FLAG = ["shit", "bitch", "bastard", "damn", "hell", "sex", "porn", "drugs", "hate", "stupid", "idiot", "die", "suicide", "crypto", "bitcoin", "casino", "loan", "buy now", "free money"];

/** "f.u.c.k", "f u c k", "fuuuck", "fvck" → comparable form */
function squash(text: string): string {
  return text
    .toLowerCase()
    .replace(/[0@]/g, "o")
    .replace(/[1!|]/g, "i")
    .replace(/3/g, "e")
    .replace(/[4]/g, "a")
    .replace(/[5$]/g, "s")
    .replace(/7/g, "t")
    .replace(/v/g, "u")
    .replace(/(.)\1+/g, "$1");
}

/**
 * Whole-word match (prefix match for strong words, so "fucker" is caught but "Scunthorpe" isn't).
 * Long strong words are also matched when spaced or dotted out ("m.o.t.h.e.r.f...").
 */
function hasWord(haystack: string, words: string[], strong = false): string | null {
  const plain = ` ${squash(haystack).replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ")} `;
  const joined = squash(haystack).replace(/[^a-z]/g, "");
  for (const w of words) {
    const sw = squash(w);
    if (plain.includes(` ${sw} `) || (strong && plain.includes(` ${sw}`))) return w;
    if (strong && sw.length >= 6 && !sw.includes(" ") && joined.includes(sw)) return w;
  }
  return null;
}

export type ModerationResult =
  | { action: "accept" }
  | { action: "flag"; reason: string }
  | { action: "reject"; reason: string; message: string };

export function moderate(w: { name: string; message: string }): ModerationResult {
  const all = `${w.name} ${w.message}`;
  if (LINK.test(all)) return { action: "reject", reason: "link", message: "Please leave out links and web addresses." };
  if (EMAIL.test(all)) return { action: "reject", reason: "email", message: "For your privacy, please leave out email addresses." };
  if (PHONE.test(all)) return { action: "reject", reason: "phone", message: "For your privacy, please leave out phone numbers." };
  if (HTMLISH.test(all)) return { action: "reject", reason: "markup", message: "Please write your wish as plain text." };
  const blocked = hasWord(all, BLOCK, true);
  if (blocked) return { action: "reject", reason: "language", message: "Please keep your wish kind and family-friendly." };
  if (REPEAT.test(w.message)) return { action: "flag", reason: "repeated characters" };
  const letters = w.message.replace(/[^\p{L}]/gu, "");
  const caps = w.message.replace(/[^A-Z]/g, "").length;
  if (letters.length >= 20 && caps / letters.length > 0.7) return { action: "flag", reason: "mostly capitals" };
  const flagged = hasWord(all, FLAG);
  if (flagged) return { action: "flag", reason: `contains “${flagged}”` };
  return { action: "accept" };
}

/** Comparable form for duplicate detection: case, spacing and punctuation don't matter. */
export function duplicateKey(message: string): string {
  return cleanText(message)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");
}
