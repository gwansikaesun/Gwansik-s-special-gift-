import { Link } from 'react-router-dom';
import { personalConfig } from '../../config/personal';
import { useProgress } from '../../context/ProgressContext';
import { useAudio } from '../../context/AudioContext';
import { requestHug } from '../../utils/hug';
import { Glyph } from '../illustrations/Glyphs';

/** Persistent footer. The signature is a hidden Easter egg: tap it for a hug. */
export function Footer() {
  const { discoverEgg } = useProgress();
  const { playSfx } = useAudio();
  const greeting = personalConfig.greeting;

  const handleSignature = () => {
    discoverEgg('signature-hug');
    playSfx('soft');
    // A small delay lets the hug feel like it comes from the signature itself.
    window.setTimeout(() => requestHug(), 120);
  };

  return (
    <footer className="relative mt-16 border-t border-brown/15 bg-cream/75 backdrop-blur-sm">
      <div className="section-shell flex flex-col items-center gap-4 py-9 pb-28 text-center sm:pb-24">
        <button
          type="button"
          onClick={handleSignature}
          className="group rounded-2xl px-3 py-1 font-hand text-[1.7rem] leading-tight text-brown transition hover:-translate-y-0.5 hover:text-burnt sm:text-3xl"
          aria-label={`${greeting.footerSignature} Tap Krishna's signature for a virtual hug.`}
        >
          {greeting.footerSignature}
          <span className="ml-1 inline-block text-base opacity-60 transition group-hover:scale-125" aria-hidden="true">
            🫂
          </span>
        </button>
        <p className="max-w-md text-sm leading-relaxed text-brown">{greeting.footerTagline}</p>

        <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-extrabold text-brown/85" aria-label="Footer links">
          <Link to="/village" className="rounded-full px-2 py-1.5 transition hover:text-burnt">
            Our Village
          </Link>
          <Link to="/notes" className="rounded-full px-2 py-1.5 transition hover:text-burnt">
            Today’s Note
          </Link>
          <Link to="/rewards" className="rounded-full px-2 py-1.5 transition hover:text-burnt">
            Rewards
          </Link>
          <Link to="/letters" className="rounded-full px-2 py-1.5 transition hover:text-burnt">
            Letters
          </Link>
        </nav>

        <p className="flex items-center gap-1.5 text-[11px] font-bold text-brown/65">
          <Glyph name="tangerine" className="h-4 w-4" />
          A tiny private corner of the internet. No tracking, no accounts.
        </p>
      </div>
    </footer>
  );
}
