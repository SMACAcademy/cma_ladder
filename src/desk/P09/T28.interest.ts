/** T28.d2: the best age with interest, from a table of present value factors, against the best age without it. */
import { toDecimals } from '@/engine/math/round';
import { averagesWithInterest, cheapest, factorTable, type Wear } from '@/engine/operations/replacement';
import { at, pickMachine, wholeNumber, word } from '@/generators/T/T28.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { grab, rowsOf, rupeeCheck } from './T16.kit';

const YEARS = 5;

type Row = { year: number; average: number };
const simple = (x: Wear): Row[] => x.running.map((_, i) => ({ year: i + 1, average: x.running.slice(0, i + 1).reduce((a, b) => a + b, x.price) / (i + 1) }));
/** Falls to one clear lowest point and then rises. */
const valley = (rows: readonly Row[]): boolean => {
  const low = cheapest(rows);
  return rows.every((r, i) => (r === low || r.average > 1.004 * low.average) && (i === 0 || (r.average < (rows[i - 1] as Row).average) === (r.year <= low.year)));
};

/** A machine with no resale value, whose running costs rise by more each year. */
function machine(rng: Rng, fits: (x: Wear) => boolean): Wear | null {
  for (let i = 0; i < 300; i++) {
    const price = rng.step(80_000, 400_000, 10_000);
    const running = [1000 * Math.round((price * (0.08 + 0.12 * rng.next())) / 1000)];
    let rise = price * (0.03 + 0.07 * rng.next());
    while (running.length < YEARS) {
      running.push(at(running, running.length - 1) + 1000 * Math.round(rise / 1000));
      rise *= 1.2 + 0.5 * rng.next();
    }
    const x = { price, running, resale: running.map(() => 0) };
    if (fits(x)) return x;
  }
  return null;
}

function build(rng: Rng): DeskSheet | null {
  const m = pickMachine(rng);
  const pct = rng.pick([8, 10, 12, 15]);
  const paid = rng.pick(['start', 'end'] as const);
  const f = factorTable(pct, YEARS);
  const plain = (x: Wear) => cheapest(simple(x));
  // In about half of the questions, interest moves the best age.
  const moves = rng.next() < 0.5;
  const c = machine(rng, (x) => {
    const [rows, bare] = [averagesWithInterest(x, f, paid), simple(x)];
    const [best, no] = [cheapest(rows), cheapest(bare)];
    return (best.year > no.year) === moves && valley(rows) && valley(bare) && best.year < YEARS && no.year >= 2 && rows.every((r) => wholeNumber(r.worth));
  });
  if (c === null) return null;
  const free = c;
  const rows = averagesWithInterest(free, f, paid);
  const best = cheapest(rows);
  const b = best.year;
  const no = plain(free);
  const used = c.running.map((_, i) => (paid === 'end' ? at(f, i) : i === 0 ? 1 : at(f, i - 1)));
  const say = (x: number) => toDecimals(x, 3);
  const [here, after] = [rows[b - 1], rows[b]] as [(typeof rows)[number], (typeof rows)[number]];
  let so = 0;
  const totals = c.running.map((r) => (so += r));
  const later = b > no.year;
  return {
    prompt: {
      text: `${m.a} costs ${inr(c.price)}, paid now. It has no resale value at any age. Its running costs are paid at the **${paid}** of each year. Interest is ${pct}% a year.\n\n(a) After how many years should ${m.the} be replaced by one of the same kind, if interest is taken into account?\n(b) What would be the answer if interest were left out?\n(c) Explain in two or three sentences how interest works on the two kinds of cost.`,
      tables: [{ head: ['Year', 'Running cost', `Present value of ₹ 1 at the end of the year, at ${pct}%`], rows: c.running.map((r, i) => [String(i + 1), inr(r), say(at(f, i))]) }],
    },
    conventions: [
      'A machine is replaced only at the end of a year, by one of the same kind with the same costs. Tax is left out.',
      paid === 'start' ? 'The equal yearly cost is also taken at the start of each year.' : 'The equal yearly cost is also taken at the end of each year.',
      'Round yearly costs to the nearest rupee.',
    ],
    checkpoints: [
      rupeeCheck('worth', 'Best age with interest: present value of all costs', Math.round(here.worth), 'Price, and each running cost times the factor of its date.', undefined, 1),
      rupeeCheck('equal', 'Best age with interest: equal yearly cost', Math.round(here.average), 'Divide by the sum of the factors that you used.', (own) => (own.worth ?? 0) / here.factors, 1),
      rupeeCheck('worthNext', 'One year longer: present value of all costs', Math.round(after.worth), 'Only one more running cost, at its own factor, is added.', (own) => (own.worth ?? 0) + at(c.running, b) * at(used, b), 1),
      rupeeCheck('equalNext', 'One year longer: equal yearly cost', Math.round(after.average), 'The sum of the factors grows by one factor too.', (own) => (own.worthNext ?? 0) / after.factors, 1),
      rupeeCheck('plain', 'Without interest: lowest average cost for a year', Math.round(no.average), 'Price and running costs so far, divided by the years.', undefined, 1),
    ],
    answer: [
      { text: `**(a) With interest at ${pct}%**\nRunning costs are paid at the ${paid} of each year${paid === 'start' ? ', so the first one has the factor 1 and the second the factor of the end of year 1' : ''}.` },
      {
        text: 'Present value of all costs up to each age, and the equal yearly cost:',
        tables: [{
          caption: 'All costs in ₹',
          head: ['Year', 'Factor used', 'Running cost × factor', 'Price and running costs so far', 'Sum of the factors', 'Equal yearly cost'],
          rows: rows.map((r, i) => [String(r.year), say(at(used, i)), num(Math.round(at(c.running, i) * at(used, i))), num(Math.round(r.worth)), say(r.factors), r === best ? `**${num(Math.round(r.average))}**` : num(Math.round(r.average))]),
        }],
      },
      { text: `The equal yearly cost is lowest, at ${inr(Math.round(here.average))}, for ${word(b)} years. ${m.the.charAt(0).toUpperCase()}${m.the.slice(1)} should be replaced **at the end of year ${b}**.` },
      {
        text: '**(b) Without interest**',
        tables: [{
          caption: 'All costs in ₹',
          head: ['Year', 'Running costs so far', 'With the price', 'Average for a year'],
          rows: totals.map((t, i) => [String(i + 1), num(t), num(t + c.price), i + 1 === no.year ? `**${num(Math.round(no.average))}**` : num(Math.round((t + c.price) / (i + 1)))]),
        }],
      },
      { text: `The lowest average is ${inr(Math.round(no.average))}, so ${m.the} would go **at the end of year ${no.year}**${later ? `. With interest, the change comes ${b - no.year === 1 ? 'one year' : `${word(b - no.year)} years`} later` : '. Here interest does not change the answer'}.` },
      { text: `**(c) How interest works**\nThe price is paid at once and keeps its full weight. The high running costs come late, so their present value is much smaller. This speaks for a longer life. Whether it is enough to move the best age by a full year depends on the figures.` },
    ],
    guide: [
      step(1, `Takes the right factors: running costs at the ${paid} of each year`),
      step(1, `Present values, ${inr(Math.round(here.worth))} for ${word(b)} years`),
      step(1, 'Divides by the sums of the factors, not by the years'),
      step(1, `Lowest equal yearly cost ${inr(Math.round(here.average))}: replaced at the end of year ${b}`),
      step(1, `Averages without interest, the lowest being ${inr(Math.round(no.average))}`),
      step(1, `Without interest: replaced at the end of year ${no.year}`),
      step(1, 'Price keeps its weight, late running costs lose weight, so a longer life is favoured'),
    ],
    watch: [
      'The present value itself always rises with the years. Do not look for the lowest present value.',
      'Use the same factors for the running costs and for the divisor.',
      paid === 'start' ? 'A sum paid today is not discounted. Its factor is 1.' : 'Running costs of the first year are paid at its end here, so they are discounted too.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const price = grab(s, /costs ₹ ([\d,]+), paid now/);
  const start = s.prompt.text.includes('**start**');
  const t = rowsOf(s).map((r) => ({ cost: r.x[0] as number, f: r.x[1] as number }));
  const dated = t.map((y, i) => ({ cost: y.cost, f: !start ? y.f : i === 0 ? 1 : (t[i - 1] as (typeof t)[number]).f }));
  const worth = (n: number) => dated.slice(0, n).reduce((a, y) => a + y.cost * y.f, price);
  const equal = (n: number) => worth(n) / dated.slice(0, n).reduce((a, y) => a + y.f, 0);
  const plain = (n: number) => t.slice(0, n).reduce((a, y) => a + y.cost, price) / n;
  const low = (g: (n: number) => number) => [1, 2, 3, 4, 5].reduce((a, n) => (g(n) < g(a) ? n : a));
  const [b, p] = [low(equal), low(plain)];
  return (s.answer[2]?.text.includes(`at the end of year ${b}**`) ?? false) && (s.answer[4]?.text.includes(`at the end of year ${p}**`) ?? false)
    && agrees(s, { worth: Math.round(worth(b)), equal: Math.round(equal(b)), worthNext: Math.round(worth(b + 1)), equalNext: Math.round(equal(b + 1)), plain: Math.round(plain(p)) });
}

export const interestUnit = unitsFor('T28')(2, 'The best age with interest', 'Present values, the equal yearly cost for each age, and a comparison with the answer without interest', { build, verify });
