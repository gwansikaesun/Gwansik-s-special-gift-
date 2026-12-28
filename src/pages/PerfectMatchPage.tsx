import { Link } from 'react-router-dom';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';
import PerfectMatch from '../games/perfect-match/PerfectMatch';

export default function PerfectMatchPage() {
  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow="A little game for my favourite memory"
        title="Perfect Match"
        subtitle="Flip the cards, find the pairs, and celebrate every match. Tangerines, coffee cups, samosas, love letters and all our little card friends are waiting face down."
        glyph={<Glyph name="headphones" className="h-10 w-10" />}
        accent="olive"
      >
        <Link to="/village" className="btn-secondary min-h-[44px] px-4 py-2 text-sm">
          ← Village map
        </Link>
      </PageHeader>
      <PerfectMatch />
    </div>
  );
}
