/**
 * Buildings share one architectural language: thick stone or limewashed walls, flat
 * roofs with low parapets, arched doorways, small arched windows glowing with lamplight,
 * timber lintels and fabric awnings. All take (x, y) = back ground corner on screen.
 */
import type { ReactNode } from "react";
import { Awning, Box, Door, Niche, Parapet, Shadow, Window, iso, pts } from "./iso";
import { FABRIC, type MaterialName } from "./palette";
import { Jar, Ladder, OilLamp } from "./props";
import styles from "./anim.module.css";

interface HouseProps {
  x: number;
  y: number;
  w?: number;
  d?: number;
  h?: number;
  mat?: MaterialName;
  litLeft?: boolean;
  litRight?: boolean;
  door?: "left" | "right" | "none";
  stairs?: boolean;
  roofItems?: boolean;
  awning?: string;
  extra?: ReactNode;
}

function groundShadow(x: number, y: number, w: number, d: number) {
  const c = iso(w / 2 + 14, d / 2 + 14);
  return <Shadow x={x + c.x} y={y + c.y} rx={(w + d) * 0.62} ry={(w + d) * 0.3} opacity={0.32} />;
}

export function House({ x, y, w = 90, d = 70, h = 64, mat = "plaster", litLeft = true, litRight = false, door = "left", stairs, roofItems = true, awning, extra }: HouseProps) {
  return (
    <g>
      {groundShadow(x, y, w, d)}
      <Box
        x={x}
        y={y}
        w={w}
        d={d}
        h={h}
        mat={mat}
        courses={mat === "plaster" || mat === "plasterCool" ? 0 : 9}
        left={
          <>
            {door === "left" && <Door u={w * 0.18} w={18} h={32} wallH={h} />}
            <Window u={w * 0.62} y={h * 0.28} w={10} h={15} lit={litLeft} />
            {mat.startsWith("plaster") && <path d={`M0 ${h - 9} H${w}`} stroke="rgba(120,100,80,0.35)" strokeWidth={9} />}
            <Niche u={w * 0.45} y={h * 0.16} s={5} />
          </>
        }
        right={
          <>
            {door === "right" && <Door u={d * 0.35} w={18} h={32} wallH={h} />}
            <Window u={d * (door === "right" ? 0.08 : 0.4)} y={h * 0.3} w={9} h={13} lit={litRight} />
            {mat.startsWith("plaster") && <path d={`M0 ${h - 9} H${d}`} stroke="rgba(80,70,60,0.35)" strokeWidth={9} />}
          </>
        }
      />
      <Parapet x={x} y={y} w={w} d={d} h={6} z={h} mat={mat} t={5} />
      {roofItems && (
        <g>
          <Jar x={x + iso(w * 0.3, d * 0.35).x} y={y + iso(w * 0.3, d * 0.35).y - h} s={0.6} />
          <polygon points={pts(x, y, [[w * 0.5, d * 0.2, h], [w * 0.85, d * 0.2, h], [w * 0.85, d * 0.55, h], [w * 0.5, d * 0.55, h]])} fill={FABRIC.wine} opacity={0.65} />
        </g>
      )}
      {awning && <Awning x={x + iso(0, d).x} y={y + iso(0, d).y} side="left" from={w * 0.45} to={w * 0.95} z={h * 0.62} depth={18} drop={8} color={awning} stripe={FABRIC.cream} />}
      {stairs && <OutsideStairs x={x} y={y} w={w} d={d} h={h} />}
      {extra}
    </g>
  );
}

/** Outside staircase rising along the right-front wall to the roof. */
function OutsideStairs({ x, y, w, d, h }: { x: number; y: number; w: number; d: number; h: number }) {
  const steps = 7;
  const els: ReactNode[] = [];
  for (let k = 0; k < steps; k++) {
    const j0 = d - 10 - k * ((d - 16) / steps);
    const sh = ((k + 1) * h) / steps;
    const o = iso(w, j0 - (d - 16) / steps);
    els.push(<Box key={k} x={x + o.x} y={y + o.y} w={12} d={(d - 16) / steps} h={sh} mat="stone" courses={0} />);
  }
  return <g>{els}</g>;
}

export function TwoStoryHouse({ x, y, w = 96, d = 76, mat = "stoneWarm", awning }: { x: number; y: number; w?: number; d?: number; mat?: MaterialName; awning?: string }) {
  const h1 = 58;
  const h2 = 48;
  return (
    <g>
      {groundShadow(x, y, w, d)}
      <Box
        x={x}
        y={y}
        w={w}
        d={d}
        h={h1}
        mat={mat}
        left={
          <>
            <Door u={w * 0.12} w={18} h={32} wallH={h1} />
            <Window u={w * 0.55} y={h1 * 0.3} w={10} h={15} />
            <Window u={w * 0.78} y={h1 * 0.3} w={10} h={15} lit={false} />
          </>
        }
        right={<Window u={d * 0.42} y={h1 * 0.3} w={10} h={14} />}
      />
      <Box
        x={x}
        y={y - h1}
        w={w * 0.62}
        d={d}
        h={h2}
        mat={mat}
        left={
          <>
            <Window u={w * 0.12} y={h2 * 0.28} w={10} h={15} />
            <Window u={w * 0.36} y={h2 * 0.28} w={10} h={15} />
          </>
        }
        right={<Window u={d * 0.4} y={h2 * 0.28} w={10} h={14} lit={false} shutters={FABRIC.teal} />}
      />
      <Parapet x={x} y={y - h1} w={w * 0.62} d={d} h={6} z={h2} mat={mat} />
      {/* roof terrace on the lower part */}
      <Parapet x={x + iso(w * 0.62, 0).x} y={y + iso(w * 0.62, 0).y} w={w * 0.38} d={d} h={6} z={h1} mat={mat} />
      {awning && <Awning x={x + iso(0, d).x} y={y + iso(0, d).y} side="left" from={w * 0.45} to={w * 0.95} z={h1 * 0.6} depth={18} drop={8} color={awning} stripe={FABRIC.cream} />}
    </g>
  );
}

/** Bakery: stone building with a domed oven beside it and a bread counter. */
export function BakeryBuilding({ x, y }: { x: number; y: number }) {
  const w = 120;
  const d = 84;
  const h = 66;
  return (
    <g>
      {groundShadow(x, y, w, d)}
      <Box
        x={x}
        y={y}
        w={w}
        d={d}
        h={h}
        mat="stoneWarm"
        left={
          <>
            <Door u={w * 0.1} w={22} h={36} wallH={h} lit />
            <Window u={w * 0.5} y={h * 0.25} w={30} h={22} arch={false} />
            <rect x={w * 0.46} y={h * 0.25 + 22} width={38} height={5} fill="#7a5234" />
            {/* loaves on the sill */}
            <g>
              <ellipse cx={w * 0.52} cy={h * 0.25 + 21} rx={5} ry={3} fill="#c98a42" />
              <ellipse cx={w * 0.6} cy={h * 0.25 + 21} rx={5} ry={3} fill="#b9793a" />
              <ellipse cx={w * 0.68} cy={h * 0.25 + 21} rx={5} ry={3} fill="#c98a42" />
            </g>
            {/* painted sign: a loaf */}
            <g transform={`translate(${w * 0.82} ${h * 0.18})`}>
              <rect x={-12} y={-8} width={24} height={16} rx={3} fill="#e9dcc0" stroke="#7a5234" />
              <ellipse cx={0} cy={0} rx={7} ry={4} fill="#c98a42" />
            </g>
          </>
        }
        right={
          <>
            <Window u={d * 0.4} y={h * 0.3} w={10} h={14} />
          </>
        }
      />
      <Parapet x={x} y={y} w={w} d={d} h={6} z={h} mat="stoneWarm" />
      {/* chimney smoke from oven vent */}
      <g transform={`translate(${x + iso(w * 0.2, d * 0.2).x} ${y + iso(w * 0.2, d * 0.2).y - h})`}>
        <Box x={0} y={0} w={14} d={14} h={14} mat="clay" courses={0} />
        <g className={styles.smoke}>
          <circle cx={0} cy={-26} r={7} fill="#d8d0c6" opacity={0.35} />
        </g>
        <g className={styles.smoke} style={{ animationDelay: "1.6s" }}>
          <circle cx={4} cy={-36} r={9} fill="#d8d0c6" opacity={0.25} />
        </g>
      </g>
      <Awning x={x + iso(0, d).x} y={y + iso(0, d).y} side="left" from={w * 0.42} to={w * 0.98} z={h * 0.72} depth={22} drop={10} color={FABRIC.terracotta} stripe={FABRIC.cream} />
    </g>
  );
}

/** Carpenter's workshop: open-fronted timber shed against a stone house. */
export function WorkshopBuilding({ x, y }: { x: number; y: number }) {
  const w = 130;
  const d = 90;
  const h = 62;
  const shedW = 70;
  return (
    <g>
      {groundShadow(x, y, w, d)}
      {/* stone back house */}
      <Box
        x={x}
        y={y}
        w={w}
        d={d * 0.5}
        h={h}
        mat="stone"
        left={
          <>
            <Window u={w * 0.75} y={h * 0.28} w={10} h={15} />
            <rect x={w * 0.08} y={h * 0.35} width={46} height={h * 0.65} fill="#2a1a10" />
            {/* tools hanging on back wall */}
            <g stroke="#c9b48a" strokeWidth={1.6} strokeLinecap="round">
              <line x1={w * 0.12} y1={h * 0.42} x2={w * 0.12} y2={h * 0.62} />
              <line x1={w * 0.2} y1={h * 0.42} x2={w * 0.24} y2={h * 0.6} />
              <path d={`M${w * 0.3} ${h * 0.42} h8 v4 h-8 z`} fill="#9aa0aa" />
            </g>
          </>
        }
        right={<Window u={d * 0.2} y={h * 0.3} w={9} h={13} lit={false} />}
      />
      <Parapet x={x} y={y} w={w} d={d * 0.5} h={6} z={h} mat="stone" />
      {/* timber shed roof on posts in front */}
      {(() => {
        const ox = x + iso(0, d * 0.5).x;
        const oy = y + iso(0, d * 0.5).y;
        const roofZ = h * 0.72;
        return (
          <g>
            {[
              [4, d * 0.48],
              [shedW - 4, d * 0.48],
            ].map(([i, j], k) => {
              const p = iso(i, j);
              return <line key={k} x1={ox + p.x} y1={oy + p.y} x2={ox + p.x} y2={oy + p.y - roofZ + 6} stroke="#4f3423" strokeWidth={4} />;
            })}
            <polygon points={pts(ox, oy, [[0, 0, roofZ + 6], [shedW, 0, roofZ + 6], [shedW, d * 0.5, roofZ - 8], [0, d * 0.5, roofZ - 8]])} fill="#7a5234" />
            {Array.from({ length: 8 }).map((_, k) => (
              <line
                key={k}
                x1={ox + iso((shedW * k) / 8, 0, roofZ + 6).x}
                y1={oy + iso((shedW * k) / 8, 0, roofZ + 6).y}
                x2={ox + iso((shedW * k) / 8, d * 0.5, roofZ - 8).x}
                y2={oy + iso((shedW * k) / 8, d * 0.5, roofZ - 8).y}
                stroke="#553823"
                strokeWidth={1}
              />
            ))}
            {/* workbench */}
            <Box x={ox + iso(14, 18).x} y={oy + iso(14, 18).y} w={44} d={14} h={16} mat="wood" courses={0} />
            <Ladder x={ox + iso(shedW + 6, 8).x} y={oy + iso(shedW + 6, 8).y} h={58} />
          </g>
        );
      })()}
    </g>
  );
}

/** The inn: a large two-storey courtyard building with lanterns and a wide arched gate. */
export function InnBuilding({ x, y }: { x: number; y: number }) {
  const w = 170;
  const d = 110;
  const h1 = 64;
  const h2 = 52;
  return (
    <g>
      {groundShadow(x, y, w, d)}
      <Box
        x={x}
        y={y}
        w={w}
        d={d}
        h={h1}
        mat="stoneWarm"
        left={
          <>
            <Door u={w * 0.36} w={34} h={44} wallH={h1} lit />
            <Window u={w * 0.1} y={h1 * 0.3} w={11} h={16} />
            <Window u={w * 0.2} y={h1 * 0.3} w={11} h={16} />
            <Window u={w * 0.72} y={h1 * 0.3} w={11} h={16} />
            <Window u={w * 0.84} y={h1 * 0.3} w={11} h={16} />
            <rect x={w * 0.35} y={4} width={38} height={9} rx={2} fill="#7a5234" />
            <text x={w * 0.35 + 19} y={11} fontSize={6.5} textAnchor="middle" fill="#fff4de" fontFamily="var(--font-display)" fontWeight={700}>
              INN
            </text>
          </>
        }
        right={
          <>
            <Window u={d * 0.2} y={h1 * 0.3} w={10} h={15} />
            <Window u={d * 0.55} y={h1 * 0.3} w={10} h={15} lit={false} />
          </>
        }
      />
      <Box
        x={x}
        y={y - h1}
        w={w}
        d={d * 0.45}
        h={h2}
        mat="stoneWarm"
        left={
          <>
            {[0.08, 0.24, 0.4, 0.56, 0.72, 0.88].map((t, k) => (
              <Window key={t} u={w * t} y={h2 * 0.28} w={10} h={15} lit={k !== 2 && k !== 4} />
            ))}
          </>
        }
        right={<Window u={d * 0.15} y={h2 * 0.3} w={9} h={14} />}
      />
      <Parapet x={x} y={y - h1} w={w} d={d * 0.45} h={6} z={h2} mat="stoneWarm" />
      {/* wooden gallery along the upper floor */}
      <polygon points={pts(x + iso(0, d * 0.45).x, y + iso(0, d * 0.45).y, [[0, 0, h1], [w, 0, h1], [w, d * 0.55, h1], [0, d * 0.55, h1]])} fill="#a99070" />
      <Parapet x={x + iso(0, d * 0.45).x} y={y + iso(0, d * 0.45).y} w={w} d={d * 0.55} h={7} z={h1} mat="wood" t={4} />
      <Awning x={x + iso(0, d).x} y={y + iso(0, d).y} side="left" from={w * 0.05} to={w * 0.3} z={h1 * 0.66} depth={18} drop={8} color={FABRIC.royal} stripe={FABRIC.cream} />
      <Awning x={x + iso(0, d).x} y={y + iso(0, d).y} side="left" from={w * 0.66} to={w * 0.95} z={h1 * 0.66} depth={18} drop={8} color={FABRIC.royal} stripe={FABRIC.cream} />
    </g>
  );
}

/** Mary's family home in Nazareth: a modest limewashed house with a walled courtyard. */
export function MarysHouseBuilding({ x, y }: { x: number; y: number }) {
  const w = 104;
  const d = 80;
  const h = 58;
  return (
    <g>
      {groundShadow(x, y, w + 40, d + 30)}
      <Box
        x={x}
        y={y}
        w={w}
        d={d}
        h={h}
        mat="plaster"
        courses={0}
        left={
          <>
            <Door u={w * 0.55} w={18} h={32} wallH={h} lit />
            <Window u={w * 0.2} y={h * 0.3} w={10} h={15} />
            <path d={`M0 ${h - 9} H${w}`} stroke="rgba(120,100,80,0.35)" strokeWidth={9} />
            <g transform={`translate(${w * 0.82} ${h * 0.34})`}>
              <OilLamp x={0} y={0} s={0.7} />
            </g>
          </>
        }
        right={
          <>
            <Window u={d * 0.4} y={h * 0.3} w={9} h={13} />
            <path d={`M0 ${h - 9} H${d}`} stroke="rgba(80,70,60,0.35)" strokeWidth={9} />
          </>
        }
      />
      <Parapet x={x} y={y} w={w} d={d} h={6} z={h} mat="plaster" />
      <polygon points={pts(x, y, [[w * 0.15, d * 0.2, h], [w * 0.55, d * 0.2, h], [w * 0.55, d * 0.6, h], [w * 0.15, d * 0.6, h]])} fill="#d8b86a" opacity={0.7} />
      {/* courtyard wall in front-left */}
      <Box x={x + iso(-6, d + 6).x} y={y + iso(-6, d + 6).y} w={w * 0.4} d={6} h={18} mat="stone" courses={6} />
      <Box x={x + iso(w * 0.75, d + 6).x} y={y + iso(w * 0.75, d + 6).y} w={w * 0.3} d={6} h={18} mat="stone" courses={6} />
    </g>
  );
}

/**
 * The Nativity stable: a shallow rock cave sheltered by a timber lean-to roof of straw.
 * (Early tradition places the birth in a cave used as a stable; Luke mentions only the manger.)
 * Drawn large; anchor = back-left ground corner. Interior figures are layered by the scene.
 */
export function StableBack({ x, y, w = 520, d = 300, h = 250 }: { x: number; y: number; w?: number; d?: number; h?: number }) {
  // rock back wall arc and side walls; the scene places figures in front.
  return (
    <g>
      <Shadow x={x + w * 0.1} y={y + d * 0.55} rx={w * 0.8} ry={d * 0.45} opacity={0.4} />
      {/* rocky hillside behind */}
      <path
        d={`M${x - w * 0.62} ${y + d * 0.45} Q${x - w * 0.5} ${y - h * 1.05} ${x - w * 0.05} ${y - h * 1.15} Q${x + w * 0.45} ${y - h * 1.25} ${x + w * 0.82} ${y - h * 0.65} Q${x + w * 0.98} ${y - h * 0.2} ${x + w * 0.95} ${y + d * 0.45} Z`}
        fill="#4a4a5e"
      />
      <path
        d={`M${x - w * 0.62} ${y + d * 0.45} Q${x - w * 0.5} ${y - h * 1.05} ${x - w * 0.05} ${y - h * 1.15} Q${x - w * 0.25} ${y - h * 0.6} ${x - w * 0.4} ${y + d * 0.45} Z`}
        fill="#5a5b70"
      />
      <path
        d={`M${x + w * 0.45} ${y - h * 1.0} Q${x + w * 0.82} ${y - h * 0.65} ${x + w * 0.95} ${y + d * 0.45} L${x + w * 0.7} ${y + d * 0.45} Q${x + w * 0.66} ${y - h * 0.2} ${x + w * 0.45} ${y - h * 1.0} Z`}
        fill="#3b3c4c"
      />
      {/* cave mouth */}
      <path
        d={`M${x - w * 0.42} ${y + d * 0.42} Q${x - w * 0.4} ${y - h * 0.75} ${x + w * 0.1} ${y - h * 0.82} Q${x + w * 0.62} ${y - h * 0.7} ${x + w * 0.66} ${y + d * 0.42} Z`}
        fill="#24202a"
      />
      {/* warm interior glow */}
      <ellipse cx={x + w * 0.1} cy={y + d * 0.1} rx={w * 0.55} ry={h * 0.75} fill="url(#g-lightpool)" style={{ mixBlendMode: "screen" }} opacity={0.9} />
      <ellipse cx={x + w * 0.1} cy={y - h * 0.05} rx={w * 0.38} ry={h * 0.55} fill="url(#g-holylight)" opacity={0.35} className={styles.holyPulse} />
      {/* rock texture */}
      <g stroke="rgba(20,20,30,0.35)" strokeWidth={1.4} fill="none">
        <path d={`M${x - w * 0.5} ${y - h * 0.3} q30 -10 60 4 M${x + w * 0.72} ${y - h * 0.4} q20 -16 50 -6 M${x - w * 0.35} ${y - h * 0.95} q40 -10 70 6 M${x + w * 0.3} ${y - h * 1.08} q30 -6 60 10`} />
      </g>
      {/* straw floor */}
      <ellipse cx={x + w * 0.12} cy={y + d * 0.32} rx={w * 0.52} ry={d * 0.22} fill="#a88a4e" />
      <ellipse cx={x + w * 0.12} cy={y + d * 0.3} rx={w * 0.46} ry={d * 0.17} fill="#c4a45e" />
      <g stroke="#e3c477" strokeWidth={1.3} opacity={0.7} strokeLinecap="round">
        {Array.from({ length: 40 }).map((_, k) => {
          const a = (k * 137.5 * Math.PI) / 180;
          const rr = (k / 40) * 0.95;
          const px = x + w * 0.12 + Math.cos(a) * w * 0.45 * rr;
          const py = y + d * 0.3 + Math.sin(a) * d * 0.16 * rr;
          return <line key={k} x1={px} y1={py} x2={px + 6 * Math.cos(a * 3)} y2={py - 3} />;
        })}
      </g>
    </g>
  );
}

/** Timber lean-to roof posts and straw thatch in front of the cave (drawn over figures' backs). */
export function StableFront({ x, y, w = 520, h = 250 }: { x: number; y: number; w?: number; h?: number }) {
  const roofY = y - h * 0.78;
  return (
    <g>
      {/* posts */}
      <path d={`M${x - w * 0.36} ${y + 120} L${x - w * 0.34} ${roofY + 18}`} stroke="#4f3423" strokeWidth={9} strokeLinecap="round" />
      <path d={`M${x + w * 0.6} ${y + 120} L${x + w * 0.58} ${roofY + 18}`} stroke="#4f3423" strokeWidth={9} strokeLinecap="round" />
      <path d={`M${x - w * 0.36} ${y + 120} L${x - w * 0.34} ${roofY + 18}`} stroke="#6b4a2e" strokeWidth={4} strokeLinecap="round" />
      <path d={`M${x + w * 0.6} ${y + 120} L${x + w * 0.58} ${roofY + 18}`} stroke="#6b4a2e" strokeWidth={4} strokeLinecap="round" />
      {/* beam */}
      <path d={`M${x - w * 0.46} ${roofY + 22} L${x + w * 0.7} ${roofY + 18}`} stroke="#553823" strokeWidth={10} strokeLinecap="round" />
      {/* thatch */}
      <path
        d={`M${x - w * 0.52} ${roofY + 30} Q${x + w * 0.1} ${roofY - 44} ${x + w * 0.76} ${roofY + 24} L${x + w * 0.7} ${roofY + 6} Q${x + w * 0.1} ${roofY - 70} ${x - w * 0.46} ${roofY + 10} Z`}
        fill="#b4924a"
      />
      <path d={`M${x - w * 0.52} ${roofY + 30} Q${x + w * 0.1} ${roofY - 44} ${x + w * 0.76} ${roofY + 24}`} fill="none" stroke="#866b35" strokeWidth={3} />
      <g stroke="#d8b86a" strokeWidth={1.6} opacity={0.8}>
        {Array.from({ length: 34 }).map((_, k) => {
          const t = k / 33;
          const px = x - w * 0.5 + t * w * 1.24;
          const py = roofY + 28 - Math.sin(t * Math.PI) * 52;
          return <line key={k} x1={px} y1={py} x2={px - 3} y2={py + 9} />;
        })}
      </g>
    </g>
  );
}
