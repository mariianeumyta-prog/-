import React, { useMemo } from 'react';
import { SeasonId } from '../types';

interface SeasonalBackdropProps {
  season: SeasonId;
}

interface Particle {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  reverse: boolean;
}

export const SeasonalBackdrop: React.FC<SeasonalBackdropProps> = ({ season }) => {
  const particles = useMemo<Particle[]>(() => {
    const count = season === 'summer' ? 8 : 14;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: (i * 7.3 + (i % 3) * 4.1) % 98,
      size: season === 'winter' ? 6 + (i % 4) * 3 : season === 'autumn' ? 11 + (i % 3) * 4 : 8 + (i % 4) * 3,
      duration: 14 + (i % 5) * 4.5,
      delay: -(i * 2.1),
      reverse: i % 2 === 1,
    }));
  }, [season]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle seasonal atmospheric radial glow */}
      {season === 'winter' && (
        <div className="absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full bg-[#111111]/[0.03] dark:bg-[#FFFFFF]/[0.04] blur-3xl" />
      )}
      {season === 'spring' && (
        <div className="absolute -top-20 right-[15%] w-[440px] h-[440px] rounded-full bg-[#F6C545]/[0.10] dark:bg-[#F6C545]/[0.07] blur-3xl" />
      )}
      {season === 'summer' && (
        <div
          className="absolute -top-32 right-0 w-[560px] h-[560px] rounded-full bg-[#F6C545]/[0.14] dark:bg-[#F6C545]/[0.08] blur-3xl"
          style={{ animation: 'sunPulse 10s ease-in-out infinite' }}
        />
      )}
      {season === 'autumn' && (
        <div className="absolute top-[10%] -left-24 w-[460px] h-[460px] rounded-full bg-[#F6C545]/[0.11] dark:bg-[#F6C545]/[0.06] blur-3xl" />
      )}

      {/* Drifting minimal seasonal geometric glyphs */}
      {particles.map((p) => (
        <div
          key={`${season}-${p.id}`}
          className="seasonal-particle absolute top-0"
          style={{
            left: `${p.left}%`,
            animation: `${p.reverse ? 'seasonalDriftReverse' : 'seasonalDrift'} ${p.duration}s linear ${p.delay}s infinite`,
            willChange: 'transform, opacity',
          }}
        >
          {season === 'winter' && (
            <svg
              width={p.size}
              height={p.size}
              viewBox="0 0 24 24"
              fill="none"
              className="text-[#111111]/20 dark:text-[#FFFFFF]/20"
            >
              <path
                d="M12 2V22M2 12H22M4.9 4.9L19.1 19.1M19.1 4.9L4.9 19.1"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          )}
          {season === 'spring' && (
            <svg
              width={p.size}
              height={p.size}
              viewBox="0 0 20 20"
              fill="none"
              className="text-[#F6C545]/50 dark:text-[#F6C545]/35"
            >
              <path
                d="M10 2C13 5 15 8.5 15 12C15 15.2 12.8 18 10 18C7.2 18 5 15.2 5 12C5 8.5 7 5 10 2Z"
                fill="currentColor"
              />
            </svg>
          )}
          {season === 'summer' && (
            <span
              style={{ width: p.size * 0.55, height: p.size * 0.55 }}
              className="block rounded-full bg-[#F6C545]/40 dark:bg-[#F6C545]/30"
            />
          )}
          {season === 'autumn' && (
            <svg
              width={p.size}
              height={p.size}
              viewBox="0 0 24 24"
              fill="none"
              className="text-[#F6C545]/45 dark:text-[#F6C545]/30"
            >
              <path
                d="M12 2L14.5 7.5L20 6L17.5 11.5L22 14L15.5 15.5L13 21L12 16L11 21L8.5 15.5L2 14L6.5 11.5L4 6L9.5 7.5L12 2Z"
                fill="currentColor"
              />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
};
