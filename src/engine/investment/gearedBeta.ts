/**
 * Beta with and without debt. With tax, the debt is taken as a fixed, lasting sum, so that it counts with 1 − tax rate.
 * Without tax, or for a firm that holds its debt at a fixed part of its value, use a tax rate of 0.
 */
import { roundTo } from '../math/round';

const tidy = (x: number): number => roundTo(x, 9);
const add = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

export interface Mix {
  debt: number;
  equity: number;
  /** As a fraction: 0.25 for 25%. */
  tax?: number;
  debtBeta?: number;
}
/** Asset beta (unlevered beta) of a firm from the beta of its share. */
export function assetBeta(equityBeta: number, { debt, equity, tax = 0, debtBeta = 0 }: Mix): number {
  const d = debt * (1 - tax);
  return tidy((equityBeta * equity + debtBeta * d) / (equity + d));
}
/** Equity beta (levered beta) that belongs to an asset beta and a mix of debt and equity. */
export const equityBeta = (asset: number, { debt, equity, tax = 0, debtBeta = 0 }: Mix): number => {
  if (equity <= 0) throw new Error('equity must be above nil');
  return tidy(asset + ((asset - debtBeta) * (1 - tax) * debt) / equity);
};
/** Debt ÷ equity behind the two betas, for debt without market risk. */
export const gearingBehind = (asset: number, share: number, tax = 0): number => tidy((share / asset - 1) / (1 - tax));

/** Beta of a whole from its parts, weighted by value. Idle cash is a part with a beta of 0. */
export const blendedBeta = (parts: readonly { value: number; beta: number }[]): number => tidy(add(parts.map((p) => p.value * p.beta)) / add(parts.map((p) => p.value)));
/** Beta of the part that is left, if the whole and the other parts are known. */
export function betaOfTheRest(whole: { value: number; beta: number }, known: readonly { value: number; beta: number }[]): number {
  const left = whole.value - add(known.map((p) => p.value));
  if (left <= 0) throw new Error('no part is left');
  return tidy((whole.value * whole.beta - add(known.map((p) => p.value * p.beta))) / left);
}

/** A firm without debt borrows a lasting sum and buys back shares at a fair price: value, equity and beta afterwards. */
export function afterBuyBack(value: number, asset: number, debt: number, tax = 0): { value: number; equity: number; beta: number } {
  const total = tidy(value + tax * debt);
  const equity = tidy(total - debt);
  return { value: total, equity, beta: equityBeta(asset, { debt, equity, tax }) };
}
