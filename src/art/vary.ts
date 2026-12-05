import type { CSSProperties } from "react";

/**
 * Deterministic per-instance timing so figures and animals never move in sync (and server and
 * client render the same values). `base` is the animation's nominal duration in seconds.
 */
export function vary(x: number, y: number, base: number, salt = 0): CSSProperties {
  let h = (Math.round(x) * 73856093) ^ (Math.round(y) * 19349663) ^ (salt * 83492791);
  h = (h ^ (h >>> 13)) >>> 0;
  const a = (h % 1000) / 1000;
  const b = ((h >>> 10) % 1000) / 1000;
  return { animationDuration: `${(base * (0.8 + a * 0.5)).toFixed(2)}s`, animationDelay: `${(-b * base).toFixed(2)}s` };
}
