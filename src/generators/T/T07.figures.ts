/**
 * T07 figure templates: the economic batch when goods come in little by little, the rhythm of the runs, the highest
 * stock, what a cheaper set-up is worth, and the limits set by the store, the shelf life and the machine.
 */
import { table } from '@/content/rich';
import { economicBatch } from '@/engine/costing/batch';
import { bestWholeRuns, runPlan } from '@/engine/operations/runs';
import type { Template } from '../api';
import { PERCENT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { UNITS, column, dec, distinct, drawUntil, pickBatcher, plainCase, runCase, twoMarks, whole } from './T07.shared';

const at = <T>(xs: readonly T[], i: number): T => xs.at(i) as T;
const SMOOTH = 'Demand is the same on each working day. No spare stock is held.';
const root = Math.sqrt;

// ---------------------------------------------------------------- c2: the plain formula, seen from other sides

const monthly = figureTemplate({
  id: 'T07.batch-from-monthly-figures',
  conceptId: 'c2',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const m = pickBatcher(rng);
    const c = plainCase(rng);
    if (c === null || !whole(c.demand / 12) || c.hold % 3 !== 0) return null;
    const month = c.demand / 12;
    return {
      text: `${m.firm} sells ${count(month)} ${m.goods} a month, all year round. A set-up for a batch costs ${rupees(c.setUp)}. Holding one unit in stock costs ${rupees(c.hold)} **a year**. What is the economic batch quantity?`,
      conventions: [SMOOTH, 'A batch comes into the store all at once.'],
      hints: ['Demand and holding cost must be for the same span of time.'],
      working: [
        { title: 'Demand of a year', text: `${count(month)} × 12 = ${count(c.demand)}` },
        { title: 'Under the root', text: `2 × ${count(c.demand)} × ${count(c.setUp)} ÷ ${c.hold} = ${count(c.size * c.size)}` },
        { title: 'Economic batch', text: `√${count(c.size * c.size)} = ${count(c.size)}` },
      ],
      explanation: `With both figures for a year, the batch is ${count(c.size)} units. Demand of a month with the holding cost of a month gives the same result.`,
      answer: c.size,
      errors: [
        err(root((2 * month * c.setUp) / c.hold), 'Used the demand of a month with the holding cost of a year.', 'Both must be for the same span of time.', true),
        err(root((c.demand * c.setUp) / c.hold), 'Left out the 2 in the formula.', 'It comes from the average stock, which is half a batch.'),
        err(root((4 * c.demand * c.setUp) / c.hold), 'Put a 4 in place of the 2.', 'The average stock is half a batch, which brings in a 2.'),
        err(root((2 * c.demand * c.setUp) / (c.hold / 12)), 'Used the holding cost of a month with the demand of a year.', 'Both must be for the same span of time.'),
        err(month, 'Took the demand of a month as the batch.', 'The size follows from the two costs, not from the calendar.'),
      ],
    };
  },
  check: (q) => {
    const [setUp, hold] = amounts(q) as [number, number];
    // Everything for a month.
    return root((2 * grab(q, /sells ([\d,]+)/) * setUp) / (hold / 12));
  },
});

const implied = figureTemplate({
  id: 'T07.set-up-cost-behind-a-batch',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const m = pickBatcher(rng);
    const c = plainCase(rng);
    if (c === null) return null;
    return {
      text: `${m.firm} needs ${count(c.demand)} ${m.goods} a year and makes them in batches of ${count(c.size)}. Holding a unit in stock costs ${rupees(c.hold)} a year. Nobody has ever worked out what a set-up costs. At **which set-up cost** would the present batch be the economic one?`,
      conventions: [SMOOTH, 'A batch comes into the store all at once.'],
      hints: ['At the economic batch, the two costs of the year are equal.'],
      working: [
        { title: 'Holding cost of a year', text: `${count(c.size)} ÷ 2 × ${rupees(c.hold)} = ${rupees((c.size / 2) * c.hold)}` },
        { title: 'Set-ups in a year', text: `${count(c.demand)} ÷ ${count(c.size)} = ${count(c.runs)}` },
        { title: 'Cost of a set-up', text: `${rupees((c.size / 2) * c.hold)} ÷ ${count(c.runs)} = ${rupees(c.setUp)}` },
      ],
      explanation: `If a set-up costs less than ${rupees(c.setUp)}, the batches are too large. If it costs more, they are too small.`,
      answer: c.setUp,
      errors: [
        err((c.size * c.hold) / c.runs, 'Took the whole batch as the average stock.', 'On average, half a batch is in stock.', true),
        err((c.size * c.hold) / 2, 'Gave the holding cost of the whole year.', `It has to be shared by ${count(c.runs)} set-ups.`),
        err((c.size * c.hold) / (4 * c.runs), 'Halved the stock twice.', 'On average, half a batch is in stock.'),
        err((c.size * c.hold) / 24, 'Reckoned with 12 set-ups.', `There are ${count(c.runs)} set-ups in a year.`),
        err((c.size * c.hold) / (2 * (c.runs + 2)), 'Counted two set-ups too many.', `${count(c.demand)} ÷ ${count(c.size)} = ${count(c.runs)}.`),
      ],
    };
  },
  check: (q) => {
    const [d, size] = [grab(q, /needs ([\d,]+)/), grab(q, /batches of ([\d,]+)/)];
    return (size * size * at(amounts(q), 0)) / (2 * d);
  },
});

// ---------------------------------------------------------------- c4, c5: the rhythm of the runs and the stock

const interval = figureTemplate({
  id: 'T07.days-between-runs',
  conceptId: 'c4',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const m = pickBatcher(rng);
    const [days, cycle, use] = [rng.pick([240, 250, 300]), rng.int(8, 60), 5 * rng.int(4, 60)];
    const [demand, size] = [use * days, use * cycle];
    return {
      text: `${m.firm} needs ${count(demand)} ${m.goods} a year. It has ${days} working days and makes batches of ${count(size)} units. How many **working days** lie between the start of one batch and the start of the next?`,
      conventions: [SMOOTH],
      hints: ['How many units are used on a working day?'],
      working: [
        { title: 'Used on a day', text: `${count(demand)} ÷ ${days} = ${count(use)}` },
        { title: 'Days that a batch lasts', text: `${count(size)} ÷ ${count(use)} = ${cycle}` },
      ],
      explanation: `A batch covers the demand of ${cycle} working days, so a new one is due every ${cycle} days.`,
      answer: cycle,
      errors: [
        err((size * 365) / demand, 'Reckoned with 365 days.', `The year has ${days} working days here.`, true),
        err(demand / size, 'Gave the number of batches in a year.', `The question asks for the days between them.`),
        err(days / 12, 'Took one batch for each month.', 'The size of the batch sets the rhythm.'),
        err(cycle / 2, 'Took half a batch.', 'Half a batch is the average stock. The whole batch is used up before the next one.'),
        err((size * 260) / demand, 'Reckoned with 52 weeks of five days.', `The year has ${days} working days here.`),
      ],
    };
  },
  check: (q) => grab(q, /has (\d+) working/) / (grab(q, /needs ([\d,]+)/) / grab(q, /batches of ([\d,]+)/)),
});

const peak = figureTemplate({
  id: 'T07.highest-stock-of-a-run',
  conceptId: 'c5',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const m = pickBatcher(rng);
    const [use, making] = [10 * rng.int(4, 30), rng.int(4, 16)];
    const make = use + 10 * rng.int(5, 50);
    const answer = (make - use) * making;
    return {
      text: `A machine of ${m.firm} makes ${count(make)} ${m.goods} a day. Meanwhile, ${count(use)} units a day are sold. A run lasts ${making} days and starts when the store is empty. How many units are in stock **when the run ends**?`,
      hints: ['By how much does the stock grow on each day of the run?'],
      working: [
        { title: 'Growth in a day', text: `${count(make)} − ${count(use)} = ${count(make - use)}` },
        { title: 'After the run', text: `${count(make - use)} × ${making} = ${count(answer)}` },
      ],
      explanation: `Of the ${count(make * making)} units made, ${count(use * making)} have been sold during the run. So the stock never reaches the full batch.`,
      answer,
      errors: [
        err(make * making, 'Took the whole batch.', `${count(use)} units a day leave the store during the run.`, true),
        err(use * making, 'Gave the units sold during the run.', 'The stock is what is made less what is sold.'),
        err((answer) / 2, 'Gave the average stock.', 'The question asks for the highest one.'),
        err((make + use) * making, 'Added what is sold.', 'Sales take units out of the store.'),
        err((make * making) / 2, 'Took half the batch.', 'This would be the average stock if the batch came in all at once.'),
      ],
    };
  },
  check: (q) => {
    const [make, use, days] = [grab(q, /makes ([\d,]+)/), grab(q, /Meanwhile, ([\d,]+)/), grab(q, /lasts (\d+)/)];
    let stock = 0;
    for (let d = 0; d < days; d++) stock += make - use;
    return stock;
  },
});

const free = figureTemplate({
  id: 'T07.days-the-machine-is-free',
  conceptId: 'c4',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const m = pickBatcher(rng);
    const got = drawUntil(() => {
      const [use, make, size] = [10 * rng.int(4, 24), 20 * rng.int(8, 60), 200 * rng.int(5, 40)];
      const [cycle, making] = [size / use, size / make];
      return make > use * 1.3 && whole(cycle, making) && making >= 3 && cycle - making >= 6 ? { use, make, size, cycle, making } : null;
    });
    if (!got) return null;
    const { use, make, size, cycle, making } = got;
    const answer = cycle - making;
    return {
      text: `${m.firm} makes ${m.goods} in batches of ${count(size)}. The machine turns out ${count(make)} a day, and customers take ${count(use)} on each working day, also while the machine runs. How many days lie between the **end of one run and the start of the next**?`,
      conventions: ['Each run starts when the store is empty.'],
      hints: ['How long does a batch last, and how long does it take to make?'],
      working: [
        { title: 'A batch lasts', text: `${count(size)} ÷ ${count(use)} = ${cycle} days` },
        { title: 'Making it takes', text: `${count(size)} ÷ ${count(make)} = ${making} days` },
        { title: 'Machine free', text: `${cycle} − ${making} = ${answer} days` },
      ],
      explanation: `In these ${answer} days, customers live on the stock, and the machine can make other goods.`,
      answer,
      errors: [
        err(cycle, 'Gave the days from start to start.', `The machine runs for ${making} of them.`, true),
        err(making, 'Gave the days of the run.', 'The question asks for the time without a run.'),
        err(cycle + making, 'Added the two spans.', 'The run is a part of the time for which the batch lasts.'),
        err(size / (make - use), 'Divided by the growth of the stock in a day.', 'That does not give a span of time in this plan.'),
        err(size / (make + use), 'Divided by output and demand together.', 'Demand alone tells how long the batch lasts.'),
      ],
    };
  },
  check: (q) => {
    const [size, make, use] = [grab(q, /batches of ([\d,]+)/), grab(q, /turns out ([\d,]+)/), grab(q, /take ([\d,]+) on/)];
    // Stock at the end of the run, and how long it lasts.
    return (size * (1 - use / make)) / use;
  },
});

const startLevel = figureTemplate({
  id: 'T07.stock-at-which-to-start',
  conceptId: 'c5',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const m = pickBatcher(rng);
    const [use, prep, safe, making] = [10 * rng.int(4, 30), rng.int(2, 6), 10 * rng.int(4, 24), rng.int(4, 12)];
    const make = use + 20 * rng.int(4, 30);
    const answer = use * prep + safe;
    const top = (make - use) * making;
    if (top < answer * 1.2 || safe === use) return null;
    return {
      text: `${m.firm} sells ${count(use)} ${m.goods} a day and makes them in batches of ${count(make * making)}, at a rate of ${count(make)} a day. Getting the machine ready for a run takes ${prep} days, in which nothing is made. A safety stock of ${count(safe)} units shall not be touched. At **which stock** must the preparation begin?`,
      hints: ['How many units are sold while the machine is being prepared?'],
      working: [
        { title: 'Sold during the preparation', text: `${count(use)} × ${prep} = ${count(use * prep)}` },
        { title: 'With the safety stock', text: `${count(use * prep)} + ${count(safe)} = ${count(answer)}` },
      ],
      explanation: `At ${count(answer)} units, the stock lasts just until the first units of the new batch come in, and the safety stock stays whole. The size of the batch does not matter here.`,
      answer,
      errors: [
        err(use * prep, 'Left out the safety stock.', `${count(safe)} units shall not be touched.`, true),
        err(make * prep, 'Took the output of the machine for these days.', 'Demand empties the store, at its own rate.'),
        err((make - use) * prep + safe, 'Took the growth of the stock during a run.', 'Nothing is made during the preparation.'),
        err(use * (prep + making) + safe, 'Counted the days of the run as well.', 'As soon as the run starts, new units come in.'),
        err(Math.abs(use * prep - safe), 'Took the safety stock off.', 'It has to be there on top of what is sold.'),
      ],
    };
  },
  check: (q) => {
    let stock = grab(q, /safety stock of ([\d,]+)/);
    for (let d = 0; d < grab(q, /takes (\d+) days/); d++) stock += grab(q, /sells ([\d,]+)/);
    return stock;
  },
});

// ---------------------------------------------------------------- c3: goods that come in little by little

const gradual = figureTemplate({
  id: 'T07.batch-with-gradual-receipt',
  conceptId: 'c3',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const m = pickBatcher(rng);
    const c = runCase(rng);
    if (c === null) return null;
    const share = c.use / c.make;
    const inside = (2 * c.demand * c.setUp) / c.hold;
    return {
      text: `${m.firm} sells ${count(c.use)} ${m.goods} on each of its ${c.days} working days a year. Its machine makes ${count(c.make)} a day, and each day’s output goes into the store at once. A set-up costs ${rupees(c.setUp)}. Holding a unit costs ${rupees(c.hold)} a year. What is the **economic batch quantity**?`,
      conventions: ['Demand is met during the run as well. No spare stock is held.'],
      hints: ['Which part of each day’s output stays in the store?', 'Divide by holding cost × (1 − demand ÷ output).'],
      working: [
        { title: 'Demand of a year', text: `${count(c.use)} × ${c.days} = ${count(c.demand)}` },
        { title: 'Share that stays', text: `1 − ${count(c.use)} ÷ ${count(c.make)} = ${dec(1 - share, 3)}` },
        { title: 'Under the root', text: `2 × ${count(c.demand)} × ${count(c.setUp)} ÷ (${c.hold} × ${dec(1 - share, 3)}) = ${count(c.size * c.size)}` },
        { title: 'Economic batch', text: `√${count(c.size * c.size)} = ${count(c.size)}` },
      ],
      explanation: `As a part of the batch is sold while it is being made, less stock piles up. So the batch may be larger than the ${count(root(inside))} units of the plain formula.`,
      answer: c.size,
      errors: [
        err(root(inside), 'Used the formula for a batch that comes in all at once.', 'Here the units come in day by day and are partly sold at once.', true),
        err(root(inside / share), 'Divided by demand ÷ output.', `The share that stays is 1 − ${dec(share, 3)}.`),
        err(root(inside * (1 - share)), 'Multiplied by the share instead of dividing.', 'Less stock makes holding cheaper, so the batch grows.'),
        err(root(inside / 2 / (1 - share)), 'Left out the 2.', 'The average stock is half of the highest one.'),
        err(root(inside / (1 + share)), 'Added demand to output.', 'Demand takes units away, so the share is below 1.'),
        err(root((2 * inside) / (1 - share)), 'Doubled the demand twice.', 'The formula holds the 2 once.'),
      ],
    };
  },
  check: (q) => {
    const [use, days, make] = [grab(q, /sells ([\d,]+)/), grab(q, /its (\d+) working/), grab(q, /makes ([\d,]+) a day/)];
    const [setUp, hold] = amounts(q) as [number, number];
    // At the best size, set-up cost and holding cost of a year are equal: solve for the days of a run.
    const run = root((2 * use * days * setUp) / (hold * make * (make - use)));
    return Math.round(run * make * 1e6) / 1e6;
  },
});

const gradualCost = figureTemplate({
  id: 'T07.yearly-cost-with-gradual-receipt',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = pickBatcher(rng);
    const c = runCase(rng);
    const times = rng.pick([2, 0.5, 3]);
    if (c === null) return null;
    const size = c.size * times;
    const p = runPlan(c, size);
    if (!whole(p.runs, p.total, p.highest, size)) return null;
    const answer = p.total;
    return {
      text: `${m.firm} makes its ${m.goods} in batches of ${count(size)}. ${count(c.demand)} are sold in a year of ${c.days} working days, evenly over the days. The machine makes ${count(c.make)} a day. A set-up costs ${rupees(c.setUp)}, and holding a unit costs ${rupees(c.hold)} a year. What do **set-ups and stock** cost in a year?`,
      conventions: ['Units go into the store day by day and are sold during the run as well. Each run starts with an empty store.'],
      hints: ['How high does the stock get in a run? On average, half of that is held.'],
      working: [
        { title: 'Set-ups', text: `${count(c.demand)} ÷ ${count(size)} × ${rupees(c.setUp)} = ${rupees(p.setUp)}` },
        { title: 'Highest stock', text: `${count(size)} × (1 − ${count(c.use)} ÷ ${count(c.make)}) = ${count(p.highest)}` },
        { title: 'Stock', text: `${count(p.highest)} ÷ 2 × ${rupees(c.hold)} = ${rupees(p.hold)}` },
        { title: 'Together', text: `${rupees(p.setUp)} + ${rupees(p.hold)} = ${rupees(answer)}` },
      ],
      explanation: `The store never holds the whole batch, as ${count(c.use)} units a day leave it during the run. Average stock is half of ${count(p.highest)}.`,
      answer,
      errors: [
        err(p.setUp + (size / 2) * c.hold, 'Took half the batch as the average stock.', `The stock reaches only ${count(p.highest)} units.`, true),
        err(p.setUp + p.highest * c.hold, 'Took the highest stock as the average.', 'The stock swings between nil and this level.'),
        err(p.hold, 'Left out the set-ups.', `They cost ${rupees(p.setUp)} a year.`),
        err(p.setUp, 'Left out the stock.', `It costs ${rupees(p.hold)} a year.`),
        err(p.setUp + (size / 2) * (c.use / c.make) * c.hold, 'Took the share that is sold during the run.', 'The other part goes into stock.'),
        err(2 * Math.min(p.setUp, p.hold), 'Supposed that the two costs are equal.', 'They are equal only at the economic batch.'),
      ],
    };
  },
  check: (q) => {
    const [size, d, days, make] = [grab(q, /batches of ([\d,]+)/), grab(q, /\. ([\d,]+) are sold/), grab(q, /year of (\d+)/), grab(q, /makes ([\d,]+) a day/)];
    const [setUp, hold] = amounts(q) as [number, number];
    const run = size / make;
    // Highest stock from the daily growth.
    return (d / size) * setUp + ((make - d / days) * run * hold) / 2;
  },
});

// ---------------------------------------------------------------- c6: when the figures change

const CHANGES = [
  ['Set-up cost falls by 75%', 0.25, 1], ['Set-up cost falls by 36%', 0.64, 1], ['Set-up cost falls by 19%', 0.81, 1], ['Set-up cost rises by 44%', 1.44, 1],
  ['Demand rises by 44%', 1.44, 1], ['Demand rises by 21%', 1.21, 1], ['Demand falls by 36%', 0.64, 1], ['Demand rises to four times its present level', 4, 1],
  ['Holding cost of a unit falls by 75%', 0.25, -1], ['Holding cost of a unit falls by 36%', 0.64, -1], ['Holding cost of a unit rises to four times its present level', 4, -1], ['Holding cost of a unit rises by 56.25%', 1.5625, -1],
] as const;
const changed = figureTemplate({
  id: 'T07.batch-after-a-change',
  conceptId: 'c6',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const m = pickBatcher(rng);
    const [what, factor, sign] = rng.pick(CHANGES);
    const size = 100 * rng.int(4, 40);
    const by = sign === 1 ? root(factor) : 1 / root(factor);
    const answer = Math.round(size * by * 1e6) / 1e6;
    if (!whole(answer)) return null;
    const f = dec(factor, 4);
    return {
      text: `The economic batch of ${m.firm} for its ${m.goods} is ${count(size)} units. **${what}.** Everything else stays as it is. What is the economic batch now?`,
      hints: ['Demand, set-up cost and holding cost all stand under a square root.'],
      working: [
        { title: 'Factor under the root', text: sign === 1 ? `× ${f}` : `÷ ${f}, as holding cost stands below the line` },
        { title: 'Factor for the batch', text: `${sign === 1 ? '' : '1 ÷ '}√${f} = ${dec(by, 4)}` },
        { title: 'New batch', text: `${count(size)} × ${dec(by, 4)} = ${count(answer)}` },
      ],
      explanation: `The batch moves with the square root, and thus less than the figure that has changed: from ${count(size)} to ${count(answer)} units.`,
      answer,
      errors: [
        err(sign === 1 ? size * factor : size / factor, 'Changed the batch by the full factor.', 'The figure stands under a square root.', true),
        err(size / by, 'Moved the batch in the wrong direction.', sign === 1 ? 'With this figure, the batch moves the same way.' : 'With holding cost, the batch moves the other way.'),
        err(size * (1 + (sign * (factor - 1)) / 2), 'Changed the batch by half the percentage.', 'Take the square root of the factor.'),
        err(sign === 1 ? size / factor : size * factor, 'Took the full factor, in the wrong direction.', 'Take the root, and look where the figure stands in the formula.'),
        err(size, 'Left the batch as it was.', 'The figure that changes is a part of the formula.'),
      ],
    };
  },
  check: (q) => {
    const size = grab(q, /is ([\d,]+) units/);
    const t = q.prompt.text;
    const p = percents(q)[0];
    const f = t.includes('four times') ? 4 : 1 + ((t.includes('falls') ? -1 : 1) * (p as number)) / 100;
    return Math.round(size * (t.includes('Holding cost') ? root(1 / f) : root(f)) * 1e6) / 1e6;
  },
});

const setUpSaving = figureTemplate({
  id: 'T07.worth-of-a-cheaper-set-up',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = pickBatcher(rng);
    const c = plainCase(rng);
    if (c === null) return null;
    const [cut, by] = rng.pick([[75, 0.5], [36, 0.8], [64, 0.6], [19, 0.9], [51, 0.7]] as const);
    const less = c.setUp * by * by;
    const size = c.size * by;
    if (!whole(less, size, c.demand / size)) return null;
    const [before, after] = [c.size * c.hold, size * c.hold];
    const answer = before - after;
    const still = (c.runs * less) + (c.size / 2) * c.hold;
    return {
      text: `${m.firm} needs ${count(c.demand)} ${m.goods} a year and always works with the economic batch. A set-up costs ${rupees(c.setUp)} now, and holding a unit costs ${rupees(c.hold)} a year. A new clamp would cut the cost of a set-up by **${cut}%**. How much would the firm save in a year, if it also **moves to the new economic batch**?`,
      conventions: [SMOOTH, 'A batch comes into the store all at once.'],
      hints: ['At the economic batch, set-ups and stock together cost batch × holding cost of a unit.'],
      working: [
        { title: 'Now', text: `√(2 × ${count(c.demand)} × ${count(c.setUp)} ÷ ${c.hold}) = ${count(c.size)} units; cost ${count(c.size)} × ${rupees(c.hold)} = ${rupees(before)}` },
        { title: 'With the clamp', text: `set-up ${rupees(less)}; √(2 × ${count(c.demand)} × ${count(less)} ÷ ${c.hold}) = ${count(size)} units; cost ${count(size)} × ${rupees(c.hold)} = ${rupees(after)}` },
        { title: 'Saving', text: `${rupees(before)} − ${rupees(after)} = ${rupees(answer)}` },
      ],
      explanation: `The cheaper set-up pays twice: each one costs less, and smaller batches need less stock. The clamp may cost what ${rupees(answer)} a year are worth.`,
      answer,
      errors: [
        err(before - still, 'Kept the old batch size.', 'With cheaper set-ups, smaller batches save on stock as well.', true),
        err(before * (cut / 100), `Took ${cut}% off the whole cost.`, 'The total moves with the square root of the set-up cost.'),
        err(after, 'Gave the cost after the change.', 'The saving is the difference between the two.'),
        err(c.setUp - less, 'Gave the saving on a single set-up.', 'There are many set-ups in a year.'),
        err(answer / 2, 'Counted the stock only.', 'The set-up cost of the year falls by the same amount.'),
      ],
    };
  },
  check: (q) => {
    const d = grab(q, /needs ([\d,]+)/);
    const [setUp, hold] = amounts(q) as [number, number];
    const least = (s: number) => root(2 * d * s * hold);
    return Math.round((least(setUp) - least(setUp * (1 - (percents(q)[0] as number) / 100))) * 1e6) / 1e6;
  },
});

const excess = figureTemplate({
  id: 'T07.excess-cost-of-a-wrong-batch',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const m = pickBatcher(rng);
    const [k, words] = rng.pick([[2, 'twice'], [0.5, 'half'], [1.6, '1.6 times'], [0.8, '0.8 times'], [1.25, '1.25 times'], [2.5, '2.5 times'], [0.4, '0.4 times'], [4, 'four times'], [0.625, '0.625 times']] as const);
    const size = 200 * rng.int(3, 20);
    const answer = ((k + 1 / k) / 2 - 1) * 100;
    if (!whole(size * k)) return null;
    return {
      text: `The economic batch for the ${m.goods} of ${m.firm} is ${count(size)} units. The shift supervisor makes batches of ${count(size * k)}, which is ${words} as many. By **how many per cent** is the yearly cost of set-ups and stock higher than it could be?`,
      conventions: ['A batch comes into the store all at once. Answer to two decimal places.'],
      hints: ['At the economic batch, the two costs are equal. Call each of them 100.', 'What becomes of each of them at the other size?'],
      working: [
        { title: 'Cost at the economic batch', text: '100 for set-ups + 100 for stock = 200' },
        { title: 'Cost of the present batch', text: `100 ÷ ${dec(k, 3)} + 100 × ${dec(k, 3)} = ${dec(100 / k, 2)} + ${dec(100 * k, 2)} = ${dec(100 / k + 100 * k, 2)}` },
        { title: 'Excess', text: `(${dec(100 / k + 100 * k, 2)} − 200) ÷ 200 = ${dec(answer, 2)}%` },
      ],
      explanation: `Set-up cost is ${k > 1 ? 'divided' : 'raised'} and holding cost ${k > 1 ? 'raised' : 'cut'} by the size of the batch. ${answer < 15 ? 'Near the best size, the total changes little.' : 'Far from the best size, the total grows fast.'}`,
      answer,
      errors: [
        err(Math.abs(k - 1) * 100, 'Took the difference in size for the difference in cost.', 'One of the two costs falls when the other rises.', true),
        err((k + 1 / k - 2) * 100, 'Compared the extra cost with one of the two costs.', 'The cost at the best batch is 200, not 100.'),
        err(Math.abs(k - 1) * 50, 'Looked at the cost of stock only.', 'The cost of set-ups changes as well.'),
        err((Math.max(k, 1 / k) - 1) * 50, 'Looked only at the cost that rises.', 'The other one falls, and this has to be set against it.'),
        err((1 - 2 / (k + 1 / k)) * 100, 'Set the extra cost against the new total.', 'The question compares with the least cost, which is 200.'),
        err(((k + 1 / k) / 2 - 1) * 50, 'Set the extra cost against 400.', 'At the best batch, the two costs of 100 make 200.'),
      ],
    };
  },
  check: (q) => {
    const [best, now] = [grab(q, /is ([\d,]+) units/), grab(q, /batches of ([\d,]+)/)];
    // Any figures will do: demand 1, holding cost 1, and the set-up cost that makes the first size the best.
    const setUp = (best * best) / 2;
    const cost = (x: number) => setUp / x + x / 2;
    return (cost(now) / cost(best) - 1) * 100;
  },
});

// ---------------------------------------------------------------- c7: limits in practice

const limited = figureTemplate({
  id: 'T07.batch-within-the-limits',
  conceptId: 'c7',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const m = pickBatcher(rng);
    const got = drawUntil(() => {
      const c = plainCase(rng);
      const days = rng.pick([250, 300]);
      if (c === null || !whole(c.demand / days)) return null;
      const use = c.demand / days;
      const life = rng.int(5, 60);
      const shelf = use * life;
      const store = 50 * rng.int(4, 60);
      const answer = Math.min(c.size, shelf, store);
      return use >= 10 && distinct([c.size, shelf, store]) && answer < c.size && Math.max(c.size, shelf, store) < answer * 6 ? { c, days, use, life, shelf, store, answer } : null;
    });
    if (!got) return null;
    const { c, days, use, life, shelf, store, answer } = got;
    return {
      text: `${m.firm} sells ${count(c.demand)} ${m.goods} a year, spread evenly over ${days} working days. A set-up costs ${rupees(c.setUp)}, and holding a unit costs ${rupees(c.hold)} a year. The goods must be sold within ${life} working days, and the store has room for ${count(store)} units. Which batch is the **best one that is possible**?`,
      conventions: ['A batch comes into the store all at once, when the store is empty.'],
      hints: ['Work out the economic batch, and then what shelf life and room allow.'],
      working: [
        { title: 'Economic batch', text: `√(2 × ${count(c.demand)} × ${count(c.setUp)} ÷ ${c.hold}) = ${count(c.size)}` },
        { title: 'Shelf life allows', text: `${count(c.demand)} ÷ ${days} × ${life} = ${count(shelf)}` },
        { title: 'Room allows', text: `${count(store)}` },
      ],
      explanation: `Below the economic batch, cost falls as the batch grows. So the firm goes as far as it can: ${count(answer)} units, the limit set by the ${shelf < store ? 'shelf life' : 'store'}.`,
      answer,
      errors: [
        err(c.size, 'Kept to the formula.', `The formula knows nothing of ${shelf < store ? 'shelf life' : 'the size of the store'}.`, true),
        err(Math.max(shelf, store), `Looked only at the ${shelf < store ? 'store' : 'shelf life'}.`, 'Both limits have to be kept.'),
        err((c.size + answer) / 2, 'Went half-way between the formula and the limit.', 'A limit cannot be kept by half.'),
        err(answer / 2, 'Halved the limit, as half a batch is the average stock.', 'The whole batch must fit in, or be sold in time.'),
        err(use * 30, 'Took the demand of 30 days.', 'Neither of the limits says so.'),
      ],
    };
  },
  check: (q) => {
    const [d, days, life, store] = [grab(q, /sells ([\d,]+)/), grab(q, /over (\d+) working/), grab(q, /within (\d+)/), grab(q, /room for ([\d,]+)/)];
    const [setUp, hold] = amounts(q) as [number, number];
    // Search the allowed sizes for the lowest yearly cost.
    let best = { x: 1, t: Infinity };
    for (let x = 1; x <= store && x * days <= d * life; x++) {
      const t = (d / x) * setUp + (x / 2) * hold;
      if (t < best.t) best = { x, t };
    }
    return best.x;
  },
});

const wholeRuns = computedTextTemplate({
  id: 'T07.whole-number-of-runs',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const m = pickBatcher(rng);
    const got = drawUntil(() => {
      const [demand, setUp, hold] = [2520 * rng.int(2, 12), 50 * rng.int(4, 60), rng.int(2, 20)];
      const exact = demand / economicBatch(demand, setUp, hold);
      const b = bestWholeRuns(demand, setUp, hold);
      const n = b.runs;
      const cost = (k: number) => k * setUp + (demand * hold) / (2 * k);
      const part = exact - Math.floor(exact);
      return n >= 3 && n <= 9 && part > 0.25 && part < 0.75 && whole(...[n - 1, n, n + 1, n + 2].map((k) => demand / k)) && Math.min(cost(n - 1), cost(n + 1)) - b.total >= 10 ? { demand, setUp, hold, exact, n, cost } : null;
    });
    if (!got) return null;
    const { demand, setUp, hold, exact, n, cost } = got;
    const other = Math.floor(exact) === n ? n + 1 : n - 1;
    const [third, fourth] = other > n ? [n - 1, n + 2] : [n + 1, Math.max(2, n - 2)];
    const say = (k: number) => `${k} runs of ${count(demand / k)} units`;
    if (fourth === third || !whole(demand / fourth)) return null;
    return {
      text: `${m.firm} needs ${count(demand)} ${m.goods} a year. A set-up costs ${rupees(setUp)}, and holding a unit costs ${rupees(hold)} a year. The number of runs in the year must be **a whole number**. Which plan is the cheapest?`,
      conventions: [SMOOTH, 'A batch comes into the store all at once.'],
      hints: ['How many runs would the economic batch give?', 'Compare the cost of the two whole numbers next to it.'],
      working: [
        { title: 'Economic batch', text: `√(2 × ${count(demand)} × ${count(setUp)} ÷ ${hold}) = about ${count(Math.round(demand / exact))}, or ${dec(exact, 2)} runs` },
        ...[Math.floor(exact), Math.ceil(exact)].map((k) => ({ title: `${k} runs`, text: `${k} × ${rupees(setUp)} + ${count(demand / k)} ÷ 2 × ${rupees(hold)} = ${rupees(cost(k))}` })),
      ],
      explanation: `The two neighbours of ${dec(exact, 2)} are compared by cost. ${n} runs cost ${rupees(cost(other) - cost(n))} less than ${other}.`,
      correct: say(n),
      errors: [
        err(say(other), `Took the other neighbour of ${dec(exact, 2)}.`, `It costs ${rupees(cost(other) - cost(n))} more a year.`, true),
        err(say(third), 'Moved away from the economic batch.', `It costs ${rupees(cost(third) - cost(n))} more a year.`),
        err(say(fourth), 'Went two runs away from the best plan.', `It costs ${rupees(cost(fourth) - cost(n))} more a year.`),
      ],
    };
  },
  check: (q) => {
    const d = grab(q, /needs ([\d,]+)/);
    const [setUp, hold] = amounts(q) as [number, number];
    const all = Array.from({ length: 40 }, (_, i) => i + 1).map((k) => ({ k, t: k * setUp + (d / k / 2) * hold }));
    const best = all.reduce((a, b) => (b.t < a.t ? b : a));
    return `${best.k} runs of ${count(d / best.k)} units`;
  },
});

const setUpHours = figureTemplate({
  id: 'T07.hours-for-all-set-ups',
  conceptId: 'c7',
  difficulty: 'complex',
  format: UNITS,
  build(rng) {
    const m = pickBatcher(rng);
    const got = drawUntil(() => {
      const names = ['A', 'B', 'C'];
      const hours = names.map(() => rng.int(2, 9));
      const rate = names.map(() => 10 * rng.int(4, 20));
      const batch = rate.map((r) => r * rng.int(6, 24));
      const demand = batch.map((b) => b * rng.int(5, 40));
      const runs = demand.map((d, i) => d / at(batch, i));
      const work = demand.map((d, i) => d / at(rate, i));
      const [set, make] = [sum(runs.map((r, i) => r * at(hours, i))), sum(work)];
      const room = 100 * rng.int(Math.floor(make / 100), Math.ceil((make + set) / 100));
      const missing = set + make - room;
      return whole(...runs, ...work) && distinct(batch) && missing >= 40 && missing < set * 0.8 && missing !== set ? { demand, batch, hours, rate, runs, work, set, make, room, missing } : null;
    });
    if (!got) return null;
    const { demand, batch, hours, rate, runs, work, set, make, room, missing } = got;
    return {
      text: `${m.firm} makes three kinds of ${m.goods} on one machine, each in its economic batch. The machine is there for ${count(room)} hours a year. How many **hours are missing**, if all set-ups are counted?`,
      tables: [table(['Kind', 'Demand a year', 'Batch', 'Set-up (hours)', 'Units an hour'], ['A', 'B', 'C'].map((k, i) => [k, count(at(demand, i)), count(at(batch, i)), String(at(hours, i)), String(at(rate, i))]))],
      hints: ['The machine needs hours for making and hours for set-ups.'],
      working: [
        { title: 'Making', text: `${work.map(count).join(' + ')} = ${count(make)} hours` },
        { title: 'Set-ups', text: `${runs.map((r, i) => `${count(r)} × ${at(hours, i)}`).join(' + ')} = ${count(set)} hours` },
        { title: 'Missing', text: `${count(make)} + ${count(set)} − ${count(room)} = ${count(missing)} hours` },
      ],
      explanation: `Each batch is the best one by itself, but together they do not fit on the machine. Larger batches would save set-up hours, at the price of more stock.`,
      answer: missing,
      errors: [
        err(make + sum(hours) - room > 0 ? make + sum(hours) - room : set + make, make + sum(hours) - room > 0 ? 'Counted one set-up for each kind.' : 'Gave the whole need of hours.', make + sum(hours) - room > 0 ? `Each kind is set up many times a year, ${count(sum(runs))} times in all.` : `The machine has ${count(room)} hours.`, true),
        err(set, 'Gave the hours for set-ups.', 'A part of them still fits on the machine.'),
        err(set + make, 'Gave the whole need of hours.', `The machine has ${count(room)} of them.`),
        err(Math.abs(room - make), 'Left out the set-ups.', `They take ${count(set)} hours.`),
        err(sum(runs) * (sum(hours) / 3) + make - room, 'Used the average time of a set-up.', 'The kinds have different numbers of set-ups.'),
      ].filter((e) => (e.value as number) > 0),
    };
  },
  check: (q) => {
    const [d, b, h, r] = [1, 2, 3, 4].map((c) => column(q, c)) as [number[], number[], number[], number[]];
    // Hours of one batch with its set-up, times the number of batches.
    return Math.round((d.reduce((t, x, i) => t + (x / at(b, i)) * (at(h, i) + at(b, i) / at(r, i)), 0) - grab(q, /there for ([\d,]+) hours/)) * 1e6) / 1e6;
  },
});

export const figureTemplates: Template[] = [
  monthly, interval, peak, implied, gradual, free, startLevel, changed, limited, gradualCost, setUpSaving, excess, wholeRuns, setUpHours,
].map(twoMarks);
