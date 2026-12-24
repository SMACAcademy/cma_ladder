/** C51.d3 and C51.d4: a budget with two open figures, and two plans compared by average and spread. */
import { spread } from '@/engine/costing/decisions';
import type { Rng } from '@/generators/rng';
import { THREE } from '@/generators/C/C51.shared';
import type { DeskSheet } from '../types';
import { grab, percentCheck as percentBox, rupeeCheck, unitCheck } from '../P08/C22.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('C51');
const percentCheck = (...args: Parameters<typeof percentBox>) => ({ ...percentBox(...args), tolerance: args[4] ? 0.05 : 0 });
const tidy = (x: number) => Math.round(x * 1e6) / 1e6;
const show = (x: number) => (x < 0 ? `(${num(-x)})` : x === 0 ? 'Nil' : num(x));
const read = (x: string | undefined) => { const t = (x ?? '').replace(/[₹%\s]/g, ''); return t.startsWith('(') ? -Number(t.replace(/[(),]/g, '')) : t === 'Nil' ? 0 : Number(t.replace(/,/g, '')); };

// ---------------------------------------------------------------- d3

const ITEMS = [['travel irons', 'iron'], ['desk lamps', 'lamp'], ['lunch flasks', 'flask'], ['garden shears', 'pair'], ['wall clocks', 'clock'], ['rain capes', 'cape']] as const;

function buildBudget(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const [many, one] = rng.pick(ITEMS);
  const price = rng.step(200, 400, 20);
  const pu = rng.pick(THREE).map((v) => v / 10);
  const pv = rng.pick([[0.6, 0.4], [0.7, 0.3], [0.4, 0.6], [0.8, 0.2]] as const);
  const step1 = rng.pick([1000, 2000]);
  const low = step1 * rng.int(3, 6);
  const units = [low, low + 2 * step1, low + 4 * step1];
  const v1 = Math.round((price * rng.pick([0.5, 0.55, 0.6])) / 10) * 10;
  const vs = [v1, v1 + rng.pick([20, 30, 40])];
  const each = vs.map((v) => price - v);
  const eu = tidy(units.reduce((a, u, i) => a + u * pu[i]!, 0));
  const ec = tidy(each.reduce((a, c, i) => a + c * pv[i]!, 0));
  const cells = units.flatMap((u, i) => vs.map((v, j) => ({ u, v, c: each[j]!, p: tidy(100 * pu[i]! * pv[j]!) })));
  const sorted = cells.map((c) => c.u * c.c).sort((a, b) => a - b);
  // The fixed cost lies between two results, so that one, two or three pairs end in a loss.
  const cut = rng.int(1, 3);
  const fixed = Math.round((sorted[cut - 1]! + sorted[cut]!) / 2 / 10_000) * 10_000;
  const profit = tidy(eu * ec - fixed);
  const result = cells.map((c) => ({ ...c, r: c.u * c.c - fixed }));
  const loss = tidy(result.filter((c) => c.r < 0).reduce((a, c) => a + c.p, 0));
  const likely = result.reduce((a, c) => (c.p > a.p ? c : a));
  if (!clean(eu, ec, eu * ec, profit, loss) || result.some((c) => c.r === 0 || Math.abs(c.r) < 5000) || result.filter((c) => c.p === likely.p).length > 1 || likely.r === profit) return null;
  return {
    prompt: {
      text: `${firm} plans to sell ${many} at ${inr(price)} each. Neither the number sold nor the variable cost is certain. The tables show what may come, with the probabilities. The fixed cost is ${inr(fixed)} a year.\n\n(a) Draw up a table of all six possible results, with their probabilities.\n(b) Find the expected profit of the year.\n(c) How likely is a loss?\n(d) The head of sales wants to put only the most likely result into the budget. What do you say?`,
      tables: [
        { caption: 'Sales of the year', head: ['Units', 'Probability'], rows: units.map((u, i) => [num(u), String(pu[i])]) },
        { caption: 'Variable cost', head: [`For each ${one} (₹)`, 'Probability'], rows: vs.map((v, j) => [num(v), String(pv[j])]) },
      ],
    },
    conventions: ['Sales and variable cost do not influence each other. All that is made is sold.'],
    checkpoints: [
      unitCheck('units', 'Expected sales of the year', eu, 'Weigh the three numbers by their probabilities.'),
      rupeeCheck('each', 'Expected contribution for each unit', ec, 'Selling price less each variable cost, weighed.', undefined, 0.4),
      rupeeCheck('total', 'Expected contribution of the year', tidy(eu * ec), 'The two may be multiplied, as neither influences the other.', (own) => (own.units ?? 0) * (own.each ?? 0), 2),
      rupeeCheck('profit', 'Expected profit of the year', profit, 'The fixed cost is certain.', (own) => (own.total ?? 0) - fixed, 2),
      percentCheck('loss', 'Probability of a loss', loss, 'Add the probabilities of all results below nil.'),
    ],
    answer: [
      {
        text: `**(a) All six results**\nContribution for each unit: ${inr(price)} − ${inr(vs[0]!)} = ${inr(each[0]!)}, or ${inr(price)} − ${inr(vs[1]!)} = ${inr(each[1]!)}. The probability of each pair is the product of the two probabilities.`,
        tables: [{
          caption: 'Possible results of the year (₹)', head: ['Units', 'Variable cost', 'Contribution', 'Profit or (loss)', 'Probability', 'Weighed'],
          rows: [...result.map((c) => [num(c.u), num(c.v), num(c.u * c.c), show(c.r), `${c.p}%`, show(tidy((c.r * c.p) / 100))]), ['**Together**', '–', '–', '–', '**100%**', `**${num(profit)}**`]],
        }],
      },
      {
        text: [
          '**(b) Expected profit**',
          `The table gives **${inr(profit)}**. A shorter way, as the two figures do not influence each other:`,
          `- Expected sales: ${units.map((u, i) => `${pu[i]} × ${num(u)}`).join(' + ')} = ${num(eu)} units`,
          `- Expected contribution for each unit: ${each.map((c, j) => `${pv[j]} × ${c}`).join(' + ')} = ${inr(ec)}`,
          `- Expected contribution of the year: ${num(eu)} × ${num(ec)} = ${num(tidy(eu * ec))}`,
          `- Less fixed cost of ${num(fixed)}: ${num(profit)}`,
        ].join('\n'),
      },
      { text: `**(c) Chance of a loss**\nResults below nil: ${result.filter((c) => c.r < 0).map((c) => `${num(c.u)} units at ${inr(c.v)} (${c.p}%)`).join(', ')}. The probability of a loss is **${loss}%**.` },
      {
        text: [
          '**(d) The most likely result alone**',
          `The most likely single result is ${likely.r < 0 ? `a loss of ${inr(-likely.r)}` : `a profit of ${inr(likely.r)}`}, but its probability is only ${likely.p}%. In ${tidy(100 - likely.p)}% of all cases another result will come, so this figure alone would hide the risk.`,
          'The budget should show the expected profit together with the range of results and the chance of a loss. Then the board can see what it must be prepared for.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Contributions of ${inr(each[0]!)} and ${inr(each[1]!)} for each unit`),
      step(1, 'Six results after the fixed cost'),
      step(1, 'Six joint probabilities that add up to 100%'),
      step(1, `Expected profit: ${inr(profit)}`),
      step(1, `Probability of a loss: ${loss}%`),
      step(1, `The most likely result has a probability of only ${likely.p}%`),
      step(1, 'Expected profit, range and chance of a loss should be shown together'),
    ],
    watch: [
      'Multiply the probabilities of a pair. Do not add them.',
      'If the six probabilities do not add up to 100%, look for a slip before you go on.',
      'The fixed cost is taken off each result once. It is not weighed.',
    ],
  };
}

function verifyBudget(s: DeskSheet): boolean {
  const [price, fixed] = [grab(s, /at ₹ ([\d,]+) each/), grab(s, /fixed cost is ₹ ([\d,]+)/)];
  const [u, v] = [0, 1].map((i) => (s.prompt.tables?.[i]?.rows ?? []).map((r) => r.map(read) as [number, number])) as [[number, number][], [number, number][]];
  const all = u.flatMap(([n, p]) => v.map(([c, q]) => ({ r: n * (price - c) - fixed, w: p * q })));
  const profit = all.reduce((a, x) => a + x.r * x.w, 0);
  return agrees(s, {
    units: u.reduce((a, [n, p]) => a + n * p, 0), each: price - v.reduce((a, [c, q]) => a + c * q, 0), total: profit + fixed, profit, loss: 100 * all.reduce((a, x) => a + (x.r < 0 ? x.w : 0), 0),
  });
}

export const budgetUnit = unitOf(3, 'A budget with two open figures', 'Six results with joint probabilities, the expected profit and the chance of a loss', { build: buildBudget, verify: verifyBudget });

// ---------------------------------------------------------------- d4

interface Shape { x: readonly [number, number, number]; mean: number; sd: number; cv: number }
const whole = (n: number) => Math.abs(n - Math.round(n)) < 1e-9;
const span = Array.from({ length: 41 }, (_, i) => -20 + 5 * i);
/** All profits (₹ thousand) from bad to good whose average, deviation and coefficient are whole numbers. */
const shapes = (p: readonly number[]): Shape[] =>
  span.flatMap((a) => span.filter((b) => b > a).flatMap((b) => span.filter((c) => c > b).flatMap((c): Shape[] => {
    const s = spread([a, b, c], p);
    return s.mean >= 40 && whole(s.mean) && whole(s.deviation) && whole(s.variation) ? [{ x: [a, b, c], mean: Math.round(s.mean), sd: Math.round(s.deviation), cv: Math.round(s.variation) }] : [];
  })));
/** A steady plan and one that earns more on average but swings more widely, even in relation to its profit. */
const PAIRS = THREE.flatMap((tenths) => {
  const p = tenths.map((v) => v / 10);
  const all = shapes(p);
  return all.filter((a) => a.cv <= 50 && a.x[0] > 0).flatMap((a) => all.filter((b) => b.cv >= a.cv + 20 && b.cv <= 120 && b.cv !== 100 && b.mean > a.mean && b.mean <= a.mean * 1.6 && b.x[0] < a.x[0]).map((b) => ({ p, a, b })));
});
const CHOICES = [
  { firm: 'Beas Handlooms', what: 'has money for one of two new looms', plans: ['Loom for towels', 'Loom for silk'], events: ['Weak market', 'Usual market', 'Strong market'] },
  { firm: 'Manjira Films', what: 'can make one of two films', plans: ['Nature film', 'Space film'], events: ['Few viewers', 'Usual viewers', 'Many viewers'] },
  { firm: 'Penna Mushrooms', what: 'can fit out its cellar for one of two crops', plans: ['Button crop', 'Truffle crop'], events: ['Poor harvest', 'Usual harvest', 'Rich harvest'] },
  { firm: 'Betwa Boats', what: 'can build one of two types of boat', plans: ['Fishing boat', 'Racing boat'], events: ['Few orders', 'Usual orders', 'Many orders'] },
  { firm: 'Kosi Toys', what: 'can bring out one of two games', plans: ['Board game', 'Robot game'], events: ['Slow season', 'Usual season', 'Busy season'] },
  { firm: 'Mahi Audio', what: 'can start one of two lines', plans: ['Radio line', 'Studio line'], events: ['Low demand', 'Usual demand', 'High demand'] },
] as const;

function buildSpread(rng: Rng): DeskSheet | null {
  const x = rng.pick(CHOICES);
  const { p, a, b } = rng.pick(PAIRS);
  const [A, B] = x.plans;
  const full = (v: number) => v * 1000;
  const line = (s: Shape) => s.x.map((v, j) => `${p[j]} × ${v < 0 ? `(−${-v})` : v}`).join(' + ');
  const squares = (s: Shape) => s.x.map((v, j) => `${p[j]} × (${tidy(v - s.mean) < 0 ? '−' : ''}${Math.abs(v - s.mean)})²`).join(' + ');
  return {
    prompt: {
      text: `${x.firm} ${x.what}. Both need the same outlay. The table shows the profit or (loss) of a year and the probabilities.\n\n(a) Find the expected profit of each plan.\n(b) Find the standard deviation of the profit of each plan.\n(c) Find the coefficient of variation, and say what it shows.\n(d) Which plan would you advise to an owner who avoids risk, and which to one who is neutral to risk?`,
      tables: [{ caption: 'Profit or (loss) of a year (₹)', head: ['Plan', ...x.events], rows: [[A, ...a.x.map((v) => show(full(v)))], [B, ...b.x.map((v) => show(full(v)))], ['Probability', ...p.map(String)]] }],
    },
    conventions: ['Coefficient of variation = standard deviation ÷ expected profit, as a percentage.'],
    checkpoints: [
      rupeeCheck('meanA', `Expected profit: ${A}`, full(a.mean), 'Each profit × its probability, added up.'),
      rupeeCheck('meanB', `Expected profit: ${B}`, full(b.mean), 'A loss is taken off.'),
      rupeeCheck('sdA', `Standard deviation: ${A}`, full(a.sd), 'Distances from the expected profit, squared, weighed, added, and the root taken.'),
      rupeeCheck('sdB', `Standard deviation: ${B}`, full(b.sd), 'Work in ₹ thousand, so that the squares stay small.'),
      percentCheck('cvA', `Coefficient of variation: ${A}`, a.cv, 'Divide the standard deviation by the expected profit.', (own) => (100 * (own.sdA ?? 0)) / (own.meanA ?? 1)),
      percentCheck('cvB', `Coefficient of variation: ${B}`, b.cv, 'Divide the standard deviation by the expected profit.', (own) => (100 * (own.sdB ?? 0)) / (own.meanB ?? 1)),
    ],
    answer: [
      { text: `**(a) Expected profits (₹ thousand)**\n- ${A}: ${line(a)} = ${a.mean}, that is **${inr(full(a.mean))}**\n- ${B}: ${line(b)} = ${b.mean}, that is **${inr(full(b.mean))}**` },
      {
        text: [
          '**(b) Standard deviations (₹ thousand)**',
          ...[[A, a], [B, b]].map(([n, s]) => `- ${n as string}: ${squares(s as Shape)} = ${num((s as Shape).sd ** 2)}. Its root is ${(s as Shape).sd}, that is **${inr(full((s as Shape).sd))}**.`),
        ].join('\n'),
      },
      {
        text: `**(c) Coefficients of variation**\nThe coefficient shows how much risk is taken for each rupee of expected profit. In relation to its profit, ${B} swings more widely.`,
        tables: [{ caption: 'Average and spread', head: ['Plan', 'Expected profit (₹)', 'Standard deviation (₹)', 'Coefficient of variation'], rows: [[A, a], [B, b]].map(([n, s]) => [n as string, num(full((s as Shape).mean)), num(full((s as Shape).sd)), `${(s as Shape).cv}%`]) }],
      },
      {
        text: [
          '**(d) Advice**',
          `- An owner who **avoids risk** should take **${A}**. It gives up ${inr(full(b.mean - a.mean))} of expected profit, but its results lie closer together, and in the worst case it still earns ${inr(full(a.x[0]))}. ${B} then ${b.x[0] < 0 ? `loses ${inr(full(-b.x[0]))}` : b.x[0] === 0 ? 'earns nothing' : `earns only ${inr(full(b.x[0]))}`}.`,
          `- An owner who is **neutral to risk** should take **${B}**, as only the higher expected profit counts for such a person.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Expected profits of ${inr(full(a.mean))} and ${inr(full(b.mean))}`),
      step(1, 'Method for the spread: distances squared, weighed and added, then the root'),
      step(1, `Standard deviation of ${A}: ${inr(full(a.sd))}`),
      step(1, `Standard deviation of ${B}: ${inr(full(b.sd))}`),
      step(1, `Coefficients of ${a.cv}% and ${b.cv}%, and their meaning`),
      step(1, `Avoiding risk: ${A}, with a reason`),
      step(1, `Neutral to risk: ${B}, as its expected profit is higher`),
    ],
    watch: [
      'Square first, then weigh by the probability. Take the root only at the end.',
      'Neutral to risk means that the **average** decides, not the most likely result.',
      'A squared distance is never below nil, even if the profit lies below the average.',
    ],
  };
}

function verifySpread(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(read));
  const p = rows[2] ?? [];
  // Average of the squares less the square of the average.
  const of = (r: readonly number[]) => {
    const m = r.reduce((a, v, j) => a + v * p[j]!, 0);
    const sd = Math.sqrt(r.reduce((a, v, j) => a + v * v * p[j]!, 0) - m * m);
    return { m: Math.round(m * 100) / 100, sd: Math.round(sd * 100) / 100, cv: Math.round((1e6 * sd) / m) / 1e4 };
  };
  const [a, b] = [of(rows[0]!), of(rows[1]!)];
  return agrees(s, { meanA: a.m, meanB: b.m, sdA: a.sd, sdB: b.sd, cvA: a.cv, cvB: b.cv });
}

export const spreadUnit = unitOf(4, 'Average and spread of two plans', 'Expected profits, standard deviations, coefficients of variation, and advice for two owners', { build: buildSpread, verify: verifySpread });
export const pairCount = PAIRS.length;
