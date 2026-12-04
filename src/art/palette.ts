/**
 * Shared colour system for every scene. Materials are pre-lit for a moonlit night:
 * light falls from the upper left, so top faces are lightest, left (south-west) faces
 * mid-tone and right (south-east) faces darkest. Warm lamp light is added with glows.
 */
export const P = {
  midnight: "#0b1433",
  night: "#060b1f",
  royal: "#1e3a8a",
  royal2: "#2a4aa8",
  gold: "#e8b84a",
  gold2: "#f6d27a",
  goldDeep: "#b8862a",
  amber: "#f59e0b",
  sandstone: "#d9b98c",
  terracotta: "#c2603f",
  cream: "#fff4de",
  lamp: "#ffcf6b",
  lampHot: "#fff1c4",
  shadow: "rgba(4, 8, 24, 0.45)",
} as const;

export interface Material {
  top: string;
  left: string;
  right: string;
  line: string; // stone course / plank lines
}

export const MAT = {
  stone: { top: "#c8ae87", left: "#9a8165", right: "#6a5a4b", line: "rgba(40,28,18,0.28)" },
  stoneWarm: { top: "#d2b088", left: "#a7835e", right: "#735a45", line: "rgba(46,28,14,0.28)" },
  plaster: { top: "#d9ccb3", left: "#ab9e89", right: "#756d62", line: "rgba(40,34,26,0.18)" },
  plasterCool: { top: "#cfc7b8", left: "#9c968c", right: "#6a6862", line: "rgba(30,30,40,0.18)" },
  terracotta: { top: "#c8694a", left: "#a2503a", right: "#74392c", line: "rgba(40,14,8,0.3)" },
  wood: { top: "#9a6c45", left: "#7a5234", right: "#553823", line: "rgba(20,10,4,0.35)" },
  woodDark: { top: "#6e4c33", left: "#563a27", right: "#3b281b", line: "rgba(10,6,2,0.4)" },
  clay: { top: "#b98a5e", left: "#94694a", right: "#6b4b37", line: "rgba(30,16,8,0.3)" },
  rock: { top: "#7f8090", left: "#5d5f70", right: "#41434f", line: "rgba(10,10,20,0.3)" },
  ground: { top: "#7d6c56", left: "#5f5243", right: "#463c32", line: "rgba(20,14,8,0.25)" },
  grass: { top: "#3f5040", left: "#2f3d33", right: "#232d27", line: "rgba(10,20,10,0.25)" },
  straw: { top: "#d8b86a", left: "#b4924a", right: "#866b35", line: "rgba(60,40,10,0.3)" },
} satisfies Record<string, Material>;

export type MaterialName = keyof typeof MAT;

export const FABRIC = {
  royal: "#2a4aa8",
  royalDark: "#1b2f72",
  terracotta: "#b9583a",
  ochre: "#c99a35",
  cream: "#e9dcc0",
  creamDark: "#bfae8e",
  wine: "#7a2e3a",
  plum: "#4d3566",
  teal: "#2d5b66",
  sand: "#b59a72",
  brown: "#6f4e37",
  brownDark: "#4c3424",
  white: "#f3ecdc",
  midnight: "#18245a",
} as const;

export const SKIN = ["#c58c63", "#a8714d", "#8a5a3c", "#d6a27a"] as const;

/** Deterministic pseudo-random generator so scenes look identical on every load. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}
