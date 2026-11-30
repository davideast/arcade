/**
 * Yacht scoring, the classic twelve categories with no upper-section bonus.
 * Thin typed wrapper over the compiled policy module `./yacht.generated.mjs`.
 */
import {
  categories as policyCategories,
  categoryLabels as policyCategoryLabels,
  freshCard as policyFreshCard,
  points as policyPoints,
  unused as policyUnused,
} from './yacht.generated.mjs';

export const CATEGORIES = policyCategories() as readonly [
  'ones',
  'twos',
  'threes',
  'fours',
  'fives',
  'sixes',
  'fullHouse',
  'fourKind',
  'littleStraight',
  'bigStraight',
  'choice',
  'yacht',
];
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = policyCategoryLabels() as Record<Category, string>;

export type Dice = number[];

/** A scorecard: points per category, -1 while unused. */
export type Card = Record<Category, number>;

function sanitizeCard(card: Card): Record<string, number> {
  const out: Record<string, number> = {};
  for (const cat of CATEGORIES) {
    if (Object.hasOwn(card, cat)) {
      const value = card[cat];
      if (value !== undefined) out[cat] = value;
    }
  }
  return out;
}

export function points(category: Category, dice: Dice): number {
  if (typeof category === 'string' && category.length > 4096) return 0;
  return policyPoints(category, dice) as number;
}

export function freshCard(): Card {
  return policyFreshCard() as Card;
}

export function unused(card: Card): Category[] {
  return policyUnused(sanitizeCard(card)) as Category[];
}
