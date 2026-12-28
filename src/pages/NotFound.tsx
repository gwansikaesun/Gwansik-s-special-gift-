import { Link } from 'react-router-dom';
import { personalConfig } from '../config/personal';
import { useAudio } from '../context/AudioContext';
import { Glyph } from '../components/illustrations/Glyphs';

export default function NotFound() {
  const { playSfx } = useAudio();
  const people = personalConfig.people;
  return (
    <div className="section-shell py-10 sm:py-16">
      <div className="paper-card mx-auto max-w-lg rounded-[2rem] p-6 text-center shadow-lift sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-brown/15 bg-[#FCE3C0]" aria-hidden="true">
          <Glyph name="tangerine" className="h-11 w-11" />
        </div>
        <p className="mt-3 font-hand text-2xl leading-none text-burnt">A tiny wrong turn, yen {people.nicknames.pavii}.</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
          This path is not on our village map yet.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-brown">
          No worries at all. Nothing is lost. Let us walk back to the village, where the tangerines and the café are
          still waiting for you.
        </p>
        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <Link to="/village" onClick={() => playSfx('click')} className="btn-primary">
            Back to our village
          </Link>
          <Link to="/notes" onClick={() => playSfx('click')} className="btn-secondary">
            Read today&apos;s note
          </Link>
        </div>
      </div>
    </div>
  );
}
