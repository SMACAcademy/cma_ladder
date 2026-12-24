/** K17 figure templates on the life statement: profit over the life, shares of cost, repairs, the year of return, last costs. */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { lifeResult, repairsIn, turnsPositive } from '@/engine/strategic/lifeCycle';
import type { Template } from '../api';
import { amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum, val } from '../C/costing.shared';
import { PERCENT, RUPEES, readNumber } from '../shared/objective';
import { at, cash, keyed, readCash, tidy, twoMarks, whole, wholeSlips } from './K16.shared';
import { LAKH, NO_TIME_VALUE, PHASES, lakhs, pickNovelty } from './K17.shared';

type Q = Parameters<typeof amounts>[0];
const rowsOf = (q: Q): string[][] => (q.prompt.tables?.[0]?.rows ?? []) as string[][];

// ---------------------------------------------------------------- c5: one statement

const lifeProfit = figureTemplate({
  id: 'K17.profit-over-the-whole-life',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = pickNovelty(rng);
    const p = rng.pick(n.price);
    const base = rng.pick([1000, 2000, 3000]);
    const units = [1, rng.pick([3, 4]), rng.pick([6, 7, 8]), rng.pick([2, 3])].map((k) => k * base);
    const prices = [p, p * 0.95, p * 0.9, p * 0.8];
    const vars = [0.7, 0.65, 0.6, 0.6].map((k) => k * p);
    const scale = p * base;
    const others = [rng.pick([0.4, 0.5, 0.6]), rng.pick([0.4, 0.5]), rng.pick([0.5, 0.6]), rng.pick([0.2, 0.3])].map((k) => lakhs(k * scale));
    const phases = units.map((u, i) => ({ units: u, price: at(prices, i), variable: at(vars, i), other: at(others, i) }));
    const before = lakhs(scale * rng.pick([0.8, 1, 1.1]));
    const after = lakhs(scale * rng.pick([0.1, 0.15, 0.2]));
    const life = lifeResult(before, phases, after);
    if (after === 0 || others.includes(0) || !whole(...prices, ...vars) || life.profit < 0.3 * scale) return null;
    const profits = phases.map((x) => x.units * (x.price - x.variable) - x.other);
    const all = life.units;
    return {
      text: `${n.firm} plans ${n.thing}. Development will cost ${rupees(before)} before the first sale. When sales end, clearing the line and taking back old ${n.many} will cost ${rupees(after)}. The table shows the plan for the phases between. What profit will the product earn over its whole life?`,
      tables: [table(['Phase', 'Units', 'Price', 'Variable cost of a unit', 'Other cost of the phase'], phases.map((x, i) => [at(PHASES, i), count(x.units), rupees(x.price), rupees(x.variable), rupees(x.other)]))],
      conventions: [NO_TIME_VALUE],
      hints: ['Find the profit or loss of each phase first.', 'What comes before the first phase and after the last one?'],
      working: [
        ...phases.map((x, i) => ({ title: at(PHASES, i), text: `${count(x.units)} × ${rupees(x.price - x.variable)} − ${rupees(x.other)} = ${cash(at(profits, i))}` })),
        { title: 'Sum of the four phases', text: cash(sum(profits)) },
        { title: 'Whole life', text: `${rupees(sum(profits))} − ${rupees(before)} − ${rupees(after)} = ${rupees(life.profit)}` },
      ],
      explanation: `The four phases bring ${rupees(sum(profits))}. Development and the last costs take ${rupees(before + after)} of it. Over its whole life the product earns ${rupees(life.profit)}.`,
      answer: life.profit,
      errors: keyed(rng, [
        err(life.profit + before, 'Left out the development.', 'The product must earn back what was spent before the first sale.'),
        err(life.profit - before, 'Took development off twice.', 'It is paid once, before the first phase.'),
        err(life.profit + after, 'Left out the last costs.', 'Clearing the line and taking back old units belong to the life as well.'),
        err(all * (at(prices, 3) - at(vars, 3)) - sum(others) - before - after, 'Took the figures of the decline for all units.', 'Each phase has its own price and its own cost.'),
        err(life.profit + sum(others), 'Left out the other cost of the phases.', 'Advertising, service and the like must be paid in each phase.'),
        err(at(profits, 2), 'Gave the profit of the maturity phase.', 'The question asks for the whole life.'),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    const [before = NaN, after = NaN] = amounts(q);
    const phases = rowsOf(q).map((r) => ({ units: readNumber(r[1]), price: readNumber(r[2]), variable: readNumber(r[3]), other: readNumber(r[4]) }));
    return Math.round(lifeResult(before, phases, after).profit);
  },
});

const unitCost = figureTemplate({
  id: 'K17.life-cost-of-one-unit',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = pickNovelty(rng);
    const p = rng.pick(n.price);
    const units = rng.pick([20000, 25000, 40000, 50000]);
    // Costs of one unit, in rupees, for each block.
    const [design, tools, making, selling, service, end] = [0.08, 0.05, 0.45, 0.09, 0.06, 0.02].map((k) => Math.round((k * p * rng.pick([0.8, 1, 1.2])) / 10) * 10) as [number, number, number, number, number, number];
    const answer = design + tools + making + selling + service + end;
    const rows: [string, number][] = [['Design and tests', design * units], ['Tools and trial run', tools * units], ['Selling and delivery', selling * units], ['Repairs under guarantee', service * units], ['Taking back and closing down', end * units]];
    const years = rng.pick([4, 5, 6]);
    return {
      text: `${n.firm} expects to make and sell ${count(units)} ${n.many} in ${years} years. Making one costs ${rupees(making)}. The table shows all other costs of the ${years} years and of the time before and after. What does one ${n.one} cost over the whole life of the product?`,
      tables: [table(['Cost', 'Total for the life'], rows.map(([l, x]) => [l, rupees(x)]))],
      hints: ['Bring each total down to one unit, or add up the whole life first.'],
      working: [
        { title: 'Other costs of the life', text: rows.map(([, x]) => rupees(x)).join(' + ') + ` = ${rupees((answer - making) * units)}` },
        { title: 'For one unit', text: `${rupees((answer - making) * units)} ÷ ${count(units)} = ${rupees(answer - making)}` },
        { title: 'Life cost of one unit', text: `${rupees(making)} + ${rupees(answer - making)} = ${rupees(answer)}` },
      ],
      explanation: `Making is only ${rupees(making)} of the ${rupees(answer)}. A price that covers the cost of making alone would lose money over the life.`,
      answer,
      errors: keyed(rng, [
        err(answer - design - tools, 'Left out what is spent before the first sale.', 'Design, tests and tools must be earned back by the units sold.'),
        err(making + (answer - making) * years, `Spread the other costs over the units of one year.`, `They belong to all units of the ${years} years.`),
        err(answer - service - end, 'Left out what comes after the sale.', 'Repairs and taking back are caused by the product too.'),
        err(answer - making, 'Left out the cost of making.', 'It is part of the cost of a unit.'),
        err(answer + making, 'Counted the cost of making twice.', 'It is given for one unit already.'),
      ]),
    };
  },
  check(q) {
    const units = grab(q, /sell ([\d,]+) /);
    return Math.round((at(amounts(q), 0) * units + sum(rowsOf(q).map((r) => readNumber(r[1])))) / units);
  },
});

const repairs = figureTemplate({
  id: 'K17.repairs-in-one-year',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = pickNovelty(rng);
    const base = rng.pick([1000, 2000, 5000]);
    const sold = [rng.int(2, 4), rng.int(5, 7), rng.int(8, 10), rng.int(4, 6)].map((k) => k * base);
    const [a, b] = rng.pick([[2, 4], [2, 5], [3, 5], [4, 2], [5, 3], [6, 2]] as const);
    const cost = rng.pick([200, 300, 400, 500]);
    const y = rng.pick([2, 3]);
    const [now, before, older] = [at(sold, y), at(sold, y - 1), at(sold, y - 2)];
    const faults = repairsIn(y, sold, [a, b]);
    const answer = faults * cost;
    if (!whole(faults)) return null;
    const v = (x: number) => (x * cost) / 100;
    return {
      text: `${n.firm} gives a guarantee of two years on its ${n.many}. Experience shows that ${a}% of the units sold in a year fail in that same year, and ${b}% in the year after. Each repair costs the firm ${rupees(cost)}. What will repairs under the guarantee cost in year ${y + 1}?`,
      tables: [table(['Year', 'Units sold'], sold.map((u, i) => [`Year ${i + 1}`, count(u)]))],
      conventions: ['Both percentages are taken on the number of units sold.', 'No unit fails twice.'],
      hints: [`Which units are still under guarantee in year ${y + 1}?`, 'Units of different age fail at different rates.'],
      working: [
        { title: `Units sold in year ${y + 1}`, text: `${count(now)} × ${a}% = ${count((now * a) / 100)}` },
        { title: `Units sold in year ${y}`, text: `${count(before)} × ${b}% = ${count((before * b) / 100)}` },
        { title: 'Cost', text: `${count(faults)} × ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `In year ${y + 1} the firm repairs ${count(faults)} units, and ${count((before * b) / 100)} of them were sold the year before. Service cost follows sales with a delay, so a product can still cost money when its sales are over.`,
      answer,
      errors: keyed(rng, [
        err(v(now * a), 'Looked only at the units sold in this year.', 'Units of the year before are still under guarantee.'),
        err(v(now * (a + b)), 'Used both rates on the units of this year.', `Only ${a}% of them fail in the year of sale. The ${b}% follow in the next year.`),
        err(v(now * b + before * a), 'Exchanged the two rates.', `The rate of ${a}% belongs to the year of sale.`),
        err(v(now * a + (before + older) * b), 'Counted units whose guarantee has ended.', `Units of year ${y - 1} are out of guarantee.`),
      ], 3),
    };
  },
  check(q) {
    const y = grab(q, /cost in year (\d)/);
    const [a = NaN, b = NaN] = percents(q);
    return Math.round(((val(q, `Year ${y}`) * a + val(q, `Year ${y - 1}`) * b) / 100) * at(amounts(q), 0));
  },
});

const moneyBack = computedTextTemplate({
  id: 'K17.year-in-which-the-money-is-back',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const n = pickNovelty(rng);
    const start = rng.step(30, 60, 5);
    const flows = [-start, rng.pick([-10, -5, 5, 10]), rng.step(10, 25, 5), rng.step(20, 40, 5), rng.step(20, 40, 5), rng.step(10, 30, 5), rng.step(5, 15, 5)];
    const turn = turnsPositive(flows);
    const totals = flows.map((_, i) => sum(flows.slice(0, i + 1)));
    const first = flows.findIndex((f) => f > 0);
    const noStart = turnsPositive([0, ...flows.slice(1)]);
    if (turn < 3 || turn > 5 || totals.includes(0)) return null;
    const y = (i: number) => `Year ${i}`;
    const why = (i: number) => (i < turn ? `At the end of year ${i} the total is still −₹ ${-at(totals, i)} lakh.` : `The total is above zero before that: ₹ ${at(totals, turn)} lakh at the end of year ${turn}.`);
    const near = [turn - 1, turn + 1, turn - 2, turn + 2].filter((i) => i >= 1 && i <= 6);
    const peak = flows.indexOf(Math.max(...flows));
    const name = (i: number) => (i === first ? 'Took the first year with money coming in.' : i === peak && i !== turn ? 'Took the year with the largest inflow.' : i === noStart ? 'Left out what was spent before the launch.' : 'Added up the years wrongly.');
    return {
      text: `The table shows the money that comes in, less the money that goes out, for ${n.thing} of ${n.firm}. In which year is all the money that was put in back for the first time?`,
      tables: [table(['Time', 'Net cash (₹ lakh)'], flows.map((f, i) => [i === 0 ? 'Before the launch' : y(i), f < 0 ? `−${-f}` : String(f)]))],
      conventions: [NO_TIME_VALUE],
      hints: ['Keep a running total from the first line on.'],
      working: [{ title: 'Running total (₹ lakh)', text: totals.map((t, i) => `${i === 0 ? 'Launch' : y(i)}: ${t < 0 ? `−${-t}` : t}`).join('; ') }],
      explanation: `At the end of year ${turn} the running total is ₹ ${at(totals, turn)} lakh. A year earlier it was still below zero. The product shows a surplus from an early year on, but it has paid for itself only now.`,
      correct: y(turn),
      errors: near.map((i, k) => err(y(i), name(i), why(i), k === 0 ? true : undefined)),
    };
  },
  check(q) {
    const flows = rowsOf(q).map((r) => readCash(r[1]));
    return `Year ${turnsPositive(flows)}`;
  },
});

const lifeMargin = figureTemplate({
  id: 'K17.margin-behind-the-yearly-reports',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const n = pickNovelty(rng);
    const sales = [rng.step(40, 80, 10), rng.step(120, 200, 20), rng.step(180, 260, 20), rng.step(80, 140, 20)];
    const profit = [-rng.step(5, 15, 5), rng.step(20, 45, 5), rng.step(50, 75, 5), rng.step(10, 25, 5)];
    const before = rng.step(30, 60, 5);
    const after = rng.step(5, 15, 5);
    const [s, p] = [sum(sales), sum(profit)];
    const net = p - before - after;
    if (net < 0.04 * s) return null;
    const share = (x: number, y: number) => (100 * x) / y;
    return {
      text: `The yearly reports of ${n.firm} show the figures below for ${n.thing}. Development of ₹ ${before} lakh was charged to profit two years before the first sale and is in none of these reports. Neither are the last costs of ₹ ${after} lakh, which will follow after year 4. What profit does the product earn over its whole life, as a percentage of its sales?`,
      tables: [table(['Year', 'Sales (₹ lakh)', 'Profit in the report (₹ lakh)'], sales.map((x, i) => [`Year ${i + 1}`, String(x), at(profit, i) < 0 ? `−${-at(profit, i)}` : String(at(profit, i))]))],
      conventions: ['The percentage is rounded to two decimal places.', NO_TIME_VALUE],
      hints: ['Add up all years first. Percentages of single years cannot be added.', 'What do the reports leave out?'],
      working: [
        { title: 'Profit in the four reports', text: `₹ ${p} lakh` },
        { title: 'Life profit', text: `${p} − ${before} − ${after} = ₹ ${net} lakh` },
        { title: 'Share of sales', text: `${net} ÷ ${s} = ${toDecimals(share(net, s), 2)}%` },
      ],
      explanation: `Year 3 alone shows ${toDecimals(share(at(profit, 2), at(sales, 2)), 2)}%. Over the whole life only ${toDecimals(share(net, s), 2)}% is left. A report for one year says little about a product that is paid for in one year and sold in others.`,
      answer: share(net, s),
      errors: keyed(rng, [
        err(share(p, s), 'Left out what the reports leave out.', 'Development and the last costs belong to the life of the product.'),
        err(share(at(profit, 2), at(sales, 2)), 'Took the best year for the whole life.', 'The other years earn less, and development is missing.'),
        err(share(net + at(profit, 0), s), 'Took the loss of year 1 off once more.', 'The minus sign of year 1 has already brought the total down.'),
        err(share(net - before, s), 'Took development off twice.', 'It was paid once.'),
        err(share(p - before, s), 'Left out the last costs.', 'They come after year 4, but the product causes them.'),
        err(share(net, s - at(sales, 0)), 'Left out the sales of the year with a loss.', 'All years belong to the life.'),
      ]),
    };
  },
  check(q) {
    const rows = rowsOf(q).map((r) => [readNumber(r[1]), readCash(r[2])] as const);
    const [before = NaN, after = NaN] = amounts(q);
    return tidy((100 * (sum(rows.map((r) => r[1])) - before - after)) / sum(rows.map((r) => r[0])));
  },
});

// ---------------------------------------------------------------- c2: fixed early, paid later

const shareBefore = figureTemplate({
  id: 'K17.share-paid-before-the-first-sale',
  conceptId: 'c2',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const n = pickNovelty(rng);
    const x = [rng.step(20, 50, 5), rng.step(10, 40, 5), rng.step(10, 25, 5), rng.step(120, 240, 10), rng.step(20, 60, 5), rng.step(10, 40, 5), rng.step(5, 15, 5)];
    const t = sum(x);
    const early = at(x, 0) + at(x, 1);
    const s = (a: number, b = t) => (100 * a) / b;
    const names = ['Research and design', 'Tools and trial run', 'Advertising in the first months of sales', 'Making', 'Selling and delivery', 'Repairs under guarantee', 'Taking back old units'];
    return {
      text: `The table shows all costs of ${n.thing} that ${n.firm} plans. What percentage of the life cost will be paid **before** the first ${n.one} is sold?`,
      tables: [table(['Cost', 'Amount (₹ lakh)'], names.map((l, i) => [l, String(at(x, i))]))],
      conventions: ['The percentage is rounded to two decimal places.'],
      hints: ['Which lines come before the first sale?', 'Life cost is the sum of all lines.'],
      working: [
        { title: 'Before the first sale', text: `${at(x, 0)} + ${at(x, 1)} = ₹ ${early} lakh` },
        { title: 'Life cost', text: `${x.join(' + ')} = ₹ ${t} lakh` },
        { title: 'Share', text: `${early} ÷ ${t} = ${toDecimals(s(early), 2)}%` },
      ],
      explanation: `${toDecimals(s(early), 2)}% of the life cost is paid before any money comes in. These months also settle most of what the later lines will cost.`,
      answer: s(early),
      errors: keyed(rng, [
        err(s(at(x, 0)), 'Took research and design only.', 'Tools and the trial run also come before the first sale.'),
        err(s(early + at(x, 2)), 'Counted the first advertising as well.', 'It runs in the first months of sales.'),
        err(s(early, t - early), 'Divided by the cost that comes later.', 'Divide by the cost of the whole life.'),
        err(s(early, at(x, 3)), 'Divided by the cost of making.', 'Making is only one part of the life cost.'),
        err(s(at(x, 1)), 'Took tools and trial run only.', 'Research and design come even earlier.'),
      ], 2),
    };
  },
  check(q) {
    const v = rowsOf(q).map((r) => readNumber(r[1]));
    return tidy((100 * (val(q, 'Research and design') + val(q, 'Tools and trial run'))) / sum(v));
  },
});

const settled = figureTemplate({
  id: 'K17.cost-settled-but-not-yet-paid',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = pickNovelty(rng);
    const total = rng.step(200, 800, 50) * LAKH;
    const c = rng.pick([70, 75, 80, 85]);
    const s = rng.pick([8, 10, 12, 15]);
    if (100 - c === s) return null;
    const v = (x: number) => (total * x) / 100;
    return {
      text: `${n.firm} expects ${n.thing} to cost ${rupees(total)} over its whole life. The design is now finished. By it, ${c}% of the life cost is settled: parts, tools, steps of work and repairs follow from the drawing. So far, ${s}% of the life cost has been paid. How much cost is **settled but not yet paid**?`,
      hints: ['What has been paid is a part of what is settled.'],
      working: [
        { title: 'Settled', text: `${c}% of ${rupees(total)} = ${rupees(v(c))}` },
        { title: 'Paid', text: `${s}% of ${rupees(total)} = ${rupees(v(s))}` },
        { title: 'Settled but not yet paid', text: `${rupees(v(c))} − ${rupees(v(s))} = ${rupees(v(c - s))}` },
      ],
      explanation: `${rupees(v(c - s))} will have to be paid although no bill has come yet. Only ${100 - c}% of the life cost can still be shaped. This is why life cycle costing looks at cost while the design is open.`,
      answer: v(c - s),
      errors: keyed(rng, wholeSlips([
        err(v(100 - s), 'Gave all cost that is not yet paid.', 'A part of it is not settled either.'),
        err(v(c), 'Gave all cost that is settled.', `${s}% has been paid already.`),
        err(v(100 - c), 'Gave the cost that is still open.', 'The question asks for cost that is already settled.'),
        err((v(c) * (100 - s)) / 100, `Took ${s}% of the settled cost as paid.`, `The ${s}% are a part of the whole life cost.`),
        err(v(s), 'Gave the cost that is paid.', 'It must be taken off the settled cost.'),
      ]), 3),
    };
  },
  check(q) {
    const [c = NaN, s = NaN] = percents(q);
    return Math.round((at(amounts(q), 0) * (c - s)) / 100);
  },
});

// ---------------------------------------------------------------- c7: last costs and the value of time

const lastCosts = figureTemplate({
  id: 'K17.last-costs-carried-by-each-unit',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = pickNovelty(rng);
    const units = rng.pick([20000, 40000, 50000, 80000]);
    const back = rng.pick([20, 25, 30, 40, 50]);
    const handle = rng.pick([80, 100, 120, 150, 200]);
    const worth = handle * rng.pick([0.2, 0.25, 0.3, 0.4]);
    const line = rng.pick([4, 5, 8, 10, 12, 16]) * units;
    const returned = (units * back) / 100;
    const total = returned * (handle - worth) + line;
    const answer = total / units;
    if (!whole(answer, worth, returned)) return null;
    return {
      text: `${n.firm} must take back its ${n.many} at the end of their use. It expects to sell ${count(units)} in all and to get ${back}% of them back. Handling one costs ${rupees(handle)}, and the material in it can be sold for ${rupees(worth)}. Clearing the production line will cost ${rupees(line)}. How much must each ${n.one} **sold** carry for these last costs?`,
      conventions: [NO_TIME_VALUE],
      hints: ['How many units come back?', 'The last costs must be earned by all units sold, not only by those that come back.'],
      working: [
        { title: 'Units that come back', text: `${count(units)} × ${back}% = ${count(returned)}` },
        { title: 'Taking them back', text: `${count(returned)} × (${rupees(handle)} − ${rupees(worth)}) = ${rupees(returned * (handle - worth))}` },
        { title: 'All last costs', text: `${rupees(returned * (handle - worth))} + ${rupees(line)} = ${rupees(total)}` },
        { title: 'For each unit sold', text: `${rupees(total)} ÷ ${count(units)} = ${rupees(answer)}` },
      ],
      explanation: `The last costs come when no more units are sold. So ${rupees(answer)} must be earned with each ${n.one} while it is still on sale.`,
      answer,
      errors: keyed(rng, [
        err(handle - worth + line / units, 'Let every unit come back.', `Only ${back}% come back.`),
        err(((handle - worth) * back) / 100, 'Left out the clearing of the line.', 'It is caused by the product as well.'),
        err(line / units, 'Left out taking the old units back.', 'It costs money as well, even after the material is sold.'),
        err((handle * back) / 100 + line / units, 'Forgot the material that is sold.', `Each unit that comes back brings ${rupees(worth)}.`),
        err(total / returned, 'Divided by the units that come back.', 'All units sold must carry the cost.'),
        err(((handle + worth) * back) / 100 + line / units, 'Added the value of the material to the cost.', 'It is money that comes in.'),
      ], 2),
    };
  },
  check(q) {
    const [handle = NaN, worth = NaN, line = NaN] = amounts(q);
    const units = grab(q, /sell ([\d,]+) in all/);
    return tidy(((handle - worth) * at(percents(q), 0)) / 100 + line / units);
  },
});

const FACTORS: Record<number, readonly number[]> = {
  10: [1, 0.909, 0.826, 0.751, 0.683, 0.621],
  12: [1, 0.893, 0.797, 0.712, 0.636, 0.567],
  15: [1, 0.87, 0.756, 0.658, 0.572, 0.497],
};
const presentValue = figureTemplate({
  id: 'K17.value-today-of-a-product-life',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = pickNovelty(rng);
    const r = rng.pick([10, 12, 15] as const);
    const f = at([FACTORS[r]], 0) as readonly number[];
    const before = rng.step(60, 120, 10);
    const stock = rng.step(10, 30, 5);
    const flow = [rng.step(10, 30, 5), rng.step(40, 70, 5), rng.step(50, 90, 5), rng.step(20, 50, 5)];
    const end = rng.step(10, 30, 5);
    const value = (fl: readonly number[], w0: number, w4: number, e5: number) => -before - w0 + sum(fl.map((x, i) => x * at(f, i + 1))) + w4 * at(f, 4) - e5 * at(f, 5);
    const inLakh = value(flow, stock, stock, end);
    const answer = Math.round(inLakh * LAKH);
    if (inLakh < 6 || !whole(inLakh * 1000)) return null;
    const v = (x: number) => Math.round(x * LAKH);
    return {
      text: `${n.firm} looks at the whole life of ${n.thing}. Development costs ₹ ${before} lakh and working capital of ₹ ${stock} lakh is needed, both now. Sales run for four years and bring the net cash shown. At the end of year 4 the working capital is free again. In year 5 the firm pays ₹ ${end} lakh for clearing the line and taking back old units. Money costs ${r}% a year. What is the value of the whole life today?`,
      tables: [table(['Year', 'Net cash from sales (₹ lakh)', `Factor at ${r}%`], [1, 2, 3, 4, 5].map((y) => [`Year ${y}`, y === 5 ? '—' : String(at(flow, y - 1)), toDecimals(at(f, y), 3)]))],
      conventions: ['Cash of a year comes at its end. Use the factors in the table.'],
      hints: ['Set up one line for each point in time: now, and years 1 to 5.', 'What comes back in year 4, and what goes out in year 5?'],
      working: [
        { title: 'Now', text: `−${before} − ${stock} = −₹ ${before + stock} lakh` },
        { title: 'Years 1 to 4', text: flow.map((x, i) => `${x} × ${toDecimals(at(f, i + 1), 3)}`).join(' + ') + ` = ₹ ${toDecimals(sum(flow.map((x, i) => x * at(f, i + 1))), 3)} lakh` },
        { title: 'Working capital back in year 4', text: `${stock} × ${toDecimals(at(f, 4), 3)} = ₹ ${toDecimals(stock * at(f, 4), 3)} lakh` },
        { title: 'Last costs in year 5', text: `${end} × ${toDecimals(at(f, 5), 3)} = ₹ ${toDecimals(end * at(f, 5), 3)} lakh` },
        { title: 'Value today', text: `₹ ${toDecimals(inLakh, 3)} lakh = ${rupees(answer)}` },
      ],
      explanation: `The life of the product is worth ${rupees(answer)} today, after ${r}% a year on the money tied up. Without the factors it would seem to be ₹ ${sum(flow) - before - end} lakh, since late money looks as good as early money.`,
      answer,
      errors: keyed(rng, [
        err(v(sum(flow) - before - end), 'Did not discount.', 'Money that comes later is worth less today.'),
        err(v(value(flow, stock, 0, end)), 'Forgot that the working capital comes back.', 'Stock is sold and debtors pay at the end of year 4.'),
        err(v(value(flow, stock, stock, 0)), 'Left out the last costs.', 'They are paid in year 5, when no sales come in any more.'),
        err(v(value(flow, 0, 0, end)), 'Left out the working capital altogether.', 'It comes back in full, but four years later. This wait costs money.'),
        err(v(inLakh + end * at(f, 5) - end), 'Did not discount the last costs.', 'They are paid in five years’ time.'),
      ], 3),
    };
  },
  check(q) {
    const [before = NaN, stock = NaN, end = NaN] = amounts(q);
    const rows = rowsOf(q).map((r) => [r[1] === '—' ? 0 : readNumber(r[1]), readNumber(r[2])] as const);
    const out = rows.map(([x, f], i) => (x + (i === 3 ? stock : 0) - (i === 4 ? end : 0)) * f);
    return Math.round((sum(out) - before - stock) * LAKH);
  },
});

export const lifeTemplates: Template[] = [lifeProfit, unitCost, repairs, moneyBack, lifeMargin, shareBefore, settled, lastCosts, presentValue].map((t) => twoMarks(t as Template));
