"use client";

/**
 * Interactive scene objects. Hit areas are the actual SVG shapes (precise for irregular
 * art); each is a keyboard-focusable button with an accessible name and a tooltip.
 */
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { create } from "zustand";
import { camera, huntPositions } from "./camera";
import { anyOverlayOpen, useGame } from "@/src/state/store";
import { audio } from "@/src/audio/engine";
import type { GameId, LocationId } from "@/src/content/types";
import { vary } from "@/src/art/vary";
import anim from "@/src/art/anim.module.css";

interface TipState {
  tip: { label: string; hint?: string; x: number; y: number } | null;
  show: (label: string, hint: string | undefined, el: Element) => void;
  hide: () => void;
}

export const useTooltip = create<TipState>((set) => ({
  tip: null,
  show: (label, hint, el) => {
    const r = el.getBoundingClientRect();
    set({ tip: { label, hint, x: r.left + r.width / 2, y: r.top } });
  },
  hide: () => set({ tip: null }),
}));

/**
 * Guidance shown when the visitor tries to travel on too early (or asks "Show me"):
 * the unopened stories here glow and are tagged, or, when the missing stories are at
 * an earlier place, that place glows in the journey bar.
 */
interface GuideState {
  ids: string[];
  place: LocationId | null;
  show: (ids: string[], place?: LocationId | null) => void;
  clear: () => void;
}

export const useGuide = create<GuideState>((set) => ({
  ids: [],
  place: null,
  show: (ids, place = null) => set({ ids, place }),
  clear: () => set({ ids: [], place: null }),
}));

/** World positions of story hotspots, so guidance can fly the camera to them. */
export const storyPositions = new Map<string, { x: number; y: number }>();

/** Light up the given stories and fly the camera to the first one that is on this scene. */
export function guideToStories(ids: string[]) {
  useGuide.getState().show(ids);
  const pos = ids.map((id) => storyPositions.get(id)).find(Boolean);
  if (pos) camera.flyTo(pos.x, pos.y, camera.cam.zoom, 1000);
}

/** Remember which element opened a panel so focus can return to it on close. */
export const focusReturn: { el: HTMLElement | SVGElement | null } = { el: null };

interface HotspotProps {
  id: string;
  label: string;
  hint?: string;
  /** world position used to keep the hotspot on screen when focused by keyboard */
  at: [number, number];
  /** where the "undiscovered" sparkle sits; omit to hide */
  marker?: [number, number];
  onActivate?: () => void;
  /** default: open the story with this id */
  story?: string;
  children: ReactNode;
}

export function Hotspot({ id, label, hint, at, marker, onActivate, story, children }: HotspotProps) {
  const discovered = useGame((s) => s.progress.discovered.includes(story ?? id));
  const guided = useGuide((s) => s.ids.includes(story ?? id)) && !discovered;
  const show = useTooltip((s) => s.show);

  // story hotspots (the ones with a sparkle) register where they are, for guidance
  const storyKey = marker ? (story ?? id) : null;
  const [ax, ay] = at;
  useEffect(() => {
    if (!storyKey) return;
    storyPositions.set(storyKey, { x: ax, y: ay });
    return () => {
      storyPositions.delete(storyKey);
    };
  }, [storyKey, ax, ay]);
  const hide = useTooltip((s) => s.hide);

  const activate = (el: Element) => {
    if (camera.dragDistance > 6) return;
    const ui = useGame.getState().ui;
    if (anyOverlayOpen(ui) && !ui.story) return;
    hide();
    audio.sfx("open");
    focusReturn.el = el as SVGElement;
    if (onActivate) onActivate();
    else {
      useGame.getState().setUi({ story: story ?? id });
      useGame.getState().markDiscovered(story ?? id);
    }
  };

  const onKey = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      camera.dragDistance = 0;
      activate(e.currentTarget);
    }
  };

  return (
    <g
      className={guided ? "hot guided" : "hot"}
      role="button"
      tabIndex={0}
      aria-label={`${hint ? `${label}. ${hint}` : label}${guided ? ". A story is waiting here" : ""}`}
      data-hotspot={id}
      data-discovered={discovered ? "true" : "false"}
      data-guided={guided ? "true" : "false"}
      onClick={(e) => activate(e.currentTarget)}
      onKeyDown={onKey}
      onPointerEnter={(e) => {
        show(label, hint, e.currentTarget);
        audio.sfx("hover");
      }}
      onPointerLeave={hide}
      onFocus={(e) => {
        camera.ensureVisible(at[0], at[1]);
        // wait for the camera to settle before measuring
        const el = e.currentTarget;
        window.setTimeout(() => {
          if (document.activeElement === el) show(label, hint, el);
        }, 320);
      }}
      onBlur={hide}
    >
      {children}
      {marker && !discovered && (
        <g pointerEvents="none" transform={`translate(${marker[0]} ${marker[1]})`}>
          <g className={anim.bob}>
            <circle r={16} fill="url(#g-starglow)" opacity={0.9} />
            <path d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z" fill="#fff6d8" />
          </g>
        </g>
      )}
      {guided && (
        <g pointerEvents="none" transform={`translate(${(marker ?? at)[0]} ${(marker ?? at)[1]})`}>
          <circle r={30} fill="none" stroke="#f6d27a" strokeWidth={4} className={anim.guideRing} />
          <circle r={30} fill="none" stroke="#f6d27a" strokeWidth={3} className={anim.guideRing} style={{ animationDelay: "0.9s" }} />
          <g className={anim.bob} transform="translate(0 -46)">
            <rect x={-74} y={-17} width={148} height={30} rx={15} fill="rgba(20,14,4,0.86)" stroke="#f6d27a" strokeWidth={2} />
            <text y={4} textAnchor="middle" fontSize={17} fontWeight={700} fill="#f8dc8e" style={{ fontFamily: "inherit" }}>
              ✦ Story waiting
            </text>
          </g>
        </g>
      )}
    </g>
  );
}

/** A hidden-object item. Always drawn; clickable only during its hunt. */
export function HiddenItem({ hunt, item, x, y, children, r = 22 }: { hunt: GameId; item: string; x: number; y: number; children: ReactNode; r?: number }) {
  const active = useGame((s) => s.ui.hunt?.id === hunt);
  const found = useGame((s) => !!s.ui.hunt && s.ui.hunt.id === hunt && s.ui.hunt.found.includes(item));
  const hinted = useGame((s) => s.ui.hunt?.id === hunt && s.ui.hunt.hintItem === item);
  const ref = useRef<SVGGElement>(null);

  useEffect(() => {
    huntPositions.set(`${hunt}:${item}`, { x, y });
    return () => {
      huntPositions.delete(`${hunt}:${item}`);
    };
  }, [hunt, item, x, y]);

  const find = () => {
    if (camera.dragDistance > 6) return;
    const st = useGame.getState();
    const h = st.ui.hunt;
    if (!h || h.id !== hunt || h.found.includes(item)) return;
    audio.sfx("found");
    st.setUi({ hunt: { ...h, found: [...h.found, item], hintItem: h.hintItem === item ? null : h.hintItem } });
  };

  const clickable = active && !found;
  return (
    <g
      ref={ref}
      className={clickable ? "hidden-item" : undefined}
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      aria-label={clickable ? "Something small is hidden here" : undefined}
      data-hidden-item={`${hunt}:${item}`}
      style={{ cursor: clickable ? "pointer" : undefined }}
      onClick={clickable ? find : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                camera.dragDistance = 0;
                find();
              }
            }
          : undefined
      }
      onFocus={clickable ? () => camera.ensureVisible(x, y) : undefined}
    >
      {/* generous invisible hit area so small objects are easy to click */}
      {clickable && <circle cx={x} cy={y} r={r} fill="transparent" />}
      {children}
      {/* blended into the scene, but a brief sparkle every few seconds helps sharp eyes */}
      {clickable && !hinted && (
        <g pointerEvents="none" transform={`translate(${x + r * 0.45} ${y - r * 0.55})`}>
          <path d="M0 -7 L1.3 -1.3 L7 0 L1.3 1.3 L0 7 L-1.3 1.3 L-7 0 L-1.3 -1.3 Z" fill="#fff6d8" className={anim.glint} style={vary(x, y, 5.5, 11)} />
        </g>
      )}
      {hinted && (
        <g pointerEvents="none">
          <circle cx={x} cy={y} r={r + 10} fill="none" stroke="#f6d27a" strokeWidth={3} className={anim.holyPulse} />
        </g>
      )}
      {found && (
        <g pointerEvents="none" transform={`translate(${x} ${y - r - 6})`}>
          <circle r={9} fill="#e8b84a" />
          <path d="M-4 0 L-1 3 L4 -3" stroke="#1a1203" strokeWidth={2} fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}
