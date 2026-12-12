interface BrandLogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
  compact?: boolean;
}

export default function BrandLogo({
  variant = 'dark',
  showTagline = true,
  compact = false,
}: BrandLogoProps) {
  const isLight = variant === 'light';

  return (
    <span className="inline-flex items-center gap-3 shrink-0">
      <svg
        width={compact ? 32 : 38}
        height={compact ? 32 : 38}
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="20"
          cy="20"
          r="18.5"
          stroke={isLight ? 'rgba(231,227,218,0.4)' : 'rgba(23,25,24,0.22)'}
          strokeWidth="1"
        />
        <path
          d="M7 25.5L15.2 14.5L21 21.8L25.5 16L33 25.5H7Z"
          stroke={isLight ? '#E7E3DA' : '#171918'}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 29.5C15.5 27.5 24.5 27.5 29.5 29.5"
          stroke="#1B7F4B"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="27.5" cy="11.5" r="2" fill="#9A8064" />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-base sm:text-lg font-semibold tracking-[0.06em] whitespace-nowrap ${
            isLight ? 'text-canvas' : 'text-ink'
          }`}
        >
          GALAXY WORLD TRAVELS
        </span>
        {showTagline && (
          <span
            className={`font-mono text-[9px] sm:text-[10px] tracking-[0.2em] uppercase mt-1 whitespace-nowrap ${
              isLight ? 'text-canvas/65' : 'text-muted'
            }`}
          >
            Dream, Explore &amp; Discover The World
          </span>
        )}
      </span>
    </span>
  );
}
