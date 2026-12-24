/** N13 shared pieces, for the templates and the written questions: goods built by hand, factors of the curve as a table gives them, and the wording of the model. */
import { learningFactor } from '@/engine/costing/learning';
import { isWhole } from '@/engine/math/money';
import type { Rng } from '../rng';

export const MODEL = 'The cumulative average time model applies: whenever the total number made doubles, the average time for each unit made so far falls to the stated percentage.';

/** Things built one after the other, mostly by hand: one, several. */
export const BUILT = [
  ['fire engine', 'fire engines'], ['cable car', 'cable cars'], ['pipe organ', 'pipe organs'], ['telescope dome', 'telescope domes'],
  ['mobile crane', 'mobile cranes'], ['rescue boat', 'rescue boats'], ['printing press', 'printing presses'], ['wind tunnel', 'wind tunnels'],
  ['mobile clinic', 'mobile clinics'], ['metro coach', 'metro coaches'],
] as const;
export const RATES = [70, 75, 80, 85, 90] as const;

/** The factor of the curve as printed in a table, to three decimals. All sums rest on it. */
export const factor = (x: number, rate: number): number => Math.round(learningFactor(x, rate) * 1000) / 1000;
export const clean = (x: number): number => Math.round(x * 1e6) / 1e6;
/** Hours for the first x units with the factor of the table; nothing for none. */
export const hoursFor = (first: number, x: number, rate: number): number => (x === 0 ? 0 : clean(first * x * factor(x, rate)));
export const isClean = (...xs: number[]): boolean => xs.every((x) => isWhole(clean(x)) && x > 0);

export const setUp = (rng: Rng) => ({ p: rng.pick(BUILT), rate: rng.pick(RATES), first: rng.step(500, 4000, 500) });

/** Factors of two decimals or more in a line: '0.800'. */
export const f3 = (x: number): string => {
  const [a = '0', b = ''] = String(x).split('.');
  return `${a}.${b.padEnd(3, '0')}`;
};
