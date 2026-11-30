/**
 * Uno cards as two-character strings: a color (r, o, p, g, or x for wilds)
 * followed by a value: 0-9, s (skip), r (reverse), d (draw two), w (wild),
 * + (wild draw four). The Security Rules parse the same encoding.
 *
 * Thin typed wrapper over the compiled `@pyric/rules` browser policy module
 * (`./uno.generated.mjs`). Pure card semantics, deck layout, sprite atlas, and
 * the 107-step Fisher-Yates permutation execute inside the policy; only the
 * impure `random()` roll sampling, unbounded rejection retry, and 4096-char
 * string runtime boundary guards remain here.
 */
import {
  canPlay as policyCanPlay,
  cardFrames as policyCardFrames,
  colorNames as policyColorNames,
  colorOf as policyColorOf,
  colors as policyColors,
  deckSize as policyDeckSize,
  frameFor as policyFrameFor,
  fullDeck as policyFullDeck,
  handSize as policyHandSize,
  isWild as policyIsWild,
  maxPlayers as policyMaxPlayers,
  shuffleDeck as policyShuffleDeck,
  valueOf as policyValueOf,
} from './uno.generated.mjs';

const MAX_STR = 4096;

export const COLORS = policyColors() as unknown as readonly ['r', 'o', 'p', 'g'];
export type Color = (typeof COLORS)[number];
export type Card = string;

export const COLOR_NAMES: Record<Color, string> = policyColorNames() as Record<Color, string>;

export const DECK_SIZE = policyDeckSize() as 108;
export const HAND_SIZE = policyHandSize() as 7;
export const MAX_PLAYERS = policyMaxPlayers() as 4;

export function colorOf(card: Card): string {
  return policyColorOf(card.length > MAX_STR ? card.slice(0, 1) : card) as string;
}

export function valueOf(card: Card): string {
  if (card.length > MAX_STR) return card.slice(1);
  return policyValueOf(card) as string;
}

export function isWild(card: Card): boolean {
  return policyIsWild(card.length > MAX_STR ? card.slice(0, 1) : card) as boolean;
}

/** The 108-card deck, unshuffled. */
export function fullDeck(): Card[] {
  return policyFullDeck() as Card[];
}

/** Fisher-Yates with a supplied random source; the first card after the hands is never wild. */
export function shuffledDeck(random: () => number, players: number): Card[] {
  for (;;) {
    const rolls = new Array<number>(DECK_SIZE - 1);
    let plainRolls = true;
    for (let k = 0; k < DECK_SIZE - 1; k++) {
      const r = random();
      rolls[k] = r;
      if (typeof r !== 'number' || !(r >= 0 && r < 1)) plainRolls = false;
    }
    let deck: Card[];
    if (plainRolls) {
      deck = policyShuffleDeck(rolls) as Card[];
    } else {
      deck = fullDeck();
      for (let k = 0; k < DECK_SIZE - 1; k++) {
        const i = DECK_SIZE - 1 - k;
        const j = Math.floor(rolls[k] * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
    }
    if (!isWild(deck[players * HAND_SIZE])) return deck;
  }
}

/** A card may be played on a top of `color`/`value` when it matches either, or is wild. */
export function canPlay(card: Card, color: string, value: string): boolean {
  if (card.length > MAX_STR || color.length > MAX_STR || value.length > MAX_STR) {
    return isWild(card) || colorOf(card) === color || valueOf(card) === value;
  }
  return policyCanPlay(card, color, value) as boolean;
}

/** The sheet frame for a card face. */
export function frameFor(card: Card, chosen?: string): string {
  const c = chosen ?? '';
  if (typeof card !== 'string' || typeof c !== 'string' || card.length > MAX_STR - 5 || c.length > MAX_STR - 6) {
    if (card === 'xw' && c) return `wild-${c}`;
    if (card === 'x+' && c) return `wild4-${c}`;
    return `card-${card}`;
  }
  return policyFrameFor(card, c) as string;
}

/** Frame rectangles on Uno.png: 16x24 cards on a grid starting at y=16. */
export function cardFrames(): Record<string, readonly [number, number, number, number]> {
  return policyCardFrames() as Record<string, readonly [number, number, number, number]>;
}
