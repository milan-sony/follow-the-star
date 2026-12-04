import st from "./games/games.module.css";

/** Golden star burst used for intros and success states. */
export default function GoldBurst({ small }: { small?: boolean }) {
  const rays = Array.from({ length: 12 });
  return (
    <svg className={small ? st.burstSmall : st.burst} viewBox="-100 -100 200 200" aria-hidden="true">
      <circle r="70" fill="url(#g-starglow)" className={st.burstGlow} />
      <g className={st.burstRays}>
        {rays.map((_, i) => (
          <path key={i} d="M0 -88 L4 -30 L-4 -30 Z" fill="#f6d27a" opacity={i % 2 ? 0.45 : 0.8} transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <path d="M0 -34 L7 -7 L34 0 L7 7 L0 34 L-7 7 L-34 0 L-7 -7 Z" fill="#fffaf0" />
      <circle r="6" fill="#fff" />
    </svg>
  );
}
