/** Shared by the templates of K22 to K24: the pieces of K21, and variances with their direction. */
import type { Rng } from '../rng';

/** Draws again within one attempt, for templates whose figures must meet several conditions at once. */
export const retry = <T>(build: (rng: Rng) => T | null, tries = 30) => (rng: Rng): T | null => {
  for (let i = 0; i < tries; i++) {
    const made = build(rng);
    if (made !== null) return made;
  }
  return null;
};

export { INDEX, MINUTES, PAISE, at, changeErrors, dec, keyed, pct, pickFirm, rate, riseFall, tidy, twoMarks, whole, wholeSlips } from './K21.shared';
export { signedTemplate } from '../C/C40.shared';
