import type { ScriptureKey } from "./scripture";

export type LocationId = "nazareth" | "bethlehem" | "shepherds" | "stable" | "crib";

export type GameId =
  | "basket"
  | "market-hunt"
  | "workshop-hunt"
  | "nazareth-hunt"
  | "sheep-hunt"
  | "stable-hunt"
  | "missing-star"
  | "riddle"
  | "gifts"
  | "decode"
  | "match-characters"
  | "quiz"
  | "match-verses"
  | "inn-question"
  | "journey-question";

/** A story panel opened by clicking a building, character or object. */
export interface Story {
  id: string;
  location: LocationId;
  /** small label above the title, e.g. "Bethlehem · The Bakery" */
  kicker: string;
  title: string;
  /** Original explanatory narration (not Scripture). Each string is a paragraph. */
  narration: string[];
  /** Direct Scripture quotations (WEB), shown separately and labelled. */
  scripture?: ScriptureKey[];
  /** Notes on tradition or history, clearly labelled as such. */
  tradition?: string;
  /** Optional activity launched from this panel. */
  game?: { id: GameId; cta: string };
}

export interface LocationMeta {
  id: LocationId;
  name: string;
  subtitle: string;
  order: number;
  /** progress label shown in the journey list */
  milestone: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  ref?: string;
}

export interface Riddle {
  id: string;
  riddle: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface HuntItem {
  id: string;
  label: string;
  /** hint text shown when the visitor asks for help */
  hint: string;
}

export interface HuntDef {
  id: GameId;
  location: LocationId;
  title: string;
  intro: string;
  items: HuntItem[];
  reward: string;
}
