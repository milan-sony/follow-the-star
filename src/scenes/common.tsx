"use client";

/** Building blocks shared by scenes: the floating diorama plateau, streets, horizon. */
import type { ReactNode } from "react";
import { Box, pts, iso, type Vec3 } from "@/src/art/iso";
import { HillBand } from "@/src/art/nature";
import { rng } from "@/src/art/palette";
import StarField, { SKY_NIGHT, type SkyTheme } from "@/src/fx/StarField";
import { World, Layer } from "@/src/game/World";
import type { CamState } from "@/src/game/camera";
import { useGame } from "@/src/state/store";

export function useReducedMotion() {
  const pref = useGame((s) => s.settings.reducedMotion);
  return pref ?? (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}

/** Wraps a scene: sky canvas + world layers. */
export function SceneFrame({ w, h, start, label, sky = SKY_NIGHT, children }: { w: number; h: number; start: CamState; label: string; sky?: SkyTheme; children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <>
      <StarField theme={sky} reducedMotion={reduced} />
      <World w={w} h={h} start={start} label={label}>
        {children}
      </World>
    </>
  );
}

/** Screen-position helper for a scene whose ground origin is (gx, gy). */
export function grid(gx: number, gy: number) {
  return (i: number, j: number, z = 0) => {
    const p = iso(i, j, z);
    return { x: gx + p.x, y: gy + p.y };
  };
}

/** Painter's-order sorting for scene elements (back to front). */
export interface Placed {
  key: number;
  el: ReactNode;
}
export function sortPlaced(items: Placed[]) {
  return [...items].sort((a, b) => a.key - b.key).map((p) => p.el);
}

/**
 * A floating diorama: a flat ground slab of size I × J with earthen cliff faces,
 * so each location reads like a handcrafted miniature world.
 */
export function Plateau({ gx, gy, I, J, depth = 220, ground = "#6f604c", children }: { gx: number; gy: number; I: number; J: number; depth?: number; ground?: string; children?: ReactNode }) {
  const r = rng(I * 7 + J);
  const strata: ReactNode[] = [];
  for (let k = 0; k < 7; k++) {
    const y = 30 + k * 28 + r() * 10;
    strata.push(<path key={`l${k}`} d={`M0 ${y} Q${I * 0.25} ${y + 8} ${I * 0.5} ${y - 4} T${I} ${y + 6}`} stroke="rgba(20,14,10,0.25)" strokeWidth={2} fill="none" />);
  }
  const strataR: ReactNode[] = [];
  for (let k = 0; k < 7; k++) {
    const y = 30 + k * 28 + r() * 10;
    strataR.push(<path key={`r${k}`} d={`M0 ${y} Q${J * 0.3} ${y - 6} ${J * 0.6} ${y + 4} T${J} ${y - 2}`} stroke="rgba(10,8,6,0.3)" strokeWidth={2} fill="none" />);
  }
  return (
    <g>
      <Box
        x={gx}
        y={gy}
        w={I}
        d={J}
        h={depth}
        z={-depth}
        courses={0}
        mat={{ top: ground, left: "#4d4034", right: "#342b24", line: "rgba(0,0,0,0)" }}
        left={
          <g>
            {strata}
            <rect x={0} y={0} width={I} height={depth} fill="url(#g-cliffshade)" />
          </g>
        }
        right={
          <g>
            {strataR}
            <rect x={0} y={0} width={J} height={depth} fill="url(#g-cliffshade)" />
          </g>
        }
      />
      {/* grassy rim */}
      <polyline points={pts(gx, gy, [[0, J, 0], [I, J, 0], [I, 0, 0]])} fill="none" stroke="#56684f" strokeWidth={6} strokeLinejoin="round" opacity={0.8} />
      {children}
    </g>
  );
}

/** Irregular ground patch (grass, dirt) as a polygon in grid coordinates. */
export function Patch({ gx, gy, poly, fill, opacity = 1 }: { gx: number; gy: number; poly: [number, number][]; fill: string; opacity?: number }) {
  return <polygon points={pts(gx, gy, poly.map(([i, j]) => [i, j, 0] as Vec3))} fill={fill} opacity={opacity} />;
}

/** Cobbled street: a strip of iso tiles with stones. */
export function Street({ gx, gy, i0, j0, i1, j1, width = 70, seed = 3 }: { gx: number; gy: number; i0: number; j0: number; i1: number; j1: number; width?: number; seed?: number }) {
  const r = rng(seed);
  const alongI = Math.abs(i1 - i0) > Math.abs(j1 - j0);
  const poly: Vec3[] = alongI
    ? [
        [i0, j0 - width / 2, 0],
        [i1, j1 - width / 2, 0],
        [i1, j1 + width / 2, 0],
        [i0, j0 + width / 2, 0],
      ]
    : [
        [i0 - width / 2, j0, 0],
        [i1 - width / 2, j1, 0],
        [i1 + width / 2, j1, 0],
        [i0 + width / 2, j0, 0],
      ];
  const stones: ReactNode[] = [];
  const len = alongI ? Math.abs(i1 - i0) : Math.abs(j1 - j0);
  const n = Math.floor((len * width) / 260);
  for (let k = 0; k < n; k++) {
    const t = r();
    const o = (r() - 0.5) * width * 0.9;
    const i = alongI ? i0 + (i1 - i0) * t : i0 + o;
    const j = alongI ? j0 + o : j0 + (j1 - j0) * t;
    const p = iso(i, j);
    stones.push(<ellipse key={k} cx={gx + p.x} cy={gy + p.y} rx={4 + r() * 4} ry={2 + r() * 1.6} fill={r() > 0.5 ? "#9a8a72" : "#857560"} opacity={0.7} />);
  }
  return (
    <g>
      <polygon points={pts(gx, gy, poly)} fill="#8c7b63" />
      <polygon points={pts(gx, gy, poly)} fill="none" stroke="#6b5c48" strokeWidth={3} opacity={0.6} />
      {stones}
    </g>
  );
}

/** Far horizon: layered moonlit hills and the faint lights of distant villages. */
export function Horizon({ w, y, seed = 2, lights = true }: { w: number; y: number; seed?: number; lights?: boolean }) {
  const r = rng(seed * 31);
  return (
    <g>
      <HillBand y={y} w={w} color="#1b2556" amp={60} seed={seed} />
      {lights &&
        Array.from({ length: 18 }).map((_, k) => (
          <circle key={k} cx={r() * w} cy={y + 18 + r() * 40} r={1.4 + r() * 1.2} fill="#ffcf6b" opacity={0.55 + r() * 0.4} />
        ))}
      <HillBand y={y + 70} w={w} color="#16204a" amp={50} seed={seed + 3} />
      <HillBand y={y + 140} w={w} color="#111a3d" amp={40} seed={seed + 7} />
    </g>
  );
}

/** Large soft moonlight and mist overlay for atmosphere. */
export function Atmosphere({ w, h }: { w: number; h: number }) {
  return (
    <g pointerEvents="none">
      <rect x={0} y={0} width={w} height={h} fill="url(#g-moonlight)" />
      <rect x={0} y={h * 0.86} width={w} height={h * 0.14} fill="url(#g-mist)" />
    </g>
  );
}

export { Layer };
