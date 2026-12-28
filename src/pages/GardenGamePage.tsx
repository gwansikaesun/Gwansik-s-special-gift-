import { Link } from 'react-router-dom';
import { personalConfig } from '../config/personal';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';
import TangerineGarden from '../games/tangerine-garden/TangerineGarden';

export default function GardenGamePage() {
  const people = personalConfig.people;
  const location = personalConfig.locations.garden;
  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow={`A little arcade for my ${people.herRole}`}
        title={location.title}
        subtitle={location.description}
        glyph={<Glyph name="garden" className="h-10 w-10" />}
        accent="tangerine"
      >
        <Link to="/village" className="btn-secondary min-h-[44px] px-4 py-2 text-sm">
          ← Village map
        </Link>
      </PageHeader>
      <TangerineGarden />
    </div>
  );
}
