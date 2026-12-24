/**
 * Seats, rooms or berths that perish: how many to keep for later buyers at the full price, and how many to
 * sell beyond the places there are, since some who book do not come.
 */

/** One block of places, with the chance that later buyers at the full price will want it. */
export interface Block {
  places: number;
  chance: number;
}

/** Littlewood's rule: keep a place while the chance of a full price × what that leaves is at least what the low price leaves. */
export function placesToKeep(blocks: readonly Block[], low: number, full: number): number {
  let kept = 0;
  for (const b of blocks) {
    if (b.chance * full < low) break;
    kept += b.places;
  }
  return kept;
}

/** What is expected from `total` places if `kept` of them wait for the full price and the rest go at the low one. */
export function expectedFrom(blocks: readonly Block[], total: number, kept: number, low: number, full: number): number {
  let left = kept;
  let sum = (total - kept) * low;
  for (const b of blocks) {
    const used = Math.min(left, b.places);
    sum += used * b.chance * full;
    left -= used;
  }
  return sum;
}

/** `chances[n]` is the chance that n people who booked do not come. */
export function overbookingCost(chances: readonly number[], extra: number, empty: number, refused: number): number {
  return chances.reduce((sum, p, n) => sum + p * (n > extra ? (n - extra) * empty : (extra - n) * refused), 0);
}
export function bestOverbooking(chances: readonly number[], empty: number, refused: number): number {
  let best = 0;
  for (let x = 1; x < chances.length; x += 1) {
    if (overbookingCost(chances, x, empty, refused) < overbookingCost(chances, best, empty, refused) - 1e-9) best = x;
  }
  return best;
}
