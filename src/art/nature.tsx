/** Trees, rocks, plants and animals. Screen-space "billboard" art anchored at the base. */
import styles from "./anim.module.css";
import { vary } from "./vary";
import { Shadow } from "./iso";

export function Olive({
  x,
  y,
  s = 1,
  delay = 0,
}: {
  x: number;
  y: number;
  s?: number;
  delay?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={6} y={2} rx={34} ry={12} />
      <path
        d="M-4 0 C-6 -14 -14 -22 -10 -36 M2 0 C4 -16 12 -24 8 -38 M-1 0 C0 -12 -2 -22 0 -30"
        stroke="#4a3a2c"
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
      <g className={styles.sway} style={{ animationDelay: `${delay}s` }}>
        <ellipse cx={-14} cy={-44} rx={20} ry={13} fill="#4c5a48" />
        <ellipse cx={12} cy={-48} rx={22} ry={14} fill="#55654f" />
        <ellipse cx={-2} cy={-60} rx={22} ry={14} fill="#62735a" />
        <ellipse cx={-20} cy={-56} rx={14} ry={9} fill="#5a6a52" />
        <ellipse cx={20} cy={-62} rx={14} ry={9} fill="#6d7f63" />
        <ellipse cx={4} cy={-70} rx={14} ry={8} fill="#7c8f6f" />
        <g fill="#9aac89" opacity={0.55}>
          <circle cx={-6} cy={-66} r={3} />
          <circle cx={10} cy={-68} r={2.5} />
          <circle cx={-18} cy={-58} r={2.5} />
          <circle cx={22} cy={-62} r={2} />
        </g>
      </g>
    </g>
  );
}

export function Palm({
  x,
  y,
  s = 1,
  delay = 0,
}: {
  x: number;
  y: number;
  s?: number;
  delay?: number;
}) {
  const frond = (rot: number, len: number, col: string, k: number) => (
    <path
      key={k}
      d={`M0 0 Q${len * 0.5} ${-14} ${len} 8 Q${len * 0.5} -4 0 4 Z`}
      fill={col}
      transform={`rotate(${rot})`}
    />
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={10} y={2} rx={24} ry={8} />
      <path
        d="M0 0 Q-6 -50 6 -110"
        stroke="#6b5640"
        strokeWidth={7}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M-2 -10 h5 M-3 -24 h6 M-3 -38 h6 M-2 -52 h6 M-1 -66 h6 M1 -80 h6 M3 -94 h6"
        stroke="#4e3e2e"
        strokeWidth={1.5}
      />
      {/* position on the outer group; the sway animation's transform would replace it on the same element */}
      <g transform="translate(6 -110)">
        <g className={styles.sway} style={{ animationDelay: `${delay}s` }}>
          {frond(-160, 48, "#3d5640", 1)}
          {frond(-120, 44, "#46604a", 2)}
          {frond(-60, 46, "#46604a", 3)}
          {frond(-20, 50, "#3d5640", 4)}
          {frond(20, 42, "#52705a", 5)}
          {frond(160, 42, "#52705a", 6)}
          {frond(-90, 34, "#5a7a60", 7)}
          <circle cx={0} cy={2} r={5} fill="#7a4e2a" />
          <circle cx={4} cy={4} r={3.5} fill="#8a5a2e" />
        </g>
      </g>
    </g>
  );
}

export function Cypress({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={6} y={2} rx={14} ry={5} />
      <path
        d="M0 0 C-14 -20 -14 -70 0 -110 C14 -70 14 -20 0 0 Z"
        fill="#2c3d33"
      />
      <path
        d="M0 -110 C10 -70 12 -20 0 0 C4 -30 4 -70 0 -110 Z"
        fill="#1f2c26"
      />
    </g>
  );
}

export function Bush({
  x,
  y,
  s = 1,
  tone = 0,
}: {
  x: number;
  y: number;
  s?: number;
  tone?: number;
}) {
  const c = ["#3f5040", "#4a5a45", "#36463a"][tone % 3];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={1} rx={18} ry={6} fill="#050816" opacity={0.3} />
      <circle cx={-8} cy={-6} r={9} fill={c} />
      <circle cx={6} cy={-8} r={10} fill={c} />
      <circle cx={0} cy={-14} r={8} fill="#5b6c53" />
    </g>
  );
}

export function Rock({
  x,
  y,
  s = 1,
  tone = 0,
}: {
  x: number;
  y: number;
  s?: number;
  tone?: number;
}) {
  const top = ["#878896", "#7c7c88", "#8d8a86"][tone % 3];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={2} cy={2} rx={22} ry={7} fill="#050816" opacity={0.35} />
      <path d="M-20 0 L-16 -12 L-4 -18 L10 -16 L20 -6 L18 2 Z" fill="#5d5f70" />
      <path d="M-16 -12 L-4 -18 L10 -16 L4 -8 L-10 -6 Z" fill={top} />
      <path d="M4 -8 L10 -16 L20 -6 L18 2 Z" fill="#41434f" />
    </g>
  );
}

export function GrassTuft({
  x,
  y,
  s = 1,
}: {
  x: number;
  y: number;
  s?: number;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s})`}
      stroke="#5d7050"
      strokeWidth={1.4}
      strokeLinecap="round"
      fill="none"
    >
      <path d="M0 0 q-2 -6 -5 -9 M0 0 q0 -7 1 -11 M0 0 q3 -5 6 -8" />
    </g>
  );
}

/* ---------------- animals ---------------- */

export function Sheep({
  x,
  y,
  s = 1,
  flip,
  delay = 0,
  tone = 0,
  still,
}: {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  delay?: number;
  tone?: number;
  still?: boolean;
}) {
  const wool = ["#efe6d4", "#e4d9c4", "#f5efe2"][tone % 3];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g
        className={still ? undefined : styles.wander}
        style={still ? undefined : vary(x, y, 20, 2)}
      >
        <ellipse cx={0} cy={1} rx={18} ry={5} fill="#050816" opacity={0.35} />
        <path
          d="M-9 -2 v-7 M-3 -2 v-7 M5 -2 v-7 M10 -2 v-7"
          stroke="#3a3030"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <g fill={wool}>
          <circle cx={-10} cy={-13} r={7} />
          <circle cx={-3} cy={-16} r={8} />
          <circle cx={5} cy={-15} r={8} />
          <circle cx={11} cy={-12} r={6} />
          <circle cx={0} cy={-10} r={8} />
        </g>
        <g fill="rgba(120,110,95,0.35)">
          <circle cx={4} cy={-9} r={6} />
          <circle cx={10} cy={-9} r={4} />
        </g>
        <g className={styles.graze} style={{ animationDelay: `${delay}s` }}>
          <ellipse
            cx={-16}
            cy={-15}
            rx={5}
            ry={6.5}
            fill="#3a3030"
            transform="rotate(-20 -16 -15)"
          />
          <ellipse
            cx={-14}
            cy={-19}
            rx={3}
            ry={1.6}
            fill="#2a2222"
            transform="rotate(-30 -14 -19)"
          />
          <circle cx={-18} cy={-16} r={0.9} fill="#e8e0d0" />
        </g>
      </g>
    </g>
  );
}

export function Donkey({
  x,
  y,
  s = 1,
  flip,
}: {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={1} rx={28} ry={7} fill="#050816" opacity={0.35} />
      <path
        d="M-18 0 v-16 M-10 0 v-16 M12 0 v-16 M18 0 v-16"
        stroke="#5c5a5e"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <ellipse cx={0} cy={-22} rx={24} ry={11} fill="#7a7880" />
      <g className={styles.nod} style={vary(x, y, 9, 3)}>
        <path
          d="M-18 -26 Q-26 -40 -30 -44 L-36 -40 Q-30 -32 -26 -18 Z"
          fill="#7a7880"
        />
        <ellipse
          cx={-34}
          cy={-42}
          rx={8}
          ry={6}
          fill="#8a8890"
          transform="rotate(-25 -34 -42)"
        />
        <ellipse cx={-39} cy={-40} rx={4} ry={3.4} fill="#cfcac4" />
        <g className={styles.ear} style={vary(x, y, 6, 4)}>
          <path
            d="M-30 -48 l-3 -14 l4 2 z M-26 -47 l1 -14 l3 3 z"
            fill="#5c5a5e"
          />
        </g>
        <circle cx={-36} cy={-44} r={1} fill="#111" />
      </g>
      <path
        d="M-14 -32 Q0 -36 16 -30"
        stroke="#4a484e"
        strokeWidth={2}
        fill="none"
      />
      <g className={styles.tail} style={vary(x, y, 2.8, 5)}>
        <path
          d="M24 -22 q6 4 4 14"
          stroke="#4a484e"
          strokeWidth={2}
          fill="none"
        />
      </g>
      <ellipse cx={4} cy={-28} rx={10} ry={4} fill="#b9583a" opacity={0.9} />
    </g>
  );
}

export function Ox({
  x,
  y,
  s = 1,
  flip,
}: {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={1} rx={32} ry={8} fill="#050816" opacity={0.35} />
      <path
        d="M-20 0 v-14 M-12 0 v-14 M14 0 v-14 M22 0 v-14"
        stroke="#4a3426"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <ellipse cx={0} cy={-24} rx={28} ry={14} fill="#7a5638" />
      <ellipse cx={6} cy={-20} rx={18} ry={9} fill="#68472e" />
      <g className={styles.nod} style={vary(x, y, 11, 6)}>
        <path
          d="M-24 -30 Q-34 -32 -38 -24 Q-38 -14 -30 -12 Q-22 -16 -20 -22 Z"
          fill="#7a5638"
        />
        <ellipse cx={-36} cy={-16} rx={6} ry={5} fill="#c9a98a" />
        <path
          d="M-32 -32 q-8 -8 -2 -14 M-24 -32 q4 -9 12 -8"
          stroke="#e9dcc0"
          strokeWidth={2.4}
          fill="none"
          strokeLinecap="round"
        />
        <circle cx={-32} cy={-25} r={1.1} fill="#111" />
      </g>
      <g className={styles.tail} style={vary(x, y, 3.4, 7)}>
        <path
          d="M27 -26 q7 6 3 18"
          stroke="#4a3426"
          strokeWidth={2.4}
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

export function Camel({
  x,
  y,
  s = 1,
  flip,
  saddle = "#2a4aa8",
}: {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  saddle?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={1} rx={36} ry={8} fill="#050816" opacity={0.35} />
      <path
        d="M-20 0 L-18 -30 M-12 0 L-12 -30 M14 0 L14 -30 M22 0 L20 -30"
        stroke="#a07e58"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <path
        d="M-26 -30 Q-24 -52 -6 -56 Q6 -60 14 -48 Q24 -52 28 -36 Q26 -24 0 -24 Q-24 -24 -26 -30 Z"
        fill="#c09a6c"
      />
      <g className={styles.nod} style={vary(x, y, 12, 8)}>
        <path
          d="M-24 -38 Q-34 -50 -38 -70 Q-42 -78 -50 -76 Q-56 -74 -54 -68 L-44 -66 Q-36 -50 -30 -30 Z"
          fill="#c09a6c"
        />
        <ellipse cx={-50} cy={-72} rx={9} ry={5} fill="#b38e62" />
        <circle cx={-50} cy={-74} r={1} fill="#111" />
      </g>
      <path d="M-14 -56 Q0 -66 12 -52 L10 -40 Q0 -44 -12 -42 Z" fill={saddle} />
      <path
        d="M-14 -44 Q0 -48 10 -42"
        stroke="#e8b84a"
        strokeWidth={1.8}
        fill="none"
      />
      <circle cx={-2} cy={-36} r={2} fill="#e8b84a" />
      <circle cx={6} cy={-36} r={2} fill="#e8b84a" />
    </g>
  );
}

export function Goat({
  x,
  y,
  s = 1,
  flip,
}: {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className={styles.wander} style={vary(x, y, 16, 9)}>
        <ellipse cx={0} cy={1} rx={14} ry={4} fill="#050816" opacity={0.35} />
        <path
          d="M-8 0 v-8 M-3 0 v-8 M5 0 v-8 M9 0 v-8"
          stroke="#2c2622"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <ellipse cx={0} cy={-12} rx={12} ry={6} fill="#4a3e36" />
        <g className={styles.nod} style={vary(x, y, 7, 10)}>
          <path
            d="M-10 -14 Q-14 -22 -16 -24 L-20 -20 Q-16 -16 -14 -10 Z"
            fill="#4a3e36"
          />
          <path
            d="M-15 -25 q-2 -6 2 -8 M-13 -24 q2 -5 6 -5"
            stroke="#cfc0a4"
            strokeWidth={1.3}
            fill="none"
          />
          <path d="M-20 -19 l-1 5" stroke="#cfc0a4" strokeWidth={1.4} />
        </g>
      </g>
    </g>
  );
}

export function Dove({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    // position on the outer group: a CSS animation's transform would replace the transform attribute
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className={styles.bob}>
        <path d="M0 0 Q8 -4 14 0 Q8 2 0 0 Z" fill="#f3ecdc" />
        <path d="M4 -1 Q2 -12 -6 -14 Q0 -6 2 0 Z" fill="#e8dfcc" />
        <circle cx={13} cy={-1} r={2.2} fill="#f3ecdc" />
      </g>
    </g>
  );
}

/** Rolling hill silhouette band for backgrounds. */
export function HillBand({
  y,
  w,
  color,
  amp = 40,
  seed = 1,
  h = 600,
}: {
  y: number;
  w: number;
  color: string;
  amp?: number;
  seed?: number;
  h?: number;
}) {
  let d = `M0 ${y + h} L0 ${y}`;
  const n = 8;
  for (let k = 1; k <= n; k++) {
    const x = (w * k) / n;
    const cx = (w * (k - 0.5)) / n;
    const cy = y - amp * (0.5 + 0.5 * Math.sin(seed * 1.7 + k * 2.3));
    d += ` Q${cx} ${cy} ${x} ${y + amp * 0.15 * Math.sin(seed + k)}`;
  }
  d += ` L${w} ${y + h} Z`;
  return <path d={d} fill={color} />;
}
