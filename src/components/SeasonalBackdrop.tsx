import React, { useMemo } from 'react';
import { SeasonId } from '../types';

interface SeasonalBackdropProps {
  season: SeasonId;
}

interface Particle {
  id: number;
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
  breezeDuration: number;
  breezeDelay: number;
  animationName: string;
  shape: number;
  rotate: number;
}

/**
 * Generates mathematically symmetric radial multi-ray snowflakes (6, 8, or 12 rays).
 */
const SnowflakeSvg: React.FC<{ variant: number; size: number; rotate: number }> = ({
  variant,
  size,
  rotate,
}) => {
  const cx = 16;
  const cy = 16;

  const makeAngles = (count: number, offset = 0) =>
    Array.from({ length: count }, (_, idx) => ((idx * 360) / count + offset) * (Math.PI / 180));

  const rayPoint = (angle: number, r: number) => ({
    x: Number((cx + Math.cos(angle) * r).toFixed(2)),
    y: Number((cy + Math.sin(angle) * r).toFixed(2)),
  });

  const renderBranches = (angle: number, dist: number, len: number, spread = 0.58) => {
    const base = rayPoint(angle, dist);
    const left = {
      x: Number((base.x + Math.cos(angle - Math.PI + spread) * len).toFixed(2)),
      y: Number((base.y + Math.sin(angle - Math.PI + spread) * len).toFixed(2)),
    };
    const right = {
      x: Number((base.x + Math.cos(angle + Math.PI - spread) * len).toFixed(2)),
      y: Number((base.y + Math.sin(angle + Math.PI - spread) * len).toFixed(2)),
    };
    return (
      <path
        key={`br-${angle.toFixed(2)}-${dist}`}
        d={`M${left.x} ${left.y}L${base.x} ${base.y}L${right.x} ${right.y}`}
      />
    );
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      style={{ transform: `rotate(${rotate}deg)` }}
      className="text-[#111111]/24 dark:text-[#FFFFFF]/24"
    >
      {/* Variant 0: 6-ray classic branched dendrite */}
      {variant === 0 && (
        <g stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
          {makeAngles(6).map((a, idx) => {
            const tip = rayPoint(a, 13.5);
            return (
              <g key={idx}>
                <line x1={cx} y1={cy} x2={tip.x} y2={tip.y} />
                {renderBranches(a, 9.2, 3.6, 0.72)}
                {renderBranches(a, 5.4, 2.2, 0.78)}
              </g>
            );
          })}
        </g>
      )}

      {/* Variant 1: 8-ray radiant star crystal */}
      {variant === 1 && (
        <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          {makeAngles(8).map((a, idx) => {
            const isPrimary = idx % 2 === 0;
            const tip = rayPoint(a, isPrimary ? 14 : 9.8);
            return (
              <g key={idx}>
                <line x1={cx} y1={cy} x2={tip.x} y2={tip.y} />
                {isPrimary && renderBranches(a, 10.2, 3.0, 0.65)}
              </g>
            );
          })}
          <circle cx={cx} cy={cy} r="2.1" />
        </g>
      )}

      {/* Variant 2: 6-ray fernlike snowflake with inner radial hexagon */}
      {variant === 2 && (
        <g stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
          {makeAngles(6, 30).map((a, idx) => {
            const tip = rayPoint(a, 14);
            return (
              <g key={idx}>
                <line x1={cx} y1={cy} x2={tip.x} y2={tip.y} />
                {renderBranches(a, 11.2, 3.4, 0.7)}
                {renderBranches(a, 7.6, 3.1, 0.74)}
              </g>
            );
          })}
          <polygon
            points={makeAngles(6, 30)
              .map((a) => {
                const p = rayPoint(a, 4.6);
                return `${p.x},${p.y}`;
              })
              .join(' ')}
          />
        </g>
      )}

      {/* Variant 3: 12-ray delicate frost rosette */}
      {variant === 3 && (
        <g stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
          {makeAngles(12).map((a, idx) => {
            const isLong = idx % 2 === 0;
            const tip = rayPoint(a, isLong ? 13.8 : 8.8);
            return (
              <g key={idx}>
                <line x1={cx} y1={cy} x2={tip.x} y2={tip.y} />
                {isLong && renderBranches(a, 10.4, 2.6, 0.68)}
              </g>
            );
          })}
          <circle cx={cx} cy={cy} r="3.2" />
        </g>
      )}
    </svg>
  );
};

export const SeasonalBackdrop: React.FC<SeasonalBackdropProps> = ({ season }) => {
  const particles = useMemo<Particle[]>(() => {
    const count = season === 'summer' ? 14 : 16;
    // Slow all seasonal animations by 5% (divide speed by 0.95)
    const speedFactor = 1 / 0.95;

    return Array.from({ length: count }, (_, i) => {
      const baseSize =
        season === 'winter'
          ? (6 + (i % 4) * 3) * 1.5
          : season === 'autumn'
            ? (11 + (i % 3) * 4) * 2
            : (8 + (i % 4) * 3) * 1.5;

      const baseDuration =
        season === 'summer' ? 16 + (i % 5) * 4 : 14 + (i % 5) * 4.5;

      const isLoop = i % 3 === 0;
      const isRight = i % 2 === 0;

      const animationName =
        season === 'summer'
          ? isLoop
            ? 'summerDustLoop'
            : 'summerDustFloat'
          : isLoop
            ? isRight
              ? 'seasonalLoopRight'
              : 'seasonalLoopLeft'
            : isRight
              ? 'seasonalGlideRight'
              : 'seasonalGlideLeft';

      return {
        id: i,
        left: season === 'summer' ? 6 + ((i * 17.3 + (i % 3) * 9) % 88) : (i * 6.7 + (i % 3) * 3.9) % 97,
        top: season === 'summer' ? 12 + ((i * 23.7 + (i % 4) * 7) % 76) : 0,
        size: baseSize,
        duration: Number((baseDuration * speedFactor).toFixed(2)),
        delay: -(i * 2.1),
        breezeDuration: Number(((18 + (i % 3) * 4) * speedFactor).toFixed(2)),
        breezeDelay: -((i % 4) * 1.4),
        animationName,
        shape: i % 4,
        rotate: (i * 37) % 360,
      };
    });
  }, [season]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Background glows intentionally omitted per user preference */}
      {particles.map((p) => (
        <div
          key={`${season}-${p.id}`}
          className="seasonal-breeze absolute"
          style={{
            left: `${p.left}%`,
            top: season === 'summer' ? `${p.top}%` : '0',
            animation: `gentleBreeze ${p.breezeDuration}s ease-in-out ${p.breezeDelay}s infinite`,
            willChange: 'transform',
          }}
        >
          <div
            className="seasonal-particle"
            style={{
              animation: `${p.animationName} ${p.duration}s ease-in-out ${p.delay}s infinite`,
              willChange: 'transform, opacity',
            }}
          >
            {season === 'winter' && (
              <SnowflakeSvg variant={p.shape} size={p.size} rotate={p.rotate} />
            )}
            {season === 'spring' && (
              <svg
                width={p.size}
                height={p.size}
                viewBox="0 0 20 20"
                fill="none"
                style={{ transform: `rotate(${p.rotate * 0.4}deg)` }}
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
                className="block rounded-full bg-[#F6C545]/45 dark:bg-[#F6C545]/32"
              />
            )}
            {season === 'autumn' && (
              <svg
                width={p.size}
                height={p.size}
                viewBox="0 0 24 24"
                fill="none"
                style={{ transform: `rotate(${p.rotate}deg)` }}
                className={
                  p.shape % 2 === 0
                    ? 'text-[#F6C545]/45 dark:text-[#F6C545]/32'
                    : 'text-[#111111]/16 dark:text-[#F6C545]/24'
                }
              >
                {p.shape === 0 && (
                  /* Classic 5-lobe maple leaf */
                  <path
                    d="M12 2L14 7.2L19 5.5L17 10.6L21.5 13L15.4 15L16.2 18.2L12.6 16.5V22H11.4V16.5L7.8 18.2L8.6 15L2.5 13L7 10.6L5 5.5L10 7.2L12 2Z"
                    fill="currentColor"
                  />
                )}
                {p.shape === 1 && (
                  /* Rounded oak leaf silhouette */
                  <g>
                    <path
                      d="M12 2.2C13.6 2.2 14.3 3.7 13.7 4.9C15.5 4.4 17.1 5.6 16.2 7.4C18 7.5 19.2 9.4 17.7 11.2C19.2 12.6 18.3 15 16.2 15.2C16.7 17 14.8 18.3 13 17.5V21.8H11V17.5C9.2 18.3 7.3 17 7.8 15.2C5.7 15 4.8 12.6 6.3 11.2C4.8 9.4 6 7.5 7.8 7.4C6.9 5.6 8.5 4.4 10.3 4.9C9.7 3.7 10.4 2.2 12 2.2Z"
                      fill="currentColor"
                    />
                    <path d="M12 5.5V17.5" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
                  </g>
                )}
                {p.shape === 2 && (
                  /* Birch / linden pointed heart leaf with midrib */
                  <g>
                    <path
                      d="M12 2.2C15.5 6.2 19.5 9.8 18.6 14.2C18 17.2 15.1 18.8 12.5 18.2V22H11.5V18.2C8.9 18.8 6 17.2 5.4 14.2C4.5 9.8 8.5 6.2 12 2.2Z"
                      fill="currentColor"
                    />
                    <path
                      d="M12 6V17.8M12 10L15 8.5M12 12.5L9 11M12 14.8L14.8 13.6"
                      stroke="#FFFFFF"
                      strokeOpacity="0.45"
                      strokeWidth="0.9"
                      strokeLinecap="round"
                    />
                  </g>
                )}
                {p.shape === 3 && (
                  /* Curved elongated willow/beech leaf */
                  <g>
                    <path
                      d="M18.8 3.2C13.6 3.5 8.4 6.5 6.2 12.2C5 15.2 5.3 17.9 6.6 19.1C7.9 20.3 10.5 20.1 13.2 18.4C18.2 15.2 20 9.4 18.8 3.2Z"
                      fill="currentColor"
                    />
                    <path
                      d="M5.2 20.8C8.2 17.2 13 11.4 17.6 5.2"
                      stroke="#FFFFFF"
                      strokeOpacity="0.4"
                      strokeWidth="0.9"
                      strokeLinecap="round"
                    />
                  </g>
                )}
              </svg>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
