import { useId, type ReactNode } from 'react';

/**
 * Cover art for every game, drawn in SVG so it is free, sharp at any size and needs no image files.
 * Each scene is 640×360 (16:9). The game's title is laid over it in HTML, not drawn here.
 * To use a real screenshot or illustration instead, set `cover` on the game in src/data/games.ts.
 */

type Scene = (id: (name: string) => string) => ReactNode;

/** Deterministic pseudo-random numbers, so stars and leaves land in the same place every render. */
function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function stars(seed: number, count: number, maxY: number, color = '#fff') {
  const r = rand(seed);
  return Array.from({ length: count }, (_, i) => (
    <circle key={i} cx={r() * 640} cy={r() * maxY} r={r() * 1.4 + 0.3} fill={color} opacity={r() * 0.7 + 0.3} />
  ));
}

/** A row of pine trees along a baseline. */
function pines(seed: number, y: number, h: number, color: string, gap = 34) {
  const r = rand(seed);
  const out: ReactNode[] = [];
  for (let x = -20; x < 680; x += gap * (0.6 + r() * 0.8)) {
    const th = h * (0.7 + r() * 0.6);
    const w = th * 0.42;
    out.push(<path key={x} d={`M${x} ${y - th} L${x + w / 2} ${y} L${x - w / 2} ${y} Z`} fill={color} />);
  }
  return out;
}

const mistyForest: Scene = (id) => (
  <>
    <defs>
      <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0d1b3d" />
        <stop offset="0.55" stopColor="#1f5a6b" />
        <stop offset="1" stopColor="#7fd6b0" />
      </linearGradient>
      <radialGradient id={id('moon')}>
        <stop offset="0" stopColor="#fffbe6" />
        <stop offset="0.35" stopColor="#fff3b0" stopOpacity="0.8" />
        <stop offset="1" stopColor="#fff3b0" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={id('mist')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d9fff0" stopOpacity="0" />
        <stop offset="0.5" stopColor="#d9fff0" stopOpacity="0.45" />
        <stop offset="1" stopColor="#d9fff0" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={id('lamp')}>
        <stop offset="0" stopColor="#ffe28a" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="640" height="360" fill={`url(#${id('sky')})`} />
    {stars(3, 70, 170)}
    <circle cx="470" cy="80" r="90" fill={`url(#${id('moon')})`} />
    <circle cx="470" cy="80" r="26" fill="#fffbe6" />
    {pines(11, 250, 150, '#1b4a5a', 30)}
    <rect y="170" width="640" height="90" fill={`url(#${id('mist')})`} />
    {pines(7, 300, 170, '#123544', 40)}
    <rect y="230" width="640" height="80" fill={`url(#${id('mist')})`} />
    <path d="M0 360 L0 300 Q160 270 320 300 T640 290 L640 360 Z" fill="#0b2430" />
    {pines(5, 362, 210, '#081a22', 70)}
    {/* Traveller with a lantern on the path */}
    <path d="M250 360 Q320 300 395 300 Q470 300 520 360 Z" fill="#164050" opacity="0.8" />
    <circle cx="368" cy="286" r="40" fill={`url(#${id('lamp')})`} />
    <g transform="translate(352 262)">
      <path d="M8 0 C14 0 17 6 16 12 L20 34 L-2 34 L2 12 C1 6 3 0 8 0 Z" fill="#f2f6ff" />
      <path d="M8 -9 L18 4 L-2 4 Z" fill="#4a7fd4" />
      <circle cx="8" cy="6" r="5" fill="#ffe2c4" />
      <line x1="16" y1="16" x2="22" y2="22" stroke="#33333a" strokeWidth="2" />
      <circle cx="22" cy="25" r="4" fill="#ffe28a" />
    </g>
    {(() => {
      const r = rand(29);
      return Array.from({ length: 26 }, (_, i) => (
        <circle key={i} cx={r() * 640} cy={150 + r() * 200} r={r() * 2 + 1} fill="#c9ff9e" opacity={r() * 0.6 + 0.4} />
      ));
    })()}
  </>
);

/** One isometric cube: top, left and right faces. */
function cube(x: number, y: number, s: number, top: string, left: string, right: string, key: string) {
  const h = s / 2;
  return (
    <g key={key}>
      <path d={`M${x} ${y} L${x + s} ${y + h} L${x} ${y + s} L${x - s} ${y + h} Z`} fill={top} />
      <path d={`M${x - s} ${y + h} L${x} ${y + s} L${x} ${y + s * 2} L${x - s} ${y + h + s} Z`} fill={left} />
      <path d={`M${x + s} ${y + h} L${x} ${y + s} L${x} ${y + s * 2} L${x + s} ${y + h + s} Z`} fill={right} />
    </g>
  );
}

const skyCubeIsland: Scene = (id) => {
  const s = 26;
  const blocks: ReactNode[] = [];
  // A 5×5 grass platform, drawn back to front, with a dirt layer under it.
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 5; col++) {
      const x = 320 + (col - row) * s;
      const y = 120 + (col + row) * (s / 2);
      blocks.push(cube(x, y + s, s, '#8a5a3a', '#6b4329', '#7d4f31', `d${row}${col}`));
      blocks.push(cube(x, y, s, '#6fdc6a', '#8a5a3a', '#a06a43', `g${row}${col}`));
    }
  return (
    <>
      <defs>
        <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a8fe0" />
          <stop offset="1" stopColor="#bfe8ff" />
        </linearGradient>
        <linearGradient id={id('fall')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bdf0ff" />
          <stop offset="1" stopColor="#bdf0ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${id('sky')})`} />
      {[
        [80, 90, 1],
        [540, 60, 1.3],
        [560, 260, 0.9],
        [110, 280, 1.1],
      ].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`} fill="#fff" opacity="0.92">
          <ellipse cx="0" cy="0" rx="46" ry="16" />
          <ellipse cx="-18" cy="-10" rx="22" ry="16" />
          <ellipse cx="14" cy="-14" rx="26" ry="20" />
        </g>
      ))}
      <path d="M320 300 L240 250 L320 340 L400 250 Z" fill="#6b4329" opacity="0.9" />
      {blocks}
      <rect x="392" y="230" width="14" height="120" fill={`url(#${id('fall')})`} />
      {/* A tree and a little house on top */}
      {cube(268, 92, 16, '#2fb35a', '#23894a', '#2a9e52', 't1')}
      {cube(268, 74, 16, '#3cc867', '#23894a', '#2a9e52', 't2')}
      <rect x="265" y="122" width="6" height="16" fill="#6b4329" />
      {cube(364, 118, 18, '#ff7a6b', '#f2efe6', '#dcd6c8', 'h')}
      <rect x="360" y="150" width="7" height="10" fill="#6b4329" />
      {cube(230, 60, 10, '#ffe066', '#e0b93c', '#f0c94a', 'c1')}
      {cube(430, 70, 10, '#7fe8ff', '#4bb9d9', '#5fcbe9', 'c2')}
    </>
  );
};

const xiangqiArena: Scene = (id) => {
  const piece = (x: number, y: number, t: string, red: boolean, r = 30) => (
    <g key={t + x} transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy={r * 0.32} rx={r} ry={r * 0.42} fill="#6b3a1f" />
      <circle r={r} fill="#f6e2b8" stroke="#c99a5b" strokeWidth="3" />
      <circle r={r * 0.78} fill="none" stroke={red ? '#c8262d' : '#222'} strokeWidth="2" />
      <text textAnchor="middle" dominantBaseline="central" fontSize={r * 0.95} fontWeight={900} fill={red ? '#c8262d' : '#222'}>
        {t}
      </text>
    </g>
  );
  return (
    <>
      <defs>
        <linearGradient id={id('bg')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b0d18" />
          <stop offset="1" stopColor="#8e2430" />
        </linearGradient>
        <linearGradient id={id('board')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9a35e" />
          <stop offset="1" stopColor="#a86a2f" />
        </linearGradient>
        <radialGradient id={id('glow')}>
          <stop offset="0" stopColor="#ffcf6b" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffcf6b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${id('bg')})`} />
      {/* Lanterns */}
      {[90, 550].map((x) => (
        <g key={x}>
          <circle cx={x} cy="70" r="70" fill={`url(#${id('glow')})`} />
          <line x1={x} y1="0" x2={x} y2="40" stroke="#ffcf6b" strokeWidth="2" />
          <ellipse cx={x} cy="72" rx="26" ry="32" fill="#e8343d" />
          <rect x={x - 12} y="38" width="24" height="6" fill="#ffcf6b" />
          <rect x={x - 12} y="100" width="24" height="6" fill="#ffcf6b" />
        </g>
      ))}
      {/* Board in perspective */}
      <path d="M150 170 L490 170 L620 360 L20 360 Z" fill={`url(#${id('board')})`} />
      <g stroke="#6b3a1f" strokeWidth="2" opacity="0.7">
        {Array.from({ length: 9 }, (_, i) => {
          const t = i / 8;
          return <line key={`v${i}`} x1={150 + t * 340} y1="180" x2={20 + 600 * t + (t - 0.5) * 0} y2="360" />;
        })}
        {[180, 200, 224, 252, 284, 320, 360].map((y) => {
          const t = (y - 170) / 190;
          return <line key={`h${y}`} x1={150 - t * 130} y1={y} x2={490 + t * 130} y2={y} />;
        })}
      </g>
      {piece(230, 250, '帥', true, 32)}
      {piece(410, 225, '將', false, 26)}
      {piece(330, 315, '炮', true, 36)}
      {piece(500, 290, '車', false, 34)}
      {/* Mahjong tile and a playing card */}
      <g transform="translate(70 200) rotate(-12)">
        <rect width="56" height="76" rx="8" fill="#2f8f5b" />
        <rect y="-6" width="56" height="74" rx="8" fill="#fbf6e9" stroke="#d6cbb0" />
        <text x="28" y="32" textAnchor="middle" dominantBaseline="central" fontSize="40" fontWeight={900} fill="#c8262d">
          中
        </text>
      </g>
      <g transform="translate(540 150) rotate(14)">
        <rect width="58" height="82" rx="7" fill="#fff" stroke="#ddd" />
        <text x="10" y="22" fontSize="18" fontWeight={800} fill="#c8262d">
          A
        </text>
        <path d="M29 34 C22 26 14 36 29 52 C44 36 36 26 29 34 Z" fill="#c8262d" />
      </g>
    </>
  );
};

const driftfizz: Scene = (id) => (
  <>
    <defs>
      <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a1050" />
        <stop offset="0.55" stopColor="#c23c86" />
        <stop offset="1" stopColor="#ff9a5a" />
      </linearGradient>
      <linearGradient id={id('sun')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe46b" />
        <stop offset="1" stopColor="#ff6a6a" />
      </linearGradient>
      <linearGradient id={id('road')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a2a5a" />
        <stop offset="1" stopColor="#1a1230" />
      </linearGradient>
      <radialGradient id={id('smoke')}>
        <stop offset="0" stopColor="#f6d9ff" stopOpacity="0.9" />
        <stop offset="1" stopColor="#f6d9ff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="640" height="360" fill={`url(#${id('sky')})`} />
    {stars(17, 30, 90)}
    <circle cx="430" cy="160" r="70" fill={`url(#${id('sun')})`} />
    {[150, 165, 178, 190, 200].map((y, i) => (
      <rect key={y} x="350" y={y} width="160" height={2 + i} fill="#c23c86" />
    ))}
    <path d="M0 200 L80 140 L150 185 L240 120 L330 190 L420 150 L520 195 L600 140 L640 170 L640 230 L0 230 Z" fill="#3a1450" />
    <path d="M0 230 L100 190 L200 225 L300 200 L420 230 L520 205 L640 230 L640 250 L0 250 Z" fill="#24103a" />
    {/* Curving road */}
    <path d="M-20 360 Q200 230 640 250 L640 300 Q260 290 140 360 Z" fill={`url(#${id('road')})`} />
    <path d="M60 350 Q240 262 640 272" stroke="#ffd36e" strokeWidth="3" strokeDasharray="18 16" fill="none" />
    <path d="M640 250 Q260 236 -10 352" stroke="#ff5fa2" strokeWidth="2" fill="none" opacity="0.7" />
    {/* Drift smoke */}
    {[
      [150, 300, 50],
      [200, 280, 40],
      [110, 320, 60],
    ].map(([x, y, r]) => (
      <circle key={x} cx={x} cy={y} r={r} fill={`url(#${id('smoke')})`} />
    ))}
    {/* The car */}
    <g transform="translate(250 228)">
      <ellipse cx="90" cy="72" rx="100" ry="10" fill="#000" opacity="0.35" />
      <path d="M0 50 L16 30 L70 18 L120 16 L160 28 L188 40 L192 58 L182 66 L10 66 Z" fill="#ff7a2f" />
      <path d="M62 22 L80 6 L128 6 L148 24 Z" fill="#2a1a3a" />
      <path d="M86 9 L124 9 L138 22 L82 22 Z" fill="#7fe8ff" opacity="0.6" />
      <rect x="20" y="40" width="160" height="5" fill="#4fd8ff" />
      <circle cx="44" cy="64" r="15" fill="#1a1230" />
      <circle cx="44" cy="64" r="7" fill="#c9c9d6" />
      <circle cx="152" cy="64" r="15" fill="#1a1230" />
      <circle cx="152" cy="64" r="7" fill="#c9c9d6" />
      <rect x="182" y="40" width="10" height="7" rx="2" fill="#fff6c4" />
    </g>
  </>
);

const meowExpress: Scene = (id) => {
  const box = (x: number, y: number, w: number, c: string, k: string) => (
    <g key={k} transform={`translate(${x} ${y})`}>
      <rect width={w} height={w * 0.8} rx="4" fill={c} />
      <rect x={w * 0.42} width={w * 0.16} height={w * 0.8} fill="#fff" opacity="0.5" />
      <rect width={w} height={w * 0.16} fill="#000" opacity="0.12" />
    </g>
  );
  return (
    <>
      <defs>
        <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fe3ff" />
          <stop offset="1" stopColor="#d8ffd0" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${id('sky')})`} />
      <circle cx="560" cy="70" r="34" fill="#fff3a6" />
      <path d="M0 250 Q160 200 320 240 T640 220 L640 360 L0 360 Z" fill="#7ccf6a" />
      <path d="M0 290 Q200 260 400 290 T640 280 L640 360 L0 360 Z" fill="#5fb35a" />
      {/* Post office */}
      <g transform="translate(430 120)">
        <path d="M-10 60 L80 0 L170 60 Z" fill="#e2604f" />
        <rect y="58" width="160" height="110" fill="#fbe7c6" />
        <rect x="60" y="100" width="40" height="68" fill="#8a5a3a" />
        <rect x="16" y="84" width="30" height="26" fill="#9fd8ff" stroke="#8a5a3a" strokeWidth="3" />
        <rect x="114" y="84" width="30" height="26" fill="#9fd8ff" stroke="#8a5a3a" strokeWidth="3" />
        <rect x="40" y="64" width="80" height="18" rx="4" fill="#3b7dd8" />
        <text x="80" y="74" textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight={800} fill="#fff">
          物流局
        </text>
      </g>
      {/* Conveyor with parcels */}
      <rect x="40" y="276" width="330" height="16" rx="8" fill="#5a5f73" />
      {[60, 110, 160, 210, 260, 310, 350].map((x) => (
        <circle key={x} cx={x} cy="284" r="6" fill="#9aa0b5" />
      ))}
      {box(60, 238, 46, '#e0a35e', 'b1')}
      {box(120, 230, 54, '#f2c94c', 'b2')}
      {box(290, 240, 44, '#ff8fb8', 'b3')}
      {/* Cat carrying a parcel */}
      <g transform="translate(200 160)">
        <ellipse cx="40" cy="112" rx="44" ry="8" fill="#000" opacity="0.15" />
        <path d="M10 70 Q0 110 20 112 L62 112 Q80 110 70 70 Z" fill="#ffb347" />
        <circle cx="40" cy="48" r="34" fill="#ffb347" />
        <path d="M14 30 L12 0 L36 20 Z M66 30 L68 0 L44 20 Z" fill="#ffb347" />
        <path d="M18 24 L17 8 L30 20 Z M62 24 L63 8 L50 20 Z" fill="#ff8fb8" />
        <circle cx="28" cy="48" r="5" fill="#2a1a3a" />
        <circle cx="52" cy="48" r="5" fill="#2a1a3a" />
        <path d="M36 60 Q40 64 44 60" stroke="#2a1a3a" strokeWidth="2" fill="none" />
        <path d="M6 54 L-10 50 M6 60 L-10 62 M74 54 L90 50 M74 60 L90 62" stroke="#2a1a3a" strokeWidth="1.5" />
        <rect x="-4" y="54" width="22" height="10" rx="5" fill="#ff9f43" transform="rotate(-20 8 58)" />
        <path d="M70 90 Q100 90 96 60" stroke="#ffb347" strokeWidth="10" strokeLinecap="round" fill="none" />
        {box(10, 74, 60, '#c98a4b', 'carry')}
      </g>
    </>
  );
};

const blossomJam: Scene = (id) => {
  const ink = '#6d544c';
  const daisy = (x: number, y: number, s: number, petal = '#fffaf0') => (
    <g key={`d${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cy="-13" rx="6.5" ry="11" transform={`rotate(${i * 45})`} fill={petal} stroke={ink} strokeWidth="1.6" />
      ))}
      <circle r="8" fill="#efc868" stroke={ink} strokeWidth="1.6" />
    </g>
  );
  /** A flower growing out of a mound of soil in the garden bed. */
  const plant = (x: number, y: number, petal: string) => (
    <g key={`p${x}-${y}`}>
      <ellipse cx={x} cy={y + 24} rx="34" ry="11" fill="#8a6353" />
      <path d={`M${x} ${y + 22} V${y}`} stroke="#6f9a6b" strokeWidth="5" />
      <path d={`M${x} ${y + 18} q-20 -2 -22 -14 q18 0 22 14 q4 -14 22 -14 q-2 12 -22 14 Z`} fill="#8dba84" stroke={ink} strokeWidth="1.5" />
      {daisy(x, y - 8, 1.05, petal)}
    </g>
  );
  const jar = (x: number, y: number, jam: string) => (
    <g key={`j${x}`} transform={`translate(${x} ${y})`} stroke={ink} strokeWidth="2">
      <rect x="-17" y="-36" width="34" height="36" rx="8" fill={jam} />
      <rect x="-15" y="-46" width="30" height="11" rx="4" fill="#fff6e6" />
      <rect x="-10" y="-26" width="20" height="16" rx="3" fill="#fff6e6" strokeWidth="1.2" />
      <path d="M0 -13 c-10 -6 -5 -12 0 -8 c5 -4 10 2 0 8 Z" fill="#d9667b" stroke="none" />
    </g>
  );
  const tree = (x: number, y: number, s: number) => (
    <g key={`t${x}`} transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-5" y="20" width="10" height="40" fill="#b99a80" />
      <circle r="36" fill="#a9c9a0" />
      <circle cx="-22" cy="12" r="22" fill="#a9c9a0" />
      <circle cx="22" cy="12" r="22" fill="#a9c9a0" />
      {[[-18, -8], [6, -20], [18, 6], [-6, 10], [-28, 14]].map(([cx, cy]) => (
        <circle key={cx} cx={cx} cy={cy} r="4" fill="#f6b8c1" />
      ))}
    </g>
  );
  return (
    <>
      <defs>
        <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe0ea" />
          <stop offset="1" stopColor="#fdeee0" />
        </linearGradient>
        <linearGradient id={id('grass')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c6dcb4" />
          <stop offset="1" stopColor="#9dc293" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${id('sky')})`} />
      <path d="M0 130 Q160 80 330 125 T640 110 V360 H0 Z" fill="#d5e4c3" />
      {[tree(50, 88, 1), tree(160, 96, 0.8), tree(290, 88, 0.95)]}
      <path d="M0 170 Q320 150 640 170 V360 H0 Z" fill={`url(#${id('grass')})`} />
      {/* Picket fence */}
      <g fill="#f3dcc0" stroke={ink} strokeWidth="1.5">
        <rect x="-4" y="144" width="350" height="8" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M${6 + i * 29} 172 V132 l8 -9 l8 9 V172 Z`} />
        ))}
      </g>
      {/* Garden bed */}
      <rect x="26" y="184" width="306" height="190" rx="16" fill="#c9a183" stroke={ink} strokeWidth="3" />
      {[plant(82, 226, '#fffaf0'), plant(180, 226, '#f6b8c1'), plant(278, 226, '#fffaf0')]}
      {[plant(82, 308, '#d9c5ee'), plant(180, 308, '#fffaf0'), plant(278, 308, '#f6b8c1')]}
      {/* The stall: back wall, customer, counter and striped awning */}
      <rect x="372" y="110" width="236" height="250" fill="#f5dfc6" stroke={ink} strokeWidth="3" />
      <g stroke="#e6c8a8" strokeWidth="2">
        {[411, 450, 490, 530, 569].map((x) => (
          <line key={x} x1={x} y1="112" x2={x} y2="250" />
        ))}
      </g>
      {/* Cat customer with a scarf */}
      <g stroke={ink} strokeWidth="2.5" strokeLinejoin="round">
        <path d="M456 262 Q456 222 490 222 Q524 222 524 262 Z" fill="#dcae7c" />
        <path d="M454 178 L458 142 L478 160 H502 L522 142 L526 178 Q528 222 490 222 Q452 222 454 178 Z" fill="#e6bd8c" />
        <path d="M462 218 Q490 232 518 218 L518 230 Q490 244 462 230 Z" fill="#b8485c" />
        <path d="M500 234 l12 -2 l3 24 l-13 1 Z" fill="#b8485c" />
      </g>
      <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round">
        <path d="M468 187 q6 -7 12 0 M500 187 q6 -7 12 0 M484 203 q3 4 6 0 q3 4 6 0" />
        <path d="M456 200 l-14 -3 M456 206 l-14 2 M524 200 l14 -3 M524 206 l14 2" strokeWidth="1.5" />
      </g>
      <path d="M486 196 h8 l-4 5 Z" fill="#d9667b" />
      <circle cx="466" cy="202" r="6" fill="#f3a6a6" opacity="0.7" />
      <circle cx="514" cy="202" r="6" fill="#f3a6a6" opacity="0.7" />
      <rect x="360" y="258" width="260" height="110" fill="#dcb592" stroke={ink} strokeWidth="3" />
      <rect x="352" y="250" width="276" height="16" rx="6" fill="#fff6e6" stroke={ink} strokeWidth="2.5" />
      {[jar(396, 250, '#e2566b'), jar(434, 250, '#f0a35c'), jar(588, 250, '#b99ad8')]}
      {/* Posy on the counter front */}
      <path d="M462 304 L518 304 L490 354 Z" fill="#a9d3c4" stroke={ink} strokeWidth="2" />
      {[daisy(470, 298, 0.8), daisy(510, 298, 0.8, '#f6b8c1'), daisy(490, 288, 0.9)]}
      {Array.from({ length: 8 }, (_, i) => {
        const x = 346 + i * 36;
        return (
          <path
            key={i}
            d={`M${x + (4 - i) * 3} 72 H${x + 36 + (3 - i) * 3} L${x + 36} 122 a18 14 0 0 1 -36 0 Z`}
            fill={i % 2 ? '#fff6e6' : '#ec9fae'}
            stroke={ink}
            strokeWidth="2.5"
          />
        );
      })}
      {(() => {
        const r = rand(53);
        return Array.from({ length: 16 }, (_, i) => (
          <ellipse key={i} cx={r() * 640} cy={r() * 340} rx="5" ry="3" fill="#f6b8c1" opacity={0.5 + r() * 0.5} transform={`rotate(${r() * 20})`} />
        ));
      })()}
    </>
  );
};

const calorieCount: Scene = (id) => (
  <>
    <defs>
      <linearGradient id={id('bg')} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffe9a6" />
        <stop offset="1" stopColor="#ffb26b" />
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill={`url(#${id('bg')})`} />
    {(() => {
      const r = rand(5);
      return Array.from({ length: 18 }, (_, i) => (
        <circle key={i} cx={r() * 640} cy={r() * 360} r={r() * 10 + 4} fill="#fff" opacity="0.25" />
      ));
    })()}
    {/* Plate */}
    <ellipse cx="300" cy="300" rx="170" ry="28" fill="#000" opacity="0.12" />
    <circle cx="300" cy="190" r="130" fill="#fff" />
    <circle cx="300" cy="190" r="104" fill="#f4f1ea" />
    <path d="M300 190 L300 86 A104 104 0 0 1 398 222 Z" fill="#7ccf6a" />
    <path d="M300 190 L398 222 A104 104 0 0 1 230 268 Z" fill="#f2706b" />
    <path d="M300 190 L230 268 A104 104 0 0 1 300 86 Z" fill="#f5c84c" />
    <circle cx="300" cy="190" r="40" fill="#fff" />
    <text x="300" y="184" textAnchor="middle" fontSize="22" fontWeight={900} fill="#d9662b">
      520
    </text>
    <text x="300" y="206" textAnchor="middle" fontSize="12" fontWeight={700} fill="#a06a43">
      kcal
    </text>
    {/* Fork and spoon */}
    <g fill="#c9c9d6">
      <rect x="128" y="90" width="10" height="190" rx="5" />
      <rect x="120" y="70" width="4" height="40" rx="2" />
      <rect x="131" y="70" width="4" height="40" rx="2" />
      <rect x="142" y="70" width="4" height="40" rx="2" />
      <rect x="462" y="130" width="10" height="150" rx="5" />
      <ellipse cx="467" cy="104" rx="20" ry="32" />
    </g>
    {/* Progress rings */}
    {[
      [560, 90, '#7ccf6a', 0.7],
      [560, 190, '#f2706b', 0.45],
      [560, 290, '#5ab8f0', 0.85],
    ].map(([x, y, c, p]) => (
      <g key={String(y)} transform={`translate(${x} ${y}) rotate(-90)`}>
        <circle r="28" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="9" />
        <circle r="28" fill="none" stroke={c as string} strokeWidth="9" strokeDasharray={`${(p as number) * 176} 176`} strokeLinecap="round" />
      </g>
    ))}
  </>
);

const infinityWeb: Scene = (id) => (
  <>
    <defs>
      <radialGradient id={id('bg')} cx="0.5" cy="0.5" r="0.7">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.12" stopColor="#c7a6ff" />
        <stop offset="0.5" stopColor="#3a1f7a" />
        <stop offset="1" stopColor="#0b0a1f" />
      </radialGradient>
    </defs>
    <rect width="640" height="360" fill={`url(#${id('bg')})`} />
    {stars(61, 90, 360)}
    {/* Nested browser windows falling into the centre */}
    {Array.from({ length: 9 }, (_, i) => {
      const k = Math.pow(0.72, i);
      const w = 560 * k;
      const h = 300 * k;
      const hue = ['#ff5fa2', '#9d8cff', '#4fd8ff', '#ffd36e'][i % 4];
      return (
        <g key={i} transform={`translate(${320 - w / 2} ${180 - h / 2}) rotate(${i * 4} ${w / 2} ${h / 2})`}>
          <rect width={w} height={h} rx={12 * k} fill="none" stroke={hue} strokeWidth={Math.max(1, 4 * k)} opacity={0.9 - i * 0.07} />
          <rect width={w} height={22 * k} rx={12 * k} fill={hue} opacity={0.35 - i * 0.03} />
          {[0, 1, 2].map((d) => (
            <circle key={d} cx={(16 + d * 14) * k} cy={11 * k} r={4 * k} fill={hue} />
          ))}
        </g>
      );
    })}
    <text x="320" y="190" textAnchor="middle" dominantBaseline="central" fontSize="64" fontWeight={900} fill="#fff" opacity="0.9">
      ∞
    </text>
  </>
);

const tokyoTrip: Scene = (id) => (
  <>
    <defs>
      <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6a7fd8" />
        <stop offset="0.6" stopColor="#ffa6c1" />
        <stop offset="1" stopColor="#ffd9b0" />
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill={`url(#${id('sky')})`} />
    <circle cx="140" cy="120" r="44" fill="#fff1d6" opacity="0.9" />
    {/* Mount Fuji */}
    <path d="M120 270 L300 90 Q320 76 340 90 L520 270 Z" fill="#5a6fb0" />
    <path d="M260 130 L300 90 Q320 76 340 90 L380 130 L360 124 L340 138 L320 122 L300 138 L280 124 Z" fill="#fff" />
    {/* City skyline */}
    <g fill="#3a3a6a">
      <rect x="0" y="240" width="40" height="120" />
      <rect x="44" y="210" width="30" height="150" />
      <rect x="560" y="200" width="34" height="160" />
      <rect x="598" y="230" width="42" height="130" />
      <path d="M520 360 L520 170 L528 120 L536 170 L536 360 Z" fill="#e2604f" />
    </g>
    {/* Torii gate */}
    <g fill="#e2343d">
      <rect x="230" y="210" width="180" height="14" rx="4" />
      <rect x="244" y="232" width="152" height="10" />
      <rect x="262" y="220" width="14" height="140" />
      <rect x="364" y="220" width="14" height="140" />
    </g>
    <path d="M0 330 Q320 300 640 330 L640 360 L0 360 Z" fill="#2a2a50" />
    {/* Train */}
    <g transform="translate(410 300)">
      <rect width="200" height="34" rx="16" fill="#fff" />
      <rect x="0" y="20" width="200" height="6" fill="#3b7dd8" />
      {[30, 60, 90, 120, 150].map((x) => (
        <rect key={x} x={x} y="8" width="20" height="10" rx="2" fill="#5a6fb0" />
      ))}
    </g>
    {(() => {
      const r = rand(13);
      return Array.from({ length: 30 }, (_, i) => (
        <ellipse key={i} cx={r() * 640} cy={r() * 300} rx="5" ry="3" fill="#ffd1e0" transform={`rotate(${r() * 180})`} opacity="0.9" />
      ));
    })()}
  </>
);

const assetGenerator: Scene = (id) => {
  const s = 22;
  const tiles: ReactNode[] = [];
  // A 6×6 editor grid seen from above at an angle, with a few generated assets on it.
  for (let row = 0; row < 6; row++)
    for (let col = 0; col < 6; col++) {
      const x = 320 + (col - row) * s;
      const y = 130 + (col + row) * (s / 2);
      tiles.push(
        <path
          key={`t${row}${col}`}
          d={`M${x} ${y} L${x + s} ${y + s / 2} L${x} ${y + s} L${x - s} ${y + s / 2} Z`}
          fill={(row + col) % 2 ? '#1f3b36' : '#24463f'}
          stroke="#3fd6a8"
          strokeOpacity="0.35"
        />,
      );
    }
  return (
    <>
      <defs>
        <linearGradient id={id('bg')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0f1d22" />
          <stop offset="1" stopColor="#173a33" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${id('bg')})`} />
      {/* Blueprint grid lines */}
      <g stroke="#3fd6a8" strokeOpacity="0.08">
        {Array.from({ length: 17 }, (_, i) => (
          <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="360" />
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 40} x2="640" y2={i * 40} />
        ))}
      </g>
      {tiles}
      {/* House: walls and a gable roof */}
      {cube(276, 150, 22, '#e8d9b8', '#c9a77a', '#b58f62', 'house')}
      <path d="M254 161 L276 128 L298 161 L276 172 Z" fill="#d2691e" />
      {/* Tree */}
      <rect x="361" y="176" width="6" height="22" fill="#7a5233" />
      <circle cx="364" cy="168" r="18" fill="#4cc38a" />
      <circle cx="356" cy="160" r="10" fill="#6fe0a6" />
      {/* Crystal */}
      <path d="M320 178 L332 204 L320 226 L308 204 Z" fill="#7fe8ff" />
      <path d="M320 178 L332 204 L320 226 Z" fill="#4bb9d9" />
      {/* Crate */}
      {cube(386, 214, 10, '#c98a4b', '#a06a43', '#8a5a3a', 'crate')}
      {/* Selected tile with a move gizmo */}
      <path d="M320 238 L342 249 L320 260 L298 249 Z" fill="none" stroke="#ffd36e" strokeWidth="2" />
      <g strokeWidth="3" strokeLinecap="round">
        <line x1="320" y1="249" x2="320" y2="214" stroke="#5ab8f0" />
        <line x1="320" y1="249" x2="350" y2="264" stroke="#f2706b" />
        <line x1="320" y1="249" x2="290" y2="264" stroke="#6fdc6a" />
      </g>
      {/* Side panel of the editor */}
      <g transform="translate(500 40)">
        <rect width="120" height="280" rx="12" fill="#171c22" opacity="0.9" />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(14 ${20 + i * 50})`}>
            <rect width="34" height="34" rx="6" fill={['#d2691e', '#4cc38a', '#7fe8ff', '#c98a4b', '#9d8cff'][i]} opacity="0.85" />
            <rect x="44" y="8" width="50" height="6" rx="3" fill="#93a3b1" />
            <rect x="44" y="20" width="34" height="6" rx="3" fill="#3a4651" />
          </g>
        ))}
      </g>
    </>
  );
};

const afterburst: Scene = (id) => {
  const r = rand(29);
  const hues = ['#ff4f6d', '#4dff9a', '#4fb8ff'];
  // Photons flung out of a burst in the upper left, and a ring of gathered light at lower right.
  const sparks = Array.from({ length: 70 }, (_, i) => {
    const a = r() * Math.PI * 2;
    const d = 30 + r() * 220;
    const x = 210 + Math.cos(a) * d;
    const y = 150 + Math.sin(a) * d * 0.8;
    const len = 6 + r() * 16;
    return (
      <line
        key={i}
        x1={x}
        y1={y}
        x2={x + Math.cos(a) * len}
        y2={y + Math.sin(a) * len * 0.8}
        stroke={hues[i % 3]}
        strokeWidth={1.5 + r() * 2}
        strokeLinecap="round"
        opacity={0.5 + r() * 0.5}
      />
    );
  });
  const orbit = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    return <circle key={i} cx={470 + Math.cos(a) * 58} cy={240 + Math.sin(a) * 58} r={5} fill={hues[i % 3]} />;
  });
  return (
    <>
      <defs>
        <radialGradient id={id('bg')} cx="0.35" cy="0.4" r="0.9">
          <stop offset="0" stopColor="#3a0f3f" />
          <stop offset="0.6" stopColor="#140a2a" />
          <stop offset="1" stopColor="#05040f" />
        </radialGradient>
        <radialGradient id={id('burst')}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.25" stopColor="#ffd1ec" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff4fa0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('glow')}>
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#9d8cff" stopOpacity="0" />
        </radialGradient>
        <filter id={id('blur')} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <rect width="640" height="360" fill={`url(#${id('bg')})`} />
      {/* Neon grid floor */}
      <g stroke="#ff4fa0" strokeWidth="1" opacity="0.22">
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={250 + i * i * 2} x2="640" y2={250 + i * i * 2} />
        ))}
        {Array.from({ length: 15 }, (_, i) => (
          <line key={`v${i}`} x1={320 + (i - 7) * 20} y1="250" x2={320 + (i - 7) * 140} y2="360" />
        ))}
      </g>
      {stars(83, 50, 240, '#ffd1ec')}
      <circle cx="210" cy="150" r="120" fill={`url(#${id('burst')})`} />
      <g filter={`url(#${id('blur')})`}>{sparks}</g>
      {sparks}
      {/* Gathered photons orbiting the player, flung back as a white nova */}
      <circle cx="470" cy="240" r="90" fill={`url(#${id('glow')})`} />
      <circle cx="470" cy="240" r="58" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.5" />
      <g filter={`url(#${id('blur')})`}>{orbit}</g>
      {orbit}
      <circle cx="470" cy="240" r="10" fill="#fff" />
      <path d="M455 225 Q360 190 280 175" stroke="#fff" strokeWidth="3" fill="none" strokeDasharray="2 8" strokeLinecap="round" opacity="0.7" />
    </>
  );
};

/** One isometric box on a w×d footprint (tile units) of height h, with its back corner at tile (c, r). */
function isoBox(c: number, r: number, w: number, d: number, h: number, z: number, colors: [string, string, string], key?: string) {
  const at = (cc: number, rr: number, zz: number) => `${320 + (cc - rr) * 26} ${92 + (cc + rr) * 13 - zz}`;
  const [top, left, right] = colors;
  return (
    <g key={key}>
      <path d={`M${at(c, r + d, z)} L${at(c + w, r + d, z)} L${at(c + w, r + d, z + h)} L${at(c, r + d, z + h)} Z`} fill={left} />
      <path d={`M${at(c + w, r, z)} L${at(c + w, r + d, z)} L${at(c + w, r + d, z + h)} L${at(c + w, r, z + h)} Z`} fill={right} />
      <path d={`M${at(c, r, z + h)} L${at(c + w, r, z + h)} L${at(c + w, r + d, z + h)} L${at(c, r + d, z + h)} Z`} fill={top} />
    </g>
  );
}

const pocketFactory: Scene = (id) => {
  const cream: [string, string, string] = ['#fff3d6', '#f3dfb8', '#d9c096'];
  const teal: [string, string, string] = ['#3f9a8d', '#2f7f76', '#225f5a'];
  const amber: [string, string, string] = ['#f7b844', '#e09a2c', '#b9781d'];
  const belt: [string, string, string] = ['#3a4d55', '#e0a233', '#b9781d'];
  const tile = (c: number, r: number, z = 0) => ({ x: 320 + (c - r) * 26, y: 92 + (c + r) * 13 - z });
  /** Ore, ingots and plates riding a belt. */
  const item = (c: number, r: number, color: string) => {
    const { x, y } = tile(c, r, 9);
    return (
      <g key={`${c}-${r}`}>
        <ellipse cx={x} cy={y + 2} rx="7" ry="4" fill="#1d2b30" opacity="0.4" />
        <path d={`M${x - 6} ${y - 3} L${x} ${y - 7} L${x + 6} ${y - 3} L${x + 6} ${y + 1} L${x} ${y + 4} L${x - 6} ${y + 1} Z`} fill={color} />
      </g>
    );
  };
  const r0 = rand(41);
  const ore = Array.from({ length: 22 }, (_, i) => {
    const { x, y } = tile(0.4 + r0() * 2.6, 6.4 + r0() * 3);
    return <path key={i} d={`M${x - 6} ${y + 3} L${x - 3} ${y - 4} L${x + 3} ${y - 5} L${x + 6} ${y + 3} Z`} fill={i % 3 ? '#8fb4d6' : '#6d7f92'} />;
  });
  const tree = (c: number, r: number) => {
    const { x, y } = tile(c, r);
    return (
      <g key={`t${c}-${r}`}>
        <ellipse cx={x + 9} cy={y + 1} rx="14" ry="5" fill="#2f6b3a" opacity="0.35" />
        <rect x={x - 2} y={y - 12} width="4" height="13" fill="#7a4a2c" />
        <circle cx={x} cy={y - 21} r="13" fill="#3f9b52" />
        <circle cx={x - 3} cy={y - 25} r="8" fill="#64bd5e" />
      </g>
    );
  };
  const cloud = (x: number, y: number, s: number) => (
    <g key={`c${x}`} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity="0.85">
      <ellipse rx="52" ry="14" />
      <circle cx="-16" cy="-10" r="17" />
      <circle cx="12" cy="-14" r="22" />
    </g>
  );
  const flag = tile(5.2, 2, 104);
  const smoke = tile(3.5, 7, 52);
  return (
    <>
      <defs>
        <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f9bd6" />
          <stop offset="1" stopColor="#c9f0f4" />
        </linearGradient>
        <linearGradient id={id('rock')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c98a5b" />
          <stop offset="1" stopColor="#7a4a36" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${id('sky')})`} />
      {cloud(90, 90, 1)}
      {cloud(560, 70, 0.8)}
      {/* The floating island: rock underside, then the grass top */}
      <path d="M60 222 L120 272 L190 300 L250 346 L320 360 L400 344 L460 304 L530 268 L580 222 Z" fill={`url(#${id('rock')})`} />
      <path d="M320 92 L580 222 L320 352 L60 222 Z" fill="#5fae4c" />
      <path d="M320 84 L580 214 L320 344 L60 214 Z" fill="#8fd468" />
      <path d="M320 84 L450 149 L190 279 L60 214 Z" fill="#a3e07a" opacity="0.5" />
      <ellipse cx="184" cy="214" rx="68" ry="32" fill="#9aa88c" />
      {ore}
      {[tree(1, 1.6), tree(1.4, 4), tree(9.2, 1.4)]}
      {/* Headquarters: stepped cream storeys, amber ledges and a teal clock tower */}
      {isoBox(3, 0.8, 4, 4, 6, 0, teal)}
      {isoBox(3.4, 1.2, 3.2, 3.2, 28, 6, cream)}
      {isoBox(3.2, 1, 3.6, 3.6, 5, 34, amber)}
      {isoBox(3.9, 1.7, 2.2, 2.2, 22, 39, cream)}
      {isoBox(3.7, 1.5, 2.6, 2.6, 5, 61, amber)}
      {isoBox(4.3, 2.1, 1.4, 1.4, 22, 66, teal)}
      <circle cx={tile(5, 3.5, 77).x} cy={tile(5, 3.5, 77).y} r="7" fill="#fff" stroke="#f7b844" strokeWidth="2.5" />
      <line x1={flag.x} y1={flag.y + 18} x2={flag.x} y2={flag.y - 18} stroke="#1d3f42" strokeWidth="2.5" />
      <path d={`M${flag.x} ${flag.y - 18} L${flag.x + 24} ${flag.y - 11} L${flag.x} ${flag.y - 3} Z`} fill="#ee5548" />
      {/* Production line: miner, furnace, press, then up the belt into the headquarters */}
      {isoBox(5.1, 4.8, 0.8, 2.6, 6, 0, belt)}
      {isoBox(2.6, 7.4, 6, 0.8, 6, 0, belt)}
      {[item(5.5, 5.4, '#f7b844'), item(5.5, 6.5, '#f7b844')]}
      {isoBox(1.2, 7, 1.6, 1.6, 10, 0, teal)}
      {isoBox(1.6, 7.4, 0.8, 0.8, 34, 10, amber)}
      {isoBox(3.4, 7, 1.4, 1.6, 26, 0, ['#e07a55', '#c45c3e', '#96422e'])}
      {isoBox(3.6, 7.2, 0.5, 0.5, 20, 26, ['#5a3a34', '#7d4b40', '#5f3831'])}
      <g fill="#fff" opacity="0.75">
        <circle cx={smoke.x} cy={smoke.y} r="6" />
        <circle cx={smoke.x + 8} cy={smoke.y - 13} r="9" />
        <circle cx={smoke.x + 20} cy={smoke.y - 28} r="12" />
      </g>
      {[item(3.1, 7.8, '#8fb4d6'), item(5.3, 7.8, '#ff9a5a'), item(6, 7.8, '#ff9a5a')]}
      {isoBox(6.6, 7, 1.4, 1.6, 30, 0, teal)}
      {isoBox(6.8, 7.2, 1, 1.2, 6, 30, amber)}
      {tree(9, 6)}
      {cloud(120, 330, 1.1)}
      {cloud(540, 322, 1.2)}
    </>
  );
};

/** A neutral fallback for a game added without its own scene. */
const generic =
  (color: string, glyph: string): Scene =>
  (id) => (
    <>
      <defs>
        <radialGradient id={id('bg')} cx="0.7" cy="0.3" r="0.9">
          <stop offset="0" stopColor={color} />
          <stop offset="1" stopColor="#120f33" />
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${id('bg')})`} />
      {stars(97, 60, 360)}
      <text x="470" y="200" textAnchor="middle" dominantBaseline="central" fontSize="220" fontWeight={900} fill="#fff" opacity="0.25">
        {glyph}
      </text>
    </>
  );

const SCENES: Record<string, Scene> = {
  'misty-forest': mistyForest,
  'sky-cube-island': skyCubeIsland,
  'xiangqi-arena': xiangqiArena,
  driftfizz,
  'meow-express': meowExpress,
  'blossom-jam': blossomJam,
  'calorie-count': calorieCount,
  'infinity-web': infinityWeb,
  'tokyo-trip': tokyoTrip,
  'asset-generator': assetGenerator,
  afterburst,
  'pocket-factory': pocketFactory,
};

export function hasScene(gameId: string) {
  return gameId in SCENES;
}

interface Props {
  gameId: string;
  color: string;
  glyph: string;
  /** A real image (screenshot or illustration) to show instead of the drawn scene. */
  src?: string;
  className?: string;
}

export function Cover({ gameId, color, glyph, src, className }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  if (src) return <img className={className} src={src} alt="" loading="lazy" />;
  const scene = SCENES[gameId] ?? generic(color, glyph);
  return (
    <svg className={className} viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {scene((n) => `${uid}-${n}`)}
    </svg>
  );
}
