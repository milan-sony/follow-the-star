"use client";

/**
 * Minimal pointer-based drag and drop (mouse, pen and touch). Drop targets are any
 * elements with `data-drop="<id>"`. Every game also supports click-to-select, so drag
 * is never required.
 */
import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import st from "./games/games.module.css";

export interface DragState {
  item: string;
  x: number;
  y: number;
  over: string | null;
}

export function useDrag(onDrop: (item: string, target: string) => void, renderGhost: (item: string) => ReactNode) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const start = useRef<{ item: string; x: number; y: number; moved: boolean } | null>(null);
  const dropRef = useRef(onDrop);
  useEffect(() => {
    dropRef.current = onDrop;
  });

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const s = start.current;
      if (!s) return;
      if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 6) return;
      s.moved = true;
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-drop]");
      setDrag({ item: s.item, x: e.clientX, y: e.clientY, over: el?.dataset.drop ?? null });
    };
    const up = (e: PointerEvent) => {
      const s = start.current;
      start.current = null;
      if (!s || !s.moved) {
        setDrag(null);
        return;
      }
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-drop]");
      setDrag(null);
      if (el?.dataset.drop) dropRef.current(s.item, el.dataset.drop);
      // suppress the click that follows a drag
      const kill = (ev: MouseEvent) => {
        ev.stopPropagation();
        ev.preventDefault();
        window.removeEventListener("click", kill, true);
      };
      window.addEventListener("click", kill, true);
      window.setTimeout(() => window.removeEventListener("click", kill, true), 50);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  const bind = useCallback(
    (item: string) => ({
      onPointerDown: (e: RPointerEvent) => {
        if (e.button !== 0) return;
        start.current = { item, x: e.clientX, y: e.clientY, moved: false };
      },
      style: { touchAction: "none" as const },
      "data-dragging": drag?.item === item ? "true" : undefined,
    }),
    [drag?.item],
  );

  const ghost = drag ? (
    <div className={st.ghost} style={{ left: drag.x, top: drag.y }} aria-hidden="true">
      {renderGhost(drag.item)}
    </div>
  ) : null;

  return { drag, bind, ghost };
}
