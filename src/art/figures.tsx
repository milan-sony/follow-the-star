/**
 * Character figures — gentle, stylised "billboard" figures seen in three-quarter view.
 * Drawn in local units: origin at the feet, 100 units tall standing. Scale with `size`.
 * Every named character is defined once in CHARACTERS so they look identical in every scene.
 */
import type { CSSProperties } from "react";
import { FABRIC, SKIN } from "./palette";
import styles from "./anim.module.css";
import { vary } from "./vary";

export type Pose =
  | "stand"
  | "staff"
  | "pray"
  | "cradle"
  | "gift"
  | "raise"
  | "kneel"
  | "kneelPray"
  | "carry"
  | "sit"
  | "wave";

export interface FigureLook {
  robe: string;
  mantle?: string;
  head?: string; // headcloth colour; undefined = bare/hair
  hair?: string;
  skin?: string;
  beard?: string;
  sash?: string;
  crown?: "crown" | "turban" | "cap";
  crownColor?: string;
  wings?: boolean;
  staff?: boolean;
  giftKind?:
    | "gold"
    | "frankincense"
    | "myrrh"
    | "basket"
    | "bread"
    | "jar"
    | "lamb"
    | "plank";
  glow?: boolean;
}

export const CHARACTERS = {
  mary: {
    robe: FABRIC.cream,
    mantle: FABRIC.royal,
    head: FABRIC.royal,
    skin: SKIN[0],
    hair: "#3a2416",
  },
  joseph: {
    robe: FABRIC.terracotta,
    mantle: FABRIC.brown,
    head: FABRIC.cream,
    skin: SKIN[1],
    beard: "#3b2618",
    sash: FABRIC.ochre,
    staff: true,
  },
  gabriel: {
    robe: FABRIC.white,
    mantle: "#f6e6b8",
    skin: SKIN[3],
    hair: "#c9a25a",
    wings: true,
    glow: true,
  },
  angel: {
    robe: FABRIC.white,
    mantle: "#f3e2b4",
    skin: SKIN[3],
    hair: "#b8914e",
    wings: true,
    glow: true,
  },
  shepherdOld: {
    robe: FABRIC.sand,
    mantle: FABRIC.brownDark,
    head: FABRIC.creamDark,
    skin: SKIN[2],
    beard: "#d9d2c4",
    staff: true,
  },
  shepherdYoung: {
    robe: FABRIC.creamDark,
    mantle: FABRIC.brown,
    head: FABRIC.terracotta,
    skin: SKIN[1],
    staff: true,
  },
  shepherdBoy: { robe: FABRIC.brown, head: FABRIC.ochre, skin: SKIN[0] },
  magiGold: {
    robe: FABRIC.royal,
    mantle: "#c99a35",
    skin: SKIN[2],
    beard: "#2a1a10",
    crown: "crown",
    crownColor: "#e8b84a",
    giftKind: "gold",
  },
  magiIncense: {
    robe: FABRIC.wine,
    mantle: FABRIC.cream,
    skin: SKIN[1],
    beard: "#cfc6b6",
    crown: "turban",
    crownColor: FABRIC.cream,
    giftKind: "frankincense",
  },
  magiMyrrh: {
    robe: FABRIC.plum,
    mantle: FABRIC.ochre,
    skin: SKIN[3],
    crown: "turban",
    crownColor: FABRIC.teal,
    giftKind: "myrrh",
  },
  baker: {
    robe: FABRIC.cream,
    mantle: FABRIC.terracotta,
    head: FABRIC.white,
    skin: SKIN[0],
    giftKind: "bread",
  },
  carpenter: {
    robe: FABRIC.sand,
    sash: FABRIC.brownDark,
    head: FABRIC.brown,
    skin: SKIN[1],
    beard: "#2c1c12",
    giftKind: "plank",
  },
  innkeeper: {
    robe: FABRIC.teal,
    mantle: FABRIC.creamDark,
    head: FABRIC.cream,
    skin: SKIN[2],
    beard: "#3a2a1e",
  },
  merchant: {
    robe: FABRIC.wine,
    mantle: FABRIC.ochre,
    head: FABRIC.ochre,
    skin: SKIN[2],
    beard: "#1e140c",
  },
  villagerA: {
    robe: FABRIC.royalDark,
    mantle: FABRIC.cream,
    head: FABRIC.cream,
    skin: SKIN[0],
    giftKind: "jar",
  },
  villagerB: {
    robe: FABRIC.terracotta,
    head: FABRIC.sand,
    skin: SKIN[3],
    giftKind: "basket",
  },
  villagerC: {
    robe: FABRIC.ochre,
    mantle: FABRIC.brown,
    head: FABRIC.brownDark,
    skin: SKIN[1],
    beard: "#2a1a10",
  },
  villagerD: { robe: FABRIC.teal, head: FABRIC.terracotta, skin: SKIN[2] },
  child: {
    robe: FABRIC.cream,
    head: undefined,
    hair: "#2a1a10",
    skin: SKIN[0],
  },
} satisfies Record<string, FigureLook>;

export type CharacterName = keyof typeof CHARACTERS;

export interface FigureProps {
  x: number;
  y: number;
  size?: number; // rendered height in px for a standing figure
  look: FigureLook | CharacterName;
  pose?: Pose;
  flip?: boolean;
  idle?: "breathe" | "sway" | "bob" | "none";
  delay?: number;
  className?: string;
}

function darken(hex: string, amt = 0.28) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * (1 - amt));
  const g = Math.round(((n >> 8) & 255) * (1 - amt));
  const b = Math.round((n & 255) * (1 - amt));
  return `rgb(${r},${g},${b})`;
}

export function Figure({
  x,
  y,
  size = 50,
  look,
  pose = "stand",
  flip,
  idle = "breathe",
  delay = 0,
  className,
}: FigureProps) {
  const L: FigureLook = typeof look === "string" ? CHARACTERS[look] : look;
  const s = size / 100;
  const skin = L.skin ?? SKIN[0];
  const kneel = pose === "kneel" || pose === "kneelPray";
  const sit = pose === "sit";
  const top = kneel ? -66 : sit ? -70 : -86; // head centre
  const shoulder = top + 14;
  const hem = 0;
  const robeHalf = kneel ? 24 : 19;
  const idleClass =
    idle === "none"
      ? ""
      : idle === "sway"
        ? styles.sway
        : idle === "bob"
          ? styles.bob
          : styles.breathe;
  const style: CSSProperties = { animationDelay: `${delay}s` };

  const robePath = kneel
    ? `M-12 ${shoulder} Q-17 ${shoulder + 22} -26 ${hem - 4} Q0 ${hem + 4} 28 ${hem - 2} Q18 ${shoulder + 26} 12 ${shoulder} Z`
    : sit
      ? `M-12 ${shoulder} Q-18 ${shoulder + 30} -22 ${hem - 6} L26 ${hem - 2} Q24 ${hem - 18} 14 ${hem - 22} Q14 ${shoulder + 16} 12 ${shoulder} Z`
      : `M-12 ${shoulder} Q-16 ${shoulder + 34} -${robeHalf} ${hem} Q0 ${hem + 3} ${robeHalf} ${hem} Q16 ${shoulder + 34} 12 ${shoulder} Z`;

  const mantlePath = L.mantle
    ? kneel
      ? `M-14 ${shoulder - 2} Q-22 ${shoulder + 24} -27 ${hem - 4} Q-12 ${hem - 1} -2 ${hem - 2} Q2 ${shoulder + 20} 10 ${shoulder} Z`
      : `M-14 ${shoulder - 2} Q-20 ${shoulder + 30} -${robeHalf + 1} ${hem - 1} Q-8 ${hem + 2} 0 ${hem + 1} Q-2 ${shoulder + 26} 10 ${shoulder - 1} Z`
    : null;

  const arms = renderArms(pose, shoulder, skin, L);

  return (
    <g
      transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}
      className={className}
    >
      <ellipse
        cx={0}
        cy={1}
        rx={kneel ? 30 : 22}
        ry={6}
        fill="#050816"
        opacity={0.4}
      />
      <g
        className={
          idle === "none" ? undefined : kneel ? styles.bow : styles.shift
        }
        style={idle === "none" ? undefined : vary(x, y, kneel ? 7 : 8, 1)}
      >
        <g className={idleClass} style={style}>
          {L.glow && (
            <ellipse
              cx={0}
              cy={top + 30}
              rx={60}
              ry={70}
              fill="url(#g-holylight)"
              opacity={0.75}
            />
          )}
          {L.wings && (
            <g>
              <path
                d={`M-6 ${shoulder + 4} C-60 ${shoulder - 40} -78 ${shoulder + 10} -56 ${shoulder + 54} C-44 ${shoulder + 40} -24 ${shoulder + 36} -8 ${shoulder + 26} Z`}
                fill="url(#g-wing)"
                opacity={0.95}
              />
              <path
                d={`M6 ${shoulder + 4} C60 ${shoulder - 40} 78 ${shoulder + 10} 56 ${shoulder + 54} C44 ${shoulder + 40} 24 ${shoulder + 36} 8 ${shoulder + 26} Z`}
                fill="url(#g-wing)"
                opacity={0.85}
              />
              <path
                d={`M-14 ${shoulder + 8} C-44 ${shoulder - 10} -56 ${shoulder + 18} -48 ${shoulder + 40}`}
                stroke="#d9c08a"
                strokeWidth={1.5}
                fill="none"
                opacity={0.6}
              />
              <path
                d={`M14 ${shoulder + 8} C44 ${shoulder - 10} 56 ${shoulder + 18} 48 ${shoulder + 40}`}
                stroke="#d9c08a"
                strokeWidth={1.5}
                fill="none"
                opacity={0.6}
              />
            </g>
          )}
          {L.staff && pose === "staff" && (
            <line
              x1={20}
              y1={top - 14}
              x2={24}
              y2={hem + 1}
              stroke="#6b4a2e"
              strokeWidth={3.2}
              strokeLinecap="round"
            />
          )}
          {L.staff && pose === "staff" && (
            <path
              d={`M20 ${top - 14} q-2 -10 8 -12 q8 0 6 8`}
              stroke="#6b4a2e"
              strokeWidth={3}
              fill="none"
              strokeLinecap="round"
            />
          )}
          {/* robe */}
          <path d={robePath} fill={L.robe} />
          <path
            d={robePath}
            fill={darken(L.robe, 0.35)}
            clipPath="none"
            opacity={0.0}
          />
          <path
            d={`M2 ${shoulder} Q8 ${shoulder + 34} ${kneel ? 28 : robeHalf} ${hem - (kneel ? 2 : 0)} Q12 ${hem + 2} 4 ${hem + 2} Z`}
            fill={darken(L.robe, 0.3)}
            opacity={0.8}
          />
          {L.sash && (
            <path
              d={`M-12 ${shoulder + 26} Q0 ${shoulder + 30} 13 ${shoulder + 26} L13 ${shoulder + 31} Q0 ${shoulder + 35} -12 ${shoulder + 31} Z`}
              fill={L.sash}
            />
          )}
          {mantlePath && <path d={mantlePath} fill={L.mantle} />}
          {mantlePath && (
            <path d={mantlePath} fill="url(#g-awningshade)" opacity={0.6} />
          )}
          {arms}
          {/* head */}
          <g>
            {L.hair && !L.head && (
              <path
                d={`M-9.5 ${top + 2} Q-10 ${top - 11} 0 ${top - 11} Q10 ${top - 11} 9.5 ${top + 2} Q9 ${top + 10} 7 ${top + 12} L-7 ${top + 12} Q-10 ${top + 8} -9.5 ${top + 2} Z`}
                fill={L.hair}
              />
            )}
            <circle cx={0} cy={top} r={8.5} fill={skin} />
            <path
              d={`M2 ${top - 8} A8.5 8.5 0 0 1 2 ${top + 8.4} A10 10 0 0 0 2 ${top - 8}`}
              fill="rgba(40,20,10,0.25)"
            />
            {L.beard && (
              <path
                d={`M-7 ${top + 2} Q-6 ${top + 13} 0 ${top + 14} Q6 ${top + 13} 7 ${top + 2} Q4 ${top + 6} 0 ${top + 6} Q-4 ${top + 6} -7 ${top + 2} Z`}
                fill={L.beard}
              />
            )}
            {/* eyes — closed, peaceful arcs */}
            <path
              d={`M-5 ${top - 1} q1.6 1.4 3.2 0 M1.8 ${top - 1} q1.6 1.4 3.2 0`}
              stroke="rgba(40,22,12,0.75)"
              strokeWidth={0.9}
              fill="none"
            />
            {L.head && (
              <path
                d={`M-11 ${top + 4} Q-12.5 ${top - 13} 0 ${top - 13} Q12.5 ${top - 13} 11 ${top + 4} Q13 ${shoulder + 6} 14 ${shoulder + 12} L8 ${shoulder + 4} Q8.5 ${top - 4} 0 ${top - 7.5} Q-8.5 ${top - 4} -8 ${shoulder + 4} L-15 ${shoulder + 14} Q-13 ${shoulder + 4} -11 ${top + 4} Z`}
                fill={L.head}
              />
            )}
            {L.head && (
              <path
                d={`M-11 ${top + 4} Q-12.5 ${top - 13} 0 ${top - 13} Q12.5 ${top - 13} 11 ${top + 4}`}
                fill="none"
                stroke={darken(L.head, 0.35)}
                strokeWidth={1.2}
                opacity={0.7}
              />
            )}
            {L.crown === "crown" && (
              <path
                d={`M-8 ${top - 7} L-8 ${top - 16} L-4 ${top - 11} L0 ${top - 18} L4 ${top - 11} L8 ${top - 16} L8 ${top - 7} Z`}
                fill={L.crownColor ?? "#e8b84a"}
                stroke="#8a5e12"
                strokeWidth={0.8}
              />
            )}
            {L.crown === "turban" && (
              <g>
                <ellipse
                  cx={0}
                  cy={top - 8}
                  rx={11}
                  ry={7.5}
                  fill={L.crownColor ?? FABRIC.cream}
                />
                <path
                  d={`M-10 ${top - 6} Q0 ${top - 13} 10 ${top - 9}`}
                  stroke={darken(L.crownColor ?? FABRIC.cream, 0.3)}
                  strokeWidth={1.4}
                  fill="none"
                />
                <circle cx={0} cy={top - 10} r={2} fill="#e8b84a" />
              </g>
            )}
          </g>
          {L.glow && (
            <circle
              cx={0}
              cy={top}
              r={13}
              fill="none"
              stroke="#fff3c4"
              strokeOpacity={0.35}
              strokeWidth={2}
            />
          )}
        </g>
      </g>
    </g>
  );
}

function Hand({ x, y, skin }: { x: number; y: number; skin: string }) {
  return <circle cx={x} cy={y} r={3.4} fill={skin} />;
}

function Gift({
  kind,
  x,
  y,
}: {
  kind: NonNullable<FigureLook["giftKind"]>;
  x: number;
  y: number;
}) {
  switch (kind) {
    case "gold":
      return (
        <g transform={`translate(${x} ${y})`}>
          <rect
            x={-8}
            y={-7}
            width={16}
            height={11}
            rx={1.5}
            fill="url(#g-gold)"
            stroke="#7a5212"
            strokeWidth={0.8}
          />
          <path
            d="M-8 -7 Q0 -14 8 -7 Z"
            fill="#f6d27a"
            stroke="#7a5212"
            strokeWidth={0.8}
          />
          <rect x={-1.5} y={-3} width={3} height={4} fill="#7a5212" />
        </g>
      );
    case "frankincense":
      return (
        <g transform={`translate(${x} ${y})`}>
          <path
            d="M-6 -6 L6 -6 L4 4 L-4 4 Z"
            fill="#c9b27a"
            stroke="#6b5420"
            strokeWidth={0.8}
          />
          <path d="M-7 -6 Q0 -12 7 -6" fill="#e3cf98" />
          <path
            d="M0 -12 q-4 -6 0 -12 q4 -6 0 -12"
            stroke="#e9e4da"
            strokeWidth={1.4}
            fill="none"
            opacity={0.7}
            className={styles.smoke}
          />
        </g>
      );
    case "myrrh":
      return (
        <g transform={`translate(${x} ${y})`}>
          <path
            d="M-5 4 Q-8 -4 -3 -8 L-3 -12 L3 -12 L3 -8 Q8 -4 5 4 Z"
            fill="#7a3a52"
            stroke="#3a1424"
            strokeWidth={0.8}
          />
          <rect x={-4} y={-14} width={8} height={3} rx={1} fill="#e8b84a" />
        </g>
      );
    case "basket":
      return (
        <g transform={`translate(${x} ${y})`}>
          <path
            d="M-9 -4 L9 -4 L7 5 L-7 5 Z"
            fill="#a8803e"
            stroke="#5e441c"
            strokeWidth={0.8}
          />
          <circle cx={-4} cy={-5} r={3} fill="#7a2e3a" />
          <circle cx={1} cy={-6} r={3} fill="#c99a35" />
          <circle cx={5} cy={-5} r={2.6} fill="#6b8a3a" />
        </g>
      );
    case "bread":
      return (
        <g transform={`translate(${x} ${y})`}>
          <ellipse cx={0} cy={-2} rx={10} ry={5} fill="#c98a42" />
          <path
            d="M-5 -4 l2 3 M0 -5 l2 3 M5 -4 l2 3"
            stroke="#8a5a22"
            strokeWidth={1}
          />
        </g>
      );
    case "jar":
      return (
        <g transform={`translate(${x} ${y - 4})`}>
          <path
            d="M-6 6 Q-9 -2 -4 -6 L-4 -9 L4 -9 L4 -6 Q9 -2 6 6 Z"
            fill="#b0684a"
          />
          <path d="M-4 -9 L4 -9" stroke="#7a3f2a" strokeWidth={1.5} />
        </g>
      );
    case "lamb":
      return (
        <g transform={`translate(${x} ${y})`}>
          <ellipse cx={0} cy={-2} rx={10} ry={6} fill="#efe6d4" />
          <circle cx={9} cy={-5} r={3.5} fill="#3a3030" />
        </g>
      );
    case "plank":
      return (
        <rect
          x={x - 3}
          y={y - 26}
          width={6}
          height={30}
          rx={1}
          fill="#9a6c45"
          stroke="#553823"
          strokeWidth={0.8}
          transform={`rotate(-12 ${x} ${y})`}
        />
      );
  }
}

function renderArms(pose: Pose, shoulder: number, skin: string, L: FigureLook) {
  const sleeve = L.mantle ?? L.robe;
  const armW = 7;
  const line = (d: string, key: string) => (
    <path
      key={key}
      d={d}
      stroke={sleeve}
      strokeWidth={armW}
      strokeLinecap="round"
      fill="none"
    />
  );
  switch (pose) {
    case "pray":
    case "kneelPray":
      return (
        <g>
          {line(
            `M-10 ${shoulder + 4} Q-10 ${shoulder + 18} -2 ${shoulder + 20}`,
            "a",
          )}
          {line(
            `M10 ${shoulder + 4} Q10 ${shoulder + 18} 2 ${shoulder + 20}`,
            "b",
          )}
          <path
            d={`M-3 ${shoulder + 21} L0 ${shoulder + 12} L3 ${shoulder + 21} Z`}
            fill={skin}
          />
        </g>
      );
    case "cradle":
      return (
        <g>
          {line(
            `M-10 ${shoulder + 4} Q-14 ${shoulder + 20} 0 ${shoulder + 24}`,
            "a",
          )}
          {line(
            `M10 ${shoulder + 4} Q12 ${shoulder + 18} 4 ${shoulder + 24}`,
            "b",
          )}
          <ellipse cx={0} cy={shoulder + 20} rx={11} ry={6} fill="#f3ecdc" />
          <circle cx={-8} cy={shoulder + 17} r={4} fill={SKIN[3]} />
        </g>
      );
    case "gift":
    case "carry":
      return (
        <g>
          {line(
            `M-10 ${shoulder + 4} Q-12 ${shoulder + 18} -4 ${shoulder + 22}`,
            "a",
          )}
          {line(
            `M10 ${shoulder + 4} Q12 ${shoulder + 18} 4 ${shoulder + 22}`,
            "b",
          )}
          {L.giftKind && <Gift kind={L.giftKind} x={0} y={shoulder + 22} />}
          <Hand x={-5} y={shoulder + 23} skin={skin} />
          <Hand x={5} y={shoulder + 23} skin={skin} />
        </g>
      );
    case "raise":
      return (
        <g>
          {line(
            `M10 ${shoulder + 4} Q22 ${shoulder - 6} 24 ${shoulder - 22}`,
            "a",
          )}
          {line(
            `M-10 ${shoulder + 4} Q-14 ${shoulder + 16} -10 ${shoulder + 26}`,
            "b",
          )}
          <Hand x={24} y={shoulder - 24} skin={skin} />
          <Hand x={-10} y={shoulder + 27} skin={skin} />
        </g>
      );
    case "wave":
      return (
        <g>
          {line(`M10 ${shoulder + 4} Q22 ${shoulder} 22 ${shoulder - 14}`, "a")}
          {line(
            `M-10 ${shoulder + 4} Q-12 ${shoulder + 16} -9 ${shoulder + 26}`,
            "b",
          )}
          <Hand x={22} y={shoulder - 16} skin={skin} />
        </g>
      );
    case "staff":
      return (
        <g>
          {line(
            `M10 ${shoulder + 4} Q18 ${shoulder + 10} 21 ${shoulder + 8}`,
            "a",
          )}
          {line(
            `M-10 ${shoulder + 4} Q-12 ${shoulder + 18} -6 ${shoulder + 26}`,
            "b",
          )}
          <Hand x={21} y={shoulder + 8} skin={skin} />
        </g>
      );
    case "kneel":
    case "sit":
    case "stand":
    default:
      return (
        <g>
          {line(
            `M-10 ${shoulder + 4} Q-14 ${shoulder + 18} -8 ${shoulder + 28}`,
            "a",
          )}
          {line(
            `M10 ${shoulder + 4} Q14 ${shoulder + 18} 8 ${shoulder + 28}`,
            "b",
          )}
          {L.giftKind && pose === "stand" ? (
            <Gift kind={L.giftKind} x={-11} y={shoulder + 32} />
          ) : null}
          <Hand x={-8} y={shoulder + 29} skin={skin} />
          <Hand x={8} y={shoulder + 29} skin={skin} />
        </g>
      );
  }
}

/** Baby Jesus wrapped in cloth, lying in the manger, with a soft light. */
export function BabyInManger({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse
        cx={0}
        cy={-18}
        rx={90}
        ry={70}
        fill="url(#g-holylight)"
        className={styles.holyPulse}
      />
      {/* manger (feeding trough) */}
      <path
        d="M-34 -4 L-40 14 M34 -4 L40 14 M-30 -4 L-22 14 M30 -4 L22 14"
        stroke="#553823"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path
        d="M-38 -22 L38 -22 L30 -2 L-30 -2 Z"
        fill="#7a5234"
        stroke="#3b281b"
        strokeWidth={1}
      />
      <path d="M-38 -22 L38 -22 L34 -16 L-34 -16 Z" fill="#9a6c45" />
      {/* straw */}
      <g stroke="#e3c477" strokeWidth={1.6} strokeLinecap="round">
        <path d="M-34 -22 l-6 -6 M-26 -22 l-3 -8 M-14 -23 l2 -7 M20 -23 l4 -7 M30 -22 l6 -6 M34 -21 l7 -3 M-36 -20 l-8 -2" />
      </g>
      <ellipse cx={0} cy={-23} rx={36} ry={5} fill="#d8b86a" />
      {/* swaddled baby */}
      <ellipse cx={2} cy={-29} rx={20} ry={8.5} fill="#f6efe0" />
      <path
        d="M-10 -34 Q2 -26 16 -33 M-6 -24 Q4 -30 18 -26"
        stroke="#d9cbb0"
        strokeWidth={1.3}
        fill="none"
      />
      <circle cx={-15} cy={-31} r={6.5} fill={SKIN[3]} />
      <path
        d="M-18 -32 q1.3 1 2.6 0"
        stroke="rgba(60,30,15,0.7)"
        strokeWidth={0.8}
        fill="none"
      />
      <path
        d="M-21 -33 Q-18 -40 -11 -36"
        stroke="#5a3a20"
        strokeWidth={1.4}
        fill="none"
      />
    </g>
  );
}
