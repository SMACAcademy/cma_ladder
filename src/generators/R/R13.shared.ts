/** R13 to R17 shared pieces: currencies with believable rates, quotations in one fixed style and their readers, customers and banks, and questions whose options lie close together. */
import type { CommonError, McqQuestion } from '@/content/types';
import { rich } from '@/content/rich';
import type { Quote } from '@/engine/markets/quotations';
import { formatRupees } from '@/engine/math/money';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import { meta, withRetries, type FigureParts, type Head } from '../C/costing.shared';
import type { Rng } from '../rng';
import { asShown, shows, solution, textMcq, type McqBody, type OptionFormat } from '../shared/objective';

export { classifyTemplate, computedTextTemplate, err, fact, factTemplate, figureTemplate, grab, item, matchTemplate, percents, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, RUPEES, PERCENT, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
export { at, dec, keyed, tidy, twoMarks, whole } from '../K/K16.shared';
export { patiently, rowsOf } from '../K/K19.shared';
export { evenly } from '../K/K20.shared';
export type { Quote };

export interface Ccy {
  /** 'US $' */
  sign: string;
  /** 'US dollar' */
  one: string;
  /** 'US dollars' */
  many: string;
  /** Rupees for one unit (or for 100): lowest and highest mid rate. */
  mid: readonly [number, number];
  /** Units for which the rupee price is given. */
  per: 1 | 100;
}
export const USD: Ccy = { sign: 'US $', one: 'US dollar', many: 'US dollars', mid: [88, 97], per: 1 };
export const EUR: Ccy = { sign: '€', one: 'euro', many: 'euros', mid: [100, 112], per: 1 };
export const GBP: Ccy = { sign: '£', one: 'pound', many: 'pounds', mid: [115, 128], per: 1 };
export const SGD: Ccy = { sign: 'S $', one: 'Singapore dollar', many: 'Singapore dollars', mid: [67, 75], per: 1 };
export const AUD: Ccy = { sign: 'A $', one: 'Australian dollar', many: 'Australian dollars', mid: [57, 65], per: 1 };
export const CHF: Ccy = { sign: 'CHF', one: 'Swiss franc', many: 'Swiss francs', mid: [106, 119], per: 1 };
export const JPY: Ccy = { sign: '¥', one: 'yen', many: 'yen', mid: [56, 66], per: 100 };
export const CURRENCIES: readonly Ccy[] = [USD, EUR, GBP, SGD, AUD, CHF];
/** 'a US dollar', 'an Australian dollar' */
export const aOne = (c: Ccy): string => `${c === AUD ? 'an' : 'a'} ${c.one}`;
export const pickCcy = (rng: Rng): Ccy => rng.pick(CURRENCIES);

/** 'US $ 4,50,000' */
export const plain = (n: number): string => formatRupees(n).replace(/₹ /, '');
export const fc = (c: Ccy | string, n: number): string => `${typeof c === 'string' ? c : c.sign} ${plain(n)}`;
/** The same with two decimals. */
export const fc2 = (c: Ccy | string, n: number): string => `${typeof c === 'string' ? c : c.sign} ${formatRupees(n, { paise: true }).replace(/₹ /, '')}`;
/** A figure as it is printed with so many decimals, to go on with. */
export const printed = (x: number, dp: number): number => Number(toDecimals(x, dp));
/** True if the way through the printed middle figures ends at the same printed result as the exact way. */
export const lands = (byPrinted: number, exact: number, dp: number): boolean => toDecimals(byPrinted, dp) === toDecimals(exact, dp);
export const inr = (n: number): string => formatRupees(n);
export const r4 = (x: number): string => toDecimals(x, 4);
export const r2 = (x: number): string => toDecimals(x, 2);
export const p2 = (x: number): string => `${toDecimals(x, 2)}%`;
/** '₹ 92.4025' */
export const rs4 = (x: number): string => `₹ ${r4(x)}`;

/** The one way in which every quotation is written: '₹ per US $: bid 92.3025, ask 92.3275'. */
export const quoteText = (quoted: string, base: string, q: Quote): string => `${quoted} per ${base}: bid ${r4(q.bid)}, ask ${r4(q.ask)}`;
export const base = (c: Ccy): string => (c.per === 1 ? c.sign : `${c.sign} ${c.per}`);
export const inRupees = (c: Ccy, q: Quote): string => quoteText('₹', base(c), q);
/** Says how many units of which currency the quotation gives. */
export const SAYS = (c: Ccy): string => `The quotation gives the rupees for ${c.per === 1 ? `one ${c.one}` : `${c.per} ${c.many}`}. Bid and ask are the rates of the bank.`;

/** A quotation round a mid rate. `spread` is its width in per cent; both rates are multiples of 0.0025. */
export function drawQuote(rng: Rng, c: Ccy, spread: readonly [number, number] = [0.25, 0.4]): Quote {
  const bid = roundTo(rng.int(c.mid[0] * 40, c.mid[1] * 40) / 40, 4);
  const width = Math.max(1, Math.round((bid * rng.int(spread[0] * 1000, spread[1] * 1000)) / 1000 / 100 / 0.0025)) * 0.0025;
  return { bid, ask: roundTo(bid + width, 4) };
}

/** Every quotation of a text, in order. */
export function quotesIn(text: string): (Quote & { pair: string })[] {
  return [...text.matchAll(/(₹|US \$|A \$|S \$|€|£|¥|CHF) per ((?:₹|US \$|A \$|S \$|€|£|¥|CHF)(?: 100)?): bid (\d+\.\d+), ask (\d+\.\d+)/g)].map((m) => ({ pair: `${m[1]}/${m[2]}`, bid: Number(m[3]), ask: Number(m[4]) }));
}
export const quoteOf = (q: Pick<McqQuestion, 'prompt'>, i = 0): Quote & { pair: string } => quotesIn(q.prompt.text)[i] as Quote & { pair: string };

const TRADERS: readonly { firm: string; sells: string; buys: string }[] = [
  { firm: 'Kaveri Silks', sells: 'silk scarves', buys: 'dyes' },
  { firm: 'Himgiri Tea', sells: 'tea', buys: 'packing machines' },
  { firm: 'Sagarika Seafoods', sells: 'frozen prawns', buys: 'freezers' },
  { firm: 'Ajeya Castings', sells: 'pump casings', buys: 'moulding sand' },
  { firm: 'Ratnagiri Spices', sells: 'pepper', buys: 'grinding mills' },
  { firm: 'Chitrakoot Crafts', sells: 'brass lamps', buys: 'polishing tools' },
  { firm: 'Navika Software', sells: 'ticketing software', buys: 'servers' },
  { firm: 'Padmini Leather', sells: 'leather bags', buys: 'zips and buckles' },
  { firm: 'Udaya Pharma', sells: 'tablets', buys: 'testing equipment' },
  { firm: 'Vanaja Furniture', sells: 'garden chairs', buys: 'wood glue' },
];
export const pickTrader = (rng: Rng) => rng.pick(TRADERS);
const BANKS = ['Annapurna Bank', 'Sahakar Bank', 'Vindhya Bank', 'Palar Bank', 'Meru Bank', 'Kuber Bank', 'Sindhu Bank', 'Tarang Bank'] as const;
export const pickBank = (rng: Rng): string => rng.pick(BANKS);
export const banks = (rng: Rng, n: number): string[] => rng.shuffle(BANKS).slice(0, n);
/** Foreign amounts of a trading firm. */
export const pickAmount = (rng: Rng, from = 40, to = 480): number => rng.int(from, to) * 1000;

export const RATE4 = (c: string, quoted = '₹'): OptionFormat => ({ dp: 4, text: (n) => `${quoted} ${r4(n)} per ${c}`, roundingNote: 'Rates in the options are rounded to four decimal places.' });

/** Options that differ by at least 0.5% of the answer. */
export const HALF_PER_CENT = (answer: number): number => answer * 0.005;
/**
 * A question whose options are figures that may lie close together, as the two sides of a quotation do. `apart` is the
 * smallest distance between any two options, or a function that gives it for an answer. `check` recomputes the answer from the printed question.
 */
export function fineTemplate(h: Head & { format: OptionFormat | ((q: FigureParts) => OptionFormat); apart: number | ((answer: number) => number); build: (rng: Rng) => (FigureParts & { format?: OptionFormat }) | null; check: (q: McqQuestion) => number }): Template<McqQuestion> {
  return {
    ...meta(h, 'mcq', 1),
    generate: withRetries((rng): McqBody | null => {
      const p = h.build(rng);
      if (p === null || !(p.answer > 0)) return null;
      const f = p.format ?? (typeof h.format === 'function' ? h.format(p) : h.format);
      const answer = asShown(p.answer, f.dp);
      const far = (a: number, b: number) => Math.abs(a - b) >= (typeof h.apart === 'number' ? h.apart : h.apart(answer)) - 1e-9;
      const kept: CommonError<number>[] = [];
      for (const e of p.errors) {
        const value = asShown(e.value, f.dp);
        const fits = Number.isFinite(value) && value > 0 && far(value, answer) && value <= 10 * answer && value >= answer / 10 && kept.every((k) => far(k.value, value));
        if (fits) kept.push({ ...e, value });
        else if (e.key === true) return null;
      }
      const key = kept.find((e) => e.key === true);
      const rest = kept.filter((e) => e !== key);
      if (key === undefined || rest.length < 2) return null;
      // The place of the answer among the sorted options is drawn evenly from the places that the slips allow.
      const pairs = rest.flatMap((a, i) => rest.slice(i + 1).map((b) => [a, b] as const));
      const rank = ([a, b]: readonly [CommonError<number>, CommonError<number>]) => [key, a, b].filter((e) => e.value < answer).length;
      const wanted = rng.pick([...new Set(pairs.map(rank))].sort());
      const [a, b] = rng.pick(pairs.filter((x) => rank(x) === wanted));
      const conventions = [...(p.conventions ?? [])];
      if (!conventions.some((c) => /decimal|nearest/.test(c)) && (Math.abs(answer - p.answer) > 1e-7 || [key, a, b].some((e) => !p.errors.some((x) => Math.abs(x.value - e.value) < 1e-7)))) conventions.push(f.roundingNote);
      return textMcq(rng, { prompt: rich(p.text, p.tables), conventions, ...solution(p), correct: f.text(answer), errors: [key, a, b].map((e) => ({ ...e, value: f.text(e.value) })) });
    }),
    verify: (q) => q.options.length === 4 && q.errors.length === 3 && q.errors.filter((e) => e.key === true).length === 1 && q.errors.every((e) => e.value !== q.answer) && shows(q, h.check(q)),
  };
}
