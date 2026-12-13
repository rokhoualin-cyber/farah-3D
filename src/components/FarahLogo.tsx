import React from 'react';

interface FarahLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const FarahLogo: React.FC<FarahLogoProps> = ({
  size = 'md',
  showTagline = false,
}) => {
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 68 : 40;
  const titleClass =
    size === 'sm'
      ? 'text-lg tracking-wider'
      : size === 'lg'
        ? 'text-4xl md:text-5xl tracking-[0.16em]'
        : 'text-xl tracking-[0.12em]';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_4px_16px_rgba(124,58,237,0.45)]"
      >
        <defs>
          <linearGradient id="farahGold" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#926C15" />
          </linearGradient>
          <linearGradient id="farahVioletEmerald" x1="8" y1="54" x2="56" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6D28D9" />
            <stop offset="55%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="56" height="56" rx="14" fill="#0B0B14" stroke="url(#farahGold)" strokeWidth="2" />
        <path
          d="M18 16L48 32L18 48V16Z"
          fill="url(#farahVioletEmerald)"
          fillOpacity="0.9"
        />
        <path
          d="M22 21L43 32L22 43V21Z"
          stroke="url(#farahGold)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M14 26V38"
          stroke="#10B981"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold whitespace-nowrap bg-gradient-to-r from-amber-200 via-amber-400 to-amber-100 bg-clip-text text-transparent ${titleClass}`}
        >
          FARAH<span className="text-emerald-400">3D</span>
        </span>
        {showTagline && (
          <span className="mt-1.5 text-[11px] font-medium tracking-[0.26em] text-violet-200/80 uppercase whitespace-nowrap">
            PREMIUM IPTV • SMART ENTERTAINMENT
          </span>
        )}
      </div>
    </div>
  );
};
