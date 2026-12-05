"use client";

/**
 * LOCATION 3 — The Shepherds' Field outside Bethlehem: a stone sheepfold, a campfire, the
 * flock, and the angels' glory breaking over the night sky (Luke 2:8–14).
 */
import { memo } from "react";
import { Box } from "@/src/art/iso";
import { Figure } from "@/src/art/figures";
import { Olive, Bush, Rock, GrassTuft, Sheep, HillBand, Cypress } from "@/src/art/nature";
import { Campfire, Signpost, Jar, Fence, BethlehemStar } from "@/src/art/props";
import { Hotspot, HiddenItem } from "@/src/game/Hotspot";
import { travelTo } from "@/src/game/HUD";
import anim from "@/src/art/anim.module.css";
import { SceneFrame, Layer, Plateau, Patch, Atmosphere, grid, sortPlaced, type Placed } from "../common";

const W = 2800;
const H = 1800;
const GX = 1400;
const GY = 470;
const I = 1100;
const J = 1000;
const S = grid(GX, GY);

export default function Shepherds() {
  const c = S(520, 520);
  return (
    <SceneFrame w={W} h={H} start={{ x: c.x, y: c.y - 200, zoom: 0.9 }} label="The Shepherds’ Field. Drag or use arrow keys to look around; press Tab to move between places.">
      <Layer depth={0.35} interactive={false}>
        <FarHills />
      </Layer>
      <Layer depth={1}>
        <Ground />
        <Field />
        <Atmosphere w={W} h={H} />
      </Layer>
      {/* the heavenly host appears over the field (drawn above it, with its own parallax) */}
      <Layer depth={0.6} z={2}>
        <Heavens />
      </Layer>
    </SceneFrame>
  );
}

/** Bethlehem's lights on the hill across the valley. */
const FarHills = memo(function FarHills() {
  return (
    <g>
      <HillBand y={560} w={W} color="#1b2556" amp={70} seed={12} />
      <g>
        <path d="M1700 600 Q1900 470 2120 520 Q2260 500 2380 590 L2380 660 L1700 660 Z" fill="#202b5e" />
        {Array.from({ length: 14 }).map((_, k) => (
          <g key={k}>
            <rect x={1780 + k * 36} y={560 - (k % 4) * 12} width={30} height={70} fill={k % 2 ? "#2c3570" : "#26306a"} />
            <rect x={1790 + k * 36} y={576 - (k % 4) * 12} width={5} height={7} rx={1.5} fill="#ffcf6b" opacity={k % 3 ? 0.95 : 0.5} />
          </g>
        ))}
      </g>
      <HillBand y={660} w={W} color="#151e48" amp={55} seed={15} />
    </g>
  );
});

/** The glory of the Lord and the heavenly host (story + the Decode game + Missing Star). */
function Heavens() {
  const cx = 1250;
  const dy = 210; // the host hovers just above the hills, in view from the field
  return (
    <g>
      <Hotspot id="sh-sky" label="The Night Sky" hint="Find the missing star" at={[2150, 260 + dy]} marker={[2150, 200 + dy]}>
        <BethlehemStar x={2150} y={250 + dy} r={34} beam={0} />
      </Hotspot>
      <Hotspot id="sh-angels" label="The Heavenly Host" hint="Good news of great joy" at={[cx, 330 + dy]} marker={[cx, 150 + dy]}>
        <circle cx={cx} cy={330 + dy} r={330} fill="url(#g-holylight)" opacity={0.55} className={anim.holyPulse} />
        <g className={anim.float}>
          <Figure x={cx} y={430 + dy} size={190} look="gabriel" pose="raise" idle="none" />
        </g>
        {[
          [cx - 330, 380, 120, false, 0.6],
          [cx + 330, 370, 120, true, 1.3],
          [cx - 560, 300, 90, false, 2],
          [cx + 560, 290, 90, true, 0.9],
          [cx - 180, 210, 80, false, 1.7],
          [cx + 190, 200, 80, true, 2.4],
        ].map(([x, y, size, flip, delay], k) => (
          <g key={k} className={anim.float} style={{ animationDelay: `${delay}s` }}>
            <Figure x={x as number} y={(y as number) + dy} size={size as number} look="angel" pose={k % 2 ? "pray" : "raise"} flip={flip as boolean} idle="none" />
          </g>
        ))}
      </Hotspot>
    </g>
  );
}

const Ground = memo(function Ground() {
  return (
    <Plateau gx={GX} gy={GY} I={I} J={J} ground="#4c5743">
      <Patch gx={GX} gy={GY} poly={[[0, 0], [1100, 0], [1100, 220], [600, 300], [0, 180]]} fill="#56634b" />
      <Patch gx={GX} gy={GY} poly={[[0, 700], [400, 640], [520, 1000], [0, 1000]]} fill="#46523e" />
      <Patch gx={GX} gy={GY} poly={[[760, 760], [1100, 640], [1100, 1000], [800, 1000]]} fill="#46523e" />
      {/* dusty path to Bethlehem (top-right) */}
      <Patch gx={GX} gy={GY} poly={[[560, 1000], [630, 1000], [700, 640], [1100, 400], [1100, 470], [760, 680], [690, 1000]]} fill="#7d6c56" opacity={0.9} />
      {/* firelight on the grass */}
      <circle cx={S(420, 560).x} cy={S(420, 560).y} r={170} fill="url(#g-lightpool)" />
    </Plateau>
  );
});

function Field() {
  const items: Placed[] = [];
  const add = (i: number, j: number, el: React.ReactNode, bias = 0) => items.push({ key: i + j + bias, el });

  /* ---------- the sheepfold: low dry-stone walls ---------- */
  const fold: [number, number, number, number][] = [
    [140, 160, 280, 14], // back wall (along i)
    [140, 160, 14, 220], // left wall (along j)
    [406, 160, 14, 90], // right wall, back part
    [406, 300, 14, 80], // right wall, front part (gap = gate)
    [140, 366, 280, 14], // front wall
  ];
  fold.forEach(([i, j, w, d], k) => add(i + w, j + d, <Box key={`f${k}`} {...S(i, j)} w={w} d={d} h={22} mat="rock" courses={3} />, -10));
  // sheep inside the fold
  [
    [200, 230, false, 0],
    [260, 210, true, 0.7],
    [320, 260, false, 1.4],
    [220, 310, true, 2.1],
    [350, 320, false, 2.8],
  ].forEach(([i, j, flip, delay], k) => add(i as number, j as number, <Sheep key={`fs${k}`} {...S(i as number, j as number)} s={0.9} flip={flip as boolean} delay={delay as number} tone={k % 3} />));
  add(
    300,
    380,
    <Hotspot key="flock" id="sh-flock" label="The Sheepfold" hint="Gather the lost lambs" at={[S(280, 270).x, S(280, 270).y]} marker={[S(280, 270, 80).x, S(280, 270, 80).y]}>
      <rect x={S(280, 270).x - 120} y={S(280, 270).y - 60} width={240} height={110} fill="transparent" />
    </Hotspot>,
    60,
  );

  /* ---------- shepherds around the fire ---------- */
  add(
    420,
    560,
    <Hotspot key="shep" id="sh-shepherds" label="The Shepherds" hint="Solve the shepherd’s riddle" at={[S(420, 560).x, S(420, 560).y]} marker={[S(420, 560, 120).x, S(420, 560, 120).y]}>
      <Campfire {...S(420, 560)} s={1.2} />
      <Figure {...S(360, 540)} size={58} look="shepherdOld" pose="staff" />
      <Figure {...S(480, 520)} size={52} look="shepherdYoung" pose="raise" flip />
      <Figure {...S(470, 620)} size={40} look="shepherdBoy" pose="sit" flip />
      <Sheep {...S(330, 610)} s={0.9} tone={1} />
    </Hotspot>,
    20,
  );
  add(520, 600, <Jar key="jar" {...S(520, 600)} s={0.9} />);

  /* ---------- path onward ---------- */
  add(
    620,
    940,
    <Hotspot key="path" id="sh-path" label="The Road to Bethlehem" hint="“Let’s go to Bethlehem”" at={[S(640, 900).x, S(640, 900).y]} marker={[S(640, 900, 90).x, S(640, 900, 90).y]}>
      <Figure {...S(640, 900)} size={50} look="shepherdYoung" pose="wave" />
      <Sheep {...S(600, 930)} s={0.9} />
    </Hotspot>,
  );
  add(
    1040,
    450,
    <Hotspot key="nav-stable" id="nav-stable" label="To the stable" hint="Follow the shepherds to the stable" at={[S(1040, 450).x, S(1040, 450).y]} onActivate={() => travelTo("stable")}>
      <Signpost {...S(1040, 450)} label="Stable" dir={1} />
    </Hotspot>,
  );
  add(
    80,
    960,
    <Hotspot key="nav-bt" id="nav-bethlehem" label="Back to the village" hint="Travel to Bethlehem" at={[S(80, 960).x, S(80, 960).y]} onActivate={() => travelTo("bethlehem")}>
      <Signpost {...S(80, 960)} label="Village" dir={-1} />
    </Hotspot>,
  );

  /* ---------- grazing flock across the field ---------- */
  [
    [620, 300],
    [700, 340],
    [760, 260],
    [840, 380],
    [560, 420],
    [900, 520],
    [260, 760],
    [180, 680],
  ].forEach(([i, j], k) => add(i, j, <Sheep key={`s${k}`} {...S(i, j)} s={1} flip={k % 2 === 0} delay={k * 0.45} tone={k % 3} />));

  /* ---------- trees, rocks, bushes ---------- */
  [
    [700, 120],
    [960, 160],
    [880, 760],
    [140, 860],
  ].forEach(([i, j], k) => add(i, j, <Olive key={`o${k}`} {...S(i, j)} s={1.1} delay={k * 0.5} />));
  add(1060, 60, <Cypress key="cy" {...S(1060, 60)} s={1.1} />);
  [
    [40, 480, 1.8],
    [80, 560, 1.4],
    [520, 60, 1.2],
    [1000, 860, 1.6],
  ].forEach(([i, j, s], k) => add(i, j, <Rock key={`r${k}`} {...S(i, j)} s={s} tone={k % 2} />));
  [
    [560, 820],
    [520, 760],
    [980, 320],
    [300, 900],
  ].forEach(([i, j], k) => add(i, j, <Bush key={`b${k}`} {...S(i, j)} s={1.2} tone={k} />));
  [
    [640, 520],
    [800, 600],
    [300, 460],
    [960, 700],
    [120, 420],
    [720, 860],
  ].forEach(([i, j], k) => add(i, j, <GrassTuft key={`g${k}`} {...S(i, j)} s={1.6} />));
  add(160, 520, <Fence key="fence" x1={S(110, 470).x} y1={S(110, 470).y} x2={S(110, 600).x} y2={S(110, 600).y} h={18} />);

  /* ---------- hidden lambs ---------- */
  const lamb = (k: string, i: number, j: number, flip = false, bias = 0) => {
    const p = S(i, j);
    add(i, j, <HiddenItem key={`hi-${k}`} hunt="sheep-hunt" item={k} {...p} r={20}><Sheep x={p.x} y={p.y} s={0.55} flip={flip} tone={2} still /></HiddenItem>, bias);
  };
  lamb("lamb1", 25, 520, false, -5); // behind the big rocks on the left
  lamb("lamb2", 945, 175, true, 5); // under an olive tree
  lamb("lamb3", 1080, 300, false); // up toward Bethlehem
  lamb("lamb4", 545, 770, true, 5); // in the bushes near the path
  lamb("lamb5", 95, 610, false, 5); // by the sheepfold fence

  return <g>{sortPlaced(items)}</g>;
}
