/**
 * Shared SVG gradients and filters. Rendered once in a hidden <svg>; every scene layer
 * references these ids (url(#…) works across inline SVGs in one document).
 */
export default function Defs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        {/* ambient occlusion at the base of walls */}
        <linearGradient id="g-ao" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a0a18" stopOpacity="0" />
          <stop offset="1" stopColor="#0a0a18" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="g-doorshade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="g-doorlight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb648" />
          <stop offset="0.6" stopColor="#ffd98a" />
          <stop offset="1" stopColor="#fff0c8" />
        </linearGradient>
        <linearGradient id="g-window" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb547" />
          <stop offset="1" stopColor="#ffe39a" />
        </linearGradient>
        <radialGradient id="g-windowhalo">
          <stop offset="0" stopColor="#ffcf6b" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffcf6b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="g-awningshade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#000" stopOpacity="0.25" />
        </linearGradient>
        {/* warm pools of lamplight on the ground (use with mix-blend-mode: screen) */}
        <radialGradient id="g-lightpool">
          <stop offset="0" stopColor="#ffc861" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#ff9f3a" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ff9f3a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-holylight">
          <stop offset="0" stopColor="#fff6dc" stopOpacity="0.95" />
          <stop offset="0.3" stopColor="#ffe2a0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#f6d27a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-starglow">
          <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="0.12" stopColor="#fff4d0" stopOpacity="0.9" />
          <stop offset="0.4" stopColor="#f6d27a" stopOpacity="0.28" />
          <stop offset="1" stopColor="#e8b84a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-fire">
          <stop offset="0" stopColor="#fff3c0" />
          <stop offset="0.4" stopColor="#ffb13b" />
          <stop offset="1" stopColor="#d2461b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="g-moonlight" cx="30%" cy="0%" r="90%">
          <stop offset="0" stopColor="#9fb4ff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#9fb4ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="g-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6d8" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f6d27a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="g-wing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#e9d9b4" />
        </linearGradient>
        <linearGradient id="g-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9a8" />
          <stop offset="0.5" stopColor="#e8b84a" />
          <stop offset="1" stopColor="#a8761e" />
        </linearGradient>

        <linearGradient id="g-cliffshade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="0.7" stopColor="#060b1f" stopOpacity="0.55" />
          <stop offset="1" stopColor="#060b1f" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="g-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24306a" stopOpacity="0" />
          <stop offset="1" stopColor="#24306a" stopOpacity="0.55" />
        </linearGradient>

        <filter id="f-soft"x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id="f-blur8" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id="f-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {/* gold outline + glow used on hover/focus of interactive objects */}
        <filter id="f-hover" x="-20%" y="-20%" width="140%" height="140%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="d" />
          <feFlood floodColor="#f6d27a" result="c" />
          <feComposite in="c" in2="d" operator="in" result="o" />
          <feGaussianBlur in="o" stdDeviation="3.5" result="og" />
          <feMerge>
            <feMergeNode in="og" />
            <feMergeNode in="o" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}
