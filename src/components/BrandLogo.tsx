import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const BrandMark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Outer compass ring */}
    <circle
      cx="18"
      cy="18"
      r="15.25"
      className="stroke-current"
      strokeWidth="1.75"
    />
    {/* Subtle cardinal tick marks */}
    <path
      d="M18 4.8V7.4M18 28.6V31.2M4.8 18H7.4M28.6 18H31.2"
      className="stroke-current"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* Compass needles rotated 45° between cardinal directions */}
    <g transform="rotate(45 18 18)">
      {/* North pointer (brand yellow) */}
      <path
        d="M18 7.5L22.2 18H13.8L18 7.5Z"
        fill="#F6C545"
      />
      {/* South pointer (ink currentColor) */}
      <path
        d="M18 28.5L22.2 18H13.8L18 28.5Z"
        className="stroke-current"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Center pivot pin */}
      <circle cx="18" cy="18" r="2.1" className="fill-current" />
    </g>
  </svg>
);

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
}) => {
  const iconSize = size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-9 h-9' : 'w-7 h-7';
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <BrandMark className={`${iconSize} shrink-0`} />
      {showText && (
        <span
          className={`font-display font-bold tracking-tight whitespace-nowrap shrink-0 ${textSize}`}
        >
          ЛітКрай
        </span>
      )}
    </span>
  );
};

/**
 * Subtle anti-crop screenshot watermark placed across the viewport.
 * Pointer-events disabled and low opacity so reading legibility stays crisp.
 */
export const SiteWatermark: React.FC = () => {
  const stamps = [
    { top: '14%', left: '7%' },
    { top: '28%', left: '76%' },
    { top: '52%', left: '16%' },
    { top: '67%', left: '68%' },
    { top: '86%', left: '34%' },
  ];

  return (
    <div
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none"
      aria-hidden="true"
    >
      {stamps.map((pos, idx) => (
        <div
          key={idx}
          style={{ top: pos.top, left: pos.left }}
          className="absolute -rotate-12 opacity-[0.045] dark:opacity-[0.055] flex items-center gap-2 text-[#111111] dark:text-[#FFFFFF]"
        >
          <BrandMark className="w-5 h-5" />
          <span className="font-display font-bold text-sm tracking-wide whitespace-nowrap">
            ЛітКрай
          </span>
        </div>
      ))}
    </div>
  );
};
