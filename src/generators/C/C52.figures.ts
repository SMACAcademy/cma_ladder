/**
 * C52 figure templates on one stage of a tree: ends and paths (c1, c3), the value at a circle and at a square (c2),
 * and the point at which the choice turns (c6). Each `check` works the answer again from the printed question.
 */
import { table } from '@/content/rich';
import { circle, evenProbability, square, valueOf } from '@/engine/costing/decisionTree';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { twoMarks } from './C22.shared';
import { LEVELS, THREE, cash, inSum, lakh, pc, pickVenture, prob, probs, signedVal, tidy, whole } from './C52.shared';
import { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, pickFirm, rupees, val } from './costing.shared';

const PLACES = 'Percentages are rounded to two decimal places.';
const NEUTRAL = 'The firm goes by expected value.';

// ---------------------------------------------------------------- c1

const START = [
  { who: 'A clinic', big: 'open a large branch', small: 'open a small branch', stage: ['number of patients', 'rent'] },
  { who: 'A film maker', big: 'shoot abroad', small: 'shoot at home', stage: ['size of the audience', 'length of the shooting'] },
  { who: 'A nursery', big: 'grow roses', small: 'grow marigolds', stage: ['price at the market', 'cost of heating'] },
  { who: 'A bus firm', big: 'buy new buses', small: 'repair the old ones', stage: ['number of passengers', 'price of fuel'] },
  { who: 'A hotel', big: 'add a new wing', small: 'add six rooms', stage: ['number of guests', 'cost of building'] },
] as const;
const WORD = ['', 'one', 'two', 'three', 'four', 'five'] as const;

const ends = figureTemplate({
  id: 'C52.how-many-ends-has-the-tree',
  conceptId: 'c1',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const s = rng.pick(START);
    const [a, b] = rng.pick([[3, 3], [2, 4], [4, 2], [3, 4], [4, 3], [4, 4]] as const);
    const c = rng.pick([2, 3, 4]);
    const answer = a * b + c + 1;
    return {
      text: `${s.who} can ${s.big}, ${s.small} or do nothing. If it decides to ${s.big}, there are ${WORD[a]} possible cases for the ${s.stage[0]}, and after each of them ${WORD[b]} possible cases for the ${s.stage[1]}. If it decides to ${s.small}, only the ${s.stage[0]} matters, with ${WORD[c]} possible cases. Doing nothing leads to one certain result. How many end points does the decision tree have?`,
      hints: ['Follow each way through the tree from left to right. Every way has an end of its own.', 'When a second circle follows each branch of the first, the branches multiply.'],
      working: [
        { title: `Decision to ${s.big}`, text: `${a} × ${b} = ${a * b} ends` },
        { title: `Decision to ${s.small}`, text: `${c} ends` },
        { title: 'Doing nothing', text: '1 end' },
        { title: 'Together', text: `${a * b} + ${c} + 1 = ${answer}` },
      ],
      explanation: `The tree has ${answer} ends, and each needs a payoff. This is why trees grow so quickly when one uncertain event follows another.`,
      answer,
      errors: [
        err(a + b + c + 1, 'Added the branches of the two stages.', `Each of the ${WORD[a]} branches splits again into ${WORD[b]}, so they multiply.`, true),
        err(a * b * c, 'Multiplied everything, and left out doing nothing.', 'The two decisions are separate parts of the tree, so their ends are added.'),
        err(a * b + a + c + 1, 'Counted the branches of the first circle as ends too.', 'A branch that leads to another circle is not an end.'),
        err(a + c + 1, `Stopped at the ${s.stage[0]}.`, `After each of these branches the tree goes on with the ${s.stage[1]}.`),
        err(a * b * c + 1, 'Multiplied the ends of the two decisions.', 'They are separate parts of the tree, so their ends are added.'),
        err(a * b, 'Counted the first decision only.', 'The other two decisions lead to ends as well.'),
        err(a * b + b + c + 1, 'Counted one circle twice.', `There are ${WORD[a]} circles at the second stage, with ${WORD[b]} branches each.`),
      ],
    };
  },
  check(q) {
    const n = (re: RegExp) => WORD.indexOf((re.exec(q.prompt.text)?.[1] ?? '') as (typeof WORD)[number]);
    return n(/there are (\w+) possible/) * n(/each of them (\w+) possible/) + n(/matters, with (\w+) possible/) + 1;
  },
});

// ---------------------------------------------------------------- c2

const atCircle = figureTemplate({
  id: 'C52.expected-profit-of-a-branch',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const p = rng.pick(THREE);
    const x = [lakh(rng, 16, 30, 1), lakh(rng, 8, 14, 1), lakh(rng, 1, 5, 1)] as const;
    const cost = lakh(rng, 3, 9);
    const gross = valueOf(circle([p[0], x[0]], [p[1], x[1]], [p[2], x[2]]));
    const answer = tidy(gross - cost);
    if (!whole(answer) || answer < 1_00_000) return null;
    return {
      text: `${v.who} may launch ${v.thing}. On the decision tree, the branch “Launch” costs ${rupees(cost)} and leads to a circle with three branches. What is the expected profit of launching?`,
      tables: [table(['Branch', 'Probability', 'Cash received'], LEVELS.map((l, i) => [l, prob(p[i as 0]), rupees(x[i as 0])]))],
      conventions: ['The cash received is before the cost of launching.'],
      hints: ['First find the value at the circle.', 'Then go back along the branch “Launch”. What has to be paid there?'],
      working: [
        { title: 'Value at the circle', text: `${p.map((q, i) => `${prob(q)} × ${rupees(x[i as 0])}`).join(' + ')} = ${rupees(gross)}` },
        { title: 'After the cost of the branch', text: `${rupees(gross)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `The circle is worth ${rupees(gross)}. Reaching it costs ${rupees(cost)}, so launching has an expected profit of ${rupees(answer)}.`,
      answer,
      errors: [
        err(gross, 'Stopped at the circle.', 'The cost on the branch still has to be taken off.', true),
        err((x[0] + x[1] + x[2]) / 3 - cost, 'Took the plain average of the three payoffs.', 'Each payoff must be weighed by its probability.'),
        err(x[1] - cost, 'Took fair demand as if it were certain.', 'All three branches count, each with its probability.'),
        err(gross + cost, 'Added the cost.', 'Money paid on the way lowers the result.'),
        err(tidy(gross - p[2] * x[2] - cost), 'Left out the branch for weak demand.', 'The probabilities at a circle must add up to 1. Every branch counts.'),
        err(tidy(p[0] * (x[0] - cost) + p[1] * x[1] + p[2] * x[2]), 'Took the cost off at one end only.', 'The cost is paid whatever the demand turns out to be.'),
      ],
    };
  },
  check: (q) => LEVELS.reduce((a, l) => a + val(q, l) * (val(q, l, 2) - (amounts(q)[0] ?? NaN)), 0),
});

const missing = figureTemplate({
  id: 'C52.payoff-missing-at-a-circle',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = rng.pick(THREE);
    const x = [lakh(rng, 12, 24, 1), lakh(rng, 5, 10, 1), lakh(rng, -6, -1, 1)] as const;
    const hide = rng.pick([0, 1] as const);
    const ev = tidy(p[0] * x[0] + p[1] * x[1] + p[2] * x[2]);
    const others = tidy(ev - p[hide] * x[hide]);
    if (!whole(ev, others) || ev <= 0 || others === 0) return null;
    const answer = x[hide];
    const other = hide === 0 ? 1 : 0;
    return {
      text: `A page of a decision tree at ${pickFirm(rng)} has a coffee stain. The value written in one circle is ${rupees(ev)}, and one payoff cannot be read. All probabilities can. What was the payoff for ${LEVELS[hide].toLowerCase()}?`,
      tables: [table(['Branch', 'Probability', 'Profit or loss (−)'], LEVELS.map((l, i) => [l, prob(p[i as 0]), i === hide ? '?' : cash(x[i as 0])]))],
      hints: ['The value of the circle is the sum of probability × payoff over its branches.', 'What is left for the missing branch, and what must it be divided by?'],
      working: [
        { title: 'Known branches', text: `${prob(p[other])} × ${cash(x[other])} + ${prob(p[2])} × ${inSum(x[2])} = ${cash(others)}` },
        { title: 'Left for the missing branch', text: `${rupees(ev)} − ${inSum(others)} = ${rupees(ev - others)}` },
        { title: 'Payoff', text: `${rupees(ev - others)} ÷ ${prob(p[hide])} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(ev - others)} is the payoff already multiplied by ${prob(p[hide])}. Dividing gives ${rupees(answer)}.`,
      answer,
      errors: [
        err(ev - others, 'Did not divide by the probability.', `This is only ${prob(p[hide])} times the payoff.`, true),
        err((ev - p[other] * x[other] - p[2] * -x[2]) / p[hide], 'Read the loss as a profit.', 'A loss pulls the value of the circle down, so the other payoffs must be higher.'),
        err(3 * ev - x[other] - x[2], 'Treated the three branches as equally likely.', 'Each payoff is weighed by its own probability.'),
        err((ev - others) / (1 - p[hide]), 'Divided by the probability of the other branches.', `The missing payoff was multiplied by ${prob(p[hide])}.`),
        err(ev / p[hide], 'Left out the other two branches.', 'They make up a part of the value in the circle.'),
      ],
    };
  },
  check(q) {
    const row = LEVELS.findIndex((_, i) => q.prompt.tables?.[0]?.rows[i]?.[2] === '?');
    const rest = LEVELS.filter((_, i) => i !== row).reduce((a, l) => a + val(q, l) * signedVal(q, l, 2), 0);
    return Math.round(((amounts(q)[0] ?? NaN) - rest) / val(q, LEVELS[row as 0]));
  },
});

const OLD = [
  { it: 'the lift of a hospital', acts: ['Repair it', 'Fit a used one', 'Buy a new one'], trouble: 'breakdown' },
  { it: 'the boiler of a laundry', acts: ['Patch it', 'Rebuild it', 'Replace it'], trouble: 'breakdown' },
  { it: 'the roof of a warehouse', acts: ['Seal the holes', 'Lay new sheets', 'Build a new roof'], trouble: 'leak' },
  { it: 'the generator of a studio', acts: ['Service it', 'Overhaul it', 'Buy a new one'], trouble: 'failure' },
  { it: 'the cold room of a dairy', acts: ['Refill the gas', 'Change the motor', 'Install a new one'], trouble: 'breakdown' },
] as const;

const cheapest = figureTemplate({
  id: 'C52.value-of-a-square-with-costs',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const s = rng.pick(OLD);
    const first = [rng.step(20_000, 80_000, 10_000), rng.step(1_00_000, 2_00_000, 10_000), rng.step(2_20_000, 3_60_000, 20_000)] as const;
    const p = [rng.pick([0.5, 0.6, 0.7, 0.8]), rng.pick([0.2, 0.25, 0.3, 0.4]), rng.pick([0.05, 0.1])] as const;
    const harm = rng.step(2_00_000, 5_00_000, 20_000);
    const cost = first.map((f, i) => tidy(f + p[i as 0] * harm));
    const answer = Math.min(...cost);
    const at = cost.indexOf(answer) as 0 | 1 | 2;
    const sorted = [...cost].sort((a, b) => a - b);
    if (at === 0 && rng.bool()) return null;
    if (!whole(...cost) || (sorted[1] as number) - answer < 8_000) return null;
    return {
      text: `${s.it.charAt(0).toUpperCase()}${s.it.slice(1)} is worn out. A decision tree has one branch for each remedy. After each remedy there may still be one ${s.trouble} this year, which would cost ${rupees(harm)}. All figures are **costs**. What value belongs at the square on the left?`,
      tables: [table(['Remedy', 'Cost now', `Probability of a ${s.trouble}`], s.acts.map((a, i) => [a, rupees(first[i as 0]), prob(p[i as 0])]))],
      conventions: ['The choice is made by expected cost.'],
      hints: [`Add the expected cost of a ${s.trouble} to the cost now, for each branch.`, 'At a square, the best branch is taken. Which one is best when the figures are costs?'],
      working: [
        ...s.acts.map((a, i) => ({ title: a, text: `${rupees(first[i as 0])} + ${prob(p[i as 0])} × ${rupees(harm)} = ${rupees(cost[i as 0] as number)}` })),
        { title: 'At the square', text: `The lowest expected cost is ${rupees(answer)}` },
      ],
      explanation: `“${s.acts[at]}” has the lowest expected cost, ${rupees(answer)}. That figure is written at the square, and the other two branches are crossed out.`,
      answer,
      errors: [
        at === 0
          ? err(cost[1] as number, 'Ruled out the cheapest remedy because trouble is likely.', `Even with its ${s.trouble} risk, its expected cost is the lowest.`, true)
          : err(cost[0] as number, 'Took the remedy with the lowest cost now.', `The risk of a ${s.trouble} has to be added first.`, true),
        err(Math.max(...cost), 'Took the highest figure.', 'That is the rule for profits. With costs, the lowest expected figure is best.'),
        err(first[at], 'Left out the risk after the remedy.', `The expected cost of a ${s.trouble} belongs to the branch.`),
        err(first[at] + harm, `Took the ${s.trouble} as certain.`, `It comes only with a probability of ${prob(p[at])}.`),
        err(tidy(((cost[0] as number) + (cost[1] as number) + (cost[2] as number)) / 3), 'Averaged the three branches.', 'At a square we choose. Averages belong to circles.'),
        err(tidy(p[at] * harm), 'Left out the cost now.', 'It is paid as soon as the branch is taken.'),
      ],
    };
  },
  check(q) {
    const harm = amounts(q)[0] ?? NaN;
    return Math.round(Math.min(...(q.prompt.tables?.[0]?.rows ?? []).map((r) => val(q, r[0] as string) + val(q, r[0] as string, 2) * harm)));
  },
});

// ---------------------------------------------------------------- c3

const onePath = figureTemplate({
  id: 'C52.probability-of-one-path',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const v = pickVenture(rng);
    const p = rng.pick([0.3, 0.35, 0.4, 0.55, 0.6, 0.65, 0.7]);
    const [r1, r2] = [rng.pick([0.6, 0.7, 0.75, 0.8]), rng.pick([0.1, 0.15, 0.2, 0.3])];
    const [high, comes] = [rng.bool(), rng.bool()];
    const first = high ? p : 1 - p;
    const r = high ? r1 : r2;
    const second = comes ? r : 1 - r;
    const answer = tidy(100 * first * second);
    const other = high ? r2 : r1;
    const asked = `demand is ${high ? 'high' : 'low'} and ${comes ? 'a rival enters' : 'no rival enters'}`;
    return {
      text: `${v.who} launches ${v.thing}. In the first year demand will be high with a probability of ${prob(p)}, and otherwise low. After high demand a rival will enter the market with a probability of ${prob(r1)}, after low demand with a probability of only ${prob(r2)}. What is the probability of the path on which ${asked}?`,
      conventions: [PLACES],
      hints: ['Write the probability on each of the two branches of this path.', 'What do you do with probabilities that follow one another?'],
      working: [
        { title: 'First branch', text: high ? `High demand: ${prob(p)}` : `Low demand: 1 − ${prob(p)} = ${prob(1 - p)}` },
        { title: 'Second branch', text: comes ? `A rival enters: ${prob(r)}` : `No rival: 1 − ${prob(r)} = ${prob(1 - r)}` },
        { title: 'The path', text: `${prob(first)} × ${prob(second)} = ${prob(first * second)}, or ${pc(first * second)}` },
      ],
      explanation: `Along a path the probabilities are multiplied. The path has a probability of ${pc(first * second)}.`,
      answer,
      errors: [
        err(100 * second, 'Took the last branch only.', `The firm gets to this branch only if demand is ${high ? 'high' : 'low'}.`, true),
        err(50 * (first + second), 'Averaged the two probabilities.', 'Both things must happen, so the probabilities are multiplied.'),
        err(100 * first * (1 - second), `Used the branch on which ${comes ? 'no rival enters' : 'a rival enters'}.`, `The question asks for the path on which ${asked}.`),
        err(100 * first * (comes ? other : 1 - other), `Used the second probability that belongs to ${high ? 'low' : 'high'} demand.`, 'The chance of a rival depends on the demand of the first year.'),
        err(100 * (1 - first) * second, `Used the probability of ${high ? 'low' : 'high'} demand.`, `The path begins with ${high ? 'high' : 'low'} demand.`),
      ],
    };
  },
  check(q) {
    const [p = NaN, r1 = NaN, r2 = NaN] = probs(q);
    const high = /on which demand is high/.test(q.prompt.text);
    const r = high ? r1 : r2;
    return 100 * (high ? p : 1 - p) * (/and a rival enters\?/.test(q.prompt.text) ? r : 1 - r);
  },
});

const GOODS = [['camping stoves', 'stove'], ['school desks', 'desk'], ['trolley bags', 'bag'], ['mixer jars', 'jar'], ['yoga mats', 'mat'], ['table fans', 'fan']] as const;
const SALES = [[0.3, 0.5, 0.2], [0.2, 0.5, 0.3], [0.25, 0.45, 0.3], [0.35, 0.4, 0.25], [0.3, 0.4, 0.3]] as const;

/** Sales and unit cost are both uncertain and do not depend on each other. */
function twoChances(rng: Rng) {
  const [many, one] = rng.pick(GOODS);
  const ps = rng.pick(SALES);
  const pc1 = rng.pick([0.6, 0.7, 0.75, 0.8]);
  const base = rng.pick([4000, 5000, 6000]);
  const units = [base, base + rng.pick([2000, 3000]), base + rng.pick([4000, 5000, 6000])] as const;
  const price = rng.pick([400, 450, 500, 600]);
  const costs = [price - rng.pick([150, 160, 180, 200]), price - rng.pick([60, 80, 90, 100])] as const;
  const fixed = rng.step(5_00_000, 12_00_000, 50_000);
  const profit = (i: number, j: number) => (units[i as 0] as number) * (price - (costs[j as 0] as number)) - fixed;
  const pj = [pc1, tidy(1 - pc1)] as const;
  const paths = [0, 1, 2].flatMap((i) => [0, 1].map((j) => ({ i, j, p: tidy(ps[i as 0] * pj[j as 0]), profit: profit(i, j) })));
  const tables = [
    table(['Units sold', 'Probability'], units.map((u, i) => [count(u), prob(ps[i as 0])])),
    table([`Variable cost of a ${one}`, 'Probability'], costs.map((c, j) => [rupees(c), prob(pj[j as 0])])),
  ];
  return { many, one, ps, pj, units, price, costs, fixed, paths, tables };
}
const readTwo = (q: { prompt: { text: string; tables?: { rows: string[][] }[] } }) => {
  const read = (s: string | undefined) => Number((s ?? '').replace(/[₹,\s]/g, ''));
  const [price = NaN, fixed = NaN] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => read(m[1]));
  const [u, c] = (q.prompt.tables ?? []).map((t) => t.rows.map((r) => [read(r[0]), Number(r[1])] as const));
  return { price, fixed, u: u ?? [], c: c ?? [] };
};
const APART = 'Sales and variable cost do not depend on each other.';

const expectedTwo = figureTemplate({
  id: 'C52.expected-profit-over-two-circles',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const s = twoChances(rng);
    const eu = tidy(s.units.reduce((a, u, i) => a + u * s.ps[i as 0], 0));
    const ec = tidy(s.costs[0] * s.pj[0] + s.costs[1] * s.pj[1]);
    const answer = tidy(s.paths.reduce((a, x) => a + x.p * x.profit, 0));
    if (!whole(answer, eu) || answer < 50_000) return null;
    const with_ = (u: number, c: number) => u * (s.price - c) - s.fixed;
    return {
      text: `${pickFirm(rng)} may bring out ${s.many} at a price of ${rupees(s.price)}, with fixed cost of ${rupees(s.fixed)} for the year. A decision tree shows a circle for sales, and after each branch a circle for the variable cost. What is the expected profit of the year?`,
      tables: s.tables,
      conventions: [APART],
      hints: ['You may work out all six ends. A shorter way: when two chances are independent, their expected values can be multiplied.', 'Fixed cost is the same on every path.'],
      working: [
        { title: 'Expected units', text: `${s.units.map((u, i) => `${prob(s.ps[i as 0])} × ${count(u)}`).join(' + ')} = ${count(eu)}` },
        { title: 'Expected contribution of a unit', text: `${rupees(s.price)} − (${prob(s.pj[0])} × ${rupees(s.costs[0])} + ${prob(s.pj[1])} × ${rupees(s.costs[1])}) = ₹ ${tidy(s.price - ec)}` },
        { title: 'Expected profit', text: `${count(eu)} × ₹ ${tidy(s.price - ec)} − ${rupees(s.fixed)} = ${rupees(answer)}` },
      ],
      explanation: `The six ends, each weighed by its probability, average ${rupees(answer)}. The short way gives the same because sales and cost are independent.`,
      answer,
      errors: [
        err(with_(s.units[1], s.costs[0]), 'Used the most likely sales and the most likely cost.', 'This is the profit on one path only. The other five count too.', true),
        err(with_((s.units[0] + s.units[1] + s.units[2]) / 3, (s.costs[0] + s.costs[1]) / 2), 'Took plain averages.', 'Each branch is weighed by its own probability.'),
        err(with_(eu, s.costs[0]), 'Weighed the sales, but took the lower cost as certain.', 'The second circle has two branches, and both count.'),
        err(with_(s.units[1], ec), 'Weighed the cost, but took the middle sales as certain.', 'The first circle has three branches, and all count.'),
        err(answer + s.fixed, 'Stopped at the contribution.', 'Fixed cost still has to be paid.'),
        err(with_(eu, (s.costs[0] + s.costs[1]) / 2), 'Took the plain average of the two costs.', 'The two costs are not equally likely.'),
      ],
    };
  },
  check(q) {
    const { price, fixed, u, c } = readTwo(q);
    return Math.round(u.reduce((a, [x, p]) => a + c.reduce((b, [y, r]) => b + p * r * (x * (price - y) - fixed), 0), 0));
  },
});

const lossOfTwo = figureTemplate({
  id: 'C52.chance-of-a-loss-over-two-circles',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const s = twoChances(rng);
    const bad = s.paths.filter((x) => x.profit < 0);
    if (s.paths.some((x) => Math.abs(x.profit) < 10_000) || bad.length < 2 || bad.length > 4) return null;
    const sum = (xs: readonly { p: number }[]) => tidy(100 * xs.reduce((a, x) => a + x.p, 0));
    const answer = sum(bad);
    const highBad = bad.every((x) => x.j === 1);
    return {
      text: `${pickFirm(rng)} may bring out ${s.many} at a price of ${rupees(s.price)}, with fixed cost of ${rupees(s.fixed)} for the year. Sales and variable cost are both uncertain. What is the probability that the year ends with a loss?`,
      tables: s.tables,
      conventions: [APART, PLACES],
      hints: ['There are 3 × 2 = 6 paths. Find the profit or loss at each end.', 'Then add the probabilities of the paths that end with a loss.'],
      working: [
        ...s.paths.map((x) => ({ title: `${count(s.units[x.i as 0])} units at ${rupees(s.costs[x.j as 0])}`, text: `${count(s.units[x.i as 0])} × ${rupees(s.price - s.costs[x.j as 0])} − ${rupees(s.fixed)} = ${cash(x.profit)}; probability ${prob(s.ps[x.i as 0])} × ${prob(s.pj[x.j as 0])} = ${prob(x.p)}` })),
        { title: 'Paths with a loss', text: `${bad.map((x) => prob(x.p)).join(' + ')} = ${prob(answer / 100)}, or ${tidy(answer)}%` },
      ],
      explanation: `${bad.length === 2 ? 'Two' : bad.length === 3 ? 'Three' : 'Four'} of the six paths end with a loss. Together they have a probability of ${tidy(answer)}%.`,
      answer,
      errors: [
        err(highBad ? sum(s.paths.filter((x) => x.j === 1)) : sum(s.paths.filter((x) => x.i === 0)), highBad ? 'Took every path with the higher cost as a loss.' : 'Took lowest sales as the only and certain way to a loss.', highBad ? 'At high sales the firm still earns a profit in spite of the higher cost.' : 'Whether a loss comes depends on sales and cost together.', true),
        err(sum(s.paths.filter((x) => x.i === 0)), 'Took low sales as the only and certain way to a loss.', 'Whether a loss comes depends on sales and cost together.'),
        err((100 * bad.length) / 6, 'Counted paths instead of adding their probabilities.', 'The six paths are not equally likely.'),
        err(100 - answer, 'Gave the probability of a profit.', 'The question asks for a loss.'),
        err(sum(s.paths.filter((x) => x.i === 0 && x.j === 1)), 'Counted only the worst path.', 'Other paths end with a loss as well.'),
        err(sum(s.paths.filter((x) => x.i === 0 || x.j === 1)), 'Counted every path with low sales or the higher cost.', 'Not all of these end with a loss. Work out each end.'),
      ],
    };
  },
  check(q) {
    const { price, fixed, u, c } = readTwo(q);
    return 100 * u.reduce((a, [x, p]) => a + c.reduce((b, [y, r]) => b + (x * price < x * y + fixed ? p * r : 0), 0), 0);
  },
});

// ---------------------------------------------------------------- c6

const PLANTS = [
  { who: 'A brick maker', big: 'Large kiln', small: 'Small kiln', good: 'the new road is built', bad: 'it is not built' },
  { who: 'A caterer', big: 'Open-air buffet', small: 'Indoor counter', good: 'the day stays dry', bad: 'it rains' },
  { who: 'A seed firm', big: 'New hybrid seed', small: 'Usual seed', good: 'the rains are good', bad: 'they fail' },
  { who: 'A trader in Surat', big: 'Import silk', small: 'Sell local cotton', good: 'the duty is cut', bad: 'it stays' },
  { who: 'A coaching centre', big: 'Rent a hall', small: 'Use its own rooms', good: 'the new syllabus comes', bad: 'the old one stays' },
  { who: 'A printer', big: 'Buy a colour press', small: 'Keep the old press', good: 'the school contract is won', bad: 'it is lost' },
] as const;

const turning = figureTemplate({
  id: 'C52.probability-at-which-the-choice-turns',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const s = rng.pick(PLANTS);
    const drawn = Array.from({ length: 40 }, () => ({
      big: [rng.step(3_00_000, 9_00_000, 50_000), rng.step(-3_00_000, -50_000, 50_000)] as const,
      small: [rng.step(1_00_000, 3_50_000, 50_000), rng.step(20_000, 1_50_000, 10_000)] as const,
    })).find((d) => {
      if (d.small[0] <= d.small[1] || d.big[0] - d.small[0] < 1_00_000) return false;
      const x = 100 * evenProbability(d.big, d.small);
      return Math.abs(x * 100 - Math.round(x * 100)) < 1e-6 && x >= 15 && x <= 80 && Math.abs(x - 50) >= 3;
    });
    if (!drawn) return null;
    const { big, small } = drawn;
    const answer = 100 * evenProbability(big, small);
    const [up, down] = [big[0] - small[0], small[1] - big[1]];
    return {
      text: `${s.who} has drawn a decision tree with two branches at the square. The payoffs depend on whether ${s.good} or ${s.bad}. How high must the probability that ${s.good} be, for the two branches to have **equal** expected profit?`,
      tables: [table(['Branch', `If ${s.good}`, `If ${s.bad}`], [[s.big, cash(big[0]), cash(big[1])], [s.small, cash(small[0]), cash(small[1])]])],
      conventions: ['A minus sign means a loss.', PLACES],
      hints: ['Call the probability p and write the expected profit of both branches.', `How much better is “${s.big}” in the first case, and how much worse in the second?`],
      working: [
        { title: `If ${s.good}`, text: `“${s.big}” is better by ${rupees(big[0])} − ${rupees(small[0])} = ${rupees(up)}` },
        { title: `If ${s.bad}`, text: `“${s.big}” is worse by ${rupees(small[1])} − ${inSum(big[1])} = ${rupees(down)}` },
        { title: 'Equal when', text: `p × ${rupees(up)} = (1 − p) × ${rupees(down)}, so p = ${rupees(down)} ÷ ${rupees(up + down)} = ${tidy(answer)}%` },
      ],
      explanation: `At ${tidy(answer)}% both branches are worth the same. Above it “${s.big}” is better, below it “${s.small}”. If the estimate lies far from this point, a small error in it does not matter.`,
      answer,
      errors: [
        err(100 - answer, `Gave the probability that ${s.bad}.`, `The question asks for the probability that ${s.good}.`, true),
        err((100 * -big[1]) / (big[0] - big[1]), `Found where “${s.big}” just avoids an expected loss.`, `It must also match what “${s.small}” earns.`),
        ...(down < up ? [err((100 * down) / up, 'Divided the disadvantage by the advantage.', 'The probability is the disadvantage divided by the sum of both.')] : []),
        err((100 * (small[1] + big[1] > 0 ? small[1] + big[1] : -big[1] - small[1])) / (up + Math.abs(small[1] + big[1])), 'Read the minus sign of the loss as if it were not there.', 'From a profit down to a loss, the distance is the sum of the two amounts.'),
        err((100 * small[0]) / big[0], 'Divided the two best payoffs.', 'The payoffs in the bad case count as well.'),
        err(50, 'Took both events as equally likely.', 'The question asks at which probability the branches are equal, and this follows from the payoffs.'),
      ],
    };
  },
  check(q) {
    const [a, b] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [signedVal(q, r[0] as string, 1), signedVal(q, r[0] as string, 2)] as const) as [readonly [number, number], readonly [number, number]];
    // Solve p a0 + (1 - p) a1 = p b0 + (1 - p) b1 by halving.
    let [lo, hi] = [0, 1];
    for (let i = 0; i < 60; i++) {
      const p = (lo + hi) / 2;
      if (p * a[0] + (1 - p) * a[1] < p * b[0] + (1 - p) * b[1]) lo = p;
      else hi = p;
    }
    return 100 * lo;
  },
});

const howLow = figureTemplate({
  id: 'C52.how-low-may-a-payoff-fall',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const p = rng.pick(THREE);
    const x = [lakh(rng, 20, 36, 1), lakh(rng, 9, 15, 1), lakh(rng, 2, 6, 1)] as const;
    const cost = lakh(rng, 4, 9, 1);
    const safe = lakh(rng, 1, 5);
    const launch = tidy(valueOf(circle([p[0], x[0]], [p[1], x[1]], [p[2], x[2]])) - cost);
    const spare = tidy(launch - safe);
    const answer = tidy(x[0] - spare / p[0]);
    if (!whole(launch, answer) || spare < 1_00_000 || answer < x[1] || valueOf(square(['launch', launch], ['sell', safe])) !== launch) return null;
    const rest = tidy(p[1] * x[1] + p[2] * x[2]);
    return {
      text: `${v.who} can launch ${v.thing} for ${rupees(cost)}, or sell the design for ${rupees(safe)} at once. The branches after a launch are given. The receipts for strong demand are the least certain estimate. How low may they fall before selling the design is as good as launching?`,
      tables: [table(['Branch', 'Probability', 'Cash received'], LEVELS.map((l, i) => [l, prob(p[i as 0]), rupees(x[i as 0])]))],
      conventions: ['The cash received is before the cost of launching.', NEUTRAL, 'All other figures stay as they are.'],
      hints: ['By how much is launching better at present?', 'A fall in one payoff counts only with its probability.'],
      working: [
        { title: 'Launch, as estimated', text: `${prob(p[0])} × ${rupees(x[0])} + ${rupees(rest)} − ${rupees(cost)} = ${rupees(launch)}` },
        { title: 'Better than selling by', text: `${rupees(launch)} − ${rupees(safe)} = ${rupees(spare)}` },
        { title: 'Fall that uses this up', text: `${rupees(spare)} ÷ ${prob(p[0])} = ${rupees(spare / p[0])}` },
        { title: 'Lowest receipts', text: `${rupees(x[0])} − ${rupees(spare / p[0])} = ${rupees(answer)}` },
      ],
      explanation: `Strong demand has a probability of ${prob(p[0])}, so its receipts may fall by ${rupees(spare / p[0])}, to ${rupees(answer)}. Below that, selling the design is better.`,
      answer,
      errors: [
        err(x[0] - spare, 'Took the whole advantage off the receipts.', `A rupee less for strong demand lowers the expected profit by only ₹ ${prob(p[0])}.`, true),
        err(spare / p[0], 'Gave the fall instead of the level.', 'The question asks how low the receipts may be.'),
        err(x[0] - launch / p[0], 'Compared with a profit of nil.', `Launching must earn at least the ${rupees(safe)} that the design brings.`),
        err((safe - rest) / p[0], 'Left out the cost of launching.', 'Receipts have to cover it before anything is earned.'),
        err(tidy(x[0] - spare * p[0]), 'Multiplied by the probability instead of dividing.', 'It takes a larger fall in this one payoff to use up the advantage, not a smaller one.'),
        err(x[0] - (launch + safe) / p[0], 'Added the price of the design to the advantage.', 'The price of the design is what launching has to beat.'),
      ],
    };
  },
  check(q) {
    const [cost = NaN, safe = NaN] = amounts(q);
    return Math.round((safe + cost - val(q, LEVELS[1]) * val(q, LEVELS[1], 2) - val(q, LEVELS[2]) * val(q, LEVELS[2], 2)) / val(q, LEVELS[0]));
  },
});

export const stageTemplates: Template[] = [ends, atCircle, missing, cheapest, onePath, expectedTwo, lossOfTwo, turning, howLow].map((t) => twoMarks(t as Template));
