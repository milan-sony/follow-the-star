"use client";

/**
 * World viewport: hosts the layers of the current scene, handles drag-to-pan, wheel zoom
 * and keyboard panning, and keeps the camera in sync with the window size.
 */
import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { camera, type CamState } from "./camera";
import { anyOverlayOpen, useGame } from "@/src/state/store";
import styles from "./World.module.css";

const WorldSize = createContext({ w: 1920, h: 1080 });

export function World({ w, h, start, children, label }: { w: number; h: number; start: CamState; children: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  // Set up the world + viewport size.
  useEffect(() => {
    camera.setWorld(w, h, start);
    const el = ref.current!;
    const ro = new ResizeObserver(() => camera.setViewport(el.clientWidth, el.clientHeight));
    ro.observe(el);
    camera.setViewport(el.clientWidth, el.clientHeight);
    camera.refresh();
    return () => ro.disconnect();
    // start is intentionally read once per scene mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h]);

  // Pointer drag + wheel zoom.
  useEffect(() => {
    const el = ref.current!;
    let down = false;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    let vx = 0;
    let vy = 0;
    let captured = false;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if ((e.target as HTMLElement).closest("[data-no-pan]")) return;
      down = true;
      captured = false;
      camera.dragDistance = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = performance.now();
      vx = vy = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      camera.dragDistance += Math.abs(dx) + Math.abs(dy);
      if (camera.dragDistance > 6) {
        if (!captured) {
          captured = true;
          el.setPointerCapture(e.pointerId);
          el.classList.add(styles.dragging);
        }
        camera.panBy(dx, dy);
        const now = performance.now();
        const dt = Math.max(1, now - lastT);
        vx = (dx / dt) * 1.2;
        vy = (dy / dt) * 1.2;
        lastT = now;
      }
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      if (captured) {
        el.releasePointerCapture(e.pointerId);
        el.classList.remove(styles.dragging);
        if (performance.now() - lastT < 80) camera.fling(vx, vy);
      }
    };
    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest("[data-no-pan]")) return;
      e.preventDefault();
      if (e.ctrlKey || Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        const rect = el.getBoundingClientRect();
        camera.zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - rect.left, e.clientY - rect.top);
      } else {
        camera.panBy(-e.deltaX, 0);
      }
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  // Keyboard: arrow keys pan, +/- zoom (ignored while typing or when a panel is open).
  useEffect(() => {
    const held = new Set<string>();
    let raf = 0;
    const tick = () => {
      raf = 0;
      if (held.size === 0) return;
      const sp = 14;
      let dx = 0;
      let dy = 0;
      if (held.has("ArrowLeft")) dx += sp;
      if (held.has("ArrowRight")) dx -= sp;
      if (held.has("ArrowUp")) dy += sp;
      if (held.has("ArrowDown")) dy -= sp;
      camera.panBy(dx, dy);
      raf = requestAnimationFrame(tick);
    };
    const typing = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      return t.closest("input, textarea, select, [contenteditable='true']") !== null;
    };
    const onKey = (e: KeyboardEvent) => {
      if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (anyOverlayOpen(useGame.getState().ui)) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(k)) {
        e.preventDefault();
        held.add(k);
        if (!raf) raf = requestAnimationFrame(tick);
      } else if (k === "+" || k === "=") camera.zoomAt(1.15);
      else if (k === "-" || k === "_") camera.zoomAt(1 / 1.15);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    };
    const clear = () => held.clear();
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clear);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <WorldSize.Provider value={{ w, h }}>
      <div ref={ref} className={styles.world} role="application" aria-label={label} aria-roledescription="explorable scene">
        {children}
      </div>
    </WorldSize.Provider>
  );
}

/** A parallax layer: an SVG the size of the world, moved by the camera. depth 1 = main ground. */
export function Layer({ depth = 1, children, className, interactive = true, z = 0 }: { depth?: number; children: ReactNode; className?: string; interactive?: boolean; z?: number }) {
  const { w, h } = useContext(WorldSize);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => camera.register(ref.current!, depth), [depth]);
  return (
    <div ref={ref} className={`${styles.layer} ${className ?? ""}`} style={{ width: w, height: h, zIndex: z, pointerEvents: interactive ? undefined : "none" }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={styles.svg}>
        {children}
      </svg>
    </div>
  );
}

export function useWorldSize() {
  return useContext(WorldSize);
}
