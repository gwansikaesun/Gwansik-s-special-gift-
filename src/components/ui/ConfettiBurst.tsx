import { useMemo } from 'react';

interface ConfettiBurstProps {
  /** Change this number to fire a fresh burst. 0 or undefined renders nothing. */
  burstKey?: number;
  pieces?: number;
  className?: string;
}

const COLORS = ['#E99A40', '#C97835', '#D6A19A', '#82946A', '#F3D48B', '#FFF5E4', '#45634A'];

/** Lightweight CSS confetti. Purely decorative and pointer-events none. */
export function ConfettiBurst({ burstKey, pieces = 34, className = '' }: ConfettiBurstProps) {
  const seeded = useMemo(
    () =>
      Array.from({ length: pieces }, (_, index) => ({
        id: index,
        left: `${(index * 37 + 11) % 100}%`,
        delay: `${((index * 13) % 50) / 100}s`,
        duration: `${1.5 + ((index * 7) % 9) / 10}s`,
        drift: `${((index * 29) % 140) - 70}px`,
        spin: `${360 + ((index * 97) % 540)}deg`,
        color: COLORS[index % COLORS.length],
        size: index % 3 === 0 ? '8px' : index % 3 === 1 ? '6px 12px' : '10px',
        round: index % 4 === 0,
      })),
    [pieces],
  );

  if (!burstKey) return null;

  return (
    <div key={burstKey} className={`pointer-events-none absolute inset-0 z-30 overflow-hidden ${className}`} aria-hidden="true">
      {seeded.map((piece) => (
        <span
          key={piece.id}
          className="absolute top-0 block"
          style={{
            left: piece.left,
            width: piece.size.includes(' ') ? piece.size.split(' ')[0] : piece.size,
            height: piece.size.includes(' ') ? piece.size.split(' ')[1] : piece.size,
            background: piece.color,
            borderRadius: piece.round ? '9999px' : '2px',
            animation: `confettiFall ${piece.duration} ease-in ${piece.delay} both`,
            ['--drift' as string]: piece.drift,
            ['--spin' as string]: piece.spin,
          }}
        />
      ))}
    </div>
  );
}
