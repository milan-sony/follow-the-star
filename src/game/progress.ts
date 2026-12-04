import type { Progress } from "@/src/state/store";
import type { GameId } from "@/src/content/types";

export interface Milestone {
  id: string;
  label: string;
  done: boolean;
}

export const ALL_GAMES: GameId[] = [
  "basket",
  "market-hunt",
  "workshop-hunt",
  "nazareth-hunt",
  "sheep-hunt",
  "stable-hunt",
  "missing-star",
  "riddle",
  "gifts",
  "decode",
  "match-characters",
  "quiz",
  "match-verses",
  "inn-question",
  "journey-question",
];

/** The journey checklist shown in the map. Nothing here is required to reach the finale. */
export function journeyMilestones(p: Progress): Milestone[] {
  return [
    { id: "nazareth", label: "Nazareth discovered", done: p.visited.includes("nazareth") },
    { id: "bethlehem", label: "Bethlehem explored", done: p.visited.includes("bethlehem") && p.discovered.filter((d) => d.startsWith("bt-")).length >= 3 },
    { id: "shepherds", label: "Shepherds’ field visited", done: p.visited.includes("shepherds") },
    { id: "stable", label: "Nativity stable discovered", done: p.visited.includes("stable") },
    { id: "gifts", label: "Three gifts arranged", done: p.completed.includes("gifts") },
    { id: "wish", label: "Christmas wish shared", done: p.wishSubmitted },
  ];
}

/** The finale is offered once the stable has been visited — never gated on games. */
export function finaleUnlocked(p: Progress) {
  return p.visited.includes("stable");
}
