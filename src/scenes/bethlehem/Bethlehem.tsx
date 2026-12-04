"use client";

/**
 * LOCATION 2 — Bethlehem, the living village. The largest scene: market, bakery,
 * carpenter's workshop, inn, village square with well, houses, villagers and animals.
 */
import { memo } from "react";
import { Box, Parapet } from "@/src/art/iso";
import { House, TwoStoryHouse, BakeryBuilding, WorkshopBuilding, InnBuilding } from "@/src/art/buildings";
import { Figure } from "@/src/art/figures";
import { Olive, Palm, Cypress, Bush, Donkey, Goat, Dove, GrassTuft } from "@/src/art/nature";
import { Lantern, Well, Stall, Oven, Jar, Sack, Basket, WoodPile, Signpost, OilLamp, LightPool, Trough } from "@/src/art/props";
import { FABRIC } from "@/src/art/palette";
import { Hotspot, HiddenItem } from "@/src/game/Hotspot";
import { travelTo } from "@/src/game/HUD";
import { SceneFrame, Layer, Plateau, Street, Patch, Horizon, Atmosphere, grid, sortPlaced, type Placed } from "../common";

const W = 3000;
const H = 1900;
const GX = 1500;
const GY = 360;
const I = 1300;
const J = 1300;
const S = grid(GX, GY);

export default function Bethlehem() {
  const c = S(640, 690);
  return (
    <SceneFrame w={W} h={H} start={{ x: c.x, y: c.y - 60, zoom: 1.05 }} label="Bethlehem village. Drag or use arrow keys to look around; press Tab to move between places.">
      <Layer depth={0.45} interactive={false}>
        <Horizon w={W} y={300} seed={4} />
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
    <Plateau gx={GX} gy={GY} I={I} J={J} ground="#6f604c">
      {/* grass and garden patches */}
      <Patch gx={GX} gy={GY} poly={[[0, 0], [380, 0], [300, 90], [0, 120]]} fill="#4a5642" opacity={0.85} />
      <Patch gx={GX} gy={GY} poly={[[1050, 0], [1300, 0], [1300, 260], [1150, 200]]} fill="#4a5642" opacity={0.85} />
      <Patch gx={GX} gy={GY} poly={[[0, 1000], [240, 1050], [300, 1300], [0, 1300]]} fill="#4a5642" opacity={0.85} />
      <Patch gx={GX} gy={GY} poly={[[1000, 1100], [1300, 980], [1300, 1300], [960, 1300]]} fill="#4a5642" opacity={0.85} />
      <Patch gx={GX} gy={GY} poly={[[560, 1000], [740, 960], [760, 1150], [600, 1180]]} fill="#56634b" opacity={0.6} />
      {/* streets */}
      <Street gx={GX} gy={GY} i0={0} j0={640} i1={I} j1={640} width={96} seed={11} />
      <Street gx={GX} gy={GY} i0={640} j0={0} i1={640} j1={J} width={96} seed={12} />
      {/* village square paving */}
      <Patch gx={GX} gy={GY} poly={[[520, 520], [760, 520], [760, 760], [520, 760]]} fill="#94836a" />
      <Patch gx={GX} gy={GY} poly={[[540, 540], [740, 540], [740, 740], [540, 740]]} fill="#9d8c72" />
      {/* paths to the edges */}
      <Patch gx={GX} gy={GY} poly={[[940, 860], [990, 860], [990, 1300], [940, 1300]]} fill="#7d6c56" />
      {[
        [600, 600],
        [720, 600],
        [600, 720],
        [720, 720],
      ].map(([i, j], k) => {
        const p = S(i, j);
        return <LightPool key={k} x={p.x} y={p.y} r={110} />;
      })}
    </Plateau>
  );
});

function Village() {
  const items: Placed[] = [];
  const add = (i: number, j: number, el: React.ReactNode, bias = 0) => items.push({ key: i + j + bias, el });

  /* ---------- back quadrant: houses ---------- */
  const houses: [number, number, React.ReactNode][] = [
    [120, 150, <House key="h1" {...S(120, 150)} w={90} d={70} h={60} mat="plaster" awning={FABRIC.royal} />],
    [300, 60, <TwoStoryHouse key="h2" {...S(300, 60)} mat="stoneWarm" />],
    [130, 360, <House key="h3" {...S(130, 360)} w={100} d={80} h={64} mat="stone" litRight />],
    [360, 310, <House key="h4" {...S(360, 310)} w={96} d={70} h={70} mat="plasterCool" stairs />],
    [520, 170, <House key="h5" {...S(520, 170)} w={90} d={70} h={64} mat="plaster" />],
    [760, 150, <House key="h6" {...S(760, 150)} w={96} d={80} h={60} mat="stoneWarm" door="right" litRight />],
    [930, 210, <TwoStoryHouse key="h7" {...S(930, 210)} mat="stone" awning={FABRIC.terracotta} />],
    [1120, 120, <House key="h8" {...S(1120, 120)} w={90} d={70} h={58} mat="plaster" />],
    [1130, 380, <House key="h9" {...S(1130, 380)} w={100} d={80} h={62} mat="stone" stairs />],
    [420, 820, <House key="h10" {...S(420, 820)} w={100} d={80} h={62} mat="plaster" awning={FABRIC.ochre} />],
    [150, 1060, <House key="h11" {...S(150, 1060)} w={90} d={70} h={58} mat="stoneWarm" />],
    [420, 1080, <TwoStoryHouse key="h12" {...S(420, 1080)} mat="plasterCool" />],
    [1100, 760, <House key="h13" {...S(1100, 760)} w={100} d={80} h={64} mat="stoneWarm" litRight />],
    [1090, 1040, <House key="h14" {...S(1090, 1040)} w={90} d={70} h={60} mat="plaster" stairs />],
    [760, 1080, <House key="h15" {...S(760, 1080)} w={96} d={76} h={58} mat="stone" awning={FABRIC.royal} />],
  ];
  houses.forEach(([i, j, el]) => add(i, j, el, 80));

  /* ---------- town gate (road from Nazareth) ---------- */
  add(
    10,
    590,
    <Hotspot key="gate" id="bt-gate" label="Bethlehem Gate" hint="Welcome to the City of David" at={[S(30, 640).x, S(30, 640).y]} marker={[S(30, 640, 130).x, S(30, 640, 130).y]}>
      <TownGate />
    </Hotspot>,
    40,
  );

  /* ---------- market (north side of the main street) ---------- */
  add(170, 540, <Stall key="s1" {...S(170, 540)} canopy={FABRIC.terracotta} stripe={FABRIC.cream} goods="spice" />, 60);
  add(
    270,
    540,
    <Hotspot key="market" id="bt-market" label="The Marketplace" hint="Find the hidden objects" at={[S(320, 580).x, S(320, 580).y]} marker={[S(310, 560, 110).x, S(310, 560, 110).y]}>
      <Stall {...S(270, 540)} canopy={FABRIC.royal} stripe={FABRIC.cream} goods="pots" />
      <Stall {...S(370, 540)} canopy={FABRIC.ochre} stripe={FABRIC.cream} goods="cloth" />
      <Figure {...S(340, 610)} size={50} look="merchant" pose="wave" />
    </Hotspot>,
    60,
  );
  add(470, 540, <Stall key="s4" {...S(470, 540)} canopy={FABRIC.wine} stripe={FABRIC.ochre} goods="fruit" />, 60);
  // south side
  add(200, 700, <Stall key="s5" {...S(200, 700)} canopy={FABRIC.teal} stripe={FABRIC.cream} goods="fruit" />, 60);
  add(330, 700, <Stall key="s6" {...S(330, 700)} canopy={FABRIC.terracotta} stripe={FABRIC.ochre} goods="spice" />, 60);
  add(240, 600, <Figure key="v-buy" {...S(240, 610)} size={46} look="villagerB" pose="carry" flip />);
  add(450, 660, <Figure key="v-walk" {...S(450, 660)} size={48} look="villagerD" pose="stand" delay={1} />);
  add(150, 660, <Sack key="sk1" {...S(150, 660)} s={0.9} contents="#c2603f" />);
  add(160, 690, <Sack key="sk2" {...S(160, 690)} s={0.8} contents="#e0a63a" />);
  add(480, 620, <Basket key="bk1" {...S(480, 620)} s={1} />);

  /* ---------- bakery ---------- */
  add(
    760,
    450,
    <Hotspot key="bakery" id="bt-bakery" label="The Bakery" hint="Meet the baker" at={[S(820, 540).x, S(820, 540).y]} marker={[S(820, 490, 130).x, S(820, 490, 130).y]}>
      <BakeryBuilding {...S(760, 450)} />
      <Oven {...S(910, 570)} s={0.9} />
      <Figure {...S(800, 570)} size={50} look="baker" pose="carry" />
    </Hotspot>,
    110,
  );
  add(880, 590, <Basket key="bk2" {...S(880, 590)} s={0.9} fruit={["#c98a42", "#b9793a", "#d49a52"]} />);

  /* ---------- workshop ---------- */
  add(
    180,
    800,
    <Hotspot key="workshop" id="bt-workshop" label="The Carpenter’s Workshop" hint="Meet the carpenter" at={[S(250, 880).x, S(250, 880).y]} marker={[S(240, 820, 140).x, S(240, 820, 140).y]}>
      <WorkshopBuilding {...S(180, 800)} />
      <WoodPile {...S(340, 890)} s={1} />
      <Figure {...S(270, 920)} size={50} look="carpenter" pose="carry" />
    </Hotspot>,
    110,
  );

  /* ---------- inn ---------- */
  add(
    780,
    760,
    <Hotspot key="inn" id="bt-inn" label="The Inn" hint="No room tonight…" at={[S(860, 880).x, S(860, 880).y]} marker={[S(860, 800, 190).x, S(860, 800, 190).y]}>
      <InnBuilding {...S(780, 760)} />
      <Figure {...S(870, 905)} size={52} look="innkeeper" pose="stand" />
      <Lantern {...S(830, 900)} h={52} />
    </Hotspot>,
    140,
  );
  add(1000, 900, <Donkey key="donkey" {...S(1000, 900)} s={0.9} />);
  add(1030, 870, <Trough key="trough" {...S(1030, 870)} s={0.9} />);

  /* ---------- square + well ---------- */
  add(
    640,
    640,
    <Hotspot key="well" id="bt-square" label="The Village Square" hint="Play the Christmas Bible Quiz" at={[S(640, 640).x, S(640, 640).y]} marker={[S(640, 640, 120).x, S(640, 640, 120).y]}>
      <Well {...S(640, 640)} s={1} />
    </Hotspot>,
  );
  add(
    600,
    700,
    <Hotspot key="villagers" id="bt-villagers" label="Villagers" hint="Hear the news of the town" at={[S(690, 720).x, S(690, 720).y]}>
      <Figure {...S(590, 700)} size={48} look="villagerA" pose="carry" />
      <Figure {...S(700, 720)} size={48} look="villagerC" pose="stand" flip delay={0.6} />
      <Figure {...S(735, 690)} size={34} look="child" pose="wave" idle="bob" />
    </Hotspot>,
    30,
  );
  add(705, 590, <Figure key="v-b" {...S(705, 590)} size={47} look="villagerB" pose="carry" flip delay={1.4} />);
  add(560, 760, <Jar key="j1" {...S(560, 765)} s={1} />);
  add(575, 775, <Jar key="j2" {...S(578, 780)} s={0.8} color="#c8894f" />);

  /* ---------- lanterns along the streets ---------- */
  [
    [590, 580],
    [700, 580],
    [590, 705],
    [705, 705],
    [120, 590],
    [420, 700],
    [900, 590],
    [1150, 700],
    [590, 300],
    [700, 1000],
    [700, 1200],
  ].forEach(([i, j], k) => add(i, j, <Lantern key={`lan${k}`} {...S(i, j)} h={50} delay={k * 0.37} pool={false} />));

  /* ---------- trees & greenery ---------- */
  add(60, 300, <Palm key="p1" {...S(60, 300)} s={1.1} delay={0.3} />);
  add(1240, 280, <Palm key="p2" {...S(1240, 280)} s={1.15} delay={1.2} />);
  add(990, 650, <Palm key="p3" {...S(1000, 700)} s={0.95} delay={0.8} />);
  add(60, 900, <Olive key="o1" {...S(60, 900)} s={1.1} />);
  add(320, 1220, <Olive key="o2" {...S(320, 1220)} s={1} delay={0.5} />);
  add(1200, 1180, <Olive key="o3" {...S(1200, 1180)} s={1.1} delay={1.1} />);
  add(640, 1060, <Olive key="o4" {...S(640, 1080)} s={0.9} delay={0.2} />);
  add(30, 30, <Cypress key="c1" {...S(30, 40)} s={1} />);
  add(1270, 40, <Cypress key="c2" {...S(1270, 40)} s={1} />);
  add(560, 30, <Cypress key="c3" {...S(570, 30)} s={0.9} />);
  [
    [80, 1150],
    [1250, 900],
    [520, 1250],
    [880, 1240],
    [260, 200],
    [1040, 330],
  ].forEach(([i, j], k) => add(i, j, <Bush key={`b${k}`} {...S(i, j)} tone={k} />));
  [
    [100, 760],
    [380, 980],
    [860, 1000],
    [1220, 600],
    [500, 480],
    [800, 380],
  ].forEach(([i, j], k) => add(i, j, <GrassTuft key={`g${k}`} {...S(i, j)} s={1.4} />));

  /* ---------- animals ---------- */
  add(520, 980, <Goat key="g1" {...S(520, 980)} />);
  add(560, 1010, <Goat key="g2" {...S(560, 1010)} flip />);
  add(280, 470, <Figure key="v-roof" {...S(300, 480)} size={44} look="villagerD" pose="stand" delay={2} />);

  /* ---------- signposts / navigation ---------- */
  add(
    40,
    520,
    <Hotspot key="nav-naz" id="nav-nazareth" label="Road to Nazareth" hint="Travel back to Nazareth" at={[S(40, 520).x, S(40, 520).y]} onActivate={() => travelTo("nazareth")}>
      <Signpost {...S(40, 520)} label="Nazareth" dir={-1} />
    </Hotspot>,
  );
  add(
    1250,
    560,
    <Hotspot key="nav-field" id="nav-shepherds" label="Path to the Shepherds’ Field" hint="Travel to the fields" at={[S(1250, 560).x, S(1250, 560).y]} onActivate={() => travelTo("shepherds")}>
      <Signpost {...S(1250, 560)} label="Fields" dir={1} />
    </Hotspot>,
  );
  add(
    960,
    1250,
    <Hotspot key="nav-stable" id="nav-stable" label="Lantern path to the stable" hint="Travel to the Nativity stable" at={[S(960, 1250).x, S(960, 1250).y]} onActivate={() => travelTo("stable")}>
      <Signpost {...S(1010, 1250)} label="Stable" dir={1} />
      <Lantern {...S(960, 1200)} h={48} />
    </Hotspot>,
  );

  /* ---------- hidden objects: market hunt ---------- */
  const scroll = S(410, 600);
  add(410, 600, <HiddenItem key="hi-scroll" hunt="market-hunt" item="scroll" {...scroll}><Scroll x={scroll.x} y={scroll.y} /></HiddenItem>);
  const dove = S(565, 215, 70);
  add(565, 215, <HiddenItem key="hi-dove" hunt="market-hunt" item="dove" {...dove}><Dove x={dove.x - 8} y={dove.y} s={1.2} /></HiddenItem>, 200);
  const lamp = S(380, 765);
  add(380, 765, <HiddenItem key="hi-lamp" hunt="market-hunt" item="lamp" {...lamp}><OilLamp x={lamp.x} y={lamp.y} s={1.1} /></HiddenItem>);
  const coin = S(720, 680);
  add(720, 680, <HiddenItem key="hi-coin" hunt="market-hunt" item="coin" {...coin} r={18}><Coin x={coin.x} y={coin.y} /></HiddenItem>);
  const toy = S(250, 600);
  add(250, 595, <HiddenItem key="hi-toy" hunt="market-hunt" item="toy" {...toy}><ToyDonkey x={toy.x} y={toy.y} /></HiddenItem>);
  const star = S(895, 540, 48);
  add(895, 545, <HiddenItem key="hi-star" hunt="market-hunt" item="star" {...star} r={18}><HangingStar x={star.x} y={star.y} /></HiddenItem>, 120);

  /* ---------- hidden objects: workshop hunt ---------- */
  const hammer = S(215, 905);
  add(215, 905, <HiddenItem key="hi-hammer" hunt="workshop-hunt" item="hammer" {...hammer}><Hammer x={hammer.x} y={hammer.y} /></HiddenItem>, 130);
  const saw = S(380, 905);
  add(380, 905, <HiddenItem key="hi-saw" hunt="workshop-hunt" item="saw" {...saw}><Saw x={saw.x} y={saw.y} /></HiddenItem>, 130);
  const chisel = S(205, 860, 52);
  add(205, 860, <HiddenItem key="hi-chisel" hunt="workshop-hunt" item="chisel" {...chisel} r={18}><Chisel x={chisel.x} y={chisel.y} /></HiddenItem>, 200);
  const plane = S(275, 830);
  add(275, 830, <HiddenItem key="hi-plane" hunt="workshop-hunt" item="plane" {...plane}><Plane x={plane.x} y={plane.y} /></HiddenItem>, 130);

  return <g>{sortPlaced(items)}</g>;
}

/* ---------- small scene pieces ---------- */

function TownGate() {
  const a = S(0, 590);
  const b = S(0, 690);
  const h = 104;
  return (
    <g>
      <Box x={a.x} y={a.y} w={40} d={28} h={h} mat="stoneWarm" courses={10} />
      <Box x={b.x} y={b.y} w={40} d={28} h={h} mat="stoneWarm" courses={10} />
      <Box
        x={a.x}
        y={a.y}
        w={40}
        d={128}
        h={26}
        z={h}
        mat="stoneWarm"
        courses={0}
      />
      <Parapet x={a.x} y={a.y - h - 26} w={40} d={128} h={7} z={0} mat="stoneWarm" />
      <Lantern x={a.x + 6} y={a.y + 40} h={58} pool />
    </g>
  );
}

function Scroll({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-11} y={-6} width={22} height={9} rx={2} fill="#efe2c4" stroke="#8a6a3e" strokeWidth={0.8} />
      <circle cx={-11} cy={-1.5} r={4.6} fill="#c9a06a" stroke="#6b4425" strokeWidth={0.8} />
      <circle cx={11} cy={-1.5} r={4.6} fill="#c9a06a" stroke="#6b4425" strokeWidth={0.8} />
      <rect x={-2} y={-6} width={4} height={9} fill="#7a2e3a" />
    </g>
  );
}

function Coin({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={6} ry={3.2} fill="#d9dde6" stroke="#8a8f9a" strokeWidth={0.8} />
      <ellipse rx={2.4} ry={1.2} fill="#b8bcc6" />
    </g>
  );
}

function ToyDonkey({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(0.45)`}>
      <circle cx={-16} cy={2} r={4} fill="#553823" />
      <circle cx={16} cy={2} r={4} fill="#553823" />
      <rect x={-20} y={-6} width={40} height={4} fill="#7a5234" />
      <Donkey x={0} y={-4} s={0.6} />
    </g>
  );
}

function HangingStar({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1={0} y1={-14} x2={0} y2={-6} stroke="#c9b48a" strokeWidth={0.8} />
      <circle r={9} fill="url(#g-starglow)" />
      <path d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" fill="#f6d27a" />
    </g>
  );
}

function Hammer({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-20)`}>
      <rect x={-1.5} y={-14} width={3} height={16} rx={1} fill="#9a6c45" />
      <rect x={-6} y={-17} width={12} height={5} rx={1} fill="#8a8f9a" stroke="#4a4e58" strokeWidth={0.6} />
    </g>
  );
}

function Saw({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-8)`}>
      <path d="M-14 -2 L10 -6 L10 0 L-14 2 Z" fill="#b8bcc6" stroke="#5a5e68" strokeWidth={0.6} />
      <path d="M-14 2 l2 2 l2 -2 l2 2 l2 -2 l2 2 l2 -2 l2 2 l2 -2 l2 2 l2 -2 l2 2" stroke="#5a5e68" strokeWidth={0.6} fill="none" />
      <rect x={10} y={-8} width={7} height={9} rx={2} fill="#9a6c45" />
    </g>
  );
}

function Chisel({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(30)`}>
      <rect x={-1.6} y={-12} width={3.2} height={9} rx={1} fill="#9a6c45" />
      <path d="M-1.6 -3 L1.6 -3 L1.2 6 L-1.2 6 Z" fill="#b8bcc6" />
    </g>
  );
}

function Plane({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-12 0 L12 0 L10 -6 L-10 -6 Z" fill="#9a6c45" stroke="#553823" strokeWidth={0.6} />
      <path d="M-4 -6 Q0 -13 4 -6" fill="#7a5234" />
      <rect x={-1} y={-8} width={2} height={3} fill="#b8bcc6" />
    </g>
  );
}

