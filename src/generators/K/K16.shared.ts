/** K16 to K20 shared pieces: the cast of new products, percentages, minutes and small formatters. */
import { toDecimals } from '@/engine/math/round';
import type { CommonError } from '@/content/types';
import { formatRupees, isWhole } from '@/engine/math/money';
import type { Rng } from '../rng';
import type { FigureFormat, OptionFormat } from '../shared/objective';

export { twoMarks } from '../C/C10.shared';

export const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
export const tidy = (x: number): number => Math.round(x * 1e6) / 1e6;
export const whole = (...xs: number[]): boolean => xs.every((x) => isWhole(tidy(x)));
/** 42.5%, never 42.500000001%. */
export const pct = (x: number): string => `${tidy(x)}%`;
export const dec = (x: number, dp = 2): string => toDecimals(x, dp);
/** ₹ 42 or ₹ 42.50. */
export const rate = (n: number): string => (isWhole(tidy(n)) ? formatRupees(tidy(n)) : formatRupees(tidy(n), { paise: true }));
/** ₹ 2,00,000 or −₹ 2,00,000. */
export const cash = (x: number): string => (x < 0 ? `−${formatRupees(-x)}` : formatRupees(x));
/** A cell with its sign. */
export const readCash = (s: string | undefined): number => {
  const m = /\d[\d,]*(?:\.\d+)?/.exec(s ?? '');
  return m ? (/^\s*[−(-]/.test(s ?? '') ? -1 : 1) * Number(m[0].replace(/,/g, '')) : NaN;
};

/** Rupees with paise on every option. */
export const PAISE: OptionFormat = { dp: 2, text: (n) => formatRupees(n, { paise: true }), roundingNote: 'Amounts in the options are rounded to two decimal places.' };
export const INDEX: FigureFormat & OptionFormat = { dp: 2, signed: false, text: (n) => dec(n), roundingNote: 'Figures in the options are rounded to two decimal places.' };
export const MINUTES: OptionFormat = { dp: 0, text: (n) => `${Math.round(n)} minutes`, roundingNote: 'Times are rounded to the nearest whole minute.' };

/** Slips that are not whole rupees are dropped, so that no option looks odd beside the others. */
export const wholeSlips = (es: readonly CommonError<number>[]): CommonError<number>[] => es.filter((e) => isWhole(tidy(e.value))).map((e) => ({ ...e, value: tidy(e.value) }));

/** One of the first `among` slips, the commonest ones, becomes the main mistake, so that the right figure does not always lie on the same side of it. */
export function keyed(rng: Rng, es: readonly CommonError<number>[], among = 2): CommonError<number>[] {
  const k = rng.int(0, among - 1);
  return es.map((e, i) => ({ value: e.value, mistake: e.mistake, why: e.why, ...(i === k ? { key: true as const } : {}) }));
}

/** A new product whose cost is shared by what its parts do for the buyer. */
export interface Newcomer {
  firm: string;
  /** 'a small room cooler' */
  thing: string;
  /** 'cooler' */
  one: string;
  many: string;
  /** Total cost of the parts at which it is drafted, in rupees; a multiple of 100. */
  size: readonly number[];
  parts: readonly [string, string, string, string];
  functions: readonly [string, string, string];
  /** Share of each part in each function, in percent. */
  shares: readonly (readonly [number, number, number, number])[];
}

export const NEWCOMERS: readonly Newcomer[] = [
  { firm: 'Himjal Appliances', thing: 'a small room cooler', one: 'cooler', many: 'coolers', size: [4000, 5000, 6000], parts: ['Fan and motor', 'Tank and pump', 'Body and wheels', 'Control panel'], functions: ['Cools the room', 'Easy to move and fill', 'Uses little power'], shares: [[60, 30, 10, 0], [0, 20, 70, 10], [60, 20, 0, 20]] },
  { firm: 'Pathik Cycles', thing: 'an electric bicycle for commuters', one: 'bicycle', many: 'bicycles', size: [20000, 24000, 25000], parts: ['Battery', 'Motor', 'Frame and wheels', 'Lights and display'], functions: ['Goes far on one charge', 'Safe on the road', 'Easy to handle'], shares: [[60, 30, 10, 0], [0, 10, 60, 30], [10, 20, 60, 10]] },
  { firm: 'Rasoi Machines', thing: 'a quiet mixer', one: 'mixer', many: 'mixers', size: [2000, 2500, 3000], parts: ['Motor', 'Jars and blades', 'Body', 'Switch and timer'], functions: ['Grinds fine', 'Makes little noise', 'Easy to clean and use'], shares: [[40, 60, 0, 0], [60, 10, 30, 0], [0, 40, 30, 30]] },
  { firm: 'Drishti Optics', thing: 'a microscope for schools', one: 'microscope', many: 'microscopes', size: [4000, 5000, 6000], parts: ['Lenses', 'Stand and stage', 'Lamp', 'Case'], functions: ['Gives a clear picture', 'Stands firm in use', 'Safe to carry and store'], shares: [[70, 10, 20, 0], [10, 80, 0, 10], [0, 20, 0, 80]] },
  { firm: 'Arogya Instruments', thing: 'a blood pressure monitor for homes', one: 'monitor', many: 'monitors', size: [1200, 1500, 2000], parts: ['Sensor and pump', 'Cuff', 'Display', 'Case and battery'], functions: ['Reads correctly', 'Easy to read and use', 'Lasts long'], shares: [[60, 30, 10, 0], [0, 30, 60, 10], [30, 20, 10, 40]] },
  { firm: 'Vishram Seating', thing: 'an office chair', one: 'chair', many: 'chairs', size: [5000, 6000, 8000], parts: ['Seat and back', 'Base and wheels', 'Height lift', 'Armrests'], functions: ['Comfortable all day', 'Fits people of any size', 'Lasts for years'], shares: [[60, 0, 10, 30], [20, 0, 60, 20], [20, 50, 20, 10]] },
  { firm: 'Khet Pumps', thing: 'a solar pump for small farms', one: 'pump set', many: 'pump sets', size: [40000, 50000, 60000], parts: ['Solar panels', 'Motor and pump', 'Controller', 'Stand and pipes'], functions: ['Lifts enough water', 'Runs without care', 'Stands wind and rain'], shares: [[50, 40, 10, 0], [10, 40, 40, 10], [20, 0, 10, 70]] },
  { firm: 'Urja Gadgets', thing: 'a power bank for travellers', one: 'power bank', many: 'power banks', size: [1000, 1200, 1500], parts: ['Cells', 'Circuit', 'Casing', 'Cable and sockets'], functions: ['Holds a long charge', 'Safe in a bag', 'Handy to use'], shares: [[80, 20, 0, 0], [30, 50, 20, 0], [0, 10, 60, 30]] },
];
export const pickNewcomer = (rng: Rng): Newcomer => rng.pick(NEWCOMERS);

/** What buyers think of the three functions, in percent. */
export const WEIGHTS: readonly (readonly [number, number, number])[] = [[50, 30, 20], [40, 40, 20], [40, 30, 30], [30, 50, 20], [60, 20, 20], [50, 20, 30], [30, 40, 30], [20, 50, 30], [40, 20, 40], [20, 40, 40]];

/** Four shares of a cost, multiples of 5 between 10 and 45, adding to 100. */
export function costShares(rng: Rng): [number, number, number, number] | null {
  const a = [0, 0, 0].map(() => rng.step(10, 45, 5));
  const d = 100 - at(a, 0) - at(a, 1) - at(a, 2);
  return d >= 10 && d <= 45 ? [at(a, 0), at(a, 1), at(a, 2), d] : null;
}

const FIRMS = [
  'Alaknanda Industries', 'Bhima Products', 'Chenab Works', 'Damodar Enterprises', 'Gandak Makers', 'Hemavati Industries',
  'Jhelum Products', 'Kabini Works', 'Lohit Enterprises', 'Mandovi Makers', 'Noyyal Industries', 'Penna Products',
] as const;
export const pickFirm = (rng: Rng): string => rng.pick(FIRMS);
