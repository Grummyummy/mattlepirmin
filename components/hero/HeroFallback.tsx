/**
 * Static stand-in for the sculpture when WebGL is unavailable.
 * Pure SVG gradients — a chrome-like pebble with a glass sweep. No JS, no requests.
 */
export function HeroFallback({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 400 480" className={className} role="presentation">
      <defs>
        <radialGradient id="hf-chrome" cx="38%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.18" stopColor="#c9c9c4" />
          <stop offset="0.42" stopColor="#3a3a38" />
          <stop offset="0.62" stopColor="#d4d4cf" />
          <stop offset="0.8" stopColor="#1a1a19" />
          <stop offset="1" stopColor="#0b0b0b" />
        </radialGradient>
        <linearGradient id="hf-rim" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#b8f34a" stopOpacity="0.55" />
          <stop offset="0.35" stopColor="#b8f34a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hf-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0efea" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#f0efea" stopOpacity="0.05" />
          <stop offset="1" stopColor="#f0efea" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <path
        d="M205 40c78 6 140 84 132 178-6 70-22 104 6 164 22 47-36 82-118 78C123 456 52 404 60 300c5-62 38-84 30-150C82 82 132 34 205 40Z"
        fill="url(#hf-chrome)"
      />
      <path
        d="M205 40c78 6 140 84 132 178-6 70-22 104 6 164 22 47-36 82-118 78C123 456 52 404 60 300c5-62 38-84 30-150C82 82 132 34 205 40Z"
        fill="url(#hf-rim)"
      />
      <ellipse cx="200" cy="250" rx="215" ry="34" transform="rotate(-28 200 250)" fill="url(#hf-glass)" stroke="currentColor" strokeOpacity="0.25" />
    </svg>
  );
}
