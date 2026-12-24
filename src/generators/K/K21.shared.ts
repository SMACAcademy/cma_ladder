/** K21 to K24 shared pieces: the cast, options that say whether profit rises or falls, and the small formatters of the strategic cost topics. */
import type { CommonError } from '@/content/types';
import { formatRupees } from '@/engine/math/money';
import type { Rng } from '../rng';

export { INDEX, MINUTES, PAISE, at, dec, keyed, pct, rate, tidy, twoMarks, whole, wholeSlips } from './K16.shared';

/** Firms whose names say nothing of their trade. */
export const pickFirm = (rng: Rng): string =>
  rng.pick(['Aravali Works', 'Barak Industries', 'Charmanvati Products', 'Doodhganga Makers', 'Ghataprabha Works', 'Indus Valley Products', 'Kaleshwar Industries', 'Kshipra Enterprises', 'Moyar Makers', 'Netravati Works', 'Palar Products', 'Rushikulya Industries']);

/** 'Rises by ₹ 4,000' or 'Falls by ₹ 4,000'. */
export const riseFall = (x: number): string => `${x > 0 ? 'Rises' : 'Falls'} by ${formatRupees(Math.abs(x))}`;

/** Wrong options for a change in profit: the slips with their own direction, and the right amount turned round. Null when two of them cannot be told apart. */
export function changeErrors(rng: Rng, answer: number, slips: readonly CommonError<number>[]): CommonError<string>[] | null {
  const seen = new Set([Math.round(answer)]);
  const kept: CommonError<number>[] = [];
  for (const s of slips) {
    const v = Math.round(s.value);
    if (v === 0 || Math.abs(v - s.value) > 1e-6 || seen.has(v) || Math.abs(Math.abs(v) - Math.abs(answer)) < 0.01 * Math.abs(answer) || Math.abs(v) > 12 * Math.abs(answer)) continue;
    seen.add(v);
    kept.push(s);
  }
  if (kept.length < 2) return null;
  const turned: CommonError<number> = { value: -answer, mistake: 'Took the change the wrong way round.', why: 'Set what is gained against what is lost: the larger of the two gives the direction.' };
  const three = rng.bool() ? [...rng.shuffle(kept).slice(0, 2), turned] : kept.length >= 3 ? rng.shuffle(kept).slice(0, 3) : [...kept, turned];
  return three.map((e, i) => ({ value: riseFall(e.value), mistake: e.mistake, why: e.why, ...(i === 0 ? { key: true as const } : {}) }));
}
