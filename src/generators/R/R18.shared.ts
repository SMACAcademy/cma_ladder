/** R18 to R20 shared pieces: exporters and importers with their goods, rates of a bank in a table, months of credit, gains and losses in words. */
import type { McqQuestion, Table } from '@/content/types';
import { table } from '@/content/rich';
import { roundTo } from '@/engine/math/round';
import type { Rng } from '../rng';
import { readNumber } from '../shared/objective';
import { AUD, CHF, EUR, GBP, SGD, USD, base, inr, r4, type Ccy, type Quote } from './R13.shared';

export * from './R13.shared';

/** 'a euro', 'an Australian dollar' */
export const an = (c: Ccy): string => `${/^[AEIO]/.test(c.one) ? 'an' : 'a'} ${c.one}`;
export const near = (x: number): number => roundTo(x, 0);
export const spread = (q: Quote): number => roundTo(q.ask - q.bid, 4);

export interface House {
  firm: string;
  /** 'cotton towels' */
  sells: string;
  /** 'a weaving machine' */
  buys: string;
}
const HOUSES: readonly House[] = [
  { firm: 'Tapti Towels', sells: 'cotton towels', buys: 'a weaving machine' },
  { firm: 'Nilachal Marine', sells: 'dried fish', buys: 'a freezing plant' },
  { firm: 'Vetrivel Gears', sells: 'gear boxes', buys: 'a grinding machine' },
  { firm: 'Kalpana Carpets', sells: 'hand-knotted carpets', buys: 'fine wool' },
  { firm: 'Sahyadri Cashews', sells: 'cashew nuts', buys: 'a sorting machine' },
  { firm: 'Meghdoot Umbrellas', sells: 'umbrellas', buys: 'coated cloth' },
  { firm: 'Aravali Marbles', sells: 'marble tiles', buys: 'cutting wheels' },
  { firm: 'Subarna Bells', sells: 'temple bells', buys: 'tin ingots' },
  { firm: 'Pavana Fans', sells: 'ceiling fans', buys: 'copper wire' },
  { firm: 'Lalitha Garments', sells: 'school uniforms', buys: 'a printing machine' },
  { firm: 'Chandan Soaps', sells: 'sandal soap', buys: 'perfume oils' },
  { firm: 'Bhoomi Tractors', sells: 'small tractors', buys: 'diesel pumps' },
];
export const pickHouse = (rng: Rng): House => rng.pick(HOUSES);

const PLACES: Record<string, readonly string[]> = {
  [USD.sign]: ['Dallas', 'Chicago', 'Boston'], [EUR.sign]: ['Lyon', 'Milan', 'Hamburg'], [GBP.sign]: ['Leeds', 'Bristol', 'Glasgow'], [SGD.sign]: ['Singapore'], [AUD.sign]: ['Perth', 'Sydney'], [CHF.sign]: ['Basel', 'Geneva'],
};
export const placeOf = (rng: Rng, c: Ccy): string => rng.pick(PLACES[c.sign] as readonly string[]);

export const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'] as const;
export const monthsText = (m: number): string => (m === 1 ? 'one month' : `${WORDS[m] ?? m} months`);
/** 'in three months' as printed, back into 3. */
export const monthsIn = (text: string, re: RegExp): number => WORDS.indexOf((re.exec(text)?.[1] ?? '') as (typeof WORDS)[number]);

/** Interest of a year, and money months as twelfths. */
export const SIMPLE = 'Interest is simple, with a month as one twelfth of a year.';
export const RUPEE = 'Round the answer to the nearest rupee.';

/** The interest of `m` months at `r` per cent a year gives a factor that ends within four decimals, so that the printed one is the exact one. */
export const neat = (r: number, m: number): boolean => (r * m) % 3 === 0;
/** `x` lies between two figures of `d` decimals, so that a sum and its printed parts may be rounded to different sides. */
export const tied = (x: number, d: number): boolean => { const v = Math.abs(x) * 10 ** d; return Math.abs(v - Math.floor(v) - 0.5) < 1e-5; };

/** Rates of the bank, one row for each time of delivery. The caption says which currency is priced in which. */
export const rateTable = (c: Ccy, rows: readonly (readonly [string, Quote])[]): Table =>
  table([`₹ per ${base(c)}`, 'Bid', 'Ask'], rows.map(([l, q]) => [l, r4(q.bid), r4(q.ask)]));
type Q = Pick<McqQuestion, 'prompt'>;
/** The two rates in the row that begins with this label. */
export function rateIn(q: Q, label: string, t = 0): Quote {
  const row = q.prompt.tables?.[t]?.rows.find((r) => r[0] === label);
  return { bid: readNumber(row?.[1]), ask: readNumber(row?.[2]) };
}

export const moved = (q: Quote, by: number, wider = 0): Quote => ({ bid: roundTo(q.bid + by, 4), ask: roundTo(q.ask + by + wider, 4) });
/** A move in steps of 0.0025, given in per cent of the rate. */
export const stepOf = (rate: number, pct: number): number => roundTo(Math.round((rate * pct) / 100 / 0.0025) * 0.0025, 4);

/** 'A gain of ₹ 1,20,000' or 'A loss of ₹ 1,20,000'. */
export const outcome = (x: number): string => `${x > 0 ? 'A gain' : 'A loss'} of ${inr(Math.abs(x))}`;
