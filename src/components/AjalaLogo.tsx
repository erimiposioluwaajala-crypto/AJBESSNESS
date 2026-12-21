interface AjalaLogoProps {
  className?: string;
  size?: number;
  variant?: 'dark' | 'light';
  showWordmark?: boolean;
}

export function AjalaLogo({
  className = '',
  size = 40,
  variant = 'dark',
  showWordmark = false,
}: AjalaLogoProps) {
  const idPrefix = variant === 'dark' ? 'afg-d' : 'afg-l';
  return (
    <span className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id={`${idPrefix}-gold`} x1="12" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F2D785" />
            <stop offset="48%" stopColor="#C9A24B" />
            <stop offset="100%" stopColor="#8F6A1D" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-emerald`} x1="8" y1="42" x2="54" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#084C3B" />
            <stop offset="50%" stopColor="#12A176" />
            <stop offset="100%" stopColor="#0B6E52" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-bg`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0E1E38" />
            <stop offset="100%" stopColor="#060D1A" />
          </linearGradient>
        </defs>

        {/* Shield / medallion base */}
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="14"
          fill={`url(#${idPrefix}-bg)`}
          stroke={`url(#${idPrefix}-gold)`}
          strokeWidth="1.5"
          strokeOpacity="0.55"
        />

        {/* Faceted gold crown above apex */}
        <path
          d="M24 14.5L26 9.5L29.5 12L32 7.5L34.5 12L38 9.5L40 14.5H24Z"
          fill={`url(#${idPrefix}-gold)`}
        />

        {/* Bold gold A monogram */}
        <path
          d="M32 16.5L14 52H22.2L32 30.8L41.8 52H50L32 16.5Z"
          fill={`url(#${idPrefix}-gold)`}
        />

        {/* Ascending 4-bar growth chart inside the A */}
        <rect x="25.5" y="42.5" width="2.6" height="6.5" rx="0.6" fill={`url(#${idPrefix}-gold)`} />
        <rect x="29.5" y="39.5" width="2.6" height="9.5" rx="0.6" fill={`url(#${idPrefix}-gold)`} />
        <rect x="33.5" y="36" width="2.6" height="13" rx="0.6" fill={`url(#${idPrefix}-gold)`} />

        {/* Emerald green ribbon swoosh curling across the A */}
        <path
          d="M11 43.5C17 36.2 26 35.5 34.5 33.8C40.5 32.6 46 28.8 49.5 23.5C47.5 30.2 41.8 35.6 34.2 37.8C26.5 40 18.2 39.2 11 43.5Z"
          fill={`url(#${idPrefix}-emerald)`}
        />
        <path
          d="M16 49.5C24 44.5 37 44 49 48.2C38.5 46.8 25.5 47.4 16 49.5Z"
          fill={`url(#${idPrefix}-emerald)`}
        />

        {/* Soaring gold growth arrow diagonally up-right */}
        <path
          d="M21 48.5L51.5 20.5L53.8 22.8L56.5 14L47.5 16.2L49.8 18.6L21 48.5Z"
          fill={`url(#${idPrefix}-gold)`}
          stroke="#060D1A"
          strokeWidth="0.6"
        />
      </svg>

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display text-sm sm:text-[15px] font-semibold tracking-[0.06em] whitespace-nowrap ${
              variant === 'light' ? 'text-white' : 'text-[#0B1628]'
            }`}
          >
            AJALA
          </span>
          <span
            className={`text-[9px] font-sans font-medium tracking-[0.18em] whitespace-nowrap mt-0.5 ${
              variant === 'light' ? 'text-[#DFBC6E]' : 'text-[#8F6A1D]'
            }`}
          >
            FINANCIAL GROUP
          </span>
        </span>
      )}
    </span>
  );
}
