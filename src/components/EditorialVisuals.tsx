import React, { useState, useEffect } from 'react';
import { Settlement } from '../types';

interface BookCoverProps {
  title: string;
  authorName: string;
  year: number;
  variant: number;
  coverUrl?: string;
  className?: string;
  size?: 'grid' | 'detail';
}

const COVER_PALETTES = [
  { bg: '#111111', fg: '#FFFFFF', accent: '#F6C545', sub: 'rgba(255,255,255,0.65)' },
  { bg: '#F6C545', fg: '#111111', accent: '#111111', sub: 'rgba(17,17,17,0.72)' },
  { bg: '#F4F1EA', fg: '#111111', accent: '#F6C545', sub: 'rgba(17,17,17,0.62)' },
  { bg: '#1B1B1B', fg: '#F6C545', accent: '#FFFFFF', sub: 'rgba(255,255,255,0.68)' },
  { bg: '#FFFFFF', fg: '#111111', accent: '#F6C545', sub: 'rgba(17,17,17,0.6)' },
];

/**
 * Displays verified ISBN cover image when available, with automatic fallback
 * to an editorial modernist cover respecting the exact 1 : 1.75 vertical ratio.
 */
export const BookCover: React.FC<BookCoverProps> = ({
  title,
  authorName,
  year,
  variant,
  coverUrl,
  className = '',
  size = 'grid',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [coverUrl]);

  if (coverUrl && !imgFailed) {
    return (
      <div
        style={{ aspectRatio: '1 / 1.75' }}
        className={`relative overflow-hidden border border-[#111111]/15 dark:border-[#FFFFFF]/15 bg-[#F4F1EA] dark:bg-[#1B1B1B] select-none transition-transform duration-300 ${className}`}
      >
        <img
          src={coverUrl}
          alt={`Обкладинка книги «${title}» (${authorName})`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center"
        />
      </div>
    );
  }

  const palette = COVER_PALETTES[variant % COVER_PALETTES.length];
  const pattern = variant % 5;

  return (
    <div
      style={{
        aspectRatio: '1 / 1.75',
        backgroundColor: palette.bg,
        color: palette.fg,
      }}
      className={`relative overflow-hidden border border-[#111111]/15 dark:border-[#FFFFFF]/15 select-none flex flex-col justify-between transition-transform duration-300 ${
        size === 'detail' ? 'p-7 sm:p-8' : 'p-4'
      } ${className}`}
    >
      {/* Subtle spine crease */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/15 to-transparent"
        aria-hidden="true"
      />

      {/* Geometric editorial motif layer */}
      <svg
        viewBox="0 0 200 350"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-90"
        aria-hidden="true"
      >
        {pattern === 0 && (
          <>
            <circle cx="155" cy="245" r="78" fill={palette.accent} opacity="0.92" />
            <line x1="20" y1="295" x2="180" y2="295" stroke={palette.fg} strokeWidth="1" opacity="0.3" />
            <rect x="26" y="210" width="52" height="52" stroke={palette.fg} strokeWidth="1.2" fill="none" opacity="0.45" />
          </>
        )}
        {pattern === 1 && (
          <>
            <rect x="18" y="190" width="164" height="125" fill={palette.accent} opacity="0.1" />
            <path d="M20 310 L100 185 L180 310 Z" fill="none" stroke={palette.accent} strokeWidth="1.8" opacity="0.7" />
            <circle cx="100" cy="256" r="18" fill={palette.accent} />
          </>
        )}
        {pattern === 2 && (
          <>
            <rect x="0" y="218" width="200" height="84" fill={palette.accent} />
            <line x1="0" y1="218" x2="200" y2="218" stroke={palette.fg} strokeWidth="1" opacity="0.25" />
            <circle cx="100" cy="260" r="24" stroke={palette.fg} strokeWidth="1.5" fill="none" />
          </>
        )}
        {pattern === 3 && (
          <>
            <circle cx="100" cy="235" r="64" stroke={palette.accent} strokeWidth="1.4" fill="none" opacity="0.45" />
            <circle cx="100" cy="235" r="42" stroke={palette.fg} strokeWidth="1.2" fill="none" opacity="0.8" />
            <rect x="86" y="221" width="28" height="28" transform="rotate(45 100 235)" fill={palette.fg} />
          </>
        )}
        {pattern === 4 && (
          <>
            <rect x="24" y="195" width="152" height="118" fill={palette.accent} />
            <line x1="24" y1="195" x2="176" y2="313" stroke={palette.fg} strokeWidth="1.2" opacity="0.35" />
            <line x1="176" y1="195" x2="24" y2="313" stroke={palette.fg} strokeWidth="1.2" opacity="0.35" />
            <circle cx="100" cy="254" r="22" fill={palette.bg} />
          </>
        )}
      </svg>

      {/* Top author & year */}
      <div className="relative z-10 flex flex-col gap-1">
        <span
          style={{ color: palette.sub }}
          className={`font-sans tracking-wide leading-tight ${
            size === 'detail' ? 'text-sm font-medium' : 'text-[18px] font-medium'
          }`}
        >
          {authorName}
        </span>
        <div
          style={{ backgroundColor: palette.fg }}
          className="w-8 h-[1.5px] opacity-35"
        />
      </div>

      {/* Main title */}
      <div
        className={`relative z-10 my-auto pt-3 ${
          size === 'detail' ? 'pb-16' : 'pb-6'
        }`}
      >
        <h3
          className={`font-display font-bold leading-[1.08] tracking-tight break-words ${
            size === 'detail'
              ? title.length > 20
                ? 'text-2xl sm:text-3xl'
                : 'text-3xl sm:text-4xl'
              : title.length > 18
                ? 'text-[22px] sm:text-[24px]'
                : 'text-[24px] sm:text-[26px]'
          }`}
        >
          {title}
        </h3>
      </div>

      {/* Bottom publication index */}
      <div className="relative z-10 flex items-center justify-between pt-2">
        <span
          style={{ color: palette.sub }}
          className={`font-mono-num ${size === 'detail' ? 'text-xs' : 'text-[18px]'}`}
        >
          {year}
        </span>
        <span
          style={{
            backgroundColor: palette.fg === '#111111' ? '#111111' : '#FFFFFF',
          }}
          className="w-4 h-4 rounded-full opacity-20"
        />
      </div>
    </div>
  );
};

interface CityVisualProps {
  variant: Settlement['cityVisualVariant'];
  name: string;
  oblast: string;
  className?: string;
  aspect?: 'card' | 'wide' | 'detail';
  captionPosition?: 'bottom-left' | 'top-left';
}

/**
 * Architectural editorial line-art illustration tailored to each Ukrainian city.
 */
export const CityVisual: React.FC<CityVisualProps> = ({
  variant,
  name,
  oblast,
  className = '',
  aspect = 'card',
  captionPosition = 'bottom-left',
}) => {
  const aspectClass =
    aspect === 'wide'
      ? 'aspect-[16/9]'
      : aspect === 'detail'
        ? 'aspect-[1/1.25]'
        : 'aspect-[4/3]';

  const isDarkTone =
    variant === 'kharkiv' ||
    variant === 'lviv' ||
    variant === 'ostroh' ||
    variant === 'kaniv' ||
    variant === 'dnipro';

  const bg = isDarkTone ? '#111111' : '#F4F1EA';
  const fg = isDarkTone ? '#FFFFFF' : '#111111';
  const accent = '#F6C545';

  return (
    <div
      style={{ backgroundColor: bg, color: fg }}
      className={`relative overflow-hidden border border-[#111111]/12 dark:border-[#FFFFFF]/15 select-none ${aspectClass} ${className}`}
    >
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
        aria-hidden="true"
      >
        {/* Subtle horizon & sky geometry */}
        <circle cx="318" cy="76" r="42" fill={accent} opacity="0.95" />
        <line x1="0" y1="242" x2="400" y2="242" stroke={fg} strokeWidth="1.2" opacity="0.35" />

        {/* Architectural silhouettes by city */}
        {(variant === 'kyiv' || variant === 'kaniv' || variant === 'chernihiv') && (
          <g stroke={fg} strokeWidth="1.8" fill="none">
            <path d="M55 242V178C55 152 80 132 100 132C120 132 145 152 145 178V242" />
            <path d="M84 134C84 114 93 96 100 84C107 96 116 114 116 134" fill={accent} stroke={fg} />
            <path d="M168 242V148H232V242" />
            <path d="M180 148C180 112 192 84 200 66C208 84 220 112 220 148" fill={bg} />
            <line x1="200" y1="50" x2="200" y2="66" />
            <path d="M255 242C278 206 312 196 365 212V242" />
          </g>
        )}

        {(variant === 'kharkiv' || variant === 'dnipro') && (
          <g stroke={fg} strokeWidth="1.8" fill="none">
            {/* Constructivist Derzhprom / Slovo inspired geometry */}
            <rect x="64" y="132" width="52" height="110" />
            <rect x="132" y="92" width="68" height="150" />
            <rect x="216" y="118" width="54" height="124" />
            <rect x="116" y="148" width="16" height="10" fill={accent} stroke="none" />
            <rect x="200" y="148" width="16" height="10" fill={accent} stroke="none" />
            <line x1="146" y1="112" x2="186" y2="112" />
            <line x1="146" y1="130" x2="186" y2="130" />
            <line x1="146" y1="148" x2="186" y2="148" />
            <line x1="146" y1="166" x2="186" y2="166" />
            <rect x="286" y="182" width="62" height="60" />
          </g>
        )}

        {(variant === 'lviv' || variant === 'drohobych' || variant === 'ivano-frankivsk') && (
          <g stroke={fg} strokeWidth="1.8" fill="none">
            {/* Ratusha & gabled rooftops */}
            <polygon points="56,242 56,166 94,142 132,166 132,242" />
            <rect x="148" y="88" width="52" height="154" />
            <rect x="158" y="64" width="32" height="24" fill={accent} stroke={fg} />
            <circle cx="174" cy="116" r="10" />
            <path d="M218 242V172C218 148 240 132 262 132C284 132 306 148 306 172V242" />
            <path d="M238 242V196H286V242" />
          </g>
        )}

        {(variant === 'odesa' || variant === 'simferopol') && (
          <g stroke={fg} strokeWidth="1.8" fill="none">
            {/* Waves + classical colonnade arch */}
            <path d="M12 282Q52 272 92 282T172 282T252 282T332 282T392 282" opacity="0.35" />
            <path d="M90 242V162H290V242" />
            <path d="M125 242V188C125 162 156 146 190 146C224 146 255 162 255 188V242" fill={bg} />
            <line x1="108" y1="162" x2="108" y2="242" />
            <line x1="272" y1="162" x2="272" y2="242" />
            <polygon points="82,162 190,114 298,162" fill={accent} opacity="0.85" stroke={fg} />
          </g>
        )}

        {(variant === 'poltava' || variant === 'chernivtsi' || variant === 'vinnytsia' || variant === 'ostroh' || variant === 'lutsk' || variant === 'uzhhorod' || variant === 'default') && (
          <g stroke={fg} strokeWidth="1.8" fill="none">
            {/* Rotunda / academic colonnade & towers */}
            <path d="M72 242V172C72 132 130 108 190 108C250 108 308 132 308 172V242" />
            <line x1="94" y1="176" x2="286" y2="176" />
            <line x1="112" y1="176" x2="112" y2="242" />
            <line x1="152" y1="176" x2="152" y2="242" />
            <line x1="190" y1="176" x2="190" y2="242" />
            <line x1="228" y1="176" x2="228" y2="242" />
            <line x1="268" y1="176" x2="268" y2="242" />
            <rect x="172" y="84" width="36" height="24" fill={accent} stroke={fg} />
          </g>
        )}
      </svg>

      {/* Editorial caption stamp */}
      {captionPosition === 'top-left' ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 px-4 py-3 pr-14 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="block font-display font-bold text-[20px] leading-tight">
              {name}
            </span>
            <span className="block text-[14px] leading-snug tracking-wide opacity-75 font-sans mt-0.5">
              {oblast}
            </span>
          </div>
        </div>
      ) : (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 px-4 py-3">
            <span className="block font-display font-bold text-[20px] leading-tight">
              {name}
            </span>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[19.33%] px-4 flex items-center justify-between gap-2">
            <span className="block text-[14px] leading-[1.12] tracking-wide opacity-80 font-sans min-w-0">
              {oblast}
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#F6C545] shrink-0" />
          </div>
        </>
      )}
    </div>
  );
};
