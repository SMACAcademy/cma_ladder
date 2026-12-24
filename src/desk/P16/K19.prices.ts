/** K19.d1: a whole question. Two prices, uncertain demand, variable cost and fixed cost; expected profit, chance of breaking even, a safety rule. */
import type { Rng } from '@/generators/rng';
import { chanceAtLeast, combine, meanOf, type Chance } from '@/engine/strategic/doubt';
import { PAIRS, SPLITS, VENTURES, prob, tenths } from '@/generators/K/K19.shared';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab, statement } from '../P08/C22.kit';
import { amount, near, patient } from './K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
const WORRIES = [
  { why: 'The firm took a loan last year. The bank will ask for it back if a year ends with a loss.', soft: 'how rivals will answer a low price' },
  { why: 'Two of the four partners have put all their savings into the firm.', soft: 'whether the product will be sold in later years, when a low price is hard to raise' },
  { why: 'The firm has had two poor years and little cash is left.', soft: 'what the price tells buyers about the quality' },
  { why: 'The founder has promised the workers that nobody will have to leave.', soft: 'whether large sales now would bring buyers for other products' },
] as const;

interface Side { price: number; demand: Chance[] }

function build(rng: Rng): DeskSheet | null {
  const v = rng.pick(VENTURES);
  const w = rng.pick(WORRIES);
  const low = rng.pick(v.price);
  const high = low + Math.round((low * rng.pick([0.1, 0.15, 0.2])) / 10) * 10;
  const k = rng.pick([1000, 2000, 5000]);
  const cost = tenths(rng.pick(PAIRS)).map((p, i) => ({ p, x: Math.round((low * [rng.pick([0.4, 0.45]), rng.pick([0.5, 0.55])][i]!) / 10) * 10 }));
  const split = tenths(rng.pick(SPLITS));
  const split2 = tenths(rng.pick(SPLITS));
  const d1 = [rng.int(6, 8), rng.int(10, 12), rng.int(14, 16)].map((x) => x * k);
  const d2 = d1.map((x) => Math.round((x * rng.pick([0.7, 0.75, 0.8, 0.85])) / 500) * 500);
  const f0 = rng.pick([4.5, 5, 6]) * k * (low - at(cost, 0).x);
  const fixed = tenths(rng.pick(PAIRS)).map((p, i) => ({ p, x: Math.round((f0 * [1, rng.pick([1.3, 1.5, 1.7])][i]!) / 10000) * 10000 }));
  const sides: Side[] = [{ price: low, demand: d1.map((x, i) => ({ x, p: at(split, i) })) }, { price: high, demand: d2.map((x, i) => ({ x, p: at(split2, i) })) }];
  const work = sides.map((s) => {
    const all = combine([cost, fixed, s.demand], ([c = 0, f = 0, d = 0]) => d * (s.price - c) - f);
    const rows = cost.flatMap((c) => fixed.map((f) => {
      const need = Math.ceil(f.x / (s.price - c.x) - 1e-9);
      const ok = s.demand.filter((d) => d.x >= need).reduce((a, d) => a + d.p, 0);
      return { c, f, need, ok, p: c.p * f.p, joint: c.p * f.p * ok };
    }));
    return { ...s, all, rows, mean: meanOf(all), safe: 100 * chanceAtLeast(all, 0), worst: Math.min(...all.map((x) => x.x)), d: meanOf(s.demand) };
  });
  const [a, b] = [at(work, 0), at(work, 1)];
  const [mc, mf] = [meanOf(cost), meanOf(fixed)];
  const limit = rng.pick([70, 75, 80]);
  const [best, other] = a.mean > b.mean ? [a, b] : [b, a];
  if (!clean(a.mean, b.mean, a.safe * 10, b.safe * 10, mc, mf, a.d, b.d, -a.worst, -b.worst, Math.round(a.safe * 10) / 10, Math.round(b.safe * 10) / 10) || at(cost, 0).x >= at(cost, 1).x) return null;
  if (best.mean - other.mean < 0.04 * best.mean || other.mean <= 0 || work.some((x) => x.all.some((y) => Math.abs(y.x) < 5000)) || Math.max(a.safe, b.safe) < limit || Math.abs(a.safe - b.safe) < 3 || work.some((x) => Math.abs(x.safe - limit) < 1)) return null;
  const passes = best.safe >= limit;
  // Either the better average passes the rule, or it fails and the other price passes.
  if (!passes && other.safe < limit) return null;
  const pick = passes ? best : other;
  const left = pick === best ? other : best;
  const pc = (x: number) => `${prob(near(x * 10) / 10)}%`;
  const table = (x: typeof a) => ({
    caption: `Price ₹ ${num(x.price)}: chance of at least breaking even`,
    head: ['Variable cost', 'Fixed cost', 'Probability', 'Units needed', 'Chance of this demand', 'Joint probability'],
    rows: [...x.rows.map((r) => [num(r.c.x), num(r.f.x), `${prob(r.c.p)} × ${prob(r.f.p)} = ${prob(r.p)}`, `${num(r.f.x)} ÷ ${num(x.price - r.c.x)} = ${num(r.need)}`, prob(r.ok), prob(r.joint)]), ['**Total**', '', '1', '', '', `**${prob(x.safe / 100)}**`]],
  });
  return {
    prompt: {
      text: `${v.firm} will sell ${v.thing} for one season and has to print the price on the box now. The board has narrowed the choice down to ${inr(low)} and ${inr(high)}. Demand depends on the price. The variable cost of a unit and the fixed cost are uncertain as well. The tables show what the firm expects. The three doubts do not influence each other.\n\n${w.why} The board has therefore set a rule: **a price is acceptable only if the chance of at least breaking even is ${limit}% or more. Among acceptable prices, the higher expected profit decides.**\n\n(a) Find the expected profit at each price.\n(b) Find the chance of at least breaking even at each price.\n(c) How large is the loss in the worst case at each price?\n(d) Advise the board. Say what the rule costs or why it costs nothing here, and name one point that the figures leave out.`,
      tables: [
        { caption: 'Demand for the season (units)', head: ['Demand', `At ${inr(low)}`, 'Probability', `At ${inr(high)}`, 'Probability'], rows: ['Low', 'Middle', 'High'].map((n, i) => [n, num(at(d1, i)), prob(at(split, i)), num(at(d2, i)), prob(at(split2, i))]) },
        { caption: 'Costs', head: ['Level', 'Variable cost of a unit', 'Probability', 'Fixed cost', 'Probability'], rows: ['Lower', 'Higher'].map((n, i) => [n, inr(at(cost, i).x), prob(at(cost, i).p), inr(at(fixed, i).x), prob(at(fixed, i).p)]) },
      ],
    },
    conventions: ['The firm makes exactly as many units as it can sell.', 'Give chances in per cent, exact to one decimal place.'],
    checkpoints: [
      amount('ca', `Expected contribution at ${inr(low)}, before fixed cost`, near(a.d * (low - mc)), 'Expected demand × expected contribution of a unit. This works since the doubts are independent.'),
      amount('ea', `Expected profit at ${inr(low)}`, near(a.mean), 'Take off the expected fixed cost.', (own) => (own.ca ?? 0) - near(mf)),
      amount('eb', `Expected profit at ${inr(high)}`, near(b.mean), 'The same way, with the demand of this price.'),
      amount('gap', 'Difference between the two expected profits', near(Math.abs(a.mean - b.mean)), 'Subtract the smaller from the larger one.', (own) => Math.abs((own.ea ?? 0) - (own.eb ?? 0))),
      { id: 'sa', label: `Chance of at least breaking even at ${inr(low)} (tenths of a per cent)`, unit: 'plain', value: near(a.safe * 10), tolerance: 0, look: 'Take the four pairs of costs one by one. How many units does each pair need, and how likely is this demand? Enter 82.5% as 825.' },
      { id: 'sb', label: `Chance of at least breaking even at ${inr(high)} (tenths of a per cent)`, unit: 'plain', value: near(b.safe * 10), tolerance: 0, look: 'Four pairs again. Enter 82.5% as 825.' },
    ],
    answer: [
      {
        text: `**(a) Expected profit**\nExpected variable cost: ${cost.map((c) => `${prob(c.p)} × ${num(c.x)}`).join(' + ')} = ₹ ${num(near(mc))}. Expected fixed cost: ${fixed.map((c) => `${prob(c.p)} × ${num(c.x)}`).join(' + ')} = ${inr(near(mf))}.`,
        tables: [statement('Expected profit (₹)', [inr(low), inr(high)], [
          ['Expected demand (units)', near(a.d), near(b.d)], ['Expected contribution of a unit', near(low - mc), near(high - mc)], ['Expected contribution', near(a.d * (low - mc)), near(b.d * (high - mc))], ['Less: Expected fixed cost', near(mf), near(mf)], ['**Expected profit**', near(a.mean), near(b.mean)],
        ])],
      },
      { text: `The averages may be multiplied because the doubts do not influence each other. The higher average is that of ${inr(best.price)}, by ${inr(near(best.mean - other.mean))}.` },
      { text: '**(b) Chance of at least breaking even**\nThe averages do not help here. Each pair of costs has its own break-even point.', tables: [table(a), table(b)] },
      { text: `The chance is **${pc(a.safe)}** at ${inr(low)} and **${pc(b.safe)}** at ${inr(high)}, or ${num(near(a.safe * 10))} and ${num(near(b.safe * 10))} tenths of a per cent.` },
      { text: `**(c) Worst case**\nLow demand with both higher costs.\nAt ${inr(low)}: ${num(at(d1, 0))} × ${num(low - at(cost, 1).x)} − ${num(at(fixed, 1).x)} = a loss of **${inr(near(-a.worst))}**.\nAt ${inr(high)}: ${num(at(d2, 0))} × ${num(high - at(cost, 1).x)} − ${num(at(fixed, 1).x)} = a loss of **${inr(near(-b.worst))}**.\nIts chance is ${pc(100 * at(split, 0) * at(cost, 1).p * at(fixed, 1).p)} and ${pc(100 * at(split2, 0) * at(cost, 1).p * at(fixed, 1).p)}.` },
      {
        text: [
          '**(d) Advice**',
          passes
            ? `**Choose ${inr(pick.price)}.** Its chance of ${pc(pick.safe)} meets the rule of ${limit}%, and its expected profit is the higher one, by ${inr(near(pick.mean - left.mean))}. Here the rule costs nothing, since the better average is also acceptable. ${left.safe >= limit ? `${inr(left.price)} would be acceptable too, but earns less on average.` : `${inr(left.price)} would fail the rule with ${pc(left.safe)}.`}`
            : `**Choose ${inr(pick.price)}.** At ${inr(left.price)} the chance is only ${pc(left.safe)}, below the ${limit}% that the board asks for. ${inr(pick.price)} passes with ${pc(pick.safe)}. The rule costs ${inr(near(left.mean - pick.mean))} of expected profit. This is the price of more safety.`,
          `The rule fits the firm. ${w.why} An average is no help to a firm that does not live to see the good years.`,
          `The rule has a weak side. It asks how often a loss comes, not how large it is. So the board should look at the worst case of ${inr(near(-pick.worst))} as well and make sure that the firm could bear it.`,
          `The figures leave out ${w.soft}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Expected demand, variable cost and fixed cost'),
      step(1, `Expected profits of ${inr(near(a.mean))} and ${inr(near(b.mean))}`),
      step(1, 'Break-even units for each pair of variable and fixed cost'),
      step(1, `Chance of at least breaking even: ${pc(a.safe)} at ${inr(low)}`),
      step(0.5, `Chance of at least breaking even: ${pc(b.safe)} at ${inr(high)}`),
      step(0.5, `Losses in the worst case: ${inr(near(-a.worst))} and ${inr(near(-b.worst))}`),
      step(1, `Clear advice for ${inr(pick.price)}, from the rule first and the average second`),
      step(0.5, passes ? 'The rule costs nothing here' : `The rule costs ${inr(near(left.mean - pick.mean))} of expected profit`),
      step(0.5, 'A point outside the figures, or the weak side of the rule'),
    ],
    watch: [
      'Expected costs are fine for the expected profit, but not for the chance of a loss.',
      'Strike out what fails the rule before you compare averages.',
      `Mind “at least”: a demand that just covers the cost counts as breaking even.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (t: number) => (s.prompt.tables?.[t]?.rows ?? []).map((r) => r.slice(1).map((x) => Number(x.replace(/[₹,\s]/g, ''))));
  const [low, high] = [grab(s, /down to ₹ ([\d,]+)/), grab(s, /and ₹ ([\d,]+)\. Demand depends/)];
  const limit = grab(s, /breaking even is (\d+)%/);
  const run = (price: number, col: number) => {
    let [mean, safe] = [0, 0];
    for (const d of rows(0)) for (const c of rows(1)) for (const f of rows(1)) {
      const p = (d[col + 1] ?? NaN) * (c[1] ?? NaN) * (f[3] ?? NaN);
      const x = (d[col] ?? NaN) * (price - (c[0] ?? NaN)) - (f[2] ?? NaN);
      mean += p * x;
      if (x >= 0) safe += p;
    }
    return { price, mean: near(mean), safe: near(safe * 1000) };
  };
  const [a, b] = [run(low, 0), run(high, 2)];
  const fix = rows(1).reduce((x, r) => x + (r[2] ?? NaN) * (r[3] ?? NaN), 0);
  const pick = [a, b].filter((x) => x.safe >= limit * 10).sort((x, y) => y.mean - x.mean)[0];
  return pick !== undefined && (s.answer[5]?.text ?? '').includes(`**Choose ${inr(pick.price)}.**`) && agrees(s, { ca: near(a.mean + fix), ea: a.mean, eb: b.mean, gap: Math.abs(a.mean - b.mean), sa: a.safe, sb: b.safe });
}

export const pricesUnit = wholeQuestion(unitsFor('K19')(1, 'Two prices and a safety rule', 'Expected profit, chance of breaking even with three doubts, worst case, and advice under a rule of the board', { build: patient(build, 400), verify }));
