/**
 * C22 to C24 shared pieces: money with paise, options made of an amount and a direction, and the
 * conventions that the marginal costing questions print.
 */
import type { CommonError } from '@/content/types';
import { formatRupees, isWhole } from '@/engine/math/money';
import type { Rng } from '../rng';
import { err, rupees } from './costing.shared';

export { twoMarks } from './C10.shared';

/** A rate: whole rupees as '₹ 42', others with paise as '₹ 42.50'. */
export const rate = (n: number): string => (isWhole(n) ? formatRupees(n) : formatRupees(n, { paise: true }));

export const NO_OPENING = 'There was no opening stock.';
export const NO_WIP = 'There is no work in progress.';
export const FIFO_STOCK = 'Goods are sold first in, first out.';
export const VARIANCE_TO_PL = 'Under- or over-absorbed overhead goes to the Costing Profit and Loss Account of the period.';

/** The mistake of reading the direction the wrong way round. */
export interface Flip {
  mistake: string;
  why: string;
}

/**
 * Three wrong options for an answer that has an amount and a direction, given as a signed figure and
 * printed by `say`. Half the questions show two amounts each in both directions; the other half show
 * four different amounts. The main mistake shown (`key`) is the one marked so by the caller, or, half
 * the time, one that gives an amount on the other side of the answer. So neither the amounts nor the
 * directions give the answer away.
 */
export function signedErrors(rng: Rng, answer: number, slips: readonly CommonError<number>[], say: (n: number) => string, flip: Flip): CommonError<string>[] | null {
  if (!isWhole(answer) || Math.abs(answer) < 1) return null;
  const gap = Math.max(2, 0.005 * Math.abs(answer));
  const far = (a: number, b: number) => Math.abs(Math.abs(a) - Math.abs(b)) >= gap;
  const kept: CommonError<number>[] = [];
  for (const e of [...slips].sort((a, b) => Number(b.key === true) - Number(a.key === true))) {
    const size = Math.abs(e.value);
    if (isWhole(e.value) && size > 0 && size <= 10 * Math.abs(answer) && size >= Math.abs(answer) / 10 && far(e.value, answer) && kept.every((k) => far(k.value, e.value))) kept.push(e);
  }
  const main = kept.find((e) => e.key === true);
  if (main === undefined) return null;
  const isSmall = (e: CommonError<number>) => Math.abs(e.value) < Math.abs(answer);
  const across = kept.filter((e) => isSmall(e) !== isSmall(main));
  const chosen = across.length > 0 && rng.bool() ? rng.pick(across) : main;
  const key: CommonError<number> = { ...chosen, key: true };
  const text = (e: CommonError<number>): CommonError<string> => err(say(e.value), e.mistake, e.why, e.key);
  const others = rng.shuffle(kept.filter((e) => e !== chosen)).map((e): CommonError<number> => ({ value: e.value, mistake: e.mistake, why: e.why }));
  if (others.length < 2 || rng.bool()) {
    return [text(key), err(say(-answer), flip.mistake, flip.why), err(say(-key.value), `${key.mistake} The direction is wrong as well.`, `${key.why} ${flip.why}`)];
  }
  return [text(key), ...others.slice(0, 2).map(text)];
}

/** 'Absorption costing, by ₹ 12,000' for a figure above zero, marginal costing for one below. */
export const higherUnder = (n: number): string => `Higher under ${n > 0 ? 'absorption' : 'marginal'} costing by ${rupees(Math.abs(n))}`;
/** 'Over-absorbed by ₹ 4,000' for a figure above zero. */
export const absorbedBy = (n: number): string => `${n > 0 ? 'Over' : 'Under'}-absorbed by ${rupees(Math.abs(n))}`;
