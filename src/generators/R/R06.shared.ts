/** R06 shared pieces: prices that fit parity, steps of a tree with clean chances, and their readers. */
import type { McqQuestion } from '@/content/types';
import { callByParity, chanceUp, modelValue, type Step } from '@/engine/markets/optionModels';
import type { OptionKind } from '@/engine/markets/optionPayoff';
import { roundTo } from '@/engine/math/round';
import type { Rng } from '../rng';
import { pickSpot, sums } from './R04.shared';

export const round2 = (x: number): number => roundTo(x, 2);
export const round4 = (x: number): number => roundTo(x, 4);
export const other = (k: OptionKind): OptionKind => (k === 'call' ? 'put' : 'call');

export interface Prices { spot: number; strike: number; months: number; ratePct: number; factor: number; growth: number; put: number; call: number }
/** A put in whole rupees and the call that parity demands, to the paisa. */
export function pickPrices(rng: Rng, months: readonly number[] = [3, 4, 6, 9]): Prices | null {
  const spot = pickSpot(rng, 200, 900);
  const strike = spot + rng.pick([-30, -20, -10, 10, 20, 30]);
  const m = rng.pick(months);
  const ratePct = rng.pick([6, 7, 8, 9, 10, 12]);
  const factor = round4(Math.exp((-ratePct / 100) * (m / 12)));
  const growth = round4(Math.exp((ratePct / 100) * (m / 12)));
  const put = Math.round(modelValue('put', { spot, strike, years: m / 12, ratePct, volatilityPct: rng.pick([22, 26, 30, 35]) }));
  const call = round2(callByParity({ put, spot, strike, factor }));
  return put < 6 || call < 6 || Math.abs(call - put) < 2 ? null : { spot, strike, months: m, ratePct, factor, growth, put, call };
}

/** Moves of one period whose risk-neutral chance has two decimals at most. */
const STEPS: readonly Step[] = [
  { up: 1.2, down: 0.9, growth: 1.02 }, { up: 1.1, down: 0.9, growth: 1.02 }, { up: 1.2, down: 0.8, growth: 1.02 }, { up: 1.25, down: 0.8, growth: 1.025 },
  { up: 1.1, down: 0.95, growth: 1.01 }, { up: 1.15, down: 0.9, growth: 1.02 }, { up: 1.3, down: 0.8, growth: 1.05 }, { up: 1.2, down: 0.9, growth: 1.05 },
  { up: 1.1, down: 0.9, growth: 1.01 }, { up: 1.25, down: 0.85, growth: 1.03 }, { up: 1.2, down: 0.85, growth: 1.025 }, { up: 1.3, down: 0.9, growth: 1.02 },
];
export const pickStep = (rng: Rng): Step => rng.pick(STEPS);
export const ratePct = (m: Step): number => round2((m.growth - 1) * 100);
export const q = (m: Step): number => round4(chanceUp(m));
/** 'rise by 20% or fall by 10%' */
export const movesText = (m: Step): string => `rise by ${round2((m.up - 1) * 100)}% or fall by ${round2((1 - m.down) * 100)}%`;
export const readStep = (question: McqQuestion): Step => {
  const g = (re: RegExp) => Number(re.exec(question.prompt.text)?.[1]);
  return { up: 1 + g(/rise by (\d+(?:\.\d+)?)%/) / 100, down: 1 - g(/fall by (\d+(?:\.\d+)?)%/) / 100, growth: 1 + g(/risk-free rate is (\d+(?:\.\d+)?)%/) / 100 };
};
export const kindIn = (question: McqQuestion): OptionKind => (/\b(European|American) call\b/.test(question.prompt.text) ? 'call' : 'put');
export const amounts = sums;
export const NO_COSTS = 'No dividend is due. Money can be lent and borrowed at the risk-free rate. Ignore tax and dealing costs.';
export const TREE_NOTE = 'No dividend is due. The share can also be sold short. Ignore tax and dealing costs.';
