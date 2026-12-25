/** R02 and R03 shared pieces: invented indices and shares, prices with paise, signed results, powers of e as they are printed, and conventions. */
import { formatRupees, isWhole } from '@/engine/math/money';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';
import { tidy } from './R01.shared';

export * from './R01.shared';

/** ₹ 42 or ₹ 42.50, with a true minus sign. */
export const money = (x: number): string => {
  const v = roundTo(tidy(x), 2);
  return `${v < 0 ? '−' : ''}${formatRupees(Math.abs(v), { paise: !isWhole(v) })}`;
};
/** ₹ 42.50 always with paise. */
export const paise = (x: number): string => formatRupees(roundTo(x, 2), { paise: true });
export const PAISE: OptionFormat = { dp: 2, text: (n) => formatRupees(n, { paise: true }), roundingNote: 'Amounts in the options are rounded to two decimal places.' };
export const LEVEL: OptionFormat = { dp: 0, text: (n) => Math.round(n).toLocaleString('en-IN'), roundingNote: 'Index levels in the options are rounded to whole numbers.' };
export const level = (x: number): string => tidy(x).toLocaleString('en-IN', { maximumFractionDigits: 2 });
/** 'Gain of ₹ 4,500' */
export const outcome = (x: number): string => `${x < 0 ? 'Loss' : 'Gain'} of ${formatRupees(Math.abs(Math.round(x)))}`;

const INDICES = ['Dhruva 40', 'Saptarishi 25', 'Meru 60', 'Kaveri 30', 'Garuda 45'] as const;
export const pickIndex = (rng: Rng): string => rng.pick(INDICES);
const SHARES = ['Kadamba Foods', 'Ashoka Lamps', 'Deodar Paper', 'Parijat Drugs', 'Champa Textiles', 'Sheesham Doors', 'Palash Paints', 'Mahua Motors', 'Bakul Cables', 'Tamala Steel'] as const;
export const pickShare = (rng: Rng): string => rng.pick(SHARES);
export const LOTS = [50, 75, 100, 125, 200, 250, 400, 500] as const;

/** Four decimals, as printed in a question; figures are worked out with the printed factor. */
export const eTo = (x: number): number => roundTo(Math.exp(x), 4);
const power = (x: number): string => (x < 0 ? `e^(−${tidy(-x)})` : `e^${tidy(x)}`);
/** 'e^0.03 = 1.0305' */
export const eText = (...xs: number[]): string => `${xs.map((x) => `${power(x)} = ${toDecimals(eTo(x), 4)}`).join(', ')}.`;
export const f4 = (x: number): string => toDecimals(x, 4);
/** The printed powers of e, in their order. */
export const powersOf = (q: { conventions: readonly string[] }): number[] => [...q.conventions.join(' ').matchAll(/e\^\(?−?[\d.]+\)? = (\d\.\d{4})/g)].map((m) => Number(m[1]));

export const NO_FRICTION = 'No dividend falls due before the delivery. Ignore margins, tax and dealing costs.';
export const SIMPLE = 'Interest is simple, and months count as twelfths of a year.';
export const MONTHS = ['one month', 'two months', 'three months', 'four months', 'five months', 'six months'] as const;
export const monthsOf = (n: number): string => MONTHS[n - 1] ?? `${n} months`;
/** The number behind 'three months'. */
export const readMonths = (s: string | undefined): number => MONTHS.findIndex((m) => m === s) + 1;
export const IN_MONTHS = '(one month|(?:two|three|four|five|six) months)';
