/** C19 shared pieces: the cast of contractors, what they build, and the conventions printed under the questions. */
import type { Rng } from '../rng';

const BUILDERS = [
  'Vetri Constructions', 'Konark Builders', 'Sangam Infra', 'Dhruva Projects', 'Palar Engineers', 'Himadri Constructions',
  'Rewa Builders', 'Tawi Infra Works', 'Chilika Projects', 'Lohit Constructions', 'Betwa Engineers', 'Manjira Builders',
] as const;
export const pickBuilder = (rng: Rng): string => rng.pick(BUILDERS);

const WORKS = [
  'a school building', 'a flyover', 'a hospital block', 'a warehouse', 'a row of shops', 'a bus depot',
  'a water tank', 'an office block', 'a market hall', 'a footbridge', 'a sports hall', 'a canal gate',
] as const;
export const pickWork = (rng: Rng): string => rng.pick(WORKS);

export const YEAR_END = '31 March 2026';

/** The convention for a contract that is not near its end. It must be known by its name in the exam, but every figure question states it. */
export const SHARE_RULE =
  'Profit is taken by the usual costing convention: none if less than one-fourth of the contract price is certified, one-third of notional profit from one-fourth to below one-half, two-thirds from one-half on; that share is then multiplied by cash received ÷ work certified.';
export const UNCERTIFIED_AT_COST = 'Work not yet certified is valued at cost.';
export const NO_OPENING = 'The contract began during the year, so nothing was brought forward.';
