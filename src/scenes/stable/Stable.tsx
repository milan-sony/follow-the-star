"use client";

/**
 * LOCATION 4 — The Nativity stable, the heart of the experience. A rock-cave stable with a
 * timber-and-straw shelter, lit from the manger. Every figure is clickable, one story at a time.
 */
import { BabyInManger, Figure } from "@/src/art/figures";
import { StableBack, StableFront } from "@/src/art/buildings";
import { BethlehemStar, Lantern, Campfire, Jar } from "@/src/art/props";
import { Sheep, Ox, Donkey, Camel, Palm, Rock, Bush, GrassTuft, Dove, HillBand, Cypress } from "@/src/art/nature";
import { Hotspot, HiddenItem } from "@/src/game/Hotspot";
import { travelTo } from "@/src/game/HUD";
import { useGame } from "@/src/state/store";
import { ItemIcon } from "@/src/minigames/icons";
import { SceneFrame, Layer, Atmosphere } from "../common";
import anim from "@/src/art/anim.module.css";

const W = 2400;
const H = 1500;
// stable anchor
const SX = 1130;
const SY = 780;

export default function Stable() {
  return (
    <SceneFrame w={W} h={H} start={{ x: 1200, y: 640, zoom: 1 }} label="The Nativity stable. Click Mary, Joseph, the manger and the visitors to hear their stories.">
      <Layer depth={0.35} interactive={false}>
        <FarHills />
      </Layer>
      <Layer depth={0.7}>
        <SkyFigures />
      </Layer>
      <Layer depth={1}>
        <Hillside />
        <StableGroup />
        <Visitors />
        <Atmosphere w={W} h={H} />
      </Layer>
    </SceneFrame>
  );
}

function FarHills() {
  return (
    <g>
      <HillBand y={700} w={W} color="#1b2556" amp={70} seed={3} />
      {/* Bethlehem in the distance, on the left */}
      <g opacity={0.9}>
        {Array.from({ length: 12 }).map((_, k) => (
          <g key={k}>
            <rect x={260 + k * 34} y={650 - (k % 4) * 10} width={28} height={60} fill="#26306a" />
            <rect x={270 + k * 34} y={668 - (k % 4) * 10} width={4} height={6} fill="#ffcf6b" opacity={k % 3 ? 0.9 : 0.4} />
          </g>
        ))}
      </g>
      <HillBand y={780} w={W} color="#151e48" amp={55} seed={8} />
    </g>
  );
}

function SkyFigures() {
  const giftsDone = useGame((s) => s.progress.completed.includes("gifts"));
  return (
    <g>
      <Hotspot id="st-star" label="The Star of Bethlehem" hint="The star that guided the wise men" at={[1180, 200]} marker={[1250, 140]}>
        <BethlehemStar x={1180} y={190} r={48} beam={giftsDone ? 600 : 520} />
      </Hotspot>
      <Hotspot id="st-angels" label="The Angels" hint="Messengers of joy" at={[1180, 420]} marker={[860, 300]}>
        <g className={anim.float}>
          <Figure x={820} y={520} size={150} look="angel" pose="raise" idle="none" />
        </g>
        <g className={anim.float} style={{ animationDelay: "1.5s" }}>
          <Figure x={1560} y={500} size={140} look="angel" pose="pray" flip idle="none" />
        </g>
      </Hotspot>
    </g>
  );
}

function Hillside() {
  return (
    <g>
      {/* ground mound around the stable */}
      <path d="M0 1500 L0 900 Q300 820 640 860 Q900 700 1180 690 Q1500 700 1760 860 Q2100 820 2400 880 L2400 1500 Z" fill="#2a3150" />
      <path d="M0 1500 L0 980 Q400 900 760 960 Q1180 900 1600 960 Q2000 920 2400 980 L2400 1500 Z" fill="#3a3e4c" />
      <path d="M0 1500 L0 1060 Q500 1000 1000 1040 Q1500 1000 2400 1060 L2400 1500 Z" fill="#46483f" />
      {/* path toward Bethlehem */}
      <path d="M560 1500 Q620 1240 840 1080 Q960 1010 1040 990 L1090 1000 Q980 1040 900 1110 Q720 1260 700 1500 Z" fill="#6f604c" opacity={0.85} />
      <Palm x={260} y={1010} s={1.6} delay={0.4} />
      <Palm x={2150} y={1020} s={1.5} delay={1.1} />
      <Cypress x={380} y={960} s={1.2} />
      <Rock x={470} y={1060} s={1.6} />
      <Rock x={2000} y={1070} s={1.8} tone={1} />
      <Bush x={560} y={1030} s={1.3} />
      <Bush x={1880} y={1040} s={1.4} tone={1} />
      {[
        [700, 1120],
        [1500, 1100],
        [1300, 1180],
        [900, 1200],
        [1800, 1180],
      ].map(([x, y], k) => (
        <GrassTuft key={k} x={x} y={y} s={2} />
      ))}
    </g>
  );
}

function StableGroup() {
  const giftsDone = useGame((s) => s.progress.completed.includes("gifts"));
  return (
    <g>
      <StableBack x={SX} y={SY} />
      {/* dove on the rocks (hidden object) */}
      <HiddenItem hunt="stable-hunt" item="dove" x={1420} y={505}>
        <Dove x={1410} y={505} s={1.8} />
      </HiddenItem>

      <Hotspot id="st-animals" label="The Ox and the Donkey" hint="Keeping the baby warm" at={[1180, 820]} marker={[960, 760]}>
        <Ox x={980} y={850} s={1.5} />
        <Donkey x={1430} y={850} s={1.45} flip />
      </Hotspot>
      <HiddenItem hunt="stable-hunt" item="bucket" x={1505} y={905}>
        <Bucket x={1505} y={905} />
      </HiddenItem>

      <Hotspot id="st-joseph" label="Joseph" hint="The faithful protector" at={[1360, 900]} marker={[1360, 680]}>
        <Figure x={1360} y={930} size={190} look="joseph" pose="staff" flip />
      </Hotspot>

      <Hotspot id="st-jesus" label="Baby Jesus in the manger" hint="The heart of Christmas" at={[1200, 900]} marker={[1200, 800]}>
        <BabyInManger x={1200} y={950} scale={1.9} />
      </Hotspot>

      <Hotspot id="st-mary" label="Mary" hint="The mother of Jesus" at={[1050, 920]} marker={[1040, 760]}>
        <Figure x={1040} y={960} size={190} look="mary" pose="kneelPray" />
      </Hotspot>

      {giftsDone && (
        <g aria-hidden="true">
          {(["gold", "frankincense", "myrrh"] as const).map((id, k) => (
            <svg key={id} x={1080 + k * 70} y={975 + (k % 2) * 12} width={54} height={54} viewBox="-32 -32 64 64" overflow="visible">
              <ItemIcon id={id} size={54} />
            </svg>
          ))}
        </g>
      )}

      <StableFront x={SX} y={SY} />
      {/* lantern hanging from the beam (hidden object) */}
      <HiddenItem hunt="stable-hunt" item="lantern" x={862} y={630}>
        <g>
          <line x1={862} y1={596} x2={862} y2={618} stroke="#3b281b" strokeWidth={2} />
          <circle cx={862} cy={630} r={26} fill="url(#g-windowhalo)" className={anim.flicker} />
          <path d="M855 618 h14 l2 18 h-18 z" fill="#ffd98a" stroke="#5a3a1a" strokeWidth={1.2} />
        </g>
      </HiddenItem>
    </g>
  );
}

function Visitors() {
  return (
    <g>
      {/* sheep in front of the stable */}
      <Sheep x={1010} y={1060} s={1.6} delay={0.4} />
      <Sheep x={1330} y={1080} s={1.5} flip delay={1.8} />
      <Sheep x={1190} y={1110} s={1.4} tone={2} delay={2.6} />

      <Hotspot id="st-shepherds" label="The Shepherds" hint="The first visitors" at={[720, 1000]} marker={[700, 820]}>
        <Figure x={640} y={1060} size={180} look="shepherdOld" pose="staff" />
        <Figure x={780} y={1040} size={150} look="shepherdYoung" pose="kneelPray" />
        <Figure x={870} y={1080} size={115} look="shepherdBoy" pose="kneel" />
        <Sheep x={530} y={1090} s={1.3} tone={1} />
      </Hotspot>
      <HiddenItem hunt="stable-hunt" item="bell" x={930} y={1105}>
        <Bell x={930} y={1105} />
      </HiddenItem>

      <Hotspot id="st-magi" label="The Wise Men" hint="Gifts for the newborn King" at={[1700, 1000]} marker={[1700, 780]}>
        <Camel x={2010} y={1010} s={1.7} flip saddle="#2a4aa8" />
        <Camel x={2170} y={1050} s={1.55} flip saddle="#7a2e3a" />
        <Figure x={1560} y={1050} size={170} look="magiGold" pose="kneel" flip />
        <Figure x={1690} y={1040} size={185} look="magiIncense" pose="gift" flip />
        <Figure x={1820} y={1060} size={180} look="magiMyrrh" pose="gift" flip />
      </Hotspot>

      <Lantern x={1530} y={1110} h={70} />
      <Campfire x={420} y={1150} s={1.2} />
      <Jar x={1470} y={1100} s={1.6} />

      <Hotspot id="nav-crib" label="Look up: the Community of Light" hint="See everyone’s Christmas wishes as stars" at={[1180, 420]} onActivate={() => travelTo("crib")}>
        <g transform="translate(1600 1200)">
          <rect x={-120} y={-28} width={240} height={56} rx={28} fill="rgba(8,14,38,0.75)" stroke="#e8b84a" strokeOpacity={0.6} />
          <path d="M-92 -10 L-88 -2 L-80 0 L-88 2 L-92 10 L-96 2 L-104 0 L-96 -2 Z" fill="#f6d27a" />
          <text x={8} y={6} textAnchor="middle" fontSize={17} fontFamily="var(--font-display)" fill="#fff4de">
            The Wishing Sky ✦
          </text>
        </g>
      </Hotspot>
      <Hotspot id="nav-bethlehem" label="Path back to Bethlehem" hint="Return to the village" at={[640, 1300]} onActivate={() => travelTo("bethlehem")}>
        <g transform="translate(620 1330)">
          <rect x={-110} y={-26} width={220} height={52} rx={26} fill="rgba(8,14,38,0.75)" stroke="#e8b84a" strokeOpacity={0.5} />
          <text x={0} y={6} textAnchor="middle" fontSize={16} fontFamily="var(--font-display)" fill="#fff4de">
            ‹ To Bethlehem
          </text>
        </g>
      </Hotspot>
    </g>
  );
}

function Bucket({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-12 -18 L12 -18 L9 2 L-9 2 Z" fill="#7a5234" stroke="#3b281b" strokeWidth={1} />
      <path d="M-11 -11 H11 M-10 -4 H10" stroke="#3b281b" strokeWidth={1.2} />
      <path d="M-12 -18 Q0 -34 12 -18" stroke="#3b281b" strokeWidth={1.6} fill="none" />
    </g>
  );
}

function Bell({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-7 0 Q-8 -14 0 -15 Q8 -14 7 0 Z" fill="#c99a35" stroke="#6b4a12" strokeWidth={0.8} />
      <circle cx={0} cy={1.5} r={2} fill="#6b4a12" />
      <path d="M0 -15 v-4" stroke="#6b4a2e" strokeWidth={1.6} />
    </g>
  );
}
