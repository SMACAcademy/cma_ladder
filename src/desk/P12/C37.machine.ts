/** C37.d1: the year in which an old machine should be replaced. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { at, grab, rupeeCheck, statement } from './C36.kit';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const YEARS = ['Year 1', 'Year 2', 'Year 3'] as const;
const sum = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0);

function attempt(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const pct = rng.pick([8, 10, 12]);
  const life = rng.pick([5, 8, 10]);
  const end = rng.step(20_000, 80_000, 10_000);
  const price = end + life * rng.step(20_000, 60_000, 5000);
  const running = rng.step(60_000, 120_000, 5000);
  const depreciation = (price - end) / life;
  const interest = (price * pct) / 100;
  const fresh = depreciation + interest + running;
  const start = rng.step(60_000, 150_000, 10_000);
  const falls = [rng.step(15_000, 30_000, 5000), rng.step(10_000, 20_000, 5000), rng.step(5000, 15_000, 5000)];
  const sale = [start, start - at(falls, 0), start - at(falls, 0) - at(falls, 1), start - sum(falls)];
  const book = start + rng.step(20_000, 90_000, 10_000);
  const oldRun = running + rng.step(20_000, 60_000, 5000);
  const runs = [0, 1, 2].map((i) => oldRun + i * rng.step(5000, 15_000, 5000));
  const repairs = [rng.step(5000, 20_000, 5000), 0, 0];
  repairs[1] = at(repairs, 0) + rng.step(10_000, 30_000, 5000);
  repairs[2] = at(repairs, 1) + rng.step(15_000, 40_000, 5000);
  const tied = [0, 1, 2].map((i) => (at(sale, i) * pct) / 100);
  const old = [0, 1, 2].map((i) => at(runs, i) + at(repairs, i) + at(falls, i) + at(tied, i));
  const keep = old.filter((x) => x < fresh).length;
  if (at(sale, 3) <= 0 || !clean(interest, ...tied) || at(old, 0) >= at(old, 1) || at(old, 1) >= at(old, 2) || keep < 1 || keep > 2 || old.some((x) => Math.abs(x - fresh) < 2000)) return null;
  const plan = sum(old.slice(0, keep)) + (3 - keep) * fresh;
  const saved = 3 * fresh - plan;
  if (new Set([fresh, ...old, plan, saved]).size < 6) return null;
  const when = keep === 1 ? 'at the end of Year 1' : 'at the end of Year 2';

  return {
    prompt: {
      text: `${firm} has an old machine that stands in the books at ${inr(book)}. Its sale value today is ${inr(start)}. The machine can work for three more years, but its repairs grow. A new machine costs ${inr(price)}. It lasts ${life} years, can be sold for ${inr(end)} at the end, and costs ${inr(running)} a year to run. The new machine will be on sale at the same price in each of the next three years.\n\n(a) What does the new machine cost for a year?\n(b) What does the old machine cost in each of the next three years?\n(c) When should the old machine be replaced? What does the firm save over the three years by this plan, compared with replacing it today?\n(d) The works manager says that the firm cannot replace a machine that would be sold at a loss. Answer in one or two sentences.`,
      tables: [
        {
          caption: 'The old machine',
          head: ['Particulars', ...YEARS],
          rows: [
            ['Running cost', ...runs.map(inr)],
            ['Repairs', ...repairs.map(inr)],
            ['Sale value at the end of the year', ...sale.slice(1).map(inr)],
          ],
        },
      ],
    },
    conventions: [
      'Depreciation of the new machine is by equal amounts.',
      `Interest is ${pct}% a year, on the full price of the new machine and on the sale value of the old one at the start of each year.`,
      'Both machines do the same work. Tax is left out.',
    ],
    checkpoints: [
      rupeeCheck('fresh', 'Cost of the new machine for a year', fresh, 'Depreciation, interest and running cost.'),
      rupeeCheck('first', 'Cost of the old machine in Year 1', at(old, 0), 'Running cost, repairs, fall in sale value, and interest on the sale value at the start.'),
      rupeeCheck('second', 'Cost of the old machine in Year 2', at(old, 1), 'The same four items, with the sale value at the start of Year 2.'),
      rupeeCheck('plan', 'Cost of the best plan over the three years', plan, 'Take the cheaper machine for each year.', (o) => (keep === 1 ? (o.first ?? 0) + 2 * (o.fresh ?? 0) : (o.first ?? 0) + (o.second ?? 0) + (o.fresh ?? 0))),
      rupeeCheck('saved', 'Saving against replacing today', saved, 'Three years with the new machine, less the best plan.', (o) => 3 * (o.fresh ?? 0) - (o.plan ?? 0)),
    ],
    answer: [
      {
        text: '**(a) The new machine for a year**',
        tables: [
          statement('Cost for a year (₹)', ['New machine'], [
            [`Depreciation: (${num(price)} − ${num(end)}) ÷ ${life}`, depreciation],
            [`Interest: ${pct}% of ${num(price)}`, interest],
            ['Running cost', running],
            ['**Cost for a year**', fresh],
          ]),
        ],
      },
      {
        text: '**(b) The old machine, year by year**',
        tables: [
          statement('Cost of keeping it (₹)', [...YEARS], [
            ['Running cost', ...runs],
            ['Repairs', ...repairs],
            ['Fall in sale value', ...falls],
            [`Interest: ${pct}% of the sale value at the start`, ...tied],
            ['**Cost of the year**', ...old],
          ]),
        ],
      },
      {
        text: `**(c) When to replace**\nThe old machine is cheaper than ${inr(fresh)} in ${keep === 1 ? 'Year 1 only' : 'Years 1 and 2'}. It should be replaced **${when}**.\nCost of this plan: ${old.slice(0, keep).map(inr).join(' + ')} + ${3 - keep === 1 ? inr(fresh) : `2 × ${inr(fresh)}`} = ${inr(plan)}.\nReplacing today: 3 × ${inr(fresh)} = ${inr(3 * fresh)}. Saving: **${inr(saved)}**.`,
      },
      {
        text: `**(d) The loss on sale**\nThe gap between the book value of ${inr(book)} and the sale value comes from a price paid in the past. It is the same whether the machine is kept or sold, so it is no reason to keep it. Only the sale value itself, and its fall from year to year, matter.`,
      },
    ],
    guide: [
      step(1, `New machine: depreciation of ${inr(depreciation)} and interest of ${inr(interest)}`),
      step(1, `Cost of the new machine for a year, ${inr(fresh)}`),
      step(1, 'Old machine: the fall in sale value is counted in each year'),
      step(1, 'Old machine: interest on the sale value at the start, and the total of each year'),
      step(1, `Year by year comparison, and replacement ${when}`),
      step(1, `Saving of ${inr(saved)} over the three years`),
      step(1, 'Says that the loss on sale is past, and the same in both choices'),
    ],
    watch: [
      'Leave the book value out of every line.',
      'Use the sale value at the **start** of a year for interest, and its fall **during** the year as a cost.',
      'Compare one year with one year. The price of the new machine is not the cost of a year.',
    ],
  };
}

/** Few sets of figures meet every condition, so many are tried for one seed. */
function build(rng: Rng): DeskSheet | null {
  for (let i = 0; i < 60; i++) {
    const sheet = attempt(rng);
    if (sheet) return sheet;
  }
  return null;
}

function verify(s: DeskSheet): boolean {
  const f = (l: string) => [1, 2, 3].map((c) => figure(s, l, c));
  const pct = Number(/Interest is (\d+)%/.exec((s.conventions ?? []).join(' '))?.[1]) / 100;
  const [price, life, end, run] = [grab(s, /new machine costs ₹ ([\d,]+)/), grab(s, /lasts (\d+) years/), grab(s, /sold for ₹ ([\d,]+) at the end/), grab(s, /costs ₹ ([\d,]+) a year to run/)];
  const fresh = Math.round(price / life - end / life + price * pct + run);
  const closing = f('Sale value at the end of the year');
  const opening = [grab(s, /sale value today is ₹ ([\d,]+)/), ...closing.slice(0, 2)];
  const old = f('Running cost').map((r, i) => Math.round(r + at(f('Repairs'), i) - at(closing, i) + at(opening, i) * (1 + pct)));
  // Replacing today, or after one, two or three years: the cheapest of the four.
  const plans = [0, 1, 2, 3].map((k) => sum(old.slice(0, k)) + (3 - k) * fresh);
  return agrees(s, { fresh, first: at(old, 0), second: at(old, 1), plan: Math.min(...plans), saved: at(plans, 0) - Math.min(...plans) });
}

export const machineUnit = unitsFor('C37')(1, 'The right year to replace a machine', 'Yearly cost of a new and an old machine, the best year to change, and the saving', { build, verify });
