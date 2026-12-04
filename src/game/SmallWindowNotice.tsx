"use client";

import { useEffect, useState } from "react";
import { Button } from "@/src/ui/kit";
import s from "./game.module.css";

/** A gentle (dismissible) note when a desktop browser window is very small. */
export default function SmallWindowNotice() {
  const [small, setSmall] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    const check = () => setSmall(window.innerWidth < 1000 || window.innerHeight < 600);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  if (!small || dismissed) return null;
  return (
    <div className={s.small} role="dialog" aria-label="Window size notice">
      <div>
        <h2>A larger window, please</h2>
        <p>Bethlehem is best explored in a bigger window. Try maximising your browser or pressing F11 for fullscreen.</p>
        <Button variant="ghost" onClick={() => setDismissed(true)}>
          Continue anyway
        </Button>
      </div>
    </div>
  );
}
