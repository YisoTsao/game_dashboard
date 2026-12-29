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

/** 劈哩啪年 (repo and id still "afterburst"): a girl in a ring of fire, surrounded by Nian beasts. */
const afterburst: Scene = (id) => {
  const r = rand(29);
  const cx = 330;
  const cy = 188;
  const coats: [string, string][] = [
    ['#8d5cc4', '#f2dcff'],
    ['#d9772b', '#fff0cf'],
    ['#d95f8c', '#ffe3ec'],
  ];
  // The horde: a jittered grid with a clearing around the girl, drawn back to front.
  const beasts: ReactNode[] = [];
  for (let row = 0; row < 11; row++) {
    for (let col = 0; col < 17; col++) {
      const x = 44 + col * 38 + (row % 2) * 19 + (r() - 0.5) * 20;
      const y = 14 + row * 34 + (r() - 0.5) * 16;
      const coat = coats[Math.floor(r() * coats.length)];
      if (Math.hypot(x - cx, (y - cy) * 1.1) < 112 || r() < 0.16) continue;
      beasts.push(
        <g key={`${row}-${col}`} transform={`translate(${x} ${y}) scale(${0.85 + r() * 0.3})`}>
          <path d="M-13 -5 L-15 -17 L-5 -11 L0 -16 L5 -11 L15 -17 L13 -5 Q17 11 0 14 Q-17 11 -13 -5 Z" fill={coat[0]} stroke="#fff3dc" strokeWidth="2.5" />
          <ellipse cy="3" rx="9" ry="7" fill={coat[1]} />
          <path d="M-7 -2 L-2 1 M7 -2 L2 1" stroke="#2b1230" strokeWidth="2" strokeLinecap="round" />
          <circle cx="-4" cy="3" r="1.8" fill="#2b1230" />
          <circle cx="4" cy="3" r="1.8" fill="#2b1230" />
          <path d="M-3 7 L0 9 L3 7" stroke="#c2262e" strokeWidth="1.8" fill="none" />
        </g>,
      );
    }
  }
  const flames = Array.from({ length: 26 }, (_, i) => {
    const a = (i / 26) * 360;
    const len = 16 + r() * 18;
    return <path key={i} transform={`rotate(${a} ${cx} ${cy}) translate(${cx} ${cy - 76})`} d={`M-9 6 Q-6 ${-len * 0.5} 8 ${-len} Q5 ${-len * 0.3} 10 6 Z`} fill={i % 3 ? '#ff8a2b' : '#ffd04a'} />;
  });
  // The firecracker string trailing behind her.
  const crackers = Array.from({ length: 13 }, (_, i) => {
    const x = cx + 26 + i * 17;
    const y = cy + 62 + Math.sin(i * 0.6) * 16 + i * 4;
    return (
      <g key={i} transform={`translate(${x} ${y}) rotate(${i % 2 ? 28 : -28})`}>
        <rect x="-5" y="-10" width="10" height="20" rx="2" fill="#dc2b2f" />
        <path d="M-5 -6 H5 M-5 6 H5" stroke="#ffc53d" strokeWidth="2.5" />
      </g>
    );
  });
  const lantern = (x: number, y: number) => (
    <g transform={`translate(${x} ${y})`}>
      <circle r="46" fill={`url(#${id('glow')})`} />
      <line y1="-60" y2="-20" stroke="#ffc53d" strokeWidth="2" />
      <ellipse rx="21" ry="18" fill="#e5352f" />
      <path d="M-9 -17 Q-16 0 -9 17 M9 -17 Q16 0 9 17" stroke="#ff8a5a" strokeWidth="2" fill="none" />
      <rect x="-9" y="-21" width="18" height="5" fill="#ffc53d" />
      <rect x="-9" y="16" width="18" height="5" fill="#ffc53d" />
      <path d="M-4 21 V36 M0 21 V39 M4 21 V36" stroke="#ffc53d" strokeWidth="2" />
    </g>
  );
  return (
    <>
      <defs>
        <radialGradient id={id('floor')} cx="0.52" cy="0.52" r="0.7">
          <stop offset="0" stopColor="#2f8f8c" />
          <stop offset="0.6" stopColor="#1d5a68" />
          <stop offset="1" stopColor="#10313b" />
        </radialGradient>
        <radialGradient id={id('glow')}>
          <stop offset="0" stopColor="#ffdf8a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff7a2b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${id('floor')})`} />
      {/* Courtyard paving */}
      <g stroke="#0d3a46" strokeWidth="2" opacity="0.6">
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 45} x2="640" y2={i * 45} />
        ))}
        {Array.from({ length: 48 }, (_, i) => {
          const row = Math.floor(i / 6);
          const x = (i % 6) * 120 + (row % 2) * 60;
          return <line key={`v${i}`} x1={x} y1={row * 45} x2={x} y2={row * 45 + 45} />;
        })}
      </g>
      {beasts}
      <circle cx={cx} cy={cy} r="150" fill={`url(#${id('glow')})`} />
      <circle cx={cx} cy={cy} r="78" fill="#2f9c98" />
      {flames}
      <circle cx={cx} cy={cy} r="76" fill="none" stroke="#fff0b8" strokeWidth="5" />
      {crackers}
      {/* The girl: twin buns, red padded coat, a sparkler in her hand */}
      <g transform={`translate(${cx} ${cy})`}>
        <ellipse cy="50" rx="30" ry="8" fill="#0d3a46" opacity="0.45" />
        <g stroke="#fff3dc" strokeWidth="7" strokeLinejoin="round" fill="#fff3dc">
          <circle cx="-23" cy="-42" r="11" />
          <circle cx="23" cy="-42" r="11" />
          <circle cy="-22" r="27" />
          <path d="M-17 4 H17 L27 38 H-27 Z" />
        </g>
        <path d="M-10 36 V48 M10 36 V48" stroke="#3a1a24" strokeWidth="9" strokeLinecap="round" />
        <path d="M18 12 L38 -6" stroke="#dc2b2f" strokeWidth="10" strokeLinecap="round" />
        <path d="M-18 12 L-31 26" stroke="#dc2b2f" strokeWidth="10" strokeLinecap="round" />
        <path d="M-17 4 H17 L27 38 H-27 Z" fill="#dc2b2f" />
        <path d="M-25 33 H25 M0 6 V32" stroke="#ffc53d" strokeWidth="4" />
        <circle cx="-23" cy="-42" r="11" fill="#2a1420" />
        <circle cx="23" cy="-42" r="11" fill="#2a1420" />
        <circle cy="-22" r="27" fill="#2a1420" />
        <ellipse cy="-15" rx="21" ry="18" fill="#ffe6cf" />
        <path d="M-22 -20 Q0 -36 22 -20 Q12 -48 0 -48 Q-12 -48 -22 -20 Z" fill="#2a1420" />
        <path d="M-30 -34 H-16 M16 -34 H30" stroke="#dc2b2f" strokeWidth="5" strokeLinecap="round" />
        <circle cx="-8" cy="-14" r="3.2" fill="#2a1420" />
        <circle cx="8" cy="-14" r="3.2" fill="#2a1420" />
        <circle cx="-14" cy="-7" r="3.5" fill="#ff9a8a" />
        <circle cx="14" cy="-7" r="3.5" fill="#ff9a8a" />
        <path d="M-4 -6 Q0 -2 4 -6" stroke="#b5332f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <line x1="38" y1="-6" x2="50" y2="-30" stroke="#7a4a2c" strokeWidth="3" />
        <g stroke="#fff6c9" strokeWidth="3" strokeLinecap="round">
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return <line key={i} x1={50 + Math.cos(a) * 5} y1={-32 + Math.sin(a) * 5} x2={50 + Math.cos(a) * 16} y2={-32 + Math.sin(a) * 16} />;
          })}
        </g>
      </g>
      {/* Tiled eaves and a lantern, clear of the title at upper left */}
      <rect width="640" height="12" fill="#8f1d22" />
      {Array.from({ length: 33 }, (_, i) => (
        <circle key={i} cx={i * 20} cy="12" r="9" fill="#c9302c" stroke="#8f1d22" strokeWidth="2" />
      ))}
      {lantern(566, 74)}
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

/** Gearvale 齒輪谷: a town on flat ground, with workshops wall to wall and couriers on the street. */
const gearvale: Scene = (id) => {
  const pt = (c: number, r: number, z = 0) => ({ x: 320 + (c - r) * 26, y: 92 + (c + r) * 13 - z });
  const at = (c: number, r: number, z = 0) => `${pt(c, r, z).x} ${pt(c, r, z).y}`;
  const slab = (c: number, r: number, w: number, d: number, fill: string) => (
    <path d={`M${at(c, r)} L${at(c + w, r)} L${at(c + w, r + d)} L${at(c, r + d)} Z`} fill={fill} />
  );
  /** A gabled building whose ridge runs along the column axis; the front wall faces lower left. */
  const house = (c: number, r: number, w: number, d: number, h: number, rise: number, wall: [string, string, string], roof: [string, string]) => {
    const o = 0.18;
    const mid = r + d / 2;
    const top = h + rise;
    return (
      <>
        {isoBox(c, r, w, d, h, 0, wall)}
        <path d={`M${at(c + w, r, h)} L${at(c + w, mid, top)} L${at(c + w, r + d, h)} Z`} fill={wall[2]} />
        <path d={`M${at(c - o, r - o, h)} L${at(c + w + o, r - o, h)} L${at(c + w + o, mid, top)} L${at(c - o, mid, top)} Z`} fill={roof[1]} />
        <path d={`M${at(c - o, r + d + o, h - 3)} L${at(c + w + o, r + d + o, h - 3)} L${at(c + w + o, mid, top)} L${at(c - o, mid, top)} Z`} fill={roof[0]} />
        <g stroke={roof[1]} strokeWidth="1.5" opacity="0.7">
          {[0.25, 0.5, 0.75].map((t) => {
            const row = r + d + o - (d / 2 + o) * t;
            const z = h - 3 + (rise + 3) * t;
            return <path key={t} d={`M${at(c - o, row, z)} L${at(c + w + o, row, z)}`} />;
          })}
        </g>
      </>
    );
  };
  /** A window or door on the front (lower left) wall. */
  const pane = (c: number, r: number, w: number, z: number, h: number, fill: string) => (
    <path key={`${c}-${r}-${z}`} d={`M${at(c, r, z)} L${at(c + w, r, z)} L${at(c + w, r, z + h)} L${at(c, r, z + h)} Z`} fill={fill} />
  );
  const cog = (x: number, y: number, R: number, fill: string, hole: string) => (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={-R * 0.2} y={-R * 1.28} width={R * 0.4} height={R * 0.5} rx="1.5" fill={fill} transform={`rotate(${i * 45})`} />
      ))}
      <circle r={R} fill={fill} />
      <circle r={R * 0.45} fill={hole} />
    </g>
  );
  const tree = (c: number, r: number, leaf = '#3f9b52', light = '#64bd5e') => {
    const { x, y } = pt(c, r);
    return (
      <g key={`${c}-${r}`}>
        <ellipse cx={x + 9} cy={y + 1} rx="15" ry="5" fill="#2f6b3a" opacity="0.35" />
        <rect x={x - 2} y={y - 12} width="4" height="13" fill="#7a4a2c" />
        <circle cx={x} cy={y - 23} r="15" fill={leaf} />
        <circle cx={x - 4} cy={y - 28} r="9" fill={light} />
      </g>
    );
  };
  /** A courier on a bicycle with a crate behind the saddle. */
  const courier = (c: number, r: number, shirt: string) => {
    const { x, y } = pt(c, r);
    return (
      <g key={`b${c}`} transform={`translate(${x} ${y})`} strokeLinecap="round">
        <ellipse cy="1" rx="22" ry="5" fill="#5b4a3a" opacity="0.35" />
        <g fill="none" stroke="#1d3f42" strokeWidth="2.5">
          <circle cx="-12" cy="-7" r="8" />
          <circle cx="12" cy="-7" r="8" />
        </g>
        <path d="M-12 -7 L-4 -18 L8 -18 L12 -7 M-4 -18 L0 -7 L8 -18 L10 -23" stroke="#ee5548" strokeWidth="2.5" fill="none" />
        <rect x="-21" y="-27" width="13" height="11" fill="#d9a05a" stroke="#8a5a2c" strokeWidth="1.5" />
        <path d="M-3 -20 L1 -34 L9 -24" stroke={shirt} strokeWidth="6" fill="none" strokeLinejoin="round" />
        <circle cx="2" cy="-42" r="6" fill="#ffd9b5" />
        <path d="M-5 -43 Q2 -53 9 -43 Z" fill="#2f7f76" />
      </g>
    );
  };
  const r0 = rand(41);
  const ore = Array.from({ length: 26 }, (_, i) => {
    const { x, y } = pt(9.2 + r0() * 2.6, -1.4 + r0() * 3.4);
    return <path key={i} d={`M${x - 8} ${y + 4} L${x - 4} ${y - 5} L${x + 3} ${y - 6} L${x + 8} ${y + 4} Z`} fill={i % 3 ? '#7ea3dc' : '#5e7fb8'} />;
  });
  const brick: [string, string, string] = ['#c9694a', '#b2543a', '#8c3f2c'];
  const cream: [string, string, string] = ['#fff3d6', '#fbe6bd', '#dcc296'];
  const stack = (c: number, r: number, z: number, h: number) => (
    <>
      {isoBox(c, r, 0.6, 0.6, h, z, brick)}
      {isoBox(c - 0.08, r - 0.08, 0.76, 0.76, 5, z + h, ['#5a3a34', '#7d4b40', '#5f3831'])}
    </>
  );
  const puff = (c: number, r: number, z: number) => {
    const { x, y } = pt(c, r, z);
    return (
      <g fill="#fff" opacity="0.8">
        <circle cx={x} cy={y - 6} r="6" />
        <circle cx={x + 9} cy={y - 18} r="9" />
        <circle cx={x + 23} cy={y - 31} r="12" />
      </g>
    );
  };
  const sign = pt(7.1, 5.4, 45);
  return (
    <>
      <defs>
        <linearGradient id={id('grass')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7cc862" />
          <stop offset="1" stopColor="#a3dd76" />
        </linearGradient>
        <linearGradient id={id('water')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6fd0ea" />
          <stop offset="1" stopColor="#2f9bd6" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${id('grass')})`} />
      {/* River in the far corner */}
      <path d="M0 0 H250 Q200 44 120 66 Q50 88 0 142 Z" fill="#e8d6a0" />
      <path d="M0 0 H228 Q180 36 108 56 Q40 78 0 124 Z" fill={`url(#${id('water')})`} />
      <path d="M40 34 h34 M96 18 h28 M20 68 h26 M130 34 h22" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      {/* Ore field and streets */}
      <ellipse cx="596" cy="236" rx="82" ry="44" fill="#9aa88c" transform="translate(-20 -20)" />
      {ore}
      {slab(-8, 6.7, 32, 1.5, '#b08f66')}
      {slab(-8, 6.8, 32, 1.3, '#e2c493')}
      {slab(1.2, -8, 1.3, 14.8, '#e2c493')}
      {[tree(-1.5, 1.6), tree(0.2, -2), tree(4.6, -1.6, '#d97fa6', '#f5a9c6'), tree(7.2, -2.6), tree(-3.6, 5.2, '#d97fa6', '#f5a9c6')]}
      {/* Blue-roofed home across the lane */}
      {house(-2.4, 3.4, 2.6, 2.4, 26, 24, cream, ['#3f7fc4', '#2c5f9c'])}
      {[pane(-2, 5.8, 0.5, 8, 11, '#ffd98a'), pane(-1.2, 5.8, 0.6, 0, 17, '#8a5a2c'), pane(-0.4, 5.8, 0.4, 8, 11, '#ffd98a')]}
      {/* Brick foundry, sharing a wall with the bicycle workshop */}
      {stack(3.4, 2.6, 30, 62)}
      {house(2.9, 2.8, 2.9, 3.2, 38, 26, brick, ['#d9694a', '#a8482f'])}
      {stack(4.7, 2.9, 40, 44)}
      {puff(3.7, 2.9, 98)}
      {puff(5, 3.2, 90)}
      {[pane(3.2, 6, 0.6, 12, 14, '#ffb347'), pane(4.1, 6, 0.8, 0, 22, '#3a2a28'), pane(5.1, 6, 0.5, 12, 14, '#ffb347')]}
      {house(5.8, 2.8, 3.2, 3.2, 32, 32, cream, ['#ee6a55', '#c44a3b'])}
      {[pane(6.1, 6, 1.1, 5, 15, '#9fdcea'), pane(7.4, 6, 0.6, 0, 20, '#2f7f76'), pane(8.2, 6, 0.6, 5, 15, '#9fdcea')]}
      {/* Striped awning, then the cog on the roof */}
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M${at(5.9 + i * 0.38, 6, 27)} L${at(6.28 + i * 0.38, 6, 27)} L${at(6.28 + i * 0.38, 6.5, 21)} L${at(5.9 + i * 0.38, 6.5, 21)} Z`} fill={i % 2 ? '#fff' : '#ee5548'} />
      ))}
      {cog(sign.x, sign.y, 17, '#ffc53d', '#c44a3b')}
      {[courier(1.6, 7.5, '#f7b844'), courier(7.6, 7.5, '#4f8fd6')]}
      {[tree(-1, 10), tree(2.6, 9.6, '#d97fa6', '#f5a9c6'), tree(5.4, 9.4), tree(10.6, 5.2), tree(9.4, 9.4)]}
    </>
  );
};

/** 貓咪搜打撤 Neko Raid: 阿橘 leaps through the rats' fish market toward the balloon-lifted escape box. */
const nekoRaid: Scene = (id) => {
  const r = rand(53);
  const awning = (x: number, y: number, w: number, a: string, b: string) => {
    const n = Math.round(w / 16);
    return (
      <g key={x}>
        <rect x={x + 6} y={y} width={w - 12} height="72" fill="#1b4a5c" />
        <rect x={x + 6} y={y + 44} width={w - 12} height="28" fill="#8a5a3a" />
        <rect x={x + 6} y={y + 40} width={w - 12} height="8" fill="#cfeef2" />
        {Array.from({ length: Math.floor(w / 26) }, (_, i) => (
          <g key={i} transform={`translate(${x + 20 + i * 26} ${y + 37})`}>
            <ellipse rx="9" ry="4.5" fill={i % 2 ? '#f28c7a' : '#9fc6dd'} />
            <path d="M-8 0 L-14 -5 V5 Z" fill={i % 2 ? '#f28c7a' : '#9fc6dd'} />
            <circle cx="5" cy="-1" r="1.2" fill="#12313d" />
          </g>
        ))}
        {Array.from({ length: n }, (_, i) => (
          <path key={i} d={`M${x + (i * w) / n} ${y - 20} h${w / n} v24 a${w / n / 2} 7 0 0 1 ${-w / n} 0 Z`} fill={i % 2 ? b : a} />
        ))}
      </g>
    );
  };
  const crate = (x: number, y: number, s: number) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-24" y="-40" width="48" height="40" fill="#c48a52" stroke="#6e4326" strokeWidth="3" />
      <path d="M-24 -27 H24 M-24 -13 H24" stroke="#6e4326" strokeWidth="2.5" />
      <path d="M-20 -37 L20 -3" stroke="#8f5b34" strokeWidth="5" />
    </g>
  );
  /** A rat of the gang in a dark hoodie, facing left. */
  const rat = (x: number, y: number, s: number, hood: string, lid: boolean) => (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
      <ellipse cy="2" rx="30" ry="7" fill="#0b2a35" opacity="0.45" />
      <path d="M20 -12 Q48 -8 44 -34" stroke="#e2a3a0" strokeWidth="5" fill="none" />
      <path d="M-10 0 V-10 M11 0 V-10" stroke="#5c5666" strokeWidth="9" />
      <path d="M-20 -8 Q-24 -46 0 -46 Q24 -46 21 -8 Z" fill={hood} />
      <circle cx="-14" cy="-76" r="13" fill="#8d8799" />
      <circle cx="17" cy="-76" r="13" fill="#8d8799" />
      <circle cx="-14" cy="-76" r="7.5" fill="#e8b0ae" />
      <circle cx="17" cy="-76" r="7.5" fill="#e8b0ae" />
      <path d="M-34 -50 Q-20 -76 2 -76 Q25 -74 25 -54 Q22 -36 0 -37 Q-22 -38 -34 -50 Z" fill="#a49eb0" />
      <circle cx="-34" cy="-51" r="5" fill="#ef8f8f" />
      <path d="M-18 -66 L-7 -61 M12 -66 L2 -61" stroke="#2a2433" strokeWidth="4" />
      <circle cx="-11" cy="-56" r="4" fill="#2a2433" />
      <circle cx="5" cy="-56" r="4" fill="#2a2433" />
      <path d="M-26 -42 V-37 H-21 V-41" fill="#fff" />
      {lid ? (
        <>
          <ellipse cx="-31" cy="-24" rx="13" ry="25" fill="#c9d6dc" stroke="#62747e" strokeWidth="3" />
          <ellipse cx="-33" cy="-24" rx="7" ry="15" fill="none" stroke="#93a6b0" strokeWidth="2.5" />
          <circle cx="-38" cy="-24" r="4.5" fill="#3a4650" />
        </>
      ) : (
        <>
          <path d="M12 -30 L-20 -25" stroke={hood} strokeWidth="10" />
          <path d="M-20 -31 H-46 V-23 H-26 L-24 -15 H-17 Z" fill="#33404a" />
        </>
      )}
    </g>
  );
  const balloon = (x: number, y: number, fill: string) => (
    <g key={x}>
      <path d={`M${x} ${y + 24} Q${x + (548 - x) * 0.3} ${y + 58} 548 150`} stroke="#fff3dc" strokeWidth="1.8" fill="none" />
      <ellipse cx={x} cy={y} rx="20" ry="24" fill={fill} />
      <path d={`M${x - 5} ${y + 28} L${x} ${y + 22} L${x + 5} ${y + 28} Z`} fill={fill} />
      <ellipse cx={x - 7} cy={y - 9} rx="4" ry="7" fill="#fff" opacity="0.55" transform={`rotate(20 ${x - 7} ${y - 9})`} />
    </g>
  );
  const fur = '#f59a3c';
  const stripe = '#cf6a1f';
  return (
    <>
      <defs>
        <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d6d84" />
          <stop offset="1" stopColor="#6cc5c4" />
        </linearGradient>
        <linearGradient id={id('deck')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b8a92" />
          <stop offset="1" stopColor="#184a5b" />
        </linearGradient>
        <radialGradient id={id('exit')}>
          <stop offset="0" stopColor="#b8ff9a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#6be36a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('bulb')}>
          <stop offset="0" stopColor="#fff2b8" />
          <stop offset="0.3" stopColor="#ffd978" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffd978" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="200" fill={`url(#${id('sky')})`} />
      {/* Harbour behind the stalls */}
      <path d="M0 122 H640 V200 H0 Z" fill="#2b8298" />
      <path d="M60 122 V52 M60 60 L92 112 H60 M452 122 V38 M452 46 L418 112 H452" stroke="#174f62" strokeWidth="4" fill="#2f7f92" />
      {awning(-14, 104, 128, '#e5533d', '#fff3dc')}
      {awning(134, 104, 128, '#f2b63c', '#fff3dc')}
      {awning(282, 104, 128, '#e5533d', '#fff3dc')}
      <rect y="172" width="640" height="188" fill={`url(#${id('deck')})`} />
      {/* Wet deck planks and puddles */}
      <g stroke="#12404f" strokeWidth="2" opacity="0.55">
        {[190, 214, 244, 280, 322].map((y) => (
          <line key={y} x1="0" y1={y} x2="640" y2={y} />
        ))}
        {Array.from({ length: 22 }, (_, i) => {
          const rows = [172, 190, 214, 244, 280, 322, 360];
          const k = i % 6;
          const x = r() * 640;
          return <line key={`j${i}`} x1={x} y1={rows[k]} x2={x + (x - 320) * 0.06} y2={rows[k + 1]} />;
        })}
      </g>
      <ellipse cx="150" cy="300" rx="92" ry="15" fill="#7fd3d6" opacity="0.28" />
      <ellipse cx="452" cy="336" rx="70" ry="10" fill="#7fd3d6" opacity="0.28" />
      {/* String of bulbs */}
      <path d="M0 40 Q160 92 320 46 T640 40" stroke="#123846" strokeWidth="2.5" fill="none" />
      {[[40, 52], [100, 65], [160, 68], [220, 64], [280, 55], [380, 35], [440, 29]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y + 6} r="17" fill={`url(#${id('bulb')})`} />
          <circle cx={x} cy={y + 6} r="4.5" fill="#fff6d2" />
        </g>
      ))}
      {/* The way out: a cardboard box under balloons */}
      <ellipse cx="548" cy="206" rx="86" ry="26" fill={`url(#${id('exit')})`} />
      <ellipse cx="548" cy="206" rx="62" ry="17" fill="none" stroke="#c8ff9f" strokeWidth="3" strokeDasharray="10 7" />
      {[balloon(512, 62, '#ff6b5e'), balloon(586, 58, '#5ac8f0'), balloon(549, 40, '#ffd04a')]}
      <path d="M512 150 H584 V204 H512 Z" fill="#d9a566" />
      <path d="M512 150 L498 164 L502 170 L520 158 Z M584 150 L598 164 L594 170 L576 158 Z" fill="#ecc188" />
      <path d="M512 150 H584 V159 H512 Z" fill="#8a5b30" />
      <path d="M541 172 h14 v10 h8 l-15 15 l-15 -15 h8 Z" fill="#8a5b30" transform="rotate(180 548 184)" />
      {crate(34, 250, 0.95)}
      {crate(84, 258, 0.8)}
      {rat(494, 284, 0.78, '#3a5c7a', false)}
      {rat(588, 332, 1.05, '#6a3b52', true)}
      {/* Muzzle flash and shots from the cat's tin-can pistol */}
      <g transform="translate(424 204)">
        <path d="M0 0 L14 -20 L20 -7 L40 -11 L27 2 L42 12 L21 10 L16 24 Z" fill="#ffd04a" />
        <path d="M4 1 L14 -9 L18 -2 L28 -3 L20 3 L26 9 L16 7 L12 13 Z" fill="#fff8dc" />
      </g>
      <path d="M474 201 H496 M506 199 H522" stroke="#fff1a8" strokeWidth="5" strokeLinecap="round" />
      {/* 阿橘 in mid-pounce, fish backpack on */}
      <ellipse cx="312" cy="328" rx="78" ry="12" fill="#0b2a35" opacity="0.45" />
      <path d="M150 262 Q196 262 226 246 M138 236 Q182 242 214 228 M168 288 Q210 284 240 266" stroke="#e8fbff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.6" />
      <g transform="translate(312 222) rotate(-8)" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-60 24 Q-108 26 -104 -14 Q-102 -32 -88 -34" stroke="#7a3510" strokeWidth="20" fill="none" />
        <path d="M-60 24 Q-108 26 -104 -14 Q-102 -32 -88 -34" stroke={fur} strokeWidth="14" fill="none" />
        <path d="M-98 6 L-109 10 M-96 -10 L-111 -10" stroke={stripe} strokeWidth="5" />
        <path d="M-46 34 L-76 58 M-22 42 L-40 74" stroke="#7a3510" strokeWidth="24" />
        <path d="M-46 34 L-76 58 M-22 42 L-40 74" stroke={fur} strokeWidth="18" />
        <path d="M-73 56 L-78 60 M-38 71 L-41 76" stroke="#fff3dc" strokeWidth="17" />
        <ellipse cx="-20" cy="22" rx="54" ry="34" fill={fur} stroke="#7a3510" strokeWidth="3.5" />
        <path d="M-10 53 Q24 52 32 32 Q10 34 -10 53 Z" fill="#fff3dc" />
        <path d="M-68 14 L-56 20 M-66 32 L-54 32" stroke={stripe} strokeWidth="6" />
        {/* Fish backpack */}
        <path d="M-52 -26 L-76 -52 L-50 -50 L-40 -68 L-28 -40 Z" fill="#3f8fc4" stroke="#1d4a6e" strokeWidth="3" />
        <path d="M-56 -10 Q-48 -46 -14 -42 Q8 -36 4 -4 Q-24 12 -56 -10 Z" fill="#5fb4e4" stroke="#1d4a6e" strokeWidth="3.5" />
        <path d="M-40 -16 q6 -8 12 0 M-26 -16 q6 -8 12 0 M-33 -26 q6 -8 12 0" stroke="#1d4a6e" strokeWidth="2.5" fill="none" />
        <path d="M0 -20 Q16 6 0 40" stroke="#b5402f" strokeWidth="7" fill="none" />
        {/* Arms and pistol */}
        <path d="M18 34 L78 22" stroke="#7a3510" strokeWidth="22" />
        <path d="M18 34 L78 22" stroke={fur} strokeWidth="16" />
        <rect x="76" y="-3" width="36" height="17" rx="3" fill="#d8e2e6" stroke="#4b5a63" strokeWidth="3" />
        <path d="M88 -3 V14 M100 -3 V14" stroke="#e5533d" strokeWidth="5" />
        <path d="M80 14 L76 32 H88 L92 14 Z" fill="#6e4326" stroke="#3f2616" strokeWidth="2.5" />
        <circle cx="82" cy="22" r="10" fill="#fff3dc" stroke="#7a3510" strokeWidth="3" />
        {/* Head */}
        <path d="M2 -44 L0 -84 L30 -62 Z M52 -62 L80 -80 L78 -42 Z" fill={fur} stroke="#7a3510" strokeWidth="3.5" />
        <path d="M8 -54 L7 -72 L22 -61 Z M60 -60 L73 -69 L72 -50 Z" fill="#ffb7a0" />
        <ellipse cx="40" cy="-26" rx="46" ry="40" fill={fur} stroke="#7a3510" strokeWidth="3.5" />
        <path d="M30 -64 V-50 M42 -65 V-48 M54 -64 V-51 M-4 -28 L8 -25 M-2 -14 L9 -14" stroke={stripe} strokeWidth="6" />
        <ellipse cx="52" cy="-8" rx="23" ry="15" fill="#fff3dc" />
        <ellipse cx="31" cy="-27" rx="9" ry="11" fill="#fff" />
        <ellipse cx="66" cy="-28" rx="8" ry="11" fill="#fff" />
        <ellipse cx="34" cy="-26" rx="6" ry="8.5" fill="#2a1a12" />
        <ellipse cx="68" cy="-27" rx="5.5" ry="8.5" fill="#2a1a12" />
        <circle cx="36" cy="-30" r="2.5" fill="#fff" />
        <circle cx="70" cy="-31" r="2.5" fill="#fff" />
        <path d="M20 -42 L38 -38 M76 -41 L61 -38" stroke="#7a3510" strokeWidth="4.5" />
        <path d="M47 -17 H57 L52 -11 Z" fill="#e8647a" />
        <path d="M42 -6 Q47 0 52 -6 Q57 0 62 -6 Q60 8 52 8 Q44 8 42 -6 Z" fill="#8f2f35" />
      </g>
    </>
  );
};

/** 爆燈擂台 Critter Burst: fire cat against flash fox under the five element lanterns. */
const critterBurst: Scene = (id) => {
  const r = rand(67);
  const ink = '#1c1030';
  /** Fire, light, qi, flash, volt. */
  const elements = ['#ff7a2b', '#ffe27a', '#5fe0b0', '#ff3f86', '#5ab8ff'];
  const lantern = (x: number, y: number, s: number, color: string) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r="58" fill={`url(#${id(`lamp${color.slice(1)}`)})`} />
      <line y1={-y / s - 4} y2="-20" stroke={ink} strokeWidth="3" />
      <ellipse rx="22" ry="19" fill={color} stroke={ink} strokeWidth="3" />
      <path d="M-9 -18 Q-16 0 -9 18 M9 -18 Q16 0 9 18" stroke={ink} strokeWidth="1.8" fill="none" opacity="0.45" />
      <ellipse cx="-3" cy="-2" rx="9" ry="10" fill="#fff" opacity="0.5" />
      <path d="M-10 -21 H10 M-10 20 H10" stroke={ink} strokeWidth="6" />
      <path d="M-5 24 V34 M0 24 V38 M5 24 V34" stroke={color} strokeWidth="2" />
    </g>
  );
  const roof = (y: number, w: number) => (
    <path key={`r${y}`} d={`M${330 - w} ${y} Q${330 - w * 0.6} ${y - 5} ${330 - w * 0.52} ${y - 26} H${330 + w * 0.52} Q${330 + w * 0.6} ${y - 5} ${330 + w} ${y} Z`} fill="#1d1138" stroke="#b0527a" strokeWidth="2" />
  );
  const windows = (y: number, n: number, h: number) =>
    Array.from({ length: n }, (_, i) => <rect key={`${y}-${i}`} x={330 - n * 13 + i * 26 + 5} y={y} width="16" height={h} fill="#ffc777" opacity={i % 3 === 1 ? 0.95 : 0.7} />);
  const flame = (x: number, y: number, s: number, rot: number, key: string) => (
    <g key={key} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 12 Q-15 2 -7 -13 Q-5 -6 -1 -9 Q-3 -23 9 -32 Q6 -19 13 -9 Q19 6 0 12 Z" fill="#ff5a1f" />
      <path d="M1 9 Q-8 3 -3 -6 Q0 -3 2 -7 Q3 -14 7 -18 Q7 -9 10 -4 Q12 6 1 9 Z" fill="#ffd04a" />
    </g>
  );
  return (
    <>
      <defs>
        <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#160d33" />
          <stop offset="0.7" stopColor="#43256b" />
          <stop offset="1" stopColor="#7a3a78" />
        </linearGradient>
        <linearGradient id={id('floor')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#56407f" />
          <stop offset="1" stopColor="#221440" />
        </linearGradient>
        {elements.map((color) => (
          <radialGradient key={color} id={id(`lamp${color.slice(1)}`)}>
            <stop offset="0.2" stopColor={color} stopOpacity="0.6" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
        ))}
        <radialGradient id={id('hit')}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.3" stopColor="#ffe9a0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff7a3a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('moon')}>
          <stop offset="0.6" stopColor="#8f6fd8" stopOpacity="0.55" />
          <stop offset="1" stopColor="#8f6fd8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${id('sky')})`} />
      {stars(61, 50, 150)}
      <circle cx="500" cy="82" r="84" fill={`url(#${id('moon')})`} />
      <circle cx="500" cy="82" r="48" fill="#fff4dc" />
      <circle cx="484" cy="68" r="9" fill="#e6d3cf" />
      <circle cx="514" cy="94" r="12" fill="#e6d3cf" />
      <path d="M0 214 L70 150 L132 190 L206 138 L290 210 L420 160 L500 196 L584 146 L640 184 V260 H0 Z" fill="#34205a" />
      {/* Pagoda */}
      <path d="M268 60 H392 V240 H268 Z" fill="#2a194c" />
      <path d="M250 124 H410 V240 H250 Z" fill="#2f1c55" />
      {windows(36, 4, 22)}
      {windows(94, 5, 24)}
      {windows(158, 6, 28)}
      {[roof(88, 104), roof(150, 128)]}
      <path d="M290 32 H370 L330 0 Z" fill="#1d1138" />
      {/* Stone rail and arena floor */}
      <rect y="226" width="640" height="30" fill="#3a2862" />
      <path d="M0 226 H640" stroke="#7d64b0" strokeWidth="5" />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <rect x={18 + i * 86} y="212" width="22" height="46" fill="#4b377b" />
          <ellipse cx={29 + i * 86} cy="208" rx="15" ry="11" fill="#6b549f" />
        </g>
      ))}
      <rect y="254" width="640" height="106" fill={`url(#${id('floor')})`} />
      <g stroke="#1f1240" strokeWidth="2" opacity="0.7">
        <path d="M0 276 H640 M0 310 H640" />
        {Array.from({ length: 11 }, (_, i) => (
          <line key={i} x1={320 + (i - 5) * 80} y1="254" x2={320 + (i - 5) * 150} y2="360" />
        ))}
      </g>
      {[lantern(196, 92, 0.8, elements[0]), lantern(262, 62, 0.72, elements[1]), lantern(330, 100, 0.8, elements[2]), lantern(402, 58, 0.72, elements[3]), lantern(592, 112, 0.85, elements[4])]}
      {/* Fire trail behind the cat's punch */}
      {Array.from({ length: 9 }, (_, i) => flame(150 + i * 17, 292 - i * 7 + (r() - 0.5) * 22, 0.5 + r() * 0.45, 40 + r() * 40, `t${i}`))}
      <ellipse cx="252" cy="330" rx="66" ry="10" fill="#120a28" opacity="0.6" />
      <ellipse cx="478" cy="330" rx="66" ry="10" fill="#120a28" opacity="0.6" />
      {/* Fire cat, lunging right */}
      <g transform="translate(250 262)" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-32 22 Q-76 30 -74 -14 Q-72 -28 -62 -30" stroke={ink} strokeWidth="19" fill="none" />
        <path d="M-32 22 Q-76 30 -74 -14 Q-72 -28 -62 -30" stroke="#f5872e" strokeWidth="12" fill="none" />
        <path d="M-16 26 L-46 58 M14 26 L38 60" stroke={ink} strokeWidth="28" />
        <path d="M-16 26 L-46 58 M14 26 L38 60" stroke="#2f2350" strokeWidth="21" />
        <path d="M-50 62 H-34 M34 62 H52" stroke={ink} strokeWidth="19" />
        <path d="M-50 62 H-34 M34 62 H52" stroke="#fff0d8" strokeWidth="12" />
        <path d="M-28 -18 Q0 -34 28 -14 L22 34 H-26 Z" fill="#f5872e" stroke={ink} strokeWidth="4" />
        <path d="M-27 20 H24 L23 32 H-27 Z" fill="#e0352f" stroke={ink} strokeWidth="3" />
        <path d="M-24 28 L-44 44 M-22 30 L-32 54" stroke="#e0352f" strokeWidth="8" />
        <path d="M-20 -2 L-46 12" stroke={ink} strokeWidth="23" />
        <path d="M-20 -2 L-46 12" stroke="#f5872e" strokeWidth="16" />
        <path d="M18 -4 L76 -16" stroke={ink} strokeWidth="24" />
        <path d="M18 -4 L76 -16" stroke="#f5872e" strokeWidth="17" />
        <path d="M-36 -58 L-42 -98 L-10 -78 Z M12 -80 L38 -100 L40 -58 Z" fill="#f5872e" stroke={ink} strokeWidth="4" />
        <path d="M-31 -68 L-34 -85 L-18 -75 Z M20 -77 L32 -87 L33 -67 Z" fill="#ffb08a" />
        <ellipse cy="-48" rx="45" ry="38" fill="#f5872e" stroke={ink} strokeWidth="4" />
        <path d="M-10 -84 V-70 M2 -85 V-68 M14 -84 V-71 M-43 -48 L-30 -46 M-41 -35 L-29 -36" stroke="#b9501a" strokeWidth="6" />
        <ellipse cx="17" cy="-32" rx="23" ry="17" fill="#fff0d8" />
        <path d="M-15 -60 Q-2 -62 3 -48 Q-6 -42 -15 -48 Z M36 -60 Q24 -61 20 -48 Q28 -42 36 -48 Z" fill="#ffe45c" stroke={ink} strokeWidth="2.5" />
        <circle cx="-3" cy="-51" r="4" fill={ink} />
        <circle cx="27" cy="-51" r="4" fill={ink} />
        <path d="M-20 -66 L4 -56 M40 -66 L20 -56" stroke={ink} strokeWidth="6" />
        <path d="M11 -41 H21 L16 -35 Z" fill={ink} />
        <path d="M5 -30 Q16 -26 29 -31 Q26 -16 16 -16 Q7 -16 5 -30 Z" fill="#a3202c" stroke={ink} strokeWidth="2.5" />
        <path d="M8 -29 L11 -23 L14 -28 M20 -28 L23 -23 L26 -30" fill="#fff" />
      </g>
      {/* Flash fox, guarding with a glowing blade */}
      <g transform="translate(480 262) scale(-1 1)" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-26 24 Q-82 34 -84 -20 Q-80 -52 -62 -48 Q-48 -16 -26 6 Z" fill="#3a3560" stroke={ink} strokeWidth="4" />
        <path d="M-84 -20 Q-80 -52 -62 -48 Q-56 -34 -50 -24 Q-68 -10 -84 -20 Z" fill="#f4efff" stroke={ink} strokeWidth="3" />
        <path d="M-14 26 L-36 58 M14 26 L34 60" stroke={ink} strokeWidth="27" />
        <path d="M-14 26 L-36 58 M14 26 L34 60" stroke="#3a3560" strokeWidth="20" />
        <path d="M-42 62 H-28 M30 62 H46" stroke={ink} strokeWidth="18" />
        <path d="M-42 62 H-28 M30 62 H46" stroke="#24203f" strokeWidth="11" />
        <path d="M-26 -18 Q0 -32 26 -14 L22 34 H-24 Z" fill="#3a3560" stroke={ink} strokeWidth="4" />
        <path d="M-25 18 H23 L22 29 H-25 Z" fill="#ff3f86" stroke={ink} strokeWidth="3" />
        <path d="M44 -78 L74 34" stroke="#ff3f86" strokeWidth="15" opacity="0.45" />
        <path d="M44 -78 L74 34" stroke="#ffd3e4" strokeWidth="6" />
        <path d="M16 0 L64 6" stroke={ink} strokeWidth="23" />
        <path d="M16 0 L64 6" stroke="#3a3560" strokeWidth="16" />
        <circle cx="67" cy="7" r="11" fill="#24203f" stroke={ink} strokeWidth="3" />
        <path d="M-34 -56 L-48 -112 L-8 -80 Z M8 -82 L36 -114 L38 -58 Z" fill="#3a3560" stroke={ink} strokeWidth="4" />
        <path d="M-31 -68 L-39 -95 L-17 -78 Z M18 -80 L32 -96 L32 -70 Z" fill="#ff3f86" />
        <path d="M-42 -54 Q-38 -84 0 -84 Q36 -84 40 -54 Q56 -40 60 -34 Q44 -14 8 -14 Q-38 -14 -42 -54 Z" fill="#3a3560" stroke={ink} strokeWidth="4" />
        <path d="M60 -34 Q44 -14 8 -14 Q2 -28 18 -34 Q40 -40 60 -34 Z" fill="#f4efff" stroke={ink} strokeWidth="2.5" />
        <circle cx="59" cy="-35" r="5" fill={ink} />
        <path d="M-14 -58 Q0 -60 6 -46 Q-4 -40 -14 -46 Z M38 -58 Q26 -58 22 -46 Q30 -41 38 -47 Z" fill="#ff7fb0" stroke={ink} strokeWidth="2.5" />
        <circle cx="-2" cy="-49" r="3.5" fill={ink} />
        <circle cx="30" cy="-49" r="3.5" fill={ink} />
        <path d="M-19 -65 L6 -54 M42 -64 L22 -54" stroke={ink} strokeWidth="6" />
        <path d="M-34 -42 L-22 -40 M-32 -32 L-21 -33" stroke="#ff3f86" strokeWidth="4" />
        <path d="M24 -24 Q32 -20 40 -25" stroke={ink} strokeWidth="3" fill="none" />
      </g>
      {/* The clash */}
      <g transform="translate(366 242)">
        <circle r="78" fill={`url(#${id('hit')})`} />
        {Array.from({ length: 14 }, (_, i) => {
          const len = 44 + r() * 46;
          return <path key={i} transform={`rotate(${i * 25.7 + r() * 10})`} d={`M-4 -16 L0 ${-len} L4 -16 Z`} fill={i % 2 ? '#ff5fa0' : '#ffb03a'} />;
        })}
        <path d="M0 -34 L8 -12 L30 -20 L16 0 L34 14 L10 12 L4 34 L-6 13 L-28 22 L-15 2 L-32 -12 L-9 -11 Z" fill="#fff8dc" stroke="#ffd04a" strokeWidth="3" />
      </g>
      {[flame(336, 266, 1.05, -28, 'f1'), flame(328, 226, 0.95, -62, 'f2'), flame(350, 210, 0.75, -10, 'f3')]}
      {Array.from({ length: 26 }, (_, i) => (
        <circle key={i} cx={326 + r() * 80} cy={130 + r() * 190} r={1 + r() * 2.2} fill={i % 2 ? '#ffd04a' : '#ff8fbd'} />
      ))}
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
  gearvale,
  'neko-raid': nekoRaid,
  'critter-burst': critterBurst,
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
