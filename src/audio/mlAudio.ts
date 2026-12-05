/**
 * Pre-recorded narration clips, per language: public/audio/<lang>/ (made by scripts/tts_ml_sarvam.py).
 * Each manifest maps a hash of a spoken sentence to its clip, so an edited sentence (e.g. an admin
 * content override) simply has no clip and falls back to the browser voice.
 *
 * Caching: the manifest is revalidated on every load ("no-cache" → the browser asks the server
 * whether it changed), and clip URLs carry the manifest's version. Re-recording keeps file
 * names, so without this a browser could keep an outdated list, look for clips that no longer
 * exist, and go silent, or keep playing an old recording.
 */
import { textHash } from "./script";

export type ClipLang = "en" | "ml";

export interface ClipManifest {
  voice: string;
  license: string;
  generated: string;
  version?: string;
  clips: Record<string, string>;
}

const manifests: Partial<Record<ClipLang, ClipManifest | null>> = {};
const loading: Partial<Record<ClipLang, Promise<ClipManifest | null>>> = {};

export function loadClipManifest(lang: ClipLang): Promise<ClipManifest | null> {
  if (manifests[lang]) return Promise.resolve(manifests[lang]!);
  loading[lang] ??= fetch(`/audio/${lang}/manifest.json`, { cache: "no-cache" })
    .then((r) => (r.ok ? (r.json() as Promise<ClipManifest>) : null))
    .then((m) => (manifests[lang] = m && typeof m.clips === "object" ? m : null))
    .catch(() => null)
    .finally(() => {
      // a failed load can be retried next time a panel opens
      if (!manifests[lang]) delete loading[lang];
    });
  return loading[lang]!;
}

/** URL of the recorded clip for this exact text, if one exists. */
export function clipUrl(lang: ClipLang, text: string): string | undefined {
  const m = manifests[lang];
  const f = m?.clips[textHash(text)];
  if (!f) return undefined;
  return `/audio/${lang}/${f}${m.version ? `?v=${m.version}` : ""}`;
}
