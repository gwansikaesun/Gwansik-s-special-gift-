import { useMemo } from 'react';
import { loadingMessages } from '../../config/messages';
import { Glyph } from '../illustrations/Glyphs';

/** Shown only while a lazy route loads. Never artificially delayed. */
export function LoadingScreen({ compact = false }: { compact?: boolean }) {
  const message = useMemo(
    () => loadingMessages[Math.floor(Math.random() * loadingMessages.length)] ?? 'Making your little world a little more beautiful.',
    [],
  );

  return (
    <div
      className={`flex w-full flex-col items-center justify-center gap-4 px-4 text-center ${compact ? 'min-h-[40vh] py-12' : 'min-h-[65vh] py-20'}`}
      role="status"
      aria-live="polite"
    >
      <div className="relative">
        <div className="absolute inset-0 -z-10 animate-ping rounded-full bg-tangerine/25" />
        <div className="animate-gentle-bounce rounded-full border border-brown/15 bg-cream p-4 shadow-soft">
          <Glyph name="tangerine" className="h-12 w-12" />
        </div>
      </div>
      <p className="font-hand text-2xl text-brown sm:text-3xl">{message}</p>
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="h-2 w-2 animate-bounce rounded-full bg-tangerine"
            style={{ animationDelay: `${dot * 140}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
