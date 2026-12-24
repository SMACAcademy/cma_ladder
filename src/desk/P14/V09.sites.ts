/** V09.d1: a whole question. A tree over three years with two dates for a sale: worth without and with the ways out, ends, spread, lowest price, and advice. */
import type { Rng } from '@/generators/rng';
import { deviationOf } from '@/engine/investment/npvSpread';
import { cash, chance, choice, treeEnds, worthToday, type Step } from '@/engine/investment/projectTree';
import { toDecimals } from '@/engine/math/round';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, near, patient } from '../P16/K16.kit';
import { LAKH, at, bracket, d3, f3, readNum, safeWhole, signed, tidy, upTo } from './V07.shared';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Vetravati Ferries', plan: 'a car ferry across a reservoir', it: 'the ferry', drive: 'visitors of the hills', check: 'how many cars use the long road round the lake' },
  { firm: 'Shalmali Resorts', plan: 'a tree-house resort', it: 'the resort', drive: 'families on short holidays', check: 'the bookings of two resorts in the next valley' },
  { firm: 'Kaustubh Quarries', plan: 'a quarry for blue stone', it: 'the quarry', drive: 'builders of temples and halls', check: 'the plans for building in the district' },
  { firm: 'Mandara Milk Bars', plan: 'a chain of milk bars in schools', it: 'the chain', drive: 'schools that keep their contracts', check: 'how many schools will sign for three years' },
  { firm: 'Parnika Printers', plan: 'a works for printed boxes', it: 'the works', drive: 'online shops', check: 'the orders that three large shops would place' },
  { firm: 'Udaygiri Observatory', plan: 'a star park for school classes', it: 'the park', drive: 'school trips', check: 'how many schools book trips of this kind' },
] as const;

interface Site { outlay: number; p: number; g: number; b: number; hi: readonly number[]; lo: readonly number[]; s1: number; s2: number }
/** Year 3 is of the same kind as year 2. `sales` opens the two ways out. */
function siteTree(t: Site, sales: boolean): Step {
  const end3 = cash(3, at(t.lo, 2));
  const poor2 = cash(2, at(t.lo, 1), sales ? choice(['sell', cash(2, t.s2)], ['go on', end3]) : end3);
  const later = (q: number) => chance([q, cash(2, at(t.hi, 1), cash(3, at(t.hi, 2)))], [1 - q, poor2]);
  return cash(0, -t.outlay, chance([t.p, cash(1, at(t.hi, 0), later(t.g))], [1 - t.p, cash(1, at(t.lo, 0), sales ? choice(['sell', cash(1, t.s1)], ['go on', later(t.b)]) : later(t.b))]));
}

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.int(9, 14);
  const fs = upTo(3).map((n) => f3(k, n));
  const t: Site = {
    outlay: rng.int(34, 66) * LAKH, p: rng.pick([0.5, 0.6, 0.7]), g: rng.pick([0.7, 0.8, 0.9]), b: rng.pick([0.1, 0.2, 0.3, 0.4]),
    hi: [rng.int(18, 28), rng.int(22, 34), rng.int(24, 38)].map((x) => x * LAKH), lo: [rng.int(6, 12), rng.int(5, 10), rng.int(3, 8)].map((x) => x * LAKH),
    s1: rng.int(14, 36) * LAKH, s2: rng.int(8, 20) * LAKH,
  };
  const [f1, f2, f3f] = fs as [number, number, number];
  const [l1, l2, l3] = t.lo as [number, number, number];
  const [h1, h2, h3] = t.hi as [number, number, number];
  const held = tidy(worthToday(siteTree(t, false), fs));
  const mean = tidy(worthToday(siteTree(t, true), fs));
  const [late, wait] = [tidy(t.s2 * f2), tidy(l3 * f3f)];
  const [highPair, poorPair] = [tidy(h2 * f2 + h3 * f3f), tidy(l2 * f2 + late)];
  const on = tidy(t.b * highPair + (1 - t.b) * poorPair);
  const sale = tidy(t.s1 * f1);
  const ends = treeEnds(siteTree(t, true), fs);
  const sells = ends.length === 3;
  const sd = near(deviationOf(ends));
  const worst = Math.min(...ends.map((e) => e.x));
  const price = near(on / f1);
  if (late - wait < LAKH || Math.abs(sale - on) < 0.8 * LAKH || t.s2 >= t.s1 || t.s1 > 0.75 * t.outlay || mean < 0.8 * LAKH || worst > -4 * LAKH || !safeWhole(on / f1) || !safeWhole(deviationOf(ends)) || ends.some((e) => Math.abs(e.x) < 30000)) return null;
  const gain = tidy(mean - held);
  const bear = rng.int(5, 40) * LAKH;
  const yes = -worst <= bear;
  if (sells !== rng.pick([true, false]) || yes !== rng.pick([true, false]) || Math.abs(bear + worst) < 0.6 * LAKH || !clean(tidy(held + t.outlay), on, gain, mean, sd, price, -worst)) return null;
  const q = (x: number) => String(tidy(x));
  const names = ['High, high, high', 'High, low, sold after year 2', ...(sells ? ['Low, sold after year 1'] : ['Low, high, high', 'Low, low, sold after year 2'])];
  const lose = tidy(100 * ends.filter((e) => e.x < 0).reduce((a, e) => a + e.p, 0));
  const branch = (x: number, r: number) => `${num(x)} × ${d3(at(fs, 0))} + ${q(r)} × ${num(highPair)} + ${q(1 - r)}`;
  return {
    prompt: {
      text: `${c.firm} plans ${c.plan} for ${inr(t.outlay)}, paid now. It would run for three years and lives on ${c.drive}. Each year is high or low.\n- Year 1 is high with a chance of ${q(t.p)}.\n- After a high year 1, year 2 is high with a chance of ${q(t.g)}. After a low year 1, this chance is ${q(t.b)}.\n- Year 3 is always like year 2.\n\nThere are two ways out. At the end of year 1, after the flow of that year, ${c.it} can be sold for ${inr(t.s1)}. At the end of year 2 it can be sold for ${inr(t.s2)}. After a high year the firm would never sell. After three years there is nothing left to sell.\n\nThe owners can bear an NPV of **minus ${inr(bear)}**, but not less. They want a positive expected NPV.\n\n(a) Find the expected NPV if the firm never sells.\n(b) Work through the two later choices. What is the best plan, and what is its expected NPV?\n(c) List the ends of the best plan with their chances. How likely is a negative NPV? What is the standard deviation?\n(d) From which price on is it right to sell at the end of a low year 1?\n(e) Advise the owners.`,
      tables: [{ caption: 'Flows (₹)', head: ['Year', 'High', 'Low', `Factor at ${k}%`], rows: upTo(3).map((n, i) => [String(n), num(at(t.hi, i)), num(at(t.lo, i)), d3(at(fs, i))]) }],
    },
    conventions: ['Each flow comes at the end of its year. Bring every sum straight to today with the factor of its year.', 'The firm takes the way with the higher expected worth. A negative NPV in brackets.'],
    checkpoints: [
      amount('held', 'Expected present value of the flows without any sale', tidy(held + t.outlay), 'Four paths: high–high–high, high–low–low, low–high–high, low–low–low.'),
      amount('on', 'Worth of going on after a low year 1, in money of today', on, 'Years 2 and 3 only. After a low year 2, the later way out is open.'),
      amount('gain', 'What the two ways out add to the expected NPV', gain, 'Compare the two plans branch by branch. Weigh each gain with its chance.'),
      amount('mean', 'Expected NPV of the best plan', mean, 'Without sales, plus what the ways out add, less the outlay.', (own) => (own.held ?? 0) + (own.gain ?? 0) - t.outlay),
      amount('sd', 'Standard deviation of the NPV of the best plan', sd, 'Only the ends that the best plan can reach count. Square the distances and weigh them.', undefined, 0.002),
      amount('price', 'Lowest price for a sale at the end of a low year 1', price, 'The worth of going on, moved from today to the end of year 1.', (own) => near((own.on ?? 0) / f1), 0.0005),
    ],
    answer: [
      {
        text: '**(a) Never selling**',
        tables: [{
          caption: 'Four paths (₹)', head: ['Path', 'Chance', 'Present value of the flows'],
          rows: [
            ['High, high, high', q(t.p * t.g), num(tidy(h1 * f1 + highPair))],
            ['High, low, low', q(t.p * (1 - t.g)), num(tidy(h1 * f1 + l2 * f2 + wait))],
            ['Low, high, high', q((1 - t.p) * t.b), num(tidy(l1 * f1 + highPair))],
            ['Low, low, low', q((1 - t.p) * (1 - t.b)), num(tidy(l1 * f1 + l2 * f2 + wait))],
            ['**Expected**', '**1**', `**${num(tidy(held + t.outlay))}**`],
          ],
        }],
      },
      { text: `Expected NPV: ${num(tidy(held + t.outlay))} − ${num(t.outlay)} = **${signed(held)}**.` },
      {
        text: [
          '**(b) The later choices**',
          `After a low year 2: sale ${num(t.s2)} × ${d3(f2)} = ${num(late)}, against year 3 with ${num(l3)} × ${d3(f3f)} = ${num(wait)}. **Sell.**`,
          `After a low year 1: going on is worth ${q(t.b)} × ${num(highPair)} + ${q(1 - t.b)} × (${num(l2)} × ${d3(f2)} + ${num(late)}) = **${inr(on)}**. A sale is worth ${num(t.s1)} × ${d3(f1)} = ${num(sale)}. **${sells ? 'Sell' : 'Go on'}.**`,
          `High branch: ${branch(h1, t.g)} × ${num(poorPair)} = ${num(tidy(h1 * f1 + t.g * highPair + (1 - t.g) * poorPair))}.`,
          `Low branch: ${num(l1)} × ${d3(f1)} + ${num(Math.max(on, sale))} = ${num(tidy(l1 * f1 + Math.max(on, sale)))}.`,
          `Expected NPV: ${q(t.p)} × ${num(tidy(h1 * f1 + t.g * highPair + (1 - t.g) * poorPair))} + ${q(1 - t.p)} × ${num(tidy(l1 * f1 + Math.max(on, sale)))} − ${num(t.outlay)} = **${inr(mean)}**. The ways out add **${inr(gain)}**.`,
        ].join('\n'),
      },
      {
        text: '**(c) Ends of the best plan**',
        tables: [{ caption: 'NPV of each end (₹)', head: ['End', 'Chance', 'NPV', 'Distance from the expected NPV'], rows: ends.map((e, i) => [at(names, i), q(e.p), bracket(tidy(e.x)), bracket(tidy(e.x - mean))]) }],
      },
      { text: `Chance of a negative NPV: **${toDecimals(lose, 0)}%**.\nStandard deviation: square each distance, weigh it with its chance, add up and take the root: **${inr(sd)}**.` },
      { text: `**(d) Lowest price**\nGoing on is worth ${num(on)} today. At the end of year 1 this is ${num(on)} ÷ ${d3(f1)} = **${inr(price)}**. Above this price a sale is right, below it the firm should go on. The outlay of ${num(t.outlay)} plays no part: it is paid in both cases.` },
      {
        text: [
          '**(e) Advice**',
          yes
            ? `**Start the plan.** The expected NPV is ${inr(mean)}. The worst end is ${signed(worst)}, which the owners can bear.`
            : `**Do not start the plan in this form.** The expected NPV of ${inr(mean)} is positive, but the worst end is ${signed(worst)}. This is below the limit of minus ${inr(bear)}.`,
          sells ? `If it starts: sell after a low year 1. After a high year 1 go on, and sell if year 2 is low.` : `If it starts: go on after year 1 in any case, and sell at the end of a low year 2.`,
          held < 0 ? 'Without the ways out the expected NPV would be negative. So the promises to buy should be in writing before the start.' : 'The ways out are a part of the worth, so the promises to buy should be in writing before the start.',
          `The chances are judgements. Before the vote, the firm should find out ${c.check}. After year 1 it should draw the tree again.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Expected NPV without a sale: ${signed(held)}, from four paths with joint chances`),
      step(1, `Sale after a low year 2: ${num(late)} against ${num(wait)}`),
      step(1, `After a low year 1: ${sells ? 'sell' : 'go on'}, since going on is worth ${inr(on)} and the sale ${num(sale)}`),
      step(1, `Expected NPV of the best plan: ${inr(mean)}`),
      step(1, `Ends of the best plan with chances, and ${toDecimals(lose, 0)}% for a negative NPV`),
      step(0.5, `Standard deviation of ${inr(sd)}`),
      step(0.5, `Lowest price of ${inr(price)} at the end of year 1`),
      step(1, `${yes ? 'Start' : 'Do not start'}, judged by the expected NPV and the worst end, with the plan for each later case`),
    ],
    watch: [
      'Settle the later square first. The earlier one needs its worth.',
      'The flow of the low year 1 is on both ways and does not enter the choice. In the NPV of the path it counts.',
      'Do not list ends behind a way that the firm does not take.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.map(readNum));
  const [outlay = NaN, s1 = NaN, s2 = NaN, bear = NaN] = (t.match(/₹ [\d,]+\d/g) ?? []).map(readNum);
  const [p, g, b] = [grab(s, /Year 1 is high with a chance of (0\.\d)/), grab(s, /year 2 is high with a chance of (0\.\d)/), grab(s, /this chance is (0\.\d)/)];
  const v = (y: number, c: number) => at(at(rows, y), c) * at(at(rows, y), 3);
  const [h, l] = [v(1, 1) + v(2, 1), v(1, 2) + v(2, 2)];
  const cut = v(1, 2) + Math.max(s2 * at(at(rows, 1), 3), v(2, 2));
  const f1 = at(at(rows, 0), 3);
  const go = b * h + (1 - b) * cut;
  const held = p * (v(0, 1) + g * h + (1 - g) * l) + (1 - p) * (v(0, 2) + b * h + (1 - b) * l);
  const sells = s1 * f1 > go;
  const xs: [number, number][] = [[p * g, v(0, 1) + h], [p * (1 - g), v(0, 1) + cut], ...(sells ? [[1 - p, v(0, 2) + s1 * f1] as [number, number]] : [[(1 - p) * b, v(0, 2) + h] as [number, number], [(1 - p) * (1 - b), v(0, 2) + cut] as [number, number]])];
  const m = xs.reduce((a, [w, x]) => a + w * x, 0);
  const sd = Math.sqrt(xs.reduce((a, [w, x]) => a + w * x * x, 0) - m * m);
  const fine = outlay - Math.min(...xs.map(([, x]) => x)) <= bear;
  const last = s.answer[s.answer.length - 1]?.text ?? '';
  return last.includes(fine ? '**Start the plan.**' : '**Do not start') && last.includes(sells ? 'sell after a low year 1' : 'go on after year 1') && agrees(s, { held: tidy(held), on: tidy(go), gain: tidy(m - held), mean: tidy(m - outlay), sd: near(sd), price: near(go / f1) });
}

export const sitesUnit = wholeQuestion(unitsFor('V09')(1, 'Three years and two ways out', 'Expected NPV without and with two dates for a sale, ends, spread, lowest price and advice', { build: patient(build, 8000), verify }));
