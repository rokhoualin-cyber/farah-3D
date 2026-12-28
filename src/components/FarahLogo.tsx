import React, { useId } from 'react';

interface FarahLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

/**
 * Jardin Majorelle — lantern-star F leaf mark.
 * A Marrakech lantern star frames a geometric "F" while Majorelle blue,
 * cactus leaf and terracotta petals glow against midnight indigo.
 */
export const FarahLogo: React.FC<FarahLogoProps> = ({
  size = 'md',
  showTagline = false,
}) => {
  const raw = useId().replace(/:/g, '');
  const bg = `farah-bg-${raw}`;
  const leaf = `farah-leaf-${raw}`;
  const amber = `farah-amber-${raw}`;
  const iconSize = size === 'sm' ? 34 : size === 'lg' ? 84 : 46;
  const titleClass =
    size === 'sm'
      ? 'text-lg tracking-wider'
      : size === 'lg'
        ? 'text-4xl md:text-5xl tracking-[0.14em]'
        : 'text-xl tracking-[0.12em]';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 128 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_6px_22px_rgba(242,160,61,0.38)]"
      >
        <defs>
          <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2643C9" />
            <stop offset="100%" stopColor="#0B1440" />
          </linearGradient>
          <linearGradient id={leaf} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4DB683" />
            <stop offset="100%" stopColor="#1E6B4F" />
          </linearGradient>
          <linearGradient id={amber} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFD98A" />
            <stop offset="100%" stopColor="#F2A03D" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="120" height="120" rx="28" fill={`url(#${bg})`} />
        <rect x="4" y="4" width="120" height="120" rx="28" stroke="#F2A03D" strokeWidth="3" opacity="0.9" />
        <path
          d="M64 10 L76 26 L94 22 L90 40 L106 52 L90 64 L106 76 L90 88 L94 106 L76 102 L64 118 L52 102 L34 106 L38 88 L22 76 L38 64 L22 52 L38 40 L34 22 L52 26 Z"
          fill="none"
          stroke="#F2C46B"
          strokeWidth="2"
          opacity="0.7"
        />
        <path d="M44 34 H86 V48 H60 V58 H82 V72 H60 V96 H44 Z" fill="#F6EBD8" />
        <path d="M84 36 C104 48 104 66 88 74 C92 60 92 48 84 36 Z" fill={`url(#${leaf})`} />
        <path d="M40 78 C28 92 34 104 46 110 C46 98 48 88 40 78 Z" fill={`url(#${leaf})`} opacity="0.92" />
        <circle cx="64" cy="30" r="6" fill={`url(#${amber})`} />
        <circle cx="30" cy="64" r="4" fill="#D9694A" />
        <circle cx="98" cy="64" r="4" fill="#D9694A" />
        <circle cx="64" cy="102" r="4" fill={`url(#${amber})`} />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold whitespace-nowrap farah-wordmark ${titleClass}`}
        >
          FARAH<span className="farah-wordmark-accent">3D</span>
        </span>
        {showTagline && (
          <span className="farah-tagline mt-2 text-[11px] font-semibold tracking-[0.3em] uppercase whitespace-nowrap">
            JARDIN MAJORELLE · PREMIUM IPTV
          </span>
        )}
      </div>
    </div>
  );
};
