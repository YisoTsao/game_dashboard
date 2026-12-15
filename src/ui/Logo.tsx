/** The hub's own logo: a little arcade cabinet. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="logo-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF7AA8" />
          <stop offset="1" stopColor="#E2345D" />
        </linearGradient>
        <linearGradient id="logo-screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4FD8FF" />
          <stop offset="1" stopColor="#9D8CFF" />
        </linearGradient>
      </defs>
      <path d="M14 6 H50 L54 14 V60 H10 V14 Z" fill="url(#logo-body)" />
      <rect x="14" y="8" width="36" height="7" rx="2" fill="#FFD36E" />
      <rect x="16" y="19" width="32" height="20" rx="3" fill="#1A1440" />
      <rect x="19" y="22" width="26" height="14" rx="2" fill="url(#logo-screen)" />
      <path d="M10 42 H54 L50 48 H14 Z" fill="#B8244A" />
      <circle cx="24" cy="44" r="3" fill="#FFD36E" />
      <circle cx="36" cy="44" r="2.4" fill="#4FD8FF" />
      <circle cx="43" cy="44" r="2.4" fill="#3DDC97" />
      <rect x="18" y="52" width="28" height="4" rx="2" fill="#B8244A" />
    </svg>
  );
}
