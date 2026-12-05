/**
 * The Nativity characters a visitor can chat with on the stable page. Client-safe: names,
 * greetings and suggestions only. The prompts that shape each character live on the server
 * (src/server/chat/prompts.ts) and are never sent to the browser.
 */
export const CHAT_CHARACTERS = ["mary", "joseph", "angel", "shepherd", "wisemen"] as const;
export type ChatCharacter = (typeof CHAT_CHARACTERS)[number];

export interface CharacterInfo {
  id: ChatCharacter;
  name: string;
  role: string;
  /** the story panel this character belongs to (adds a "Chat" button there) */
  story: string;
  greeting: string;
  suggestions: string[];
}

export const CHARACTER_INFO: Record<ChatCharacter, CharacterInfo> = {
  mary: {
    id: "mary",
    name: "Mary",
    role: "Mother of Jesus",
    story: "st-mary",
    greeting: "Peace be with you, friend. Come in out of the cold. The baby is sleeping now — what would you like to ask me?",
    suggestions: ["Were you scared when the angel came?", "What was the journey to Bethlehem like?", "Did baby Jesus cry a lot?"],
  },
  joseph: {
    id: "joseph",
    name: "Joseph",
    role: "Carpenter of Nazareth",
    story: "st-joseph",
    greeting: "Welcome, traveller. Mind the low beam by the door. I’m Joseph — ask me anything you like.",
    suggestions: ["What was your dream about?", "Why did you have to go to Bethlehem?", "What do carpenters make?"],
  },
  angel: {
    id: "angel",
    name: "The Angel",
    role: "Messenger of the Lord",
    story: "st-angels",
    greeting: "Do not be afraid! I bring you good news of great joy. What would you like to know?",
    suggestions: ["What did you tell the shepherds?", "Are you Gabriel?", "What does an angel do all day?"],
  },
  shepherd: {
    id: "shepherd",
    name: "A Shepherd",
    role: "From the hills near Bethlehem",
    story: "st-shepherds",
    greeting: "Shalom! Forgive the smell of sheep — we ran straight here from the fields. What would you like to hear?",
    suggestions: ["What did the angels look like?", "Who looked after the sheep?", "Do your sheep have names?"],
  },
  wisemen: {
    id: "wisemen",
    name: "The Wise Men",
    role: "Travellers from the East",
    story: "st-magi",
    greeting: "Greetings, friend. We have travelled far, following a star. Ask us whatever you wish.",
    suggestions: ["Why did you bring gold, frankincense and myrrh?", "How did you follow the star?", "Were there really three of you?"],
  },
};

export const CHAT_LIMITS = {
  /** characters per visitor message */
  message: 400,
  /** messages kept in one conversation (older ones drop off) */
  history: 16,
} as const;

/** Longest a past turn may be when sent back to the server (the server refuses turns over 2,000 characters). */
const PAST_TURN_MAX = 1500;
/** Keeps the request well under the server's 16,000-character body limit. */
const HISTORY_BUDGET = 12_000;

/**
 * The part of a conversation to send with the next question: the most recent turns, long replies
 * shortened, and the oldest turns dropped if it would still be too big. Without this one long reply
 * would make every later message in the thread fail.
 */
export function historyForServer(history: { role: "user" | "assistant"; content: string }[]) {
  let out = history.slice(-CHAT_LIMITS.history).map((m) => ({
    role: m.role,
    content: m.content.length > PAST_TURN_MAX ? `${m.content.slice(0, PAST_TURN_MAX - 1)}…` : m.content,
  }));
  while (out.length > 1 && out.reduce((n, m) => n + m.content.length + 40, 0) > HISTORY_BUDGET) out = out.slice(1);
  while (out.length > 1 && out[0].role !== "user") out = out.slice(1);
  return out;
}
