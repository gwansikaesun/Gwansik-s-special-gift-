import { Link } from 'react-router-dom';
import { personalConfig } from '../config/personal';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';
import SnowyDays from '../games/snowy-days/SnowyDays';

export default function SnowyDaysPage() {
  const location = personalConfig.locations.winter;
  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow="Our Little Winter"
        title="Snowy Days With You"
        subtitle={`${location.description} Even the coldest days feel warm with you.`}
        glyph={<Glyph name="winter" className="h-10 w-10" />}
        accent="forest"
      >
        <Link to="/village" className="btn-secondary min-h-[44px] px-4 py-2 text-sm">
          ← Village map
        </Link>
      </PageHeader>
      <SnowyDays />
    </div>
  );
}
