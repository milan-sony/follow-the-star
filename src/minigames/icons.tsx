/** Small item illustrations used inside activities (same palette as the world). */

export function ItemIcon({ id, size = 64 }: { id: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-32 -32 64 64" aria-hidden="true">
      <ellipse cx="0" cy="22" rx="22" ry="5" fill="#000" opacity="0.25" />
      {ICONS[id] ?? <circle r="14" fill="#e8b84a" />}
    </svg>
  );
}

const ICONS: Record<string, React.ReactNode> = {
  bread: (
    <g>
      <ellipse cx="0" cy="6" rx="24" ry="13" fill="#b9793a" />
      <ellipse cx="0" cy="2" rx="22" ry="11" fill="#d49a52" />
      <path d="M-12 -2 l5 7 M-2 -5 l5 7 M8 -3 l5 7" stroke="#8a5a22" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  ),
  figs: (
    <g>
      {[-12, 0, 12].map((x, i) => (
        <g key={i} transform={`translate(${x} ${i === 1 ? -4 : 4})`}>
          <path d="M0 -12 Q-11 -2 -8 8 Q0 14 8 8 Q11 -2 0 -12 Z" fill={i === 1 ? "#6a2a3e" : "#7a3348"} />
          <path d="M0 -12 v-4" stroke="#4a5a2a" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ))}
    </g>
  ),
  olives: (
    <g>
      <ellipse cx="0" cy="10" rx="20" ry="7" fill="#8a6a42" />
      <path d="M-20 10 Q-18 -2 0 -2 Q18 -2 20 10 Z" fill="#a8803e" />
      {[
        [-9, -4],
        [0, -8],
        [9, -4],
        [-4, -12],
        [5, -13],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="5.5" ry="4" fill={i % 2 ? "#3e4a22" : "#5a6a2e"} />
      ))}
    </g>
  ),
  cheese: (
    <g>
      <path d="M-20 8 L-20 -4 L18 -14 L20 8 Z" fill="#eadcb2" />
      <path d="M-20 -4 L18 -14 L20 -6 L-20 4 Z" fill="#f6ecc8" />
      <circle cx="-6" cy="2" r="2.4" fill="#cbb98a" />
      <circle cx="8" cy="-1" r="1.8" fill="#cbb98a" />
      <circle cx="2" cy="5" r="1.5" fill="#cbb98a" />
    </g>
  ),
  honey: (
    <g>
      <path d="M-14 18 Q-20 0 -10 -8 L-10 -14 L10 -14 L10 -8 Q20 0 14 18 Z" fill="#b0684a" />
      <path d="M-12 2 Q0 8 12 2 L12 8 Q0 14 -12 8 Z" fill="#e0a63a" />
      <rect x="-12" y="-18" width="24" height="6" rx="2" fill="#e9dcc0" />
      <path d="M2 -12 q-1 6 2 10" stroke="#f0b540" strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  ),
  grapes: (
    <g>
      {[
        [-8, -8],
        [0, -10],
        [8, -8],
        [-4, -1],
        [4, -1],
        [-8, 4],
        [8, 4],
        [0, 6],
        [-3, 12],
        [3, 12],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5.5" fill={i % 3 ? "#5a3a6a" : "#6d4880"} />
      ))}
      <path d="M0 -14 q2 -8 8 -10" stroke="#5a6a2e" strokeWidth="2.5" fill="none" />
      <path d="M6 -22 q8 -2 10 4 q-8 2 -10 -4 z" fill="#5a6a2e" />
    </g>
  ),
  gold: (
    <g>
      <rect x="-18" y="-8" width="36" height="24" rx="3" fill="url(#g-gold)" stroke="#7a5212" strokeWidth="1.5" />
      <path d="M-18 -8 Q0 -26 18 -8 Z" fill="#f6d27a" stroke="#7a5212" strokeWidth="1.5" />
      <rect x="-4" y="-2" width="8" height="9" rx="1.5" fill="#7a5212" />
      <circle cx="-10" cy="8" r="2" fill="#fff4c4" />
      <circle cx="10" cy="8" r="2" fill="#fff4c4" />
    </g>
  ),
  frankincense: (
    <g>
      <path d="M-12 -2 L12 -2 L8 16 L-8 16 Z" fill="#c9b27a" stroke="#6b5420" strokeWidth="1.5" />
      <path d="M-14 -2 Q0 -14 14 -2 Z" fill="#e3cf98" stroke="#6b5420" strokeWidth="1.5" />
      <circle cx="0" cy="-12" r="3" fill="#6b5420" />
      <path d="M0 -16 q-6 -6 0 -12 q6 -6 0 -12" stroke="#e9e4da" strokeWidth="2" fill="none" opacity="0.8" />
      <path d="M-8 4 H8 M-7 10 H7" stroke="#8a7232" strokeWidth="1.2" />
    </g>
  ),
  myrrh: (
    <g>
      <path d="M-11 18 Q-18 2 -7 -8 L-7 -16 L7 -16 L7 -8 Q18 2 11 18 Z" fill="#7a3a52" stroke="#3a1424" strokeWidth="1.5" />
      <rect x="-9" y="-22" width="18" height="7" rx="2" fill="#e8b84a" stroke="#7a5212" strokeWidth="1" />
      <path d="M-10 4 Q0 9 10 4" stroke="#e8b84a" strokeWidth="2" fill="none" />
    </g>
  ),
  basketEmpty: (
    <g>
      <path d="M-26 -6 L26 -6 L20 18 L-20 18 Z" fill="#a8803e" stroke="#5e441c" strokeWidth="1.5" />
      <path d="M-24 0 H24 M-22 6 H22 M-21 12 H21" stroke="#6e521f" strokeWidth="1.2" />
      <path d="M-20 -6 Q0 -34 20 -6" stroke="#6e521f" strokeWidth="3" fill="none" />
    </g>
  ),
};
