/** V01.d3: accelerated percentages (MACRS) against equal amounts, with a sale before the table ends. */
import { MACRS, cashOfSale, macrsCharges } from '@/engine/investment/projectFlows';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { RATES, amount, at, byYear, closing, dot, factorText, factorsOf, grab, near, patient, sum, tidy, yearColumn } from './V01.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Suvarna Software', one: 'server', place: 'its data centre in Texas' },
  { firm: 'Nalanda Diagnostics', one: 'blood analyser', place: 'its laboratory in Ohio' },
  { firm: 'Konark Couriers', one: 'delivery truck', place: 'its depot in New Jersey' },
  { firm: 'Mandakini Films', one: 'studio camera set', place: 'its studio in California' },
  { firm: 'Vindhya Seeds', one: 'seed cleaner', place: 'its farm in Iowa' },
] as const;
/** Half a year in the first year and again in the year of the sale. */
const EVEN = [10, 20, 20, 10];
const pct = (x: number) => `${toDecimals(x, 2)}%`;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.pick(RATES);
  const f = factorsOf(k, 4);
  const cost = rng.step(8, 40, 1) * 2_50_000;
  const t = rng.pick([20, 25, 30]);
  const price = Math.round((cost * rng.pick([0.1, 0.15, 0.3, 0.45, 0.5])) / 50_000) * 50_000;
  const fast = macrsCharges(cost, MACRS[5], 4).map(tidy);
  const even = EVEN.map((p) => (cost * p) / 100);
  const [b1, b2] = [tidy(cost - sum(fast)), cost - sum(even)];
  const [s1, s2] = [tidy(cashOfSale(price, b1, t)), tidy(cashOfSale(price, b2, t))];
  const more = fast.map((x, i) => tidy(((x - at(even, i)) * t) / 100));
  const gap = tidy(s2 - s1);
  const total = tidy(sum(more) - gap);
  const worth = near(dot(more, f) - gap * at(f, 3));
  if (!clean(b1, s1, s2, ...fast) || Math.abs(price - b1) < 20_000 || Math.abs(price - b2) < 20_000 || total !== 0 || worth < 1_000) return null;
  const word = (b: number) => (price > b ? 'gain' : 'loss');
  const first = tidy(at(more, 0) + at(more, 1));
  return {
    prompt: {
      text: `${c.firm} has a company in the United States. It buys a ${c.one} for ${c.place}. In rupees, the cost is ${inr(cost)}. The ${c.one} will be used for 4 years and sold at the end of year 4 for ${inr(price)}. For tax, the company may choose one of two methods and must keep to it:\n- **Method A**, the accelerated percentages of the 5-year class (MACRS).\n- **Method B**, equal amounts over 5 years.\n\nBoth count half a year in the first year. Both again count only half in the year of a sale, and method B in the table shows this already. For method A, the table shows the percentages as they are when nothing is sold.\n\nThe tax rate is ${t}% on profits and on gains. The cost of capital is ${k}%.\n\n(a) Find the value for tax on the day of the sale under each method.\n(b) What does the sale bring after tax under each method?\n(c) Show that both methods lead to the same tax over the 4 years together.\n(d) By how much is method A worth more in money of today?\n(e) The company expects tax losses in the first years and cannot say when it will earn a profit. Does your answer still hold?`,
      tables: [byYear([['Method A', MACRS[5].slice(0, 4).map(pct)], ['Method B', EVEN.map(pct)], [`Factor at ${k}%`, f.map((x) => factorText(x))]], 1, 'Percentages of cost')],
    },
    conventions: ['Tax is paid or saved at the end of each year. For (a) to (d), the company has other profits.', 'The value at the end plays no part in either method.', 'Work to the nearest rupee.'],
    checkpoints: [
      amount('b1', 'Value for tax at the sale, method A', b1, 'Add up the percentages. How much of the last one is allowed?'),
      amount('b2', 'Value for tax at the sale, method B', b2, 'The table holds the half years already.'),
      amount('s1', 'Sale after tax, method A', s1, 'Compare the price with the value for tax. A loss saves tax.', (own) => near(price - ((price - (own.b1 ?? 0)) * t) / 100)),
      amount('s2', 'Sale after tax, method B', s2, 'Compare the price with the value for tax. A loss saves tax.', (own) => near(price - ((price - (own.b2 ?? 0)) * t) / 100)),
      amount('worth', 'Method A is worth more by', worth, 'Discount the difference in tax saved, year by year, and the difference in what the sale brings.', (own) => near(dot(more, f) - ((own.s2 ?? 0) - (own.s1 ?? 0)) * at(f, 3)), 0.001),
    ],
    answer: [
      { text: `**(a) Value for tax at the end of year 4**\nMethod A: 20.00% + 32.00% + 19.20% + half of 11.52% = 76.96% is written off. Left: 23.04% of ${num(cost)} = **${inr(b1)}**.\nMethod B: 10% + 20% + 20% + 10% = 60% is written off. Left: 40% of ${num(cost)} = **${inr(b2)}**.` },
      {
        text: '**(b) What the sale brings**',
        tables: [{
          head: ['Line', 'Method A (₹)', 'Method B (₹)'],
          rows: [
            ['Price', num(price), num(price)],
            ['Value for tax', num(b1), num(b2)],
            ['Gain, or loss in brackets', price > b1 ? num(price - b1) : `(${num(b1 - price)})`, price > b2 ? num(price - b2) : `(${num(b2 - price)})`],
            [`Tax at ${t}%, or tax saved in brackets`, price > b1 ? num(tidy(((price - b1) * t) / 100)) : `(${num(tidy(((b1 - price) * t) / 100))})`, price > b2 ? num(tidy(((price - b2) * t) / 100)) : `(${num(tidy(((b2 - price) * t) / 100))})`],
            ['**Sale after tax**', `**${num(s1)}**`, `**${num(s2)}**`],
          ],
        }],
      },
      {
        text: '**(c) and (d) Tax saved, method A less method B**',
        tables: [closing(
          byYear([['Depreciation A', fast], ['Depreciation B', even], ['Tax saved more (less)', more], ['Factor', f.map((x) => factorText(x))], ['Present value', more.map((x, i) => near(x * at(f, i)))]], 1, 'Figures in ₹'),
          ['Sale, end of year 4', '', '', `(${num(gap)})`, factorText(at(f, 3)), `(${num(near(gap * at(f, 3)))})`],
          ['**Total**', '', '', '**0**', '', `**${num(worth)}**`],
        )],
      },
      { text: `The column of tax saved adds up to nil. Method A saves more tax in years 1 and 2, ${inr(first)} in all. It gives the same sum back in years 3 and 4, through smaller charges and the ${word(b1)} at the sale. Only the dates differ, and this is worth **${inr(worth)}** today.` },
      { text: `**(e) With tax losses in the first years**\nThe answer no longer holds as it stands. A charge saves tax only when there is a profit to set it against. If the company has losses, the large charges of years 1 and 2 only make the losses carried forward larger. The gain of ${inr(worth)} shrinks with every year of waiting. It vanishes if both methods are used up in the same later years. If the law limits the time for carrying losses forward, method A could even be the worse one.\n\n**Advice:** choose method A if the company, or the group with which it is taxed, has enough profit in the first years. If not, plan the profits year by year before choosing, as the choice cannot be changed later.` },
    ],
    guide: [
      step(1, `Method A: half of the last percentage, and a value for tax of ${inr(b1)}`),
      step(0.5, `Method B: a value for tax of ${inr(b2)}`),
      step(1, `Sale after tax: ${inr(s1)} and ${inr(s2)}`),
      step(1, 'Difference in tax saved for each year'),
      step(1, 'Total of the differences, with the sale, shown to be nil'),
      step(1, `Method A worth ${inr(worth)} more in money of today`),
      step(1, 'Answer to (e): charges save tax only against profits, so the gain shrinks or vanishes'),
      step(0.5, 'Advice that names its condition'),
    ],
    watch: [
      'The percentages of MACRS are taken of the full cost each year, and not of what is left.',
      'In the year of the sale only half of that year’s percentage is allowed.',
      'Faster depreciation saves the same tax sooner. It does not save more tax.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const read = (head: string) => (s.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[s.prompt.tables?.[0]?.head.indexOf(head) ?? 0] ?? '').replace('%', '')));
  const [pa, pb, f] = [read('Method A'), read('Method B'), yearColumn(s, 'Factor')];
  const [cost, price, t] = [/the cost is ₹ ([\d,]+)/, /year 4 for ₹ ([\d,]+)/, /tax rate is (\d+)%/].map((x) => grab(s, x)) as [number, number, number];
  // Each method alone: tax saved in the years and on the last day, all discounted.
  const alone = (ps: readonly number[]) => {
    const left = cost * (1 - sum(ps) / 100);
    const last = price * (1 - t / 100) + (left * t) / 100;
    return { left, last, total: (cost * t * sum(ps)) / 10_000 + last, pv: ps.reduce((v, p, i) => v + ((cost * p * t) / 10_000) * at(f, i), 0) + last * at(f, 3) };
  };
  const [a, b] = [alone(pa.map((p, i) => (i === 3 ? p / 2 : p))), alone(pb)];
  return Math.abs(a.total - b.total) < 0.01 && agrees(s, { b1: near(a.left), b2: near(b.left), s1: near(a.last), s2: near(b.last), worth: near(a.pv - b.pv) });
}

export const speedUnit = unitsFor('V01')(3, 'Fast or even: depreciation for an American company', 'Values for tax, a sale before the table ends, equal tax in total, the worth of the speed, and its condition', { build: patient(build, 200), verify });
