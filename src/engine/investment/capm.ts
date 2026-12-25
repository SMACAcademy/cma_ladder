/**
 * The capital asset pricing model beyond a single required return: the line behind two fairly priced shares, the
 * characteristic line through past returns, and the money that has to move to change the beta of a portfolio.
 * Rates are in percent (12 means 12%).
 */
import { deviationProducts } from '../finance/riskReturn';
import { roundTo } from '../math/round';

const tidy = (x: number): number => roundTo(x, 9);
const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;

export interface Priced {
  beta: number;
  /** Expected return, in percent. */
  ret: number;
}

/** The security market line through two fairly priced securities. */
export function lineThrough(a: Priced, b: Priced): { riskFree: number; premium: number } {
  if (a.beta === b.beta) throw new Error('two securities with one beta do not show the line');
  const premium = (b.ret - a.ret) / (b.beta - a.beta);
  return { riskFree: tidy(a.ret - a.beta * premium), premium: tidy(premium) };
}

/** Least-squares line of the returns of a share on those of the market; `fit` is the explained part of the variance (0 to 1). */
export function characteristicLine(market: readonly number[], share: readonly number[]): { beta: number; intercept: number; fit: number } {
  const [cross, square, own] = [deviationProducts(share, market), deviationProducts(market, market), deviationProducts(share, share)];
  const beta = cross / square;
  return { beta: tidy(beta), intercept: tidy(mean(share) - beta * mean(market)), fit: tidy((cross * cross) / (square * own)) };
}

/** Alpha against the model, from the intercept of a line drawn with whole returns instead of returns above the risk-free rate. */
export const alphaFromIntercept = (intercept: number, riskFree: number, beta: number): number => tidy(intercept - riskFree * (1 - beta));

/** Value of shares to sell, the same part of each, and put into a risk-free security. */
export const soldForBeta = (value: number, beta: number, target: number): number => tidy(value * (1 - target / beta));
/** Loan at the risk-free rate that lifts the beta of the owner's money, if it buys more of the same shares. */
export const borrowedForBeta = (value: number, beta: number, target: number): number => tidy(value * (target / beta - 1));
/** Money to move out of one share into another to change the beta of the whole. */
export const movedForBeta = (value: number, beta: number, target: number, out: number, into: number): number => tidy((value * (beta - target)) / (out - into));
