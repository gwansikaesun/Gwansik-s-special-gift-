import type { FoodId } from '../../types';
import { FOOD_LABELS, foodSpriteSvg } from '../../games/foodie-adventure/foodSprites';

/** Inline original food character sprite, used outside the canvas. */
export function FoodArt({ id, className = 'h-12 w-12', title }: { id: FoodId; className?: string; title?: string }) {
  return (
    <span
      className={`food-art inline-block shrink-0 ${className}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: foodSpriteSvg(id) }}
    />
  );
}

export { FOOD_LABELS };
