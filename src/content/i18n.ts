/**
 * Story-panel language support (English / Malayalam). Only story panels and narration are
 * translated; menus and mini-games stay in English (user decision, 2026-12-04).
 */
import type { LocationId } from "./types";
import type { ScriptureKey } from "./scripture";
import { STORIES_ML, LOCATIONS_ML } from "./stories.ml";
import { SCRIPTURE_ML } from "./scripture.ml";

export type Lang = "en" | "ml";

export interface LocalStory {
  kicker: string;
  title: string;
  narration: string[];
  tradition?: string;
  cta?: string;
}

export interface LocalVerse {
  ref: string;
  text: string;
  translation: string;
}

/** Fixed UI strings inside the story panel. */
export const PANEL_TEXT: Record<Lang, Record<"listen" | "stop" | "tradition" | "playing" | "scripture" | "story" | "noVoice" | "switchTo", string>> = {
  en: {
    listen: "♪ Listen",
    stop: "■ Stop narration",
    tradition: "Tradition & history",
    playing: "Narration playing — the full text is shown above.",
    scripture: "Scripture",
    story: "Story",
    noVoice: "This computer has no English voice installed, so narration can’t play. The full text is shown above.",
    switchTo: "Read in Malayalam",
  },
  ml: {
    listen: "♪ കേൾക്കുക",
    stop: "■ നിർത്തുക",
    tradition: "പാരമ്പര്യവും ചരിത്രവും",
    playing: "വിവരണം കേൾപ്പിക്കുന്നു — പൂർണ്ണ പാഠം മുകളിൽ കാണാം.",
    scripture: "തിരുവെഴുത്ത്",
    story: "കഥ",
    noVoice: "ഈ കമ്പ്യൂട്ടറിൽ മലയാളം ശബ്ദം ലഭ്യമല്ല, അതിനാൽ വിവരണം കേൾപ്പിക്കാനാവില്ല. പൂർണ്ണ പാഠം മുകളിൽ വായിക്കാം.",
    switchTo: "Read in English",
  },
};

const ML_TRANSLATION_LABEL = "ഇന്ത്യൻ റിവൈസ്ഡ് വേർഷൻ (IRV)";

export const malayalamAvailable = () => Object.keys(STORIES_ML).length > 0;
export const mlStory = (id: string): LocalStory | undefined => STORIES_ML[id];
export const mlVerse = (key: ScriptureKey): LocalVerse | undefined => {
  const v = SCRIPTURE_ML[key];
  return v ? { ref: v.ref, text: v.text, translation: ML_TRANSLATION_LABEL } : undefined;
};
export const mlLocation = (id: LocationId) => LOCATIONS_ML[id];
