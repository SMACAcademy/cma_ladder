/** A55 and A56 shared pieces: traders, dates of a fire, and checks on figures. */
import { toDecimals } from '@/engine/math/round';
import { isWhole } from '@/engine/math/money';
import type { Rng } from '../rng';

export { twoMarks, signedErrors } from '../C/C22.shared';

/** Names that say nothing of the goods. */
const TRADERS = ['Ishani Traders', 'Malhar Stores', 'Nandini Traders', 'Pranav & Sons', 'Rohini Stores', 'Samir Brothers', 'Tarana Traders', 'Udaya Stores', 'Varsha Stores', 'Zubin Traders'] as const;
export const pickTrader = (rng: Rng): string => rng.pick(TRADERS);

/** Days of a fire in the year that began on 1 April 2026. */
const FIRES = ['14 June 2026', '28 July 2026', '9 August 2026', '20 September 2026', '5 October 2026', '17 November 2026'] as const;
export const pickFire = (rng: Rng): string => rng.pick(FIRES);

export const whole = (...xs: number[]): boolean => xs.every((x) => isWhole(x) && x > 0);
/** A percentage as it is printed: '25%' or '37.5%'. */
export const pct = (x: number): string => `${Number(toDecimals(x, 2))}%`;
/** True when a rate shows exactly in two decimals. */
export const exactRate = (x: number): boolean => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;

export const VALUE_AT_COST = 'Stock is valued at cost.';
export const AVERAGE = 'The policy has an average clause.';
