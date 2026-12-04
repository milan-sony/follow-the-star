/**
 * Isometric (2:1 dimetric) drawing primitives.
 *
 * World axes: +i runs to the screen's lower-right, +j to the lower-left, +z up.
 * One unit along i or j moves 1px horizontally and 0.5px vertically; z is 1px per unit.
 *
 * Wall decoration is drawn in *face-local* coordinates — u across the wall (0..width),
 * y down from the top of the wall (0..height) — and an SVG matrix shears it onto the
 * wall, so arches, windows and stone courses are always in correct perspective.
 */
import type { ReactNode } from "react";
import { MAT, type Material, type MaterialName } from "./palette";

export type Vec3 = [number, number, number];

export function iso(i: number, j: number, z = 0): { x: number; y: number } {
  return { x: i - j, y: (i + j) / 2 - z };
}

/** Polygon "points" attribute from world coordinates, offset by an origin. */
export function pts(ox: number, oy: number, list: Vec3[]): string {
  return list
    .map(([i, j, z]) => {
      const p = iso(i, j, z);
      return `${(ox + p.x).toFixed(1)},${(oy + p.y).toFixed(1)}`;
    })
    .join(" ");
}

export function resolveMat(m: MaterialName | Material): Material {
  return typeof m === "string" ? MAT[m] : m;
}

/** Matrix for the left-front wall (the j = d face) of a box whose back corner is at (ox, oy). */
export function leftFaceMatrix(ox: number, oy: number, d: number, h: number, z0 = 0) {
  return `matrix(1 0.5 0 1 ${ox - d} ${oy + 0.5 * d - h - z0})`;
}
/** Matrix for the right-front wall (the i = w face). */
export function rightFaceMatrix(ox: number, oy: number, w: number, d: number, h: number, z0 = 0) {
  return `matrix(1 -0.5 0 1 ${ox + w - d} ${oy + 0.5 * (w + d) - h - z0})`;
}

export interface BoxProps {
  x: number;
  y: number;
  /** extent along i (left-front wall width) */
  w: number;
  /** extent along j (right-front wall width) */
  d: number;
  h: number;
  /** height of the box base above ground */
  z?: number;
  mat?: MaterialName | Material;
  /** decoration on the left-front wall, in local coords (u: 0..w, y: 0..h) */
  left?: ReactNode;
  /** decoration on the right-front wall, in local coords (u: 0..d, y: 0..h) */
  right?: ReactNode;
  /** decoration on the top face, in world coords relative to the box origin */
  top?: ReactNode;
  courses?: number; // stone course spacing; 0 disables
  noTop?: boolean;
  className?: string;
  stroke?: string;
}

/** Draw horizontal courses and staggered joints on a wall, in face-local coordinates. */
export function Courses({ w, h, spacing, color, offset = 0 }: { w: number; h: number; spacing: number; color: string; offset?: number }) {
  if (spacing <= 0) return null;
  const rows: ReactNode[] = [];
  let row = 0;
  for (let y = spacing; y < h - 1; y += spacing, row++) {
    rows.push(<line key={`r${y}`} x1={0} y1={y} x2={w} y2={y} />);
    const stagger = (row + offset) % 2 === 0 ? 0 : spacing * 0.9;
    for (let u = stagger + spacing * 1.8; u < w - 2; u += spacing * 1.8) {
      rows.push(<line key={`c${y}-${u}`} x1={u} y1={y - spacing} x2={u} y2={y} />);
    }
  }
  return (
    <g stroke={color} strokeWidth={0.8} opacity={0.9}>
      {rows}
    </g>
  );
}

export function Box({ x, y, w, d, h, z = 0, mat = "stone", left, right, top, courses = 9, noTop, className, stroke }: BoxProps) {
  const m = resolveMat(mat);
  const oy = y - z;
  const edge = stroke ?? "rgba(20,14,10,0.35)";
  return (
    <g className={className}>
      {/* left-front wall */}
      <g transform={leftFaceMatrix(x, oy, d, h)}>
        <rect x={0} y={0} width={w} height={h} fill={m.left} />
        <Courses w={w} h={h} spacing={courses} color={m.line} />
        {/* soft ground occlusion */}
        <rect x={0} y={h - Math.min(14, h * 0.3)} width={w} height={Math.min(14, h * 0.3)} fill="url(#g-ao)" />
        {left}
      </g>
      {/* right-front wall */}
      <g transform={rightFaceMatrix(x, oy, w, d, h)}>
        <rect x={0} y={0} width={d} height={h} fill={m.right} />
        <Courses w={d} h={h} spacing={courses} color={m.line} offset={1} />
        <rect x={0} y={h - Math.min(14, h * 0.3)} width={d} height={Math.min(14, h * 0.3)} fill="url(#g-ao)" />
        {right}
      </g>
      {!noTop && (
        <polygon
          points={pts(x, oy, [
            [0, 0, h],
            [w, 0, h],
            [w, d, h],
            [0, d, h],
          ])}
          fill={m.top}
        />
      )}
      {top && <g transform={`translate(${x} ${oy - h})`}>{top}</g>}
      {/* crisp vertical front edge + top rim */}
      <polyline
        points={pts(x, oy, [
          [0, d, h],
          [w, d, h],
          [w, 0, h],
        ])}
        fill="none"
        stroke="rgba(255,240,210,0.22)"
        strokeWidth={1}
      />
      <line
        x1={x + iso(w, d).x}
        y1={oy + iso(w, d).y}
        x2={x + iso(w, d, h).x}
        y2={oy + iso(w, d, h).y}
        stroke={edge}
        strokeWidth={0.8}
      />
    </g>
  );
}

/** A flat iso tile / slab (top face only), e.g. paving, rugs, platforms. */
export function Tile({ x, y, w, d, z = 0, fill, stroke, opacity }: { x: number; y: number; w: number; d: number; z?: number; fill: string; stroke?: string; opacity?: number }) {
  return (
    <polygon
      points={pts(x, y, [
        [0, 0, z],
        [w, 0, z],
        [w, d, z],
        [0, d, z],
      ])}
      fill={fill}
      stroke={stroke}
      strokeWidth={stroke ? 0.8 : undefined}
      opacity={opacity}
    />
  );
}

/** Parapet ring around a flat roof. */
export function Parapet({ x, y, w, d, h, z, mat = "stone", t = 5 }: { x: number; y: number; w: number; d: number; h: number; z: number; mat?: MaterialName | Material; t?: number }) {
  // back walls first, then front walls (painter's order)
  return (
    <g>
      <Box x={x} y={y} w={w} d={t} h={h} z={z} mat={mat} courses={0} />
      <Box x={x} y={y} w={t} d={d} h={h} z={z} mat={mat} courses={0} />
      <Box x={x + iso(w - t, 0).x} y={y + iso(w - t, 0).y} w={t} d={d} h={h} z={z} mat={mat} courses={0} />
      <Box x={x + iso(0, d - t).x} y={y + iso(0, d - t).y} w={w} d={t} h={h} z={z} mat={mat} courses={0} />
    </g>
  );
}

/** Upright cylinder (wells, ovens, jars, columns). x,y = centre of base on screen. */
export function Cylinder({ x, y, r, h, fill, side, topFill, rim }: { x: number; y: number; r: number; h: number; fill?: string; side?: string; topFill?: string; rim?: string }) {
  const ry = r / 2;
  const sideFill = side ?? fill ?? "#8a7560";
  return (
    <g>
      <path d={`M${x - r} ${y - h} L${x - r} ${y} A${r} ${ry} 0 0 0 ${x + r} ${y} L${x + r} ${y - h} Z`} fill={sideFill} />
      <path d={`M${x} ${y - h + ry} L${x} ${y + ry} A${r} ${ry} 0 0 0 ${x + r} ${y} L${x + r} ${y - h} Z`} fill="rgba(0,0,10,0.22)" />
      <ellipse cx={x} cy={y - h} rx={r} ry={ry} fill={topFill ?? fill ?? "#b09a7c"} stroke={rim} strokeWidth={rim ? 1.5 : 0} />
    </g>
  );
}

/* ---------- face-local decorations (use inside Box left/right) ---------- */

export function archPath(u: number, y: number, w: number, h: number) {
  const r = w / 2;
  return `M${u} ${y + h} L${u} ${y + r} A${r} ${r} 0 0 1 ${u + w} ${y + r} L${u + w} ${y + h} Z`;
}

export function Door({ u, w, h, wallH, color = "#2a1a10", lit = false, arch = true, frame = "#d8c4a0" }: { u: number; w: number; h: number; wallH: number; color?: string; lit?: boolean; arch?: boolean; frame?: string }) {
  const y = wallH - h;
  const d = arch ? archPath(u, y, w, h) : `M${u} ${y + h} V${y} H${u + w} V${y + h} Z`;
  return (
    <g>
      <path d={arch ? archPath(u - 2.5, y - 2.5, w + 5, h + 2.5) : `M${u - 2.5} ${y + h} V${y - 2.5} H${u + w + 2.5} V${y + h} Z`} fill={frame} opacity={0.55} />
      <path d={d} fill={lit ? "url(#g-doorlight)" : color} />
      {!lit && <path d={d} fill="url(#g-doorshade)" />}
    </g>
  );
}

export function Window({ u, y, w, h, lit = true, arch = true, shutters }: { u: number; y: number; w: number; h: number; lit?: boolean; arch?: boolean; shutters?: string }) {
  const d = arch ? archPath(u, y, w, h) : `M${u} ${y + h} V${y} H${u + w} V${y + h} Z`;
  return (
    <g>
      {lit && <ellipse cx={u + w / 2} cy={y + h / 2} rx={w * 1.6} ry={h * 1.1} fill="url(#g-windowhalo)" />}
      <path d={d} fill={lit ? "url(#g-window)" : "#1c1410"} stroke="rgba(30,18,8,0.6)" strokeWidth={1} />
      {lit && <line x1={u + w / 2} y1={y + 1} x2={u + w / 2} y2={y + h} stroke="rgba(90,50,10,0.45)" strokeWidth={1} />}
      {shutters && (
        <>
          <rect x={u - w * 0.55} y={y + (arch ? w / 2 : 0)} width={w * 0.5} height={h - (arch ? w / 2 : 0)} fill={shutters} />
          <rect x={u + w * 1.05} y={y + (arch ? w / 2 : 0)} width={w * 0.5} height={h - (arch ? w / 2 : 0)} fill={shutters} />
        </>
      )}
    </g>
  );
}

/** Small square vent / niche */
export function Niche({ u, y, s }: { u: number; y: number; s: number }) {
  return <rect x={u} y={y} width={s} height={s * 0.8} fill="rgba(20,12,6,0.65)" rx={1} />;
}

/** Fabric awning projecting from a wall. Defined in world coords relative to a box origin. */
export function Awning({
  x,
  y,
  side,
  from,
  to,
  z,
  depth,
  drop,
  color,
  stripe,
}: {
  x: number;
  y: number;
  side: "left" | "right";
  /** start/end along the wall (i for left wall at j=d, j for right wall at i=w) */
  from: number;
  to: number;
  z: number;
  depth: number;
  drop: number;
  color: string;
  stripe?: string;
  /** for left wall: j position of wall; for right: i position */
  wall?: number;
}) {
  // caller passes x,y already at the wall line origin; build quad
  const quad: Vec3[] =
    side === "left"
      ? [
          [from, 0, z],
          [to, 0, z],
          [to, depth, z - drop],
          [from, depth, z - drop],
        ]
      : [
          [0, to, z],
          [0, from, z],
          [depth, from, z - drop],
          [depth, to, z - drop],
        ];
  const n = 6;
  const stripes: ReactNode[] = [];
  if (stripe) {
    for (let k = 0; k < n; k += 2) {
      const a = from + ((to - from) * k) / n;
      const b = from + ((to - from) * (k + 1)) / n;
      const q: Vec3[] =
        side === "left"
          ? [
              [a, 0, z],
              [b, 0, z],
              [b, depth, z - drop],
              [a, depth, z - drop],
            ]
          : [
              [0, b, z],
              [0, a, z],
              [depth, a, z - drop],
              [depth, b, z - drop],
            ];
      stripes.push(<polygon key={k} points={pts(x, y, q)} fill={stripe} />);
    }
  }
  // scalloped valance
  const v0 = side === "left" ? iso(from, depth, z - drop) : iso(depth, to, z - drop);
  const v1 = side === "left" ? iso(to, depth, z - drop) : iso(depth, from, z - drop);
  const steps = 6;
  let valance = `M${x + v0.x} ${y + v0.y}`;
  for (let k = 1; k <= steps; k++) {
    const t = k / steps;
    const px = x + v0.x + (v1.x - v0.x) * t;
    const py = y + v0.y + (v1.y - v0.y) * t;
    const mx = x + v0.x + (v1.x - v0.x) * (t - 0.5 / steps);
    const my = y + v0.y + (v1.y - v0.y) * (t - 0.5 / steps) + 5;
    valance += ` Q${mx} ${my} ${px} ${py}`;
  }
  return (
    <g>
      <polygon points={pts(x, y, quad)} fill={color} />
      {stripes}
      <path d={valance + " Z"} fill={stripe ?? color} opacity={0.95} />
      <polygon points={pts(x, y, quad)} fill="url(#g-awningshade)" />
    </g>
  );
}

/** Soft elliptical contact shadow. */
export function Shadow({ x, y, rx, ry, opacity = 0.35 }: { x: number; y: number; rx: number; ry?: number; opacity?: number }) {
  return <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx / 2} fill="#050816" opacity={opacity} filter="url(#f-soft)" />;
}
