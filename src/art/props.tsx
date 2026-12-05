/** Village props: lanterns, well, jars, market stalls, ovens, fire, fences, signs, and the Star. */
import styles from "./anim.module.css";
import { Box, Cylinder, Shadow, pts, type Vec3 } from "./iso";
import { FABRIC } from "./palette";

export function LightPool({
  x,
  y,
  r = 80,
  opacity = 1,
}: {
  x: number;
  y: number;
  r?: number;
  opacity?: number;
}) {
  return (
    <ellipse
      cx={x}
      cy={y}
      rx={r}
      ry={r * 0.5}
      fill="url(#g-lightpool)"
      opacity={opacity}
      style={{ mixBlendMode: "screen" }}
      className={styles.flicker}
    />
  );
}

/** Hanging/standing oil lantern with flicker. Anchor at the ground. */
export function Lantern({
  x,
  y,
  h = 46,
  pool = true,
  delay = 0,
}: {
  x: number;
  y: number;
  h?: number;
  pool?: boolean;
  delay?: number;
}) {
  return (
    <g>
      {pool && <LightPool x={x} y={y} r={70} />}
      <line
        x1={x}
        y1={y}
        x2={x}
        y2={y - h}
        stroke="#3b281b"
        strokeWidth={2.6}
      />
      <line
        x1={x}
        y1={y - h}
        x2={x + 8}
        y2={y - h}
        stroke="#3b281b"
        strokeWidth={2}
      />
      <g className={styles.flicker} style={{ animationDelay: `${delay}s` }}>
        <circle cx={x + 8} cy={y - h + 9} r={18} fill="url(#g-windowhalo)" />
        <path
          d={`M${x + 4} ${y - h + 4} h8 l1 10 h-10 z`}
          fill="#ffd98a"
          stroke="#5a3a1a"
          strokeWidth={1}
        />
        <circle cx={x + 8} cy={y - h + 10} r={2.4} fill="#fff6d0" />
      </g>
    </g>
  );
}

/** Small oil lamp sitting on a ledge. */
export function OilLamp({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle
        cx={6}
        cy={-8}
        r={12}
        fill="url(#g-windowhalo)"
        className={styles.flicker}
      />
      <path
        d="M-7 0 Q-8 -6 0 -6 Q8 -6 9 -3 L12 -4 L10 0 Z"
        fill="#a8603e"
        stroke="#5a2e1a"
        strokeWidth={0.6}
      />
      <path
        d="M11 -5 q-2 -5 1 -8 q2 4 -1 8 z"
        fill="#ffd16a"
        className={styles.flicker}
      />
    </g>
  );
}

export function Well({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={6} y={4} rx={48} ry={18} />
      <Cylinder x={0} y={0} r={36} h={26} side="#8f7a60" topFill="#b49c7c" />
      <ellipse cx={0} cy={-26} rx={27} ry={13} fill="#141a2e" />
      <ellipse
        cx={2}
        cy={-24}
        rx={18}
        ry={8}
        fill="#2b3a6a"
        className={styles.water}
      />
      <g stroke="#7a6650" strokeWidth={0.8} opacity={0.6}>
        <path d="M-36 -14 Q0 4 36 -14 M-36 -4 Q0 14 36 -4" fill="none" />
      </g>
      {/* frame + rope */}
      <path
        d="M-30 -26 V-74 M30 -26 V-74"
        stroke="#5a3d27"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <path
        d="M-34 -72 H34"
        stroke="#6b4a2e"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <line
        x1={4}
        y1={-72}
        x2={4}
        y2={-44}
        stroke="#c9b48a"
        strokeWidth={1.4}
      />
      <path d="M-2 -44 h12 l-2 10 h-8 z" fill="#7a5234" />
    </g>
  );
}

export function Jar({
  x,
  y,
  s = 1,
  color = "#b0684a",
}: {
  x: number;
  y: number;
  s?: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={1} rx={9} ry={3.5} fill="#050816" opacity={0.35} />
      <path
        d="M-7 0 Q-12 -12 -5 -20 L-5 -25 L5 -25 L5 -20 Q12 -12 7 0 Z"
        fill={color}
      />
      <path
        d="M1 -20 Q9 -12 6 0 L7 0 Q12 -12 5 -20 Z"
        fill="rgba(0,0,0,0.25)"
      />
      <ellipse cx={0} cy={-25} rx={5.5} ry={2} fill="#5a2e1a" />
      <path
        d="M-6 -13 Q0 -10 6 -13"
        stroke="rgba(255,230,190,0.35)"
        strokeWidth={1}
        fill="none"
      />
    </g>
  );
}

export function Sack({
  x,
  y,
  s = 1,
  fill = "#b49c72",
  contents,
}: {
  x: number;
  y: number;
  s?: number;
  fill?: string;
  contents?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={1} rx={12} ry={4} fill="#050816" opacity={0.35} />
      <path
        d="M-11 0 Q-14 -14 -8 -20 Q0 -24 8 -20 Q14 -14 11 0 Z"
        fill={fill}
      />
      <ellipse cx={0} cy={-20} rx={8} ry={3.5} fill={contents ?? "#8a6a3e"} />
      <path
        d="M2 -18 Q10 -12 8 0 L11 0 Q14 -14 8 -20 Z"
        fill="rgba(0,0,0,0.2)"
      />
    </g>
  );
}

export function Basket({
  x,
  y,
  s = 1,
  fruit = ["#7a2e3a", "#c99a35", "#6b8a3a"],
}: {
  x: number;
  y: number;
  s?: number;
  fruit?: string[];
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={1} rx={14} ry={4} fill="#050816" opacity={0.35} />
      {fruit.map((c, k) => (
        <circle
          key={k}
          cx={-7 + k * 7}
          cy={-11 - (k % 2) * 2}
          r={4.5}
          fill={c}
        />
      ))}
      <path d="M-13 -9 L13 -9 L10 0 L-10 0 Z" fill="#a8803e" />
      <path d="M-12 -6 H12 M-11 -3 H11" stroke="#6e521f" strokeWidth={0.9} />
    </g>
  );
}

/** Market stall with a fabric canopy. x,y = back corner of the stall on the ground. */
export function Stall({
  x,
  y,
  w = 70,
  d = 44,
  canopy = FABRIC.royal,
  stripe = FABRIC.cream,
  goods = "fruit",
}: {
  x: number;
  y: number;
  w?: number;
  d?: number;
  canopy?: string;
  stripe?: string;
  goods?: "fruit" | "cloth" | "pots" | "spice";
}) {
  const P = (list: Vec3[]) => pts(x, y, list);
  const postH = 52;
  const goodsEls = (() => {
    const items = [];
    for (let k = 0; k < 5; k++) {
      const i = 8 + k * ((w - 16) / 4);
      const base = { x: x + (i - (d - 8)), y: y + (i + d - 8) / 2 - 22 };
      if (goods === "fruit")
        items.push(
          <Basket
            key={k}
            x={base.x}
            y={base.y}
            s={0.6}
            fruit={
              k % 2
                ? ["#c99a35", "#d9a441", "#e0b850"]
                : ["#7a2e3a", "#8a3442", "#6b8a3a"]
            }
          />,
        );
      if (goods === "pots")
        items.push(
          <Jar
            key={k}
            x={base.x}
            y={base.y}
            s={0.6}
            color={k % 2 ? "#b0684a" : "#c8894f"}
          />,
        );
      if (goods === "spice")
        items.push(
          <g key={k}>
            <Sack
              x={base.x}
              y={base.y}
              s={0.55}
              contents={
                ["#c2603f", "#e0a63a", "#8a6a2a", "#a8402a", "#d6c27a"][k]
              }
            />
          </g>,
        );
      if (goods === "cloth")
        items.push(
          <rect
            key={k}
            x={base.x - 7}
            y={base.y - 8}
            width={14}
            height={8}
            rx={1.5}
            fill={
              [
                FABRIC.royal,
                FABRIC.terracotta,
                FABRIC.ochre,
                FABRIC.wine,
                FABRIC.teal,
              ][k]
            }
          />,
        );
    }
    return items;
  })();
  return (
    <g>
      <Shadow
        x={x + w / 2 - d / 2}
        y={y + (w + d) / 4 + 6}
        rx={(w + d) * 0.6}
        ry={(w + d) * 0.22}
        opacity={0.3}
      />
      {/* back posts */}
      <line
        x1={x}
        y1={y}
        x2={x}
        y2={y - postH - 6}
        stroke="#4f3423"
        strokeWidth={3}
      />
      {/* table */}
      <Box
        x={x - (d - 8) + 0}
        y={y + (d - 8) / 2}
        w={w}
        d={10}
        h={20}
        mat="wood"
        courses={0}
      />
      <polygon
        points={P([
          [0, d - 8, 20],
          [w, d - 8, 20],
          [w, d + 2, 20],
          [0, d + 2, 20],
        ])}
        fill="#a77a50"
      />
      {goodsEls}
      {/* front posts */}
      <line
        x1={x + (0 - d)}
        y1={y + d / 2}
        x2={x - d}
        y2={y + d / 2 - postH}
        stroke="#4f3423"
        strokeWidth={3}
      />
      <line
        x1={x + (w - d)}
        y1={y + (w + d) / 2}
        x2={x + (w - d)}
        y2={y + (w + d) / 2 - postH}
        stroke="#4f3423"
        strokeWidth={3}
      />
      {/* canopy */}
      <polygon
        points={P([
          [0, 0, postH + 8],
          [w, 0, postH + 8],
          [w, d + 6, postH - 6],
          [0, d + 6, postH - 6],
        ])}
        fill={canopy}
      />
      {[0, 2, 4].map((k) => {
        const a = (w * k) / 6;
        const b = (w * (k + 1)) / 6;
        return (
          <polygon
            key={k}
            points={P([
              [a, 0, postH + 8],
              [b, 0, postH + 8],
              [b, d + 6, postH - 6],
              [a, d + 6, postH - 6],
            ])}
            fill={stripe}
            opacity={0.85}
          />
        );
      })}
      <polygon
        points={P([
          [0, 0, postH + 8],
          [w, 0, postH + 8],
          [w, d + 6, postH - 6],
          [0, d + 6, postH - 6],
        ])}
        fill="url(#g-awningshade)"
      />
      <polygon
        points={P([
          [0, d + 6, postH - 6],
          [w, d + 6, postH - 6],
          [w, d + 6, postH - 14],
          [0, d + 6, postH - 14],
        ])}
        fill={canopy}
        opacity={0.9}
      />
    </g>
  );
}

/** Domed clay bread oven (tabun) with glowing mouth. Anchor = centre of base. */
export function Oven({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={4} y={4} rx={40} ry={14} />
      <path
        d="M-34 0 Q-36 -46 0 -52 Q36 -46 34 0 Q0 12 -34 0 Z"
        fill="#a8704a"
      />
      <path
        d="M4 -52 Q36 -46 34 0 Q20 8 6 8 Q18 -24 4 -52 Z"
        fill="rgba(0,0,0,0.22)"
      />
      <path
        d="M-14 0 L-14 -16 Q-14 -26 -4 -26 Q6 -26 6 -16 L6 2 Q-4 4 -14 0 Z"
        fill="#2a120a"
      />
      <path
        d="M-12 0 L-12 -14 Q-12 -22 -4 -22 Q4 -22 4 -14 L4 1 Z"
        fill="url(#g-fire)"
        className={styles.flicker}
      />
      <ellipse
        cx={-4}
        cy={2}
        rx={40}
        ry={16}
        fill="url(#g-lightpool)"
        style={{ mixBlendMode: "screen" }}
        className={styles.flicker}
      />
      <g className={styles.smoke}>
        <circle cx={2} cy={-62} r={6} fill="#cfc8c0" opacity={0.35} />
        <circle cx={8} cy={-74} r={8} fill="#cfc8c0" opacity={0.22} />
      </g>
    </g>
  );
}

export function Campfire({
  x,
  y,
  s = 1,
}: {
  x: number;
  y: number;
  s?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse
        cx={0}
        cy={0}
        rx={120}
        ry={56}
        fill="url(#g-lightpool)"
        style={{ mixBlendMode: "screen" }}
        className={styles.flicker}
      />
      <g fill="#6a6a74">
        {Array.from({ length: 9 }).map((_, k) => {
          const a = (k / 9) * Math.PI * 2;
          return (
            <ellipse
              key={k}
              cx={Math.cos(a) * 18}
              cy={Math.sin(a) * 8}
              rx={5}
              ry={3.2}
            />
          );
        })}
      </g>
      <path
        d="M-12 2 L10 -6 M-10 -6 L12 2"
        stroke="#4a3020"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <g className={styles.flicker}>
        <path
          d="M-9 0 Q-12 -14 -2 -26 Q-4 -14 2 -10 Q4 -20 8 -22 Q12 -8 9 0 Z"
          fill="#ff9d2e"
        />
        <path d="M-4 0 Q-6 -10 0 -16 Q2 -8 5 0 Z" fill="#ffe08a" />
      </g>
      <g className={styles.smoke}>
        <circle cx={0} cy={-36} r={5} fill="#c8c0b8" opacity={0.25} />
      </g>
    </g>
  );
}

export function Fence({
  x1,
  y1,
  x2,
  y2,
  h = 18,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  h?: number;
}) {
  const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 22));
  const posts = [];
  for (let k = 0; k <= n; k++) {
    const px = x1 + ((x2 - x1) * k) / n;
    const py = y1 + ((y2 - y1) * k) / n;
    posts.push(
      <line
        key={k}
        x1={px}
        y1={py}
        x2={px}
        y2={py - h - 4}
        stroke="#5a3d27"
        strokeWidth={2.6}
        strokeLinecap="round"
      />,
    );
  }
  return (
    <g>
      {posts}
      <line
        x1={x1}
        y1={y1 - h * 0.45}
        x2={x2}
        y2={y2 - h * 0.45}
        stroke="#7a5234"
        strokeWidth={2.2}
      />
      <line
        x1={x1}
        y1={y1 - h}
        x2={x2}
        y2={y2 - h}
        stroke="#7a5234"
        strokeWidth={2.2}
      />
    </g>
  );
}

export function Trough({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Box x={0} y={0} w={50} d={16} h={12} mat="stone" courses={0} />
      <polygon
        points={pts(0, 0, [
          [4, 3, 12],
          [46, 3, 12],
          [46, 13, 12],
          [4, 13, 12],
        ])}
        fill="#2b3a6a"
        opacity={0.85}
      />
    </g>
  );
}

export function WoodPile({
  x,
  y,
  s = 1,
}: {
  x: number;
  y: number;
  s?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={30} ry={9} fill="#050816" opacity={0.35} />
      {[0, 1, 2].map((row) =>
        [0, 1, 2, 3].slice(0, 4 - row).map((k) => (
          <g key={`${row}-${k}`}>
            <rect
              x={-26 + k * 13 + row * 6.5}
              y={-9 - row * 9}
              width={13}
              height={9}
              fill="#8a5e3a"
            />
            <circle
              cx={-19.5 + k * 13 + row * 6.5}
              cy={-4.5 - row * 9}
              r={3.8}
              fill="#c9a06a"
              stroke="#6b4425"
              strokeWidth={0.8}
            />
          </g>
        )),
      )}
    </g>
  );
}

export function Signpost({
  x,
  y,
  label,
  dir = 1,
}: {
  x: number;
  y: number;
  label: string;
  dir?: 1 | -1;
}) {
  return (
    <g>
      <Shadow x={x + 2} y={y + 2} rx={10} ry={4} />
      <line
        x1={x}
        y1={y}
        x2={x}
        y2={y - 46}
        stroke="#4f3423"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <g transform={`translate(${x} ${y - 40})`}>
        <path
          d={
            dir > 0
              ? "M-4 -10 H52 L60 0 L52 10 H-4 Z"
              : "M4 -10 H-52 L-60 0 L-52 10 H4 Z"
          }
          fill="#9a6c45"
          stroke="#4f3423"
          strokeWidth={1.2}
        />
        <text
          x={dir > 0 ? 26 : -26}
          y={4}
          textAnchor="middle"
          fontSize={10}
          fontFamily="var(--font-display)"
          fill="#fff4de"
          fontWeight={600}
        >
          {label}
        </text>
      </g>
    </g>
  );
}

export function Ladder({ x, y, h = 70 }: { x: number; y: number; h?: number }) {
  const rungs = [];
  for (let k = 8; k < h; k += 10)
    rungs.push(
      <line
        key={k}
        x1={x - 1 + k * 0.12}
        y1={y - k}
        x2={x + 11 + k * 0.12}
        y2={y - k}
      />,
    );
  return (
    <g stroke="#6b4a2e" strokeWidth={2.4} strokeLinecap="round">
      <line x1={x} y1={y} x2={x + h * 0.14} y2={y - h} />
      <line x1={x + 12} y1={y} x2={x + 12 + h * 0.14} y2={y - h} />
      {rungs}
    </g>
  );
}

export function Rug({
  x,
  y,
  w,
  d,
  color = FABRIC.wine,
  border = FABRIC.ochre,
}: {
  x: number;
  y: number;
  w: number;
  d: number;
  color?: string;
  border?: string;
}) {
  return (
    <g>
      <polygon
        points={pts(x, y, [
          [0, 0, 0],
          [w, 0, 0],
          [w, d, 0],
          [0, d, 0],
        ])}
        fill={border}
      />
      <polygon
        points={pts(x, y, [
          [3, 3, 0],
          [w - 3, 3, 0],
          [w - 3, d - 3, 0],
          [3, d - 3, 0],
        ])}
        fill={color}
      />
      <polygon
        points={pts(x, y, [
          [w / 2 - 6, d / 2 - 4, 0],
          [w / 2 + 6, d / 2 - 4, 0],
          [w / 2 + 6, d / 2 + 4, 0],
          [w / 2 - 6, d / 2 + 4, 0],
        ])}
        fill={border}
        opacity={0.7}
      />
    </g>
  );
}

/** The Star of Bethlehem: a soft glow with eight long rays. */
export function BethlehemStar({
  x,
  y,
  r = 40,
  beam = 0,
  className,
}: {
  x: number;
  y: number;
  r?: number;
  beam?: number;
  className?: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* the glow lets clicks through, so give the star itself a modest click area */}
      <circle r={r * 1.1} fill="transparent" />
      <g className={className}>
        {beam > 0 && (
          <path
            d={`M-${r * 0.25} 0 L-${r * 1.6} ${beam} L${r * 1.6} ${beam} L${r * 0.25} 0 Z`}
            fill="url(#g-beam)"
            opacity={0.5}
          />
        )}
        <circle
          r={r * 3}
          fill="url(#g-starglow)"
          className={styles.holyPulse}
        />
        <g className={styles.twinkle} style={{ animationDuration: "5s" }}>
          <path
            d={`M0 ${-r * 1.6} L${r * 0.09} ${-r * 0.09} L${r * 1.6} 0 L${r * 0.09} ${r * 0.09} L0 ${r * 1.6} L${-r * 0.09} ${r * 0.09} L${-r * 1.6} 0 L${-r * 0.09} ${-r * 0.09} Z`}
            fill="#fffaf0"
          />
          <path
            d={`M${-r * 0.7} ${-r * 0.7} L0 ${-r * 0.06} L${r * 0.7} ${-r * 0.7} L${r * 0.06} 0 L${r * 0.7} ${r * 0.7} L0 ${r * 0.06} L${-r * 0.7} ${r * 0.7} L${-r * 0.06} 0 Z`}
            fill="#fff1c4"
            opacity={0.8}
          />
        </g>
        <circle r={r * 0.18} fill="#ffffff" />
      </g>
    </g>
  );
}
