import type { Progress } from "@/src/state/store";
import type { GameId, LocationId } from "@/src/content/types";
import { LOCATIONS, STORIES } from "@/src/content/stories";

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

/**
 * Journey gate (user decision 2026-12-05): to move FORWARD to a place, every story at each earlier
 * place must have been opened. Games and quizzes are never required. Going back, or to a place
 * already visited, is always allowed, so saved progress can never lock anyone out.
 */
const ORDER = Object.fromEntries(LOCATIONS.map((l) => [l.id, l.order])) as Record<LocationId, number>;

export function storiesAt(loc: LocationId) {
  return STORIES.filter((s) => s.location === loc);
}

export interface TravelBlock {
  /** the earlier place that still has unopened stories */
  at: LocationId;
  missing: { id: string; title: string }[];
}

/** null when travel is allowed; otherwise the first place whose stories still need opening. */
export function travelBlock(p: Progress, to: LocationId): TravelBlock | null {
  if (p.visited.includes(to)) return null;
  for (const l of [...LOCATIONS].sort((a, b) => a.order - b.order)) {
    if (l.order >= ORDER[to]) break;
    const missing = storiesAt(l.id).filter((s) => !p.discovered.includes(s.id));
    if (missing.length) return { at: l.id, missing: missing.map((s) => ({ id: s.id, title: s.title })) };
  }
  return null;
}

/** Friendly explanation for the toast when travel is blocked. */
export function travelBlockMessage(b: TravelBlock, here = true) {
  const place = LOCATIONS.find((l) => l.id === b.at)!.name;
  const n = b.missing.length;
  const names = b.missing.slice(0, 3).map((m) => m.title).join(", ") + (n > 3 ? "…" : "");
  const where = here ? "They are glowing now: follow the “Story waiting” signs." : `Go back to ${place}: it is glowing in the journey bar.`;
  return `✦ Discover every story in ${place} before travelling on: ${n} still waiting (${names}). ${where}`;
}

/** The finale is offered once every story up to and including the stable has been opened (games never required). */
export function finaleUnlocked(p: Progress) {
  if (p.finaleSeen) return true;
  return LOCATIONS.filter((l) => l.order <= ORDER.stable).every((l) => storiesAt(l.id).every((s) => p.discovered.includes(s.id)));
}
