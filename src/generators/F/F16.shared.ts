/** Pieces shared by the topics on cost of capital, leverage, capital structure and dividends (F16, F17, F29, F30, F31). */
import { toDecimals } from '@/engine/math/round';
import { formatPercent } from '@/engine/math/money';
import type { Rng } from '../rng';

export * from './finance.shared';

/** '12%', '9.5%', '13.33%' */
export const pct = (n: number, dp = 2): string => formatPercent(n, dp);
/** '₹ 7.50' or '₹ 12': rupees with paise only where there are any. */
export const paise = (n: number): string => {
  const whole = Math.abs(n - Math.round(n)) < 1e-9;
  const [r = '0', p] = toDecimals(Math.abs(n), whole ? 0 : 2).split('.');
  const grouped = r.length <= 3 ? r : `${r.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${r.slice(-3)}`;
  return `${n < 0 ? '−' : ''}₹ ${grouped}${p === undefined ? '' : `.${p}`}`;
};
export const pickTax = (rng: Rng): number => rng.pick([20, 25, 30, 35, 40]);
export const PAR = 100;

export const SHORT_FORMULA = 'Use the short formula: yearly payment plus a yearly share of the gap between redemption value and net proceeds, over the average of these two.';
export const ONLY_INTEREST = 'Only the interest is allowed for tax.';
export const TWO_PLACES = 'Answer to two decimal places.';

/** '12,000', for shares and other things that are counted. */
export const many = (n: number): string => {
  const s = String(Math.round(n));
  return s.length <= 3 ? s : `${s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${s.slice(-3)}`;
};
