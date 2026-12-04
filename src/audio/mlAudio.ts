/**
 * Pre-generated Malayalam narration clips (public/audio/ml/, made by scripts/tts_ml.py).
 * The manifest maps a hash of each spoken sentence to its clip, so if a sentence is edited
 * later (e.g. by an admin content override) its old clip is simply not used.
 */
import { textHash } from "./script";

export interface MlManifest {
  voice: string;
  license: string;
  generated: string;
  clips: Record<string, string>;
}

let manifest: MlManifest | null = null;
let loading: Promise<MlManifest | null> | null = null;

export function loadMlManifest(): Promise<MlManifest | null> {
  if (manifest) return Promise.resolve(manifest);
  loading ??= fetch("/audio/ml/manifest.json", { cache: "force-cache" })
    .then((r) => (r.ok ? (r.json() as Promise<MlManifest>) : null))
    .then((m) => (manifest = m && typeof m.clips === "object" ? m : null))
    .catch(() => null);
  return loading;
}

/** URL of the recorded clip for this exact text, if one exists. */
export function mlClip(text: string): string | undefined {
  const f = manifest?.clips[textHash(text)];
  return f ? `/audio/ml/${f}` : undefined;
}
