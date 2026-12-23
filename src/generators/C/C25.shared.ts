/**
 * C25 and C26 shared pieces: amounts written as adverse or favourable, templates for such answers,
 * the conventions printed with them, and mixes of materials.
 */
import type { CommonError, McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { computedTextTemplate, count, readNumber, rupees, val, type FigureParts, type Head } from './costing.shared';
import { signedErrors } from './C22.shared';

/** '₹ 1,200 adverse' for −1,200. */
export const way = (n: number): string => (n === 0 ? 'Nil' : `${rupees(Math.abs(n))} ${n > 0 ? 'favourable' : 'adverse'}`);
export const side = (n: number): string => (n > 0 ? 'favourable' : 'adverse');
/** Reads '₹ 1,200 adverse' back as −1,200. */
export const signedAmount = (s: string | undefined): number => (/adverse/.test(s ?? '') ? -1 : 1) * readNumber(s);
/** All amounts with a direction in the text of a question, in order. */
export const signedIn = (q: McqQuestion): number[] => [...q.prompt.text.matchAll(/₹ [\d,]+ (?:adverse|favourable)/g)].map((m) => signedAmount(m[0]));

export const FLIP = { mistake: 'Read the direction the wrong way round.', why: 'Actual above standard is adverse for a cost, and actual below standard is favourable.' };

export const PRICE_ON_USE = 'The price variance is worked on the quantity used.';
export const PRICE_ON_PURCHASE = 'The price variance is worked on the quantity bought, as soon as it is received.';
export const MIX_METHOD = 'The mix variance compares the actual mix with the same total quantity in the standard mix, at standard prices.';
export const YIELD_METHOD = 'The yield variance compares the standard quantity for the output with the actual total in the standard mix, at standard prices.';

/** A question whose answer is an amount with its direction; favourable is above zero. */
export function varianceTemplate(
  h: Head & {
    build: (rng: Rng) => (Omit<FigureParts, 'errors'> & { slips: CommonError<number>[] }) | null;
    check: (q: McqQuestion) => number;
  },
): Template<McqQuestion> {
  return computedTextTemplate({
    ...h,
    build(rng) {
      const p = h.build(rng);
      if (p === null) return null;
      const errors = signedErrors(rng, p.answer, p.slips, way, FLIP);
      return errors === null ? null : { ...p, correct: way(p.answer), errors };
    },
    check: (q) => way(Math.round(h.check(q) * 1e6) / 1e6),
  });
}

/** Products made by mixing, with their materials. */
const BLENDS = [
  ['floor cleaner', ['soda', 'soap oil', 'pine oil']],
  ['tile adhesive', ['fine sand', 'cement', 'binder']],
  ['cattle feed', ['maize', 'oil cake', 'mineral mix']],
  ['wall putty', ['chalk', 'white cement', 'resin']],
  ['spice mix', ['coriander', 'chilli', 'pepper']],
  ['brass polish', ['chalk powder', 'wax', 'acid paste']],
  ['garden manure', ['compost', 'bone meal', 'potash']],
  ['ink base', ['gum', 'pigment', 'varnish']],
] as const;

const SHARES: Record<2 | 3, readonly (readonly number[])[]> = {
  2: [[60, 40], [40, 60], [70, 30], [30, 70], [80, 20], [20, 80], [50, 50]],
  3: [[50, 30, 20], [20, 50, 30], [40, 40, 20], [30, 20, 50], [60, 30, 10], [20, 20, 60], [40, 10, 50]],
};

export interface Blend {
  product: string;
  names: string[];
  shares: readonly number[];
  /** Normal loss, as a percentage of input. */
  loss: number;
  /** Standard and actual price of each material. */
  sp: number[];
  ap: number[];
  /** Actual quantities, their total, and the standard and revised standard quantities. */
  used: number[];
  input: number;
  sq: number[];
  rsq: number[];
  output: number;
}

const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** Actual use of two or three materials, with quantities that come out whole. */
export function blend(rng: Rng, k: 2 | 3): Blend | null {
  const [product, all] = rng.pick(BLENDS);
  const names = all.slice(0, k).map((m) => m.charAt(0).toUpperCase() + m.slice(1));
  const shares = rng.pick(SHARES[k]);
  const loss = rng.pick([5, 10, 20]);
  const base = rng.int(15, 60);
  const sp = rng.shuffle([base, base + rng.int(8, 30), base + rng.int(38, 60)]).slice(0, k);
  const ap = sp.map((p) => p + rng.pick([-4, -3, -2, -1, 1, 2, 3, 4]));
  const input = rng.step(400, 2000, 100);
  const need = input + 20 * rng.pick([-4, -3, -2, -1, 1, 2, 3, 4]);
  const rsq = shares.map((s) => (input * s) / 100);
  const sq = shares.map((s) => (need * s) / 100);
  const shifts = Array.from({ length: k - 1 }, () => 5 * rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]));
  const used = rsq.map((q, i) => q + (i < k - 1 ? (shifts[i] as number) : -add(shifts)));
  const output = (need * (100 - loss)) / 100;
  // No process gives out more than was put in; leave some loss even in the best case.
  if (output > 0.98 * input) return null;
  if (used.some((q, i) => q <= 0 || q === rsq[i]) || ![output, ...sq, ...rsq].every(isWhole)) return null;
  return { product, names, shares, loss, sp, ap, used, input, sq, rsq, output };
}

/** The standard mix and prices beside the actual use. */
export const blendTable = (b: Blend, prices: boolean): Table =>
  table(
    ['Material', 'Share in the standard mix', 'Standard price a kg', 'Quantity used (kg)', ...(prices ? ['Price paid a kg'] : [])],
    b.names.map((m, i) => [m, `${b.shares[i]}%`, rupees(b.sp[i] as number), count(b.used[i] as number), ...(prices ? [rupees(b.ap[i] as number)] : [])]),
  );

/** Reads a mix table back: one entry a material. */
export const readBlend = (q: McqQuestion) =>
  (q.prompt.tables?.[0]?.rows ?? []).map(([m = '']) => ({ share: val(q, m, 1) / 100, sp: val(q, m, 2), used: val(q, m, 3), ap: val(q, m, 4) }));

export const dot = (xs: readonly number[], ys: readonly number[]): number => xs.reduce((s, x, i) => s + x * (ys[i] as number), 0);
