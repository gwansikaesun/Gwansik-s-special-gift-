import { useMemo } from 'react';
import type { Season } from '../../types';
import { useProgress } from '../../context/ProgressContext';

interface Particle {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  color: string;
  radius: string;
  rotate: string;
}

const SPRING_COLORS = ['#F2C7BE', '#FFF1DA', '#E7B0A6', '#F5D8A6'];
const SUMMER_COLORS = ['#F7D47C', '#FFE4A3', '#EEB25B'];
const AUTUMN_COLORS = ['#E99A40', '#C97835', '#D8A45A', '#B86C3A'];
const WINTER_COLORS = ['#FFFFFF', '#F4F1EA', '#E7EAE4'];

function buildParticles(season: Season): Particle[] {
  const count = season === 'winter' ? 18 : 14;
  return Array.from({ length: count }, (_, index) => {
    const palette =
      season === 'spring' ? SPRING_COLORS : season === 'summer' ? SUMMER_COLORS : season === 'autumn' ? AUTUMN_COLORS : WINTER_COLORS;
    const seed = (index * 37 + 13) % 100;
    return {
      id: index,
      left: `${(seed * 1.03) % 100}%`,
      size: season === 'winter' ? 4 + (index % 4) * 1.6 : season === 'summer' ? 5 + (index % 3) * 2 : 7 + (index % 4) * 2.2,
      duration: `${season === 'winter' ? 12 + (index % 6) * 2 : 12 + (seed % 9)}s`,
      delay: `-${(index * 1.7) % 16}s`,
      color: palette[index % palette.length],
      radius: season === 'autumn' ? '60% 10% 60% 10%' : season === 'spring' ? '70% 30% 70% 30%' : '9999px',
      rotate: `${(index * 47) % 360}deg`,
    };
  });
}

/** Fixed, low-cost seasonal atmosphere behind the page content. */
export function SeasonAmbience() {
  const { state } = useProgress();
  const season = state.season;
  const particles = useMemo(() => buildParticles(season), [season]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[var(--season-bg)] transition-colors duration-700" />
      <div
        className="absolute -left-24 top-10 h-[26rem] w-[26rem] rounded-full opacity-70 blur-3xl"
        style={{ background: 'var(--season-tint)' }}
      />
      <div
        className="absolute -right-32 top-[38%] h-[30rem] w-[30rem] rounded-full opacity-60 blur-3xl"
        style={{ background: 'var(--season-tint)' }}
      />
      <div
        className="absolute bottom-[-12rem] left-[20%] h-[28rem] w-[38rem] rounded-full opacity-40 blur-3xl"
        style={{ background: 'var(--season-tint)' }}
      />
      <div className="grain-soft absolute inset-0" />

      {particles.map((particle) => {
        const movementClass =
          season === 'autumn'
            ? 'season-particle--leaf'
            : season === 'spring'
              ? 'season-particle--petal'
              : season === 'winter'
                ? 'season-particle--snow'
                : 'season-particle--firefly';
        return (
          <span
            key={`${season}-${particle.id}`}
            className={`season-particle ${movementClass}`}
            style={{
              left: particle.left,
              width: `${particle.size}px`,
              height: season === 'autumn' || season === 'spring' ? `${particle.size * 0.72}px` : `${particle.size}px`,
              background: particle.color,
              borderRadius: particle.radius,
              opacity: season === 'summer' ? 0.85 : 0.72,
              boxShadow: season === 'summer' ? `0 0 ${particle.size * 2}px ${particle.color}` : undefined,
              ['--dur' as string]: particle.duration,
              ['--delay' as string]: particle.delay,
              ['--drift' as string]: particle.rotate,
            }}
          />
        );
      })}
    </div>
  );
}
