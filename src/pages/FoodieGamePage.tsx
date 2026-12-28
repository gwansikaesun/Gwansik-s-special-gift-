import { Link } from 'react-router-dom';
import { personalConfig } from '../config/personal';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';
import FoodieAdventure from '../games/foodie-adventure/FoodieAdventure';

export default function FoodieGamePage() {
  const location = personalConfig.locations.foodie;
  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow="A tasty little runway for my foodie"
        title={location.title}
        subtitle={location.description}
        glyph={<Glyph name="food" className="h-10 w-10" />}
        accent="tangerine"
      >
        <Link to="/village" className="btn-secondary min-h-[44px] px-4 py-2 text-sm">
          ← Village map
        </Link>
      </PageHeader>
      <FoodieAdventure />
    </div>
  );
}
