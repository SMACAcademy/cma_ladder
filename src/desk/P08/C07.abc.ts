/** C07.d3: ABC analysis of a list of items, with the control that suits each class. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, pickFirm, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('C07');
/** Shares of the total value in per cent: class A from 15, class B from 5 to below 15, class C below 5. */
const SHARES = [
  [38, 24, 14, 9, 6, 4, 3, 2],
  [42, 21, 12, 10, 6, 4, 3, 2],
  [35, 27, 13, 11, 5, 4, 3, 2],
  [30, 22, 18, 10, 8, 6, 4, 2],
  [33, 20, 17, 11, 7, 6, 4, 2],
  [45, 19, 11, 9, 8, 4, 3, 1],
  [28, 25, 19, 9, 7, 6, 4, 2],
  [40, 26, 12, 8, 7, 4, 2, 1],
] as const;
const PRICES = [4, 5, 8, 10, 20, 25, 40, 50, 80, 100, 125, 200] as const;
const FROM = { A: 15, B: 5 } as const;
type Class = 'A' | 'B' | 'C';
const classOf = (share: number): Class => (share >= FROM.A ? 'A' : share >= FROM.B ? 'B' : 'C');

function build(rng: Rng): DeskSheet | null {
  const shares = rng.pick(SHARES);
  const total = rng.pick([200_000, 400_000, 500_000, 600_000, 800_000]);
  const prices = rng.shuffle([...PRICES]).slice(0, shares.length);
  const items = rng
    .shuffle(shares.map((share, k) => ({ share, value: (total * share) / 100, price: prices[k] as number })))
    .map((x, k) => ({ ...x, code: `S${k + 1}`, use: x.value / x.price }));
  if (items.some((x) => x.use % 1 !== 0 || x.use < 40)) return null;
  const ranked = [...items].sort((a, b) => b.value - a.value);
  const [firm, year] = [pickFirm(rng), rng.pick(['2025–26', '2026–27'])];
  const of = (c: Class) => ranked.filter((x) => classOf(x.share) === c);
  const value = (c: Class) => of(c).reduce((sum, x) => sum + x.value, 0);
  const share = (c: Class) => of(c).reduce((sum, x) => sum + x.share, 0);
  let running = 0;
  const lines = ranked.map((x, k) => {
    running += x.share;
    return [String(k + 1), x.code, num(x.use), num(x.price), num(x.value), `${x.share}%`, `${running}%`, classOf(x.share)];
  });
  const list = (c: Class) => of(c).map((x) => x.code).join(', ');

  return {
    prompt: {
      text: `${firm} wants to control its stores by ABC analysis. The figures for ${year} are given below. An item is put in class A if it makes up ${FROM.A}% or more of the total usage value, in class B if it makes up ${FROM.B}% or more but less than ${FROM.A}%, and in class C if it makes up less than ${FROM.B}%.\n\n(a) Prepare a statement that ranks the items by usage value and shows the class of each.\n(b) Show how many items each class has, with its value and its share of the total.\n(c) State how the control of each class should differ.`,
      tables: [{ head: ['Item', 'Units used in the year', 'Price of a unit'], rows: items.map((x) => [x.code, num(x.use), inr(x.price)]) }],
    },
    conventions: ['Usage value is units used × price.', 'Percentages are taken on the total usage value.'],
    checkpoints: [
      { id: 'total', label: 'Total usage value', unit: 'rupees', value: total, tolerance: 0, look: 'Multiply units by price for each item, then add all eight.' },
      { id: 'a', label: 'Value of class A', unit: 'rupees', value: value('A'), tolerance: 0, look: `Add the items that each make up ${FROM.A}% or more of the total.` },
      { id: 'aShare', label: 'Share of class A in the total', unit: 'percent', value: share('A'), tolerance: 0.05, look: 'Value of class A ÷ total usage value × 100.', fromOwn: (own) => (100 * (own.a ?? 0)) / (own.total ?? NaN) },
      { id: 'b', label: 'Value of class B', unit: 'rupees', value: value('B'), tolerance: 0, look: `Add the items from ${FROM.B}% up to, but not including, ${FROM.A}%.` },
      { id: 'c', label: 'Value of class C', unit: 'rupees', value: value('C'), tolerance: 0, look: 'What is left after classes A and B.', fromOwn: (own) => (own.total ?? 0) - (own.a ?? 0) - (own.b ?? 0) },
    ],
    answer: [
      {
        text: '**(a) Statement of items ranked by usage value**',
        tables: [{ head: ['Rank', 'Item', 'Units', 'Price (₹)', 'Usage value (₹)', 'Share', 'Running total', 'Class'], rows: [...lines, ['', '**Total**', '', '', `**${num(total)}**`, '**100%**', '', '']] }],
      },
      {
        text: '**(b) Summary by class**',
        tables: [
          {
            head: ['Class', 'Items', 'Number', 'Value (₹)', 'Share of value'],
            rows: [
              ...(['A', 'B', 'C'] as const).map((c) => [c, list(c), String(of(c).length), num(value(c)), `${share(c)}%`]),
              ['**Total**', '', '**8**', `**${num(total)}**`, '**100%**'],
            ],
          },
        ],
      },
      {
        text: [
          '**(c) Control of each class**',
          `1. **Class A** (${list('A')}): the closest control. Order often in small lots, keep safety stock low, count the items often, and let a senior person approve orders.`,
          `2. **Class B** (${list('B')}): ordinary control. Set stock levels, order in economic lots and review them from time to time.`,
          `3. **Class C** (${list('C')}): simple control. Buy in bulk, keep a generous safety stock and few records, since little money is tied up.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Usage value of all eight items worked out as units × price'),
      step(0.5, `Total usage value of ${inr(total)}`),
      step(1, 'Items ranked from the highest usage value to the lowest, with the share of each'),
      step(0.5, 'Class of every item marked by the given limits'),
      step(1, `Class A: ${list('A')}, worth ${inr(value('A'))} or ${share('A')}% of the total`),
      step(0.5, `Class B: ${list('B')}, worth ${inr(value('B'))} or ${share('B')}%`),
      step(0.5, `Class C: ${list('C')}, worth ${inr(value('C'))} or ${share('C')}%`),
      step(1, 'Control of class A: close, with small frequent orders and low safety stock'),
      step(0.5, 'Control of class B: ordinary, with set levels and regular review'),
      step(0.5, 'Control of class C: simple, with bulk buying and few records'),
    ],
    watch: [
      'Rank by **usage value**, not by the price of a unit and not by the units used.',
      'Follow the limits in the question. Class limits differ from firm to firm.',
      'Say what is **done** differently for each class. “Strict” and “loose” alone say little.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const read = (t: string | undefined) => Number((t ?? '').replace(/[^\d]/g, ''));
  const [high = NaN, low = NaN] = [...s.prompt.text.matchAll(/makes up (\d+)% or more/g)].map((m) => Number(m[1]));
  const values = (s.prompt.tables?.[0]?.rows ?? []).map((r) => read(r[1]) * read(r[2]));
  const total = values.reduce((x, y) => x + y, 0);
  const between = (from: number, to: number) => values.filter((v) => v * 100 >= from * total && v * 100 < to * total).reduce((x, y) => x + y, 0);
  const a = between(high, 101);
  return agrees(s, { total, a, aShare: (a / total) * 100, b: between(low, high), c: between(0, low) });
}

export const abcUnit = unitOf(3, 'ABC analysis of stores', 'A ranked statement, a summary by class and the control of each class', { build, verify });
