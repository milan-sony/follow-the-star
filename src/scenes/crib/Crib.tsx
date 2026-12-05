"use client";

/**
 * LOCATION 5 — The Community of Light: the night sky above the stable, where every approved
 * visitor wish shines as a star around the Star of Bethlehem. Live via Supabase Realtime,
 * with polling fallback (see src/wishes/useStars.ts).
 */
import { memo, useEffect, useMemo, useState } from "react";
import { Figure } from "@/src/art/figures";
import { HillBand, Olive, Cypress, Rock, Sheep, Bush } from "@/src/art/nature";
import { BethlehemStar, Lantern, Signpost } from "@/src/art/props";
import { Hotspot } from "@/src/game/Hotspot";
import { travelTo } from "@/src/game/HUD";
import { camera } from "@/src/game/camera";
import { useGame } from "@/src/state/store";
import { Button, CloseButton } from "@/src/ui/kit";
import { audio } from "@/src/audio/engine";
import { connectSky, starPosition, useStars, type Star } from "@/src/wishes/useStars";
import { CATEGORY_LABEL, type WishCategory } from "@/src/wishes/schema";
import { SkyStatusNote } from "@/src/wishes/WishPanels";
import w from "@/src/wishes/wishes.module.css";
import anim from "@/src/art/anim.module.css";
import { SceneFrame, Layer, Atmosphere, useReducedMotion } from "../common";

const W = 2400;
const H = 1500;
const STAR_X = 1200;
/** wish stars fill the band of sky between y=170 and y=900; the Star of Bethlehem sits at its centre */
const skyY = (py: number) => 170 + ((py - 0.06) / 0.68) * 730;
const STAR_Y = skyY(0.4);
/** Soft glow halos are drawn only for the brightest stars, so very busy skies stay smooth. */
const GLOW_LIMIT = 260;

export default function Crib() {
  const [selected, setSelected] = useState<string | null>(null);
  useEffect(() => connectSky(), []);
  return (
    <>
      <SceneFrame w={W} h={H} start={{ x: STAR_X, y: 830, zoom: 0.84 }} label="The Community of Light: the wishing sky above the stable. Use Browse wishes to read every wish with the keyboard.">
        <Layer depth={0.55}>
          <WishSky selected={selected} onSelect={setSelected} />
        </Layer>
        <Layer depth={0.8} interactive={false}>
          <Hills />
        </Layer>
        <Layer depth={1}>
          <Foreground />
          <Atmosphere w={W} h={H} />
        </Layer>
      </SceneFrame>
      <SkyBar />
      {selected && <StarCard id={selected} onSelect={setSelected} />}
    </>
  );
}

function WishSky({ selected, onSelect }: { selected: string | null; onSelect: (id: string | null) => void }) {
  const stars = useStars((s) => s.stars);
  const reduced = useReducedMotion();
  // every loaded wish gets a star (the list pages through all of them)
  const placed = useMemo(() => stars.map((st, i) => ({ st, p: starPosition(st.id), glow: i < GLOW_LIMIT || st.featured })), [stars]);
  return (
    <g>
      <Hotspot id="cr-light" label="The Star of Bethlehem" hint="Add your light" at={[STAR_X, STAR_Y]} marker={[STAR_X, STAR_Y - 90]}>
        <BethlehemStar x={STAR_X} y={STAR_Y} r={46} beam={620} />
      </Hotspot>
      <g aria-label={`${stars.length} wishes shining in the sky`} role="group">
        {placed.map(({ st, p, glow }) => (
          <WishStar
            key={st.id}
            star={st}
            x={p.x * W}
            y={skyY(p.y)}
            size={p.size * (st.featured ? 1.35 : 1)}
            delay={p.delay}
            speed={p.speed}
            flare={p.flare}
            glow={glow}
            reduced={reduced}
            selected={selected === st.id}
            onSelect={onSelect}
          />
        ))}
      </g>
    </g>
  );
}

const WishStar = memo(function WishStar({
  star,
  x,
  y,
  size,
  delay,
  speed,
  flare,
  glow,
  reduced,
  selected,
  onSelect,
}: {
  star: Star;
  x: number;
  y: number;
  size: number;
  delay: number;
  speed: number;
  flare: boolean;
  glow: boolean;
  reduced: boolean;
  selected: boolean;
  onSelect: (id: string | null) => void;
}) {
  const r = 5 * size;
  const warm = star.featured ? "#ffe08a" : "#fff1c9";
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className={`wish-star ${w.wishStar} ${star.fresh && !reduced ? w.fresh : ""} ${selected ? w.selected : ""}`}
        onClick={() => {
          if (camera.dragDistance > 6) return;
          audio.sfx("star");
          onSelect(star.id);
        }}
        data-testid="wish-star"
      >
        <title>{star.name ? `A wish from ${star.name}` : "A Christmas wish"}</title>
        {/* generous invisible hit area */}
        <circle r={Math.max(14, r * 2.6)} fill="transparent" />
        {(glow || selected) && <circle r={r * 4.2} fill="url(#g-starglow)" opacity={selected ? 0.9 : 0.45} />}
        <g className={`${w.core} ${flare ? w.flare : ""}`} style={{ animationDelay: `${-delay}s`, animationDuration: `${flare ? speed * 1.8 : speed}s` }}>
          <path d={`M0 ${-r * 2} L${r * 0.42} ${-r * 0.42} L${r * 2} 0 L${r * 0.42} ${r * 0.42} L0 ${r * 2} L${-r * 0.42} ${r * 0.42} L${-r * 2} 0 L${-r * 0.42} ${-r * 0.42} Z`} fill={warm} />
          <circle r={r * 0.55} fill="#fff" />
        </g>
        {selected && <circle r={r * 3.4} fill="none" stroke="#f6d27a" strokeWidth={1.5} strokeDasharray="3 5" />}
      </g>
    </g>
  );
});

const Hills = memo(function Hills() {
  return (
    <g>
      <HillBand y={1040} w={W} color="#18214f" amp={60} seed={31} />
      {/* Bethlehem's lights on the far ridge */}
      {Array.from({ length: 18 }).map((_, k) => (
        <rect key={k} x={260 + k * 44 + (k % 3) * 9} y={1052 - (k % 5) * 10} width={4} height={6} rx={1.5} fill="#ffcf6b" opacity={k % 4 ? 0.9 : 0.45} />
      ))}
      <HillBand y={1110} w={W} color="#131b42" amp={45} seed={33} />
    </g>
  );
});

const Foreground = memo(function Foreground() {
  const sx = 1200;
  const sy = 1240;
  return (
    <g>
      <path d={`M0 ${H} L0 1230 Q600 1150 1200 1170 Q1800 1150 ${W} 1220 L${W} ${H} Z`} fill="#0f1636" />
      {/* the stable on the hillside, lit from within */}
      <g transform={`translate(${sx} ${sy})`}>
        <ellipse cx={0} cy={4} rx={260} ry={46} fill="url(#g-lightpool)" opacity={0.9} />
        <path d="M-150 0 L-150 -92 Q-60 -150 0 -150 Q70 -150 150 -96 L150 0 Z" fill="#2a2234" />
        <path d="M-175 -84 L0 -150 L175 -84 L165 -74 L0 -134 L-165 -74 Z" fill="#6b5233" />
        <path d="M-96 0 L-96 -86 Q0 -126 96 -86 L96 0 Z" fill="#f3b75a" opacity={0.85} />
        <path d="M-96 0 L-96 -86 Q0 -126 96 -86 L96 0 Z" fill="url(#g-holylight)" opacity={0.7} />
        <g transform="translate(-40 0)">
          <Figure x={0} y={0} size={46} look="mary" pose="kneelPray" idle="breathe" />
        </g>
        <g transform="translate(46 0)">
          <Figure x={0} y={0} size={50} look="joseph" pose="staff" flip idle="breathe" />
        </g>
        <ellipse cx={4} cy={-10} rx={22} ry={8} fill="#8a6a3e" />
        <circle cx={4} cy={-16} r={9} fill="#fff1c9" className={anim.holyPulse} />
        <rect x={-150} y={-6} width={300} height={8} fill="#4a3826" />
      </g>
      <Lantern x={sx - 190} y={sy} h={50} delay={0.4} pool={false} />
      <Lantern x={sx + 200} y={sy + 4} h={50} delay={1.2} pool={false} />
      <Sheep x={sx - 260} y={sy + 40} s={0.9} />
      <Sheep x={sx + 280} y={sy + 50} s={0.85} flip tone={1} />
      <Figure x={sx - 360} y={sy + 70} size={52} look="shepherdOld" pose="staff" idle="breathe" />
      <Olive x={300} y={1300} s={1.2} />
      <Olive x={2080} y={1290} s={1.3} delay={0.8} />
      <Cypress x={480} y={1260} s={1} />
      <Cypress x={1920} y={1250} s={1.1} />
      <Rock x={700} y={1330} s={1.4} />
      <Bush x={1650} y={1340} s={1.3} tone={1} />
      <Hotspot id="nav-stable" label="Back to the stable" hint="Return to the Nativity stable" at={[860, 1330]} onActivate={() => travelTo("stable")}>
        <Signpost x={860} y={1340} label="Stable" dir={-1} />
      </Hotspot>
    </g>
  );
});

function SkyBar() {
  const total = useStars((s) => s.total);
  const status = useStars((s) => s.status);
  const wished = useGame((s) => s.progress.wishSubmitted);
  return (
    <div className={w.skyBar} data-no-pan data-testid="sky-bar">
      <span className={w.skyCount} aria-live="polite" data-testid="star-count">
        <strong>{status === "unconfigured" ? "—" : total}</strong> {total === 1 ? "wish shining" : "wishes shining"}
        <SkyStatusNote status={status} />
      </span>
      <Button variant="ghost" onClick={() => useGame.getState().setUi({ wishList: true })} data-testid="open-wish-list">
        Browse wishes
      </Button>
      <Button onClick={() => useGame.getState().setUi({ wishForm: true })} data-testid="open-wish-form">
        {wished ? "Share another light ✦" : "Share your light ✦"}
      </Button>
    </div>
  );
}

function StarCard({ id, onSelect }: { id: string; onSelect: (id: string | null) => void }) {
  const stars = useStars((s) => s.stars);
  const idx = stars.findIndex((s) => s.id === id);
  const star = idx >= 0 ? stars[idx] : null;
  const shown = stars.length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !useGame.getState().ui.wishForm && !useGame.getState().ui.wishList) {
        e.stopPropagation();
        onSelect(null);
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [onSelect]);

  if (!star) return null; // e.g. the wish was hidden by a moderator while open
  const go = (d: number) => onSelect(stars[(idx + d + shown) % shown].id);
  return (
    <section className={w.card} role="dialog" aria-label="A wish from the sky" data-no-pan data-testid="star-card">
      <div className={w.cardHead}>
        <span className={w.tag}>{CATEGORY_LABEL[star.category as WishCategory] ?? "Wish"}</span>
        <CloseButton onClick={() => onSelect(null)} />
      </div>
      <p className={w.cardText}>{star.message}</p>
      <p className={w.wishMeta}>{star.name ? `— ${star.name}` : "— A fellow traveller"}</p>
      {shown > 1 && (
        <div className={w.cardNav}>
          <Button variant="quiet" onClick={() => go(-1)} aria-label="Previous wish">
            ‹ Previous
          </Button>
          <Button variant="quiet" onClick={() => go(1)} aria-label="Next wish">
            Next ›
          </Button>
        </div>
      )}
    </section>
  );
}
