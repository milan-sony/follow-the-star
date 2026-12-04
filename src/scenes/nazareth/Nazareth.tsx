"use client";

/**
 * LOCATION 1 — Nazareth, a small hill village in Galilee. Mary's house with the angel Gabriel,
 * Joseph, the village spring, terraced olive groves and the road south to Bethlehem.
 */
import { memo } from "react";
import { House, TwoStoryHouse, MarysHouseBuilding } from "@/src/art/buildings";
import { Figure } from "@/src/art/figures";
import { Olive, Cypress, Bush, Rock, GrassTuft, Donkey, Goat, Dove } from "@/src/art/nature";
import { Lantern, Jar, Basket, WoodPile, Signpost, LightPool, Fence, Sack } from "@/src/art/props";
import { FABRIC } from "@/src/art/palette";
import { Hotspot, HiddenItem } from "@/src/game/Hotspot";
import { travelTo } from "@/src/game/HUD";
import anim from "@/src/art/anim.module.css";
import { SceneFrame, Layer, Plateau, Street, Patch, Horizon, Atmosphere, grid, sortPlaced, type Placed } from "../common";

const W = 2600;
const H = 1700;
const GX = 1300;
const GY = 380;
const I = 1000;
const J = 900;
const S = grid(GX, GY);

export default function Nazareth() {
  const c = S(470, 470);
  return (
    <SceneFrame w={W} h={H} start={{ x: c.x, y: c.y - 40, zoom: 1.1 }} label="Nazareth, a hill village in Galilee. Drag or use arrow keys to look around; press Tab to move between places.">
      <Layer depth={0.45} interactive={false}>
        <Horizon w={W} y={330} seed={9} lights={false} />
      </Layer>
      <Layer depth={1}>
        <Ground />
        <Village />
        <Atmosphere w={W} h={H} />
      </Layer>
    </SceneFrame>
  );
}

const Ground = memo(function Ground() {
  return (
    <Plateau gx={GX} gy={GY} I={I} J={J} ground="#6c5f4b">
      {/* terraced grass and olive groves */}
      <Patch gx={GX} gy={GY} poly={[[0, 0], [420, 0], [380, 170], [0, 230]]} fill="#4f5b44" />
      <Patch gx={GX} gy={GY} poly={[[700, 0], [1000, 0], [1000, 330], [760, 260]]} fill="#4a5642" />
      <Patch gx={GX} gy={GY} poly={[[0, 620], [260, 600], [330, 900], [0, 900]]} fill="#4f5b44" />
      <Patch gx={GX} gy={GY} poly={[[720, 640], [1000, 560], [1000, 900], [690, 900]]} fill="#4a5642" />
      {/* the spring pool */}
      <Patch gx={GX} gy={GY} poly={[[170, 330], [260, 320], [280, 400], [190, 420]]} fill="#2b4a6b" />
      <Patch gx={GX} gy={GY} poly={[[185, 340], [250, 333], [265, 395], [200, 408]]} fill="#3b6a93" opacity={0.85} />
      {/* lanes */}
      <Street gx={GX} gy={GY} i0={0} j0={470} i1={I} j1={470} width={80} seed={21} />
      <Street gx={GX} gy={GY} i0={540} j0={470} i1={540} j1={J} width={70} seed={22} />
      {/* road south toward Bethlehem */}
      <Patch gx={GX} gy={GY} poly={[[505, 860], [575, 860], [600, 900], [480, 900]]} fill="#7d6c56" />
      {[
        [330, 470],
        [600, 470],
        [540, 700],
      ].map(([i, j], k) => {
        const p = S(i, j);
        return <LightPool key={k} x={p.x} y={p.y} r={100} />;
      })}
    </Plateau>
  );
});

function Village() {
  const items: Placed[] = [];
  const add = (i: number, j: number, el: React.ReactNode, bias = 0) => items.push({ key: i + j + bias, el });

  /* ---------- houses on the hillside ---------- */
  const houses: [number, number, React.ReactNode][] = [
    [110, 90, <House key="h1" {...S(110, 90)} w={90} d={70} h={58} mat="stone" />],
    [520, 60, <TwoStoryHouse key="h2" {...S(520, 60)} mat="stoneWarm" />],
    [760, 120, <House key="h3" {...S(760, 120)} w={96} d={72} h={60} mat="plaster" litRight awning={FABRIC.ochre} />],
    [820, 330, <House key="h4" {...S(820, 330)} w={90} d={70} h={56} mat="stoneWarm" stairs />],
    [100, 560, <House key="h5" {...S(100, 560)} w={90} d={70} h={56} mat="plasterCool" />],
    [700, 560, <TwoStoryHouse key="h6" {...S(700, 560)} mat="stone" awning={FABRIC.royal} />],
    [330, 720, <House key="h7" {...S(330, 720)} w={90} d={70} h={54} mat="stoneWarm" litRight />],
  ];
  houses.forEach(([i, j, el]) => add(i, j, el, 80));

  /* ---------- Mary's house + the Annunciation ---------- */
  add(
    300,
    250,
    <Hotspot key="marys" id="nz-marys-house" label="Mary’s House" hint="Meet Mary of Nazareth" at={[S(350, 330).x, S(350, 330).y]} marker={[S(340, 280, 110).x, S(340, 280, 110).y]}>
      <MarysHouseBuilding {...S(300, 250)} />
      <Figure {...S(330, 365)} size={52} look="mary" pose="stand" />
    </Hotspot>,
    120,
  );
  const gab = S(440, 390);
  add(
    440,
    390,
    <Hotspot key="gabriel" id="nz-annunciation" label="The Angel Gabriel" hint="The angel’s message" at={[gab.x, gab.y - 40]} marker={[gab.x, gab.y - 110]}>
      <circle cx={gab.x} cy={gab.y - 40} r={70} fill="url(#g-holylight)" className={anim.holyPulse} />
      <g className={anim.float}>
        <Figure x={gab.x} y={gab.y} size={64} look="gabriel" pose="raise" flip idle="none" />
      </g>
    </Hotspot>,
    140,
  );

  /* ---------- Joseph at his work ---------- */
  add(
    640,
    300,
    <Hotspot key="joseph" id="nz-joseph" label="Joseph" hint="Joseph’s dream" at={[S(660, 330).x, S(660, 330).y]} marker={[S(660, 320, 90).x, S(660, 320, 90).y]}>
      <WoodPile {...S(610, 300)} s={0.9} />
      <Figure {...S(665, 335)} size={52} look="joseph" pose="carry" flip />
    </Hotspot>,
    40,
  );

  /* ---------- the spring ---------- */
  add(
    220,
    370,
    <Hotspot key="spring" id="nz-well" label="The Village Spring" hint="Water for the village" at={[S(225, 370).x, S(225, 370).y]} marker={[S(225, 370, 60).x, S(225, 370, 60).y]}>
      <ellipse cx={S(225, 370).x} cy={S(225, 370).y} rx={44} ry={16} fill="#6fa0c8" opacity={0.25} className={anim.water} />
      <Figure {...S(290, 420)} size={46} look="villagerA" pose="carry" />
      <Figure {...S(150, 420)} size={30} look="child" pose="wave" idle="bob" />
    </Hotspot>,
    20,
  );
  add(270, 330, <Jar key="sp-j" {...S(270, 335)} s={1} />);

  /* ---------- courtyard (start the hidden-object search) ---------- */
  add(
    560,
    420,
    <Hotspot key="hunt" id="nz-hunt" label="A Nazareth Courtyard" hint="Find the signs of home" at={[S(580, 420).x, S(580, 420).y]} marker={[S(580, 420, 70).x, S(580, 420, 70).y]}>
      <Fence x1={S(520, 400).x} y1={S(520, 400).y} x2={S(640, 400).x} y2={S(640, 400).y} h={16} />
      <Basket {...S(590, 420)} s={1} />
      <Sack {...S(615, 430)} s={0.9} />
      <Goat {...S(560, 440)} />
    </Hotspot>,
  );

  /* ---------- the road south ---------- */
  add(
    540,
    840,
    <Hotspot key="path" id="nz-path" label="The Road to Bethlehem" hint="The journey begins" at={[S(540, 830).x, S(540, 830).y]} marker={[S(540, 830, 120).x, S(540, 830, 120).y]}>
      <Donkey {...S(520, 830)} s={1.1} />
      <Figure {...S(570, 850)} size={50} look="joseph" pose="staff" />
    </Hotspot>,
    40,
  );
  add(
    600,
    880,
    <Hotspot key="nav-bt" id="nav-bethlehem" label="South to Bethlehem" hint="Travel to Bethlehem" at={[S(620, 880).x, S(620, 880).y]} onActivate={() => travelTo("bethlehem")}>
      <Signpost {...S(625, 885)} label="Bethlehem" dir={1} />
    </Hotspot>,
  );

  /* ---------- lanterns, trees, nature ---------- */
  [
    [300, 430],
    [460, 520],
    [620, 520],
    [500, 700],
    [760, 440],
  ].forEach(([i, j], k) => add(i, j, <Lantern key={`l${k}`} {...S(i, j)} h={46} delay={k * 0.4} pool={false} />));
  [
    [60, 60],
    [260, 80],
    [380, 160],
    [880, 40],
    [920, 200],
    [60, 760],
    [200, 860],
    [820, 760],
    [940, 640],
  ].forEach(([i, j], k) => add(i, j, <Olive key={`o${k}`} {...S(i, j)} s={1 + (k % 3) * 0.1} delay={k * 0.3} />));
  add(440, 30, <Cypress key="c1" {...S(440, 30)} s={1} />);
  add(980, 470, <Cypress key="c2" {...S(980, 470)} s={1.1} />);
  [
    [40, 330],
    [460, 880],
    [960, 860],
    [700, 30],
  ].forEach(([i, j], k) => add(i, j, <Rock key={`r${k}`} {...S(i, j)} s={1.2} tone={k % 2} />));
  [
    [160, 260],
    [420, 640],
    [880, 520],
    [230, 680],
  ].forEach(([i, j], k) => add(i, j, <Bush key={`b${k}`} {...S(i, j)} tone={k} />));
  [
    [120, 470],
    [760, 820],
    [880, 900],
    [40, 880],
  ].forEach(([i, j], k) => add(i, j, <GrassTuft key={`g${k}`} {...S(i, j)} s={1.4} />));
  add(200, 760, <Figure key="v-shep" {...S(200, 760)} size={46} look="villagerC" pose="staff" delay={0.8} />);
  add(800, 470, <Figure key="v-walk" {...S(800, 480)} size={46} look="villagerB" pose="carry" flip delay={1.6} />);
  const doveP = S(540, 60, 110);
  add(540, 60, <Dove key="dv" x={doveP.x} y={doveP.y} s={1.1} />, 200);

  /* ---------- hidden objects (Signs of Home) ---------- */
  const jar = S(160, 300);
  add(160, 300, <HiddenItem key="hi-jar" hunt="nazareth-hunt" item="jar" {...jar}><Jar x={jar.x} y={jar.y} s={0.8} color="#c8894f" /></HiddenItem>, 30);
  const spindle = S(312, 345, 18);
  add(312, 345, <HiddenItem key="hi-spindle" hunt="nazareth-hunt" item="spindle" {...spindle} r={16}><Spindle x={spindle.x} y={spindle.y} /></HiddenItem>, 200);
  const loaf = S(285, 120);
  add(285, 120, <HiddenItem key="hi-loaf" hunt="nazareth-hunt" item="loaf" {...loaf}><Loaf x={loaf.x} y={loaf.y} /></HiddenItem>, 30);

  return <g>{sortPlaced(items)}</g>;
}

function Spindle({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-25)`}>
      <line x1={0} y1={-12} x2={0} y2={10} stroke="#8a6a3e" strokeWidth={1.6} />
      <ellipse cx={0} cy={4} rx={4.5} ry={2} fill="#9a6c45" />
      <ellipse cx={0} cy={-3} rx={5} ry={6} fill="#efe2c4" stroke="#bfae8a" strokeWidth={0.6} />
    </g>
  );
}

function Loaf({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={1} rx={9} ry={4} fill="#000" opacity={0.25} />
      <ellipse cx={0} cy={-2} rx={8.5} ry={5} fill="#c98a42" stroke="#8a5a26" strokeWidth={0.7} />
      <path d="M-4 -4 q4 -2 8 0" stroke="#f0c27a" strokeWidth={1} fill="none" />
    </g>
  );
}
