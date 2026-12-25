/** R08 to R10 shared pieces: borrowers, banks, rates in basis points, costs that float with a reference rate, and conventions on days. */
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';

export * from '../V/V21.shared';

const BORROWERS = [
  'Amaltas Textiles', 'Bakul Ceramics', 'Champak Foods', 'Deodar Furniture', 'Gulmohar Hotels', 'Kachnar Pharma',
  'Mahua Beverages', 'Palash Cables', 'Parijat Glass', 'Shisham Motors', 'Tamal Shipping', 'Kaner Paints',
] as const;
export const pickBorrower = (rng: Rng): string => rng.pick(BORROWERS);
export const twoBorrowers = (rng: Rng): [string, string] => rng.shuffle([...BORROWERS]).slice(0, 2) as [string, string];
export const threeBorrowers = (rng: Rng): [string, string, string] => rng.shuffle([...BORROWERS]).slice(0, 3) as [string, string, string];
const BANKS = ['Sthapana Bank', 'Mihira Bank', 'Uttarayan Bank', 'Samanvay Bank', 'Pushkarini Bank', 'Dakshina Bank'] as const;
export const pickBank = (rng: Rng): string => rng.pick(BANKS);

export const LAKH = 1_00_000;
export const CRORE = 1_00_00_000;
/** '₹ 40 crore' for a whole number of crores. */
export const crores = (sum: number): string => `₹ ${roundTo(sum / CRORE, 2).toLocaleString('en-IN')} crore`;
/** Basis points as a rate: 725 is '7.25%'. */
export const bps = (bp: number): string => `${toDecimals(bp / 100, 2)}%`;
/** Reference rate with a margin in basis points, as an option or a cell shows it. */
export const overRef = (bp: number, name = 'reference rate'): string => (Math.round(bp) === 0 ? name : `${name} ${bp < 0 ? '−' : '+'} ${bps(Math.abs(bp))}`);
/** The margin in basis points behind such a text; a bare name is nil. */
export const marginIn = (s: string): number => {
  const m = /([−+]) (\d+\.\d+)%/.exec(s);
  return m ? Math.round((m[1] === '−' ? -100 : 100) * Number(m[2])) : 0;
};
export const RATE: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)}%`, roundingNote: 'Rates in the options are rounded to two decimal places.' };
export const POINTS: OptionFormat = { dp: 0, text: (n) => `${Math.round(n)} basis points`, roundingNote: 'Figures in the options are rounded to whole basis points.' };

export const DAYS_365 = 'Interest is simple, for the exact number of days in a year of 365 days.';
export const DAYS_360 = 'Interest is simple, for the exact number of days in a year of 360 days.';
export const TO_RUPEE = 'Round to the nearest rupee.';
export const BP_NOTE = 'One basis point is 0.01%.';
/** True if x rounds to a whole rupee with room to spare. */
export const firm = (x: number, margin = 0.03): boolean => Math.abs(Math.abs(x - Math.floor(x)) - 0.5) >= margin;
/** Four decimals, as a table of discount factors prints them. */
export const f4 = (x: number): string => toDecimals(x, 4);
export const four = (x: number): number => roundTo(x, 4);
