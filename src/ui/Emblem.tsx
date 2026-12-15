import { useId } from 'react';

interface Props {
  color: string;
  glyph: string;
  size?: number;
  className?: string;
}

/**
 * A game's emblem: a cut gem in the game's colour with one character on it.
 * Drawn in SVG so it stays sharp at any size and needs no image files.
 */
export function Emblem({ color, glyph, size = 56, className }: Props) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      style={{ filter: `drop-shadow(0 4px 14px ${color}66)` }}
    >
      <defs>
        <linearGradient id={`g-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="0.35" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`s-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Outer cut */}
      <path d="M32 3 L57 17 L57 47 L32 61 L7 47 L7 17 Z" fill={`url(#g-${id})`} stroke="#fff" strokeOpacity="0.55" strokeWidth="1.5" />
      {/* Facets */}
      <path d="M32 3 L57 17 L32 24 L7 17 Z" fill={`url(#s-${id})`} />
      <path d="M7 47 L32 40 L57 47 L32 61 Z" fill="#000" fillOpacity="0.18" />
      <path d="M32 24 L32 40 M7 17 L32 24 L57 17 M7 47 L32 40 L57 47" stroke="#fff" strokeOpacity="0.25" strokeWidth="1" fill="none" />
      <text
        x="32"
        y="33"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={glyph.length > 1 ? 15 : 22}
        fontWeight={900}
        fill="#fff"
        style={{ paintOrder: 'stroke', stroke: 'rgba(11,10,31,0.55)', strokeWidth: 3 }}
      >
        {glyph}
      </text>
    </svg>
  );
}

/** The hub's own logo: a small gem with a play mark. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4DE1FF" />
          <stop offset="0.5" stopColor="#9D8CFF" />
          <stop offset="1" stopColor="#FF6AD5" />
        </linearGradient>
      </defs>
      <path d="M32 3 L57 17 L57 47 L32 61 L7 47 L7 17 Z" fill="url(#logo-g)" />
      <path d="M32 3 L57 17 L32 24 L7 17 Z" fill="#fff" fillOpacity="0.35" />
      <path d="M26 22 L44 32 L26 42 Z" fill="#fff" />
    </svg>
  );
}
