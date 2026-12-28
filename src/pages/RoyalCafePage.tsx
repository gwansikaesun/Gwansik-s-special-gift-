import { Link } from 'react-router-dom';
import { personalConfig } from '../config/personal';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';
import RoyalCafe from '../games/royal-cafe/RoyalCafe';

export default function RoyalCafePage() {
  const location = personalConfig.locations.cafe;
  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow="Pull up a chair, the usual spot is saved"
        title={location.title}
        subtitle={location.description}
        glyph={<Glyph name="coffee" className="h-10 w-10" />}
        accent="rose"
      >
        <Link to="/village" className="btn-secondary min-h-[44px] px-4 py-2 text-sm">
          ← Village map
        </Link>
      </PageHeader>
      <RoyalCafe />
    </div>
  );
}
