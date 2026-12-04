"use client";

import { useEffect } from "react";
import type { GameCtl } from "./types";

/** Registers the latest hint handler with the game shell (re-registered every render so it sees fresh state). */
export function useHint(ctl: GameCtl, fn: (tick: number) => void) {
  useEffect(() => {
    ctl.registerHint(fn);
    return () => ctl.registerHint(null);
  });
}
