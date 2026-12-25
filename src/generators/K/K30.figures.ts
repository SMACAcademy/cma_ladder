/**
 * K30 figure templates: the same month in marginal and in absorption costing when output and sales differ, mix at profit
 * and at contribution, market size and share, and decisions of the sales office judged by their variances.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import { toDecimals } from '@/engine/math/round';
import { salesVariances } from '@/engine/costing/overheadSales';
import { twoSystems } from '@/engine/strategic/twoSystems';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, percents, pickMonth, rupees, sum, val } from '../C/costing.shared';
import { ABSORPTION, HOURS_FLIP, MARGINAL, PROFIT_FLIP, SALES_FLIP, anyKey, chain, pickMaker, side, signOf, signedTemplate, twoMarks, way } from './K27.shared';

const STOCK = 'Stock is valued at standard cost. The plan was to sell all that is made, and there was no stock at the start.';
const plain = (n: number) => `${count(Math.abs(n))} ${side(n)}`;

// ---------------------------------------------------------------- stock between output and sales (c3)

const otherProfit = figureTemplate({
  id: 'K30.the-profit-in-the-other-system',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const rate = rng.step(20, 120, 5);
    const sold = rng.step(1000, 5000, 100);
    const gap = signOf(rng) * rng.step(100, 600, 50);
    const made = sold + gap;
    const given = rng.step(80_000, 3_00_000, 1000);
    const toAbsorption = rng.bool();
    const move = gap * rate * (toAbsorption ? 1 : -1);
    const [from, to] = toAbsorption ? ['marginal', 'absorption'] : ['absorption', 'marginal'];
    if (Math.abs(move) < 0.03 * given || Math.abs(move) > 0.45 * given) return null;
    return {
      text: `In ${pickMonth(rng)} ${pickMaker(rng)} made ${count(made)} units and sold ${count(sold)}. Under **${from} costing** the profit is ${rupees(given)}. Fixed overheads are absorbed at ${rupees(rate)} a unit. What is the profit under **${to} costing**?`,
      conventions: [gap > 0 ? 'Stock is valued at standard cost.' : 'Stock is valued at standard cost. The opening stock was valued with the same rate.'],
      hints: ['Did stock grow or shrink?', 'Which system carries fixed overheads in its stock?'],
      working: [
        { title: 'Change of stock', text: `${count(made)} − ${count(sold)} = ${count(Math.abs(gap))} units ${gap > 0 ? 'more' : 'less'}` },
        { title: 'Fixed overheads in it', text: `${count(Math.abs(gap))} × ${rupees(rate)} = ${rupees(Math.abs(move))}` },
        { title: `Profit under ${to} costing`, text: `${chain(given, move)} = ${rupees(given + move)}` },
      ],
      explanation: `Stock ${gap > 0 ? 'grew' : 'shrank'}, so absorption costing shows the ${gap > 0 ? 'higher' : 'lower'} profit. The gap is ${rupees(Math.abs(move))}, the fixed overheads that went ${gap > 0 ? 'into' : 'out of'} stock.`,
      answer: given + move,
      errors: [
        err(given - move, 'Moved the profit in the wrong direction.', 'If stock grows, absorption costing keeps some fixed overheads in stock and shows more profit. If stock shrinks, it shows less.', true),
        err(given, 'Took the two profits for equal.', 'This is so only if all that was made was sold.'),
        err(given + 2 * move, 'Counted the change of stock twice.', 'The fixed overheads of these units are moved once.'),
        err(given - 2 * move, 'Counted the change of stock twice, and in the wrong direction.', 'It counts once, and a growing stock helps the profit of absorption costing.'),
      ],
    };
  },
  check: (q) => {
    const [given = NaN, rate = NaN] = amounts(q);
    const gap = (grab(q, /made ([\d,]+) units/) - grab(q, /and sold ([\d,]+)\./)) * rate;
    return /Under \*\*marginal/.test(q.prompt.text) ? given + gap : given - gap;
  },
});

const volumeOnOutput = signedTemplate({
  id: 'K30.fixed-overhead-volume-when-sales-differ',
  conceptId: 'c2',
  difficulty: 'easy',
  flip: HOURS_FLIP,
  build(rng) {
    const rate = rng.step(15, 90, 5);
    const planned = rng.step(1500, 5000, 100);
    const made = planned + signOf(rng) * rng.step(100, 600, 50);
    const sold = planned + signOf(rng) * rng.step(100, 600, 50);
    const actual = planned * rate + signOf(rng) * rng.step(2000, 12_000, 500);
    if (made === sold) return null;
    const answer = (made - planned) * rate;
    return {
      text: `${pickMaker(rng)} budgeted to make and sell ${count(planned)} units in ${pickMonth(rng)}, with fixed overheads of ${rupees(planned * rate)}. It made ${count(made)} units and sold ${count(sold)}. Fixed overheads came to ${rupees(actual)}. What is the **fixed overhead volume variance**?`,
      conventions: [`Absorption costing is used. Fixed overheads are absorbed by the unit.${sold > made ? ' The units sold beyond the output came from stock.' : ''}`],
      hints: ['Are overheads absorbed when a unit is made, or when it is sold?'],
      working: [
        { title: 'Rate', text: `${rupees(planned * rate)} ÷ ${count(planned)} = ${rupees(rate)} a unit` },
        { title: 'Volume variance', text: `(${count(made)} − ${count(planned)}) × ${rupees(rate)} = ${way(answer)}` },
      ],
      explanation: `The variance follows the units made: ${way(answer)}. It says nothing about sales, and marginal costing does not have it at all.`,
      answer,
      slips: [
        err((sold - planned) * rate, 'Used the units sold.', 'A unit takes up its overheads when it is made, whether or not it is sold.', true),
        err((made - sold) * rate, 'Took the overheads in the change of stock.', 'This is the gap between the two profits. The variance compares output and budget.'),
        err(planned * rate - actual, 'Gave the expenditure variance.', 'It compares the budgeted sum with the actual one.'),
        err(made * rate - actual, 'Gave the whole fixed overhead variance.', 'It holds the expenditure variance as well.'),
      ],
    };
  },
  check: (q) => {
    const planned = grab(q, /make and sell ([\d,]+) units/);
    return ((grab(q, /It made ([\d,]+) units/) - planned) * (amounts(q)[0] ?? NaN)) / planned;
  },
});

const LINES = {
  'Fixed overhead expenditure': true, 'Variable overhead expenditure': true, 'Variable overhead efficiency': true, 'Fixed overhead efficiency': false, 'Fixed overhead capacity': false,
} as const;
const whatStays = signedTemplate({
  id: 'K30.overhead-variances-that-stay',
  conceptId: 'c2',
  difficulty: 'easy',
  flip: PROFIT_FLIP,
  build(rng) {
    // The hours saved or lost are the same for variable and for fixed overheads, so both efficiency variances point the same way.
    const pace = signOf(rng);
    const rows = rng.shuffle(Object.entries(LINES).map(([name, stays]) => ({ name, stays, x: (name.endsWith('efficiency') ? pace : signOf(rng)) * rng.step(1000, 12_000, 200) })));
    const of = (f: (r: (typeof rows)[number]) => boolean) => sum(rows.filter(f).map((r) => r.x));
    const answer = of((r) => r.stays);
    const all = of(() => true);
    const spend = of((r) => r.name === 'Fixed overhead expenditure');
    if (Math.abs(answer) < 1000) return null;
    return {
      text: `${pickMaker(rng)} uses absorption costing and shows these overhead variances for ${pickMonth(rng)}. It changes to **marginal costing**. What will the total of the overhead variances of the same month be?`,
      tables: [table(['Variance', 'Amount (₹)'], rows.map((r) => [r.name, plain(r.x)]))],
      hints: ['In marginal costing, are fixed overheads charged to units?'],
      working: [
        { title: 'Kept', text: rows.filter((r) => r.stays).map((r) => `${r.name} ${way(r.x)}`).join('; ') },
        { title: 'Dropped', text: rows.filter((r) => !r.stays).map((r) => `${r.name} ${way(r.x)}`).join('; ') },
        { title: 'Total', text: way(answer) },
      ],
      explanation: `Fixed overheads are not absorbed in marginal costing, so their efficiency and capacity variances, the two parts of volume, fall away. The other three stay: ${way(answer)}.`,
      answer,
      slips: [
        err(all, 'Kept all five.', 'Without absorption there is no volume variance for fixed overheads, and so no efficiency or capacity part.', true),
        err(answer - spend, 'Dropped the fixed overhead expenditure variance as well.', 'The money spent can differ from the budget in every system.'),
        err(spend, 'Kept only the fixed overhead expenditure variance.', 'Variable overheads are charged to units in marginal costing too.'),
        err(all - answer, 'Added the two that fall away.', 'The question asks for the others.'),
      ],
    };
  },
  check: (q) => sum((q.prompt.tables?.[0]?.rows ?? []).filter(([name = '']) => /^Variable|expenditure$/.test(name)).map(([name = '', x = '']) => (x.endsWith('adverse') ? -1 : 1) * val(q, name))),
});

const marginalProfit = figureTemplate({
  id: 'K30.marginal-profit-with-stock',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [variableCost, fixedRate, margin] = [rng.step(80, 300, 10), rng.step(20, 80, 5), rng.step(30, 100, 5)];
    const price = variableCost + fixedRate + margin;
    const budgeted = rng.step(2000, 5000, 100);
    const sold = budgeted + signOf(rng) * rng.step(100, 500, 50);
    const made = sold + rng.step(100, 600, 50);
    const spent = signOf(rng) * rng.step(2000, 9000, 500);
    if (made === budgeted) return null;
    const m = twoSystems({ budgeted, made, sold, price, actualPrice: price, variableCost, fixedRate, fixedActual: budgeted * fixedRate - spent });
    return {
      text: `${pickMaker(rng)} budgeted to make and sell ${count(budgeted)} units in ${pickMonth(rng)}. A unit sells for ${rupees(price)}, has variable costs of ${rupees(variableCost)} and absorbs fixed overheads of ${rupees(fixedRate)}. ${count(made)} units were made and ${count(sold)} sold. Price and variable costs were as planned, and the fixed overhead expenditure variance is ${way(spent)}. What is the actual profit under **marginal costing**?`,
      hints: ['Which contribution did the units sold bring?', 'Which fixed overheads were really spent?'],
      working: [
        { title: 'Contribution', text: `${count(sold)} × (${rupees(price)} − ${rupees(variableCost)}) = ${rupees(sold * (price - variableCost))}` },
        { title: 'Fixed overheads spent', text: `${chain(budgeted * fixedRate, -spent)} = ${rupees(budgeted * fixedRate - spent)}` },
        { title: 'Profit', text: rupees(m.marginal.profit) },
      ],
      explanation: `All fixed overheads of the month are charged against its sales: ${rupees(m.marginal.profit)}. Absorption costing would leave ${rupees(m.inStock)} of them in stock and show ${rupees(m.absorption.profit)}.`,
      answer: m.marginal.profit,
      errors: anyKey(rng, [
        err(m.absorption.profit, 'Gave the profit under absorption costing.', 'It leaves a part of the fixed overheads in the stock that was not sold.'),
        err(sold * margin + spent, 'Took the profit a unit × units sold.', 'This charges only the overheads of the units sold, and not the whole sum of the month.'),
        err(m.marginal.profit - 2 * spent, 'Read the expenditure variance the wrong way round.', 'Adverse means that more was spent than budgeted.'),
        err(m.marginal.profit - spent, 'Took the budgeted fixed overheads.', 'The expenditure variance changes the sum that is charged.'),
      ]),
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, fixed = NaN, spent = NaN] = amounts(q);
    return grab(q, /made and ([\d,]+) sold/) * (price - variable) - grab(q, /make and sell ([\d,]+) units/) * fixed + (/is ₹ [\d,]+ adverse/.test(q.prompt.text) ? -spent : spent);
  },
});

const together = signedTemplate({
  id: 'K30.fewer-sold-and-more-made',
  conceptId: 'c3',
  difficulty: 'medium',
  flip: PROFIT_FLIP,
  build(rng) {
    const [margin, rate] = [rng.step(20, 100, 5), rng.step(20, 100, 5)];
    const budgeted = rng.step(2000, 6000, 100);
    const less = rng.step(100, 600, 50);
    const more = rng.step(100, 600, 50);
    const [sales, output] = [-less * margin, more * rate];
    const answer = sales + output;
    if (Math.abs(answer) < 1000 || margin === rate) return null;
    return {
      text: `Demand fell, and ${pickMaker(rng)} sold ${count(budgeted - less)} units in ${pickMonth(rng)}, not the budgeted ${count(budgeted)}. The works still made ${count(budgeted + more)} units. A unit has a budgeted profit of ${rupees(margin)}, after fixed overheads of ${rupees(rate)}. What do the sales volume variance and the fixed overhead volume variance come to **together**?`,
      conventions: [ABSORPTION, STOCK],
      hints: ['One of them follows the units sold, and the other the units made.'],
      working: [
        { title: 'Sales volume', text: `${count(less)} × ${rupees(margin)} = ${way(sales)}` },
        { title: 'Fixed overhead volume', text: `${count(more)} × ${rupees(rate)} = ${way(output)}` },
        { title: 'Together', text: way(answer) },
      ],
      explanation: `Absorption costing shows ${way(answer)} for a month in which less was sold. Marginal costing shows one line, ${way(-less * (margin + rate))}: ${count(less)} units × ${rupees(margin + rate)} contribution. The gap of ${rupees((less + more) * rate)} lies in stock.`,
      answer,
      slips: [
        err(-less * (margin + rate), 'Worked the volume variance at contribution.', 'This is the figure of marginal costing. The question is on absorption costing.', true),
        err(sales, 'Left out the fixed overhead volume variance.', 'More was made than budgeted, so more overheads were absorbed.'),
        err(output, 'Left out the sales volume variance.', 'Fewer units were sold than budgeted.'),
        err(sales - less * rate, 'Worked both on the units sold.', 'Overheads are absorbed by the units made.'),
      ].filter((e, i, all) => all.findIndex((f) => f.value === e.value) === i),
    };
  },
  check: (q) => {
    const budgeted = grab(q, /budgeted ([\d,]+)\. The works/);
    const [margin = NaN, rate = NaN] = amounts(q);
    return (grab(q, / sold ([\d,]+) units/) - budgeted) * margin + (grab(q, /still made ([\d,]+) units/) - budgeted) * rate;
  },
});

const fullProfit = figureTemplate({
  id: 'K30.absorption-profit-from-the-budget',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [variableCost, fixedRate, margin] = [rng.step(80, 300, 10), rng.step(20, 80, 5), rng.step(30, 100, 5)];
    const price = variableCost + fixedRate + margin;
    const budgeted = rng.step(2000, 5000, 100);
    const sold = budgeted + signOf(rng) * rng.step(100, 500, 50);
    const made = budgeted + signOf(rng) * rng.step(100, 500, 50);
    const change = signOf(rng) * rng.pick([2, 4, 5, 6]);
    const spent = signOf(rng) * rng.step(2000, 9000, 500);
    if (made <= sold) return null;
    const m = twoSystems({ budgeted, made, sold, price, actualPrice: price + change, variableCost, fixedRate, fixedActual: budgeted * fixedRate - spent });
    const a = m.absorption;
    return {
      text: `${pickMaker(rng)} budgeted a profit of ${rupees(m.budget)} for ${pickMonth(rng)}, from making and selling ${count(budgeted)} units. Fixed overheads are absorbed at ${rupees(fixedRate)} a unit. In the month ${count(made)} units were made and ${count(sold)} sold, each for ${rupees(Math.abs(change))} ${change > 0 ? 'more' : 'less'} than the standard price. The fixed overhead expenditure variance is ${way(spent)}. Variable costs were as planned. What is the actual profit under **absorption costing**?`,
      conventions: [STOCK],
      hints: ['There are four variances. Two of them follow the units sold, and one the units made.'],
      working: [
        { title: 'Sales volume', text: `(${count(sold)} − ${count(budgeted)}) × ${rupees(margin)} = ${way(a.salesVolume)}` },
        { title: 'Sales price', text: way(m.salesPrice) },
        { title: 'Fixed overheads', text: `expenditure ${way(spent)}, volume ${way(a.fixedVolume)}` },
        { title: 'Actual profit', text: `${chain(m.budget, a.salesVolume, m.salesPrice, spent, a.fixedVolume)} = ${rupees(a.profit)}` },
      ],
      explanation: `The profit is ${rupees(a.profit)}. In marginal costing it would be ${rupees(m.marginal.profit)}, less by the fixed overheads in the ${count(made - sold)} units of stock.`,
      answer: a.profit,
      errors: anyKey(rng, [
        err(a.profit - a.fixedVolume, 'Left out the fixed overhead volume variance.', 'Output differs from the budget, so another sum was absorbed than budgeted.'),
        err(m.marginal.profit, 'Gave the profit under marginal costing.', 'Absorption costing leaves the overheads of the unsold units in stock.'),
        err(m.marginal.profit + a.fixedVolume, 'Worked sales volume at contribution and added the fixed overhead volume as well.', 'The two belong to different systems.'),
        err(a.profit - 2 * m.salesPrice, 'Read the price variance the wrong way round.', 'A price above the standard is favourable.'),
      ]),
    };
  },
  check: (q) => {
    const [budget = NaN, rate = NaN, change = NaN, spent = NaN] = amounts(q);
    const [planned, made, sold] = [grab(q, /selling ([\d,]+) units/), grab(q, /month ([\d,]+) units were/), grab(q, /made and ([\d,]+) sold/)];
    return (budget * sold) / planned + sold * (/more than the standard/.test(q.prompt.text) ? change : -change) + (/is ₹ [\d,]+ adverse/.test(q.prompt.text) ? -spent : spent) + (made - planned) * rate;
  },
});

const rateFromProfits = figureTemplate({
  id: 'K30.absorption-rate-from-two-profits',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.step(20, 120, 5);
    const planned = rng.step(2000, 6000, 100);
    const grows = rng.bool();
    const sold = planned + signOf(rng) * rng.step(100, 700, 50);
    const made = sold + (grows ? 1 : -1) * rng.step(100, 600, 50);
    const marginal = rng.step(1_00_000, 4_00_000, 5000);
    if (made === planned) return null;
    const answer = planned * rate;
    const gap = Math.abs(made - sold) * rate;
    return {
      text: `${pickMaker(rng)} made ${count(made)} units in ${pickMonth(rng)} and sold ${count(sold)}. The profit is ${rupees(marginal)} under marginal costing and ${rupees(marginal + (made - sold) * rate)} under absorption costing. The absorption rate rests on a budget of ${count(planned)} units. What were the **budgeted fixed overheads** of the month?`,
      conventions: ['Stock is valued at standard cost, with the same rate at the start and at the end.'],
      hints: ['Which units explain the gap between the two profits?', 'First find the rate for one unit.'],
      working: [
        { title: 'Gap of the profits', text: rupees(gap) },
        { title: 'Change of stock', text: `${count(Math.abs(made - sold))} units` },
        { title: 'Rate', text: `${rupees(gap)} ÷ ${count(Math.abs(made - sold))} = ${rupees(rate)}` },
        { title: 'Budget', text: `${count(planned)} × ${rupees(rate)} = ${rupees(answer)}` },
      ],
      explanation: `The gap comes only from the fixed overheads in the change of stock. So the rate is ${rupees(rate)}, and the budget ${rupees(answer)}.`,
      answer,
      errors: anyKey(rng, [
        err(made * rate, 'Took the units made.', 'This is what was absorbed. The rate rests on the budgeted units.'),
        err(sold * rate, 'Took the units sold.', 'The rate rests on the budgeted units.'),
        err(planned * rate + gap, 'Added the gap of the profits to the budget.', 'The gap has done its work once the rate is known.'),
        err(planned * rate - gap, 'Took the gap of the profits off the budget.', 'The gap has done its work once the rate is known.'),
      ]),
    };
  },
  check: (q) => (Math.abs((amounts(q)[1] ?? NaN) - (amounts(q)[0] ?? NaN)) / Math.abs(grab(q, /made ([\d,]+) units/) - grab(q, /and sold ([\d,]+)\./))) * grab(q, /budget of ([\d,]+) units/),
});

// ---------------------------------------------------------------- mix at contribution and at profit (c4)

const mixTwoWays = signedTemplate({
  id: 'K30.mix-at-contribution-from-a-full-cost-card',
  conceptId: 'c4',
  difficulty: 'complex',
  flip: SALES_FLIP,
  build(rng) {
    const names = rng.shuffle(['Chairs', 'Stools', 'Tables', 'Shelves', 'Racks', 'Desks']).slice(0, 2);
    const shares = rng.pick([[0.6, 0.4], [0.5, 0.5], [0.4, 0.6], [0.75, 0.25], [0.7, 0.3]] as const);
    const planned = rng.step(1000, 4000, 200);
    const total = planned + signOf(rng) * rng.step(100, 500, 100);
    const shift = signOf(rng) * rng.step(40, 240, 20);
    const lines = names.map((name, i) => {
      const [variable, fixed, profit] = [rng.step(200, 600, 20), rng.step(20, 160, 10), rng.step(30, 150, 10)];
      return { name, budgeted: planned * shares[i]!, sold: total * shares[i]! + (i === 0 ? shift : -shift), variable, fixed, price: variable + fixed + profit, profit };
    });
    if (lines.some((l) => !isWhole(l.budgeted) || !isWhole(l.sold) || l.sold < 0.3 * l.budgeted)) return null;
    const at = (full: boolean) => salesVariances(lines.map((l) => ({ budgeted: l.budgeted, price: l.price, sold: l.sold, actualPrice: l.price, cost: l.variable + (full ? l.fixed : 0) }))).margin;
    const [c, p] = [at(false), at(true)];
    if (Math.abs(c.mix) < 1000 || Math.abs(p.mix) < 600 || Math.abs(c.mix - p.mix) < 600) return null;
    const answer = Math.round(c.mix);
    return {
      text: `${pickMaker(rng)} sells two products. The card below is the full cost card, and all prices were as planned in ${pickMonth(rng)}. What is the **sales mix variance** under **marginal costing**?`,
      tables: [table(['Product', 'Budgeted units', 'Units sold', 'Price (₹)', 'Variable cost (₹)', 'Fixed overheads (₹)'], lines.map((l) => [l.name, count(l.budgeted), count(l.sold), count(l.price), count(l.variable), count(l.fixed)]))],
      conventions: [MARGINAL],
      hints: ['What margin does marginal costing use?', 'How many of each would have been sold in the budgeted mix?'],
      working: [
        { title: 'Units sold in the budgeted mix', text: lines.map((l, i) => `${l.name} ${count(total * shares[i]!)}`).join('; ') },
        { title: 'Contribution a unit', text: lines.map((l) => `${l.name} ${rupees(l.price - l.variable)}`).join('; ') },
        { title: 'Mix variance', text: `${count(Math.abs(shift))} units moved from ${shift > 0 ? names[1] : names[0]} to ${shift > 0 ? names[0] : names[1]}: ${way(answer)}` },
      ],
      explanation: `At contribution the mix variance is ${way(answer)}. At profit it would be ${way(Math.round(p.mix))}. The fixed overheads of the month do not change when customers buy more of one product and less of the other, so the figure at contribution shows what the profit gains or loses.`,
      answer,
      slips: [
        err(Math.round(p.mix), 'Used the profit a unit.', 'It is the margin of absorption costing, after fixed overheads.', true),
        err(Math.round(c.volume), 'Gave the whole volume variance.', 'It holds the quantity variance as well.'),
        err(Math.round(c.quantity), 'Gave the quantity variance.', 'It compares the total number of units with the budget, in the budgeted mix.'),
        err(Math.round(shift * (lines[0]!.price - lines[1]!.price)), 'Used the selling prices.', 'This is the mix variance of the value method. It leaves out the costs.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const col = (r: readonly string[], i: number) => Number((r[i] ?? '').replace(/,/g, ''));
    const [budget, sold] = [sum(rows.map((r) => col(r, 1))), sum(rows.map((r) => col(r, 2)))];
    return Math.round(sum(rows.map((r) => (col(r, 2) - (sold * col(r, 1)) / budget) * (col(r, 3) - col(r, 4)))));
  },
});

// ---------------------------------------------------------------- market size and share (c5)

/** Markets and shares for which the planned units are a handy share of the real market. */
const MARKETS = [20, 25, 30, 35, 40, 45, 50, 55, 60].flatMap((thousand) =>
  [10, 12, 15, 16, 18, 20, 24, 25, 30].flatMap((share) =>
    [8, 9, 10, 12, 12.5, 15, 16, 18, 20, 22.5, 24, 25, 30, 32, 36].map((needed) => ({ market: thousand * 1000, share, needed, now: (thousand * 1000 * share) / needed }))),
).filter((x) => x.needed !== x.share && x.now % 100 === 0 && x.now >= 0.7 * x.market && x.now <= 1.35 * x.market);

const shareNeeded = figureTemplate({
  id: 'K30.share-needed-in-a-smaller-market',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const { market, share, needed, now } = rng.pick(MARKETS);
    const units = (market * share) / 100;
    const got = share + signOf(rng) * rng.pick([1, 2, 3]);
    if (got === needed) return null;
    const grew = now > market;
    return {
      text: `${pickMaker(rng)} planned with a market of ${count(market)} units and a share of ${share}% for ${pickMonth(rng)}. The whole market came to ${count(now)} units, and the firm reached a share of ${got}%. Which share would have led to a sales **quantity variance of nil**?`,
      hints: ['How many units had been planned?', 'What part of the real market is that?'],
      working: [
        { title: 'Units planned', text: `${share}% of ${count(market)} = ${count(units)}` },
        { title: 'Share of the real market', text: `${count(units)} ÷ ${count(now)} = ${needed}%` },
      ],
      explanation: `In the ${grew ? 'larger' : 'smaller'} market ${needed}% was needed for the ${count(units)} units of the plan. There the variances of market size and of market share cancel out.`,
      answer: needed,
      errors: anyKey(rng, [
        err(share, 'Kept the planned share.', 'Then the variance of market share is nil, but not the one of market size.'),
        err(Number(toDecimals((share * now) / market, 1)), 'Multiplied by the change of the market.', `In a ${grew ? 'larger' : 'smaller'} market a ${grew ? 'smaller' : 'larger'} share brings the same units.`),
        err(Number(toDecimals(share * (1 - (now - market) / market), 1)), 'Changed the share by the same percentage as the market, the other way.', 'Divide the planned units by the real market. The percentages do not cancel out.'),
        err(got, 'Took the share that was reached.', 'With it the firm sold another number of units than planned.'),
        err(2 * share - got, 'Turned the gap in the share round.', 'The market has changed too, so work from the units.'),
      ]),
    };
  },
  check: (q) => (grab(q, /market of ([\d,]+) units/) * (percents(q)[0] ?? NaN)) / grab(q, /came to ([\d,]+) units/),
});

const sizeOfTwo = signedTemplate({
  id: 'K30.market-size-with-two-products',
  conceptId: 'c5',
  difficulty: 'complex',
  flip: SALES_FLIP,
  build(rng) {
    const [a, b] = rng.pick([[3, 2], [1, 1], [2, 3], [3, 1], [4, 1]] as const);
    const share = rng.pick([10, 15, 20, 25]);
    const market = rng.step(20_000, 60_000, 2000);
    const units = (market * share) / 100;
    const [ca, cb] = [rng.step(60, 240, 10), rng.step(60, 240, 10)];
    const average = (a * ca + b * cb) / (a + b);
    const now = market + signOf(rng) * rng.step(2000, 8000, 1000);
    const got = share + signOf(rng) * rng.pick([1, 2, 3]);
    const [ua, ub] = [(units * a) / (a + b), (units * b) / (a + b)];
    const sold = (now * got) / 100;
    if (ca === cb || ![average, ua, ub, sold].every(isWhole)) return null;
    const answer = (((now - market) * share) / 100) * average;
    const shareVar = (((got - share) * now) / 100) * average;
    if (answer + shareVar === 0) return null;
    return {
      text: `For ${pickMonth(rng)} ${pickMaker(rng)} budgeted to sell ${count(ua)} units of its large model, with a contribution of ${rupees(ca)} each, and ${count(ub)} of its small one, with ${rupees(cb)} each. This was ${share}% of the market that it expected. The market came to ${count(now)} units, and the firm sold ${count(sold)} in all. What is the **market size variance**?`,
      conventions: ['The variance is worked at the average budgeted contribution.'],
      hints: ['How large was the expected market?', 'The average has to be weighted by the budgeted units.'],
      working: [
        { title: 'Expected market', text: `${count(units)} ÷ ${share}% = ${count(market)}` },
        { title: 'Average contribution', text: `(${count(ua)} × ${rupees(ca)} + ${count(ub)} × ${rupees(cb)}) ÷ ${count(units)} = ${rupees(average)}` },
        { title: 'Market size', text: `(${count(now)} − ${count(market)}) × ${share}% × ${rupees(average)} = ${way(answer)}` },
      ],
      explanation: `The market was ${now > market ? 'larger' : 'smaller'} than expected, and with the planned share this alone gives ${way(answer)}. The rest of the quantity variance, ${way(shareVar)}, comes from the share.`,
      answer,
      slips: [
        err(shareVar, 'Gave the market share variance.', 'It compares the units sold with the planned share of the real market.', true),
        err(answer + shareVar, 'Gave the whole quantity variance.', 'The market share is a part of it.'),
        err((((now - market) * got) / 100) * average, 'Used the share that was reached.', 'Market size is worked at the planned share.'),
        err((now - market) * average, 'Took the whole market for the firm.', 'Only the planned share of the market would have been its own.'),
        err((((now - market) * share) / 100) * ((ca + cb) / 2), 'Took the plain average of the two contributions.', 'The two models are not sold in equal numbers.'),
      ].filter((e) => isWhole(e.value) && e.value !== answer),
    };
  },
  check: (q) => {
    const [ca = NaN, cb = NaN] = amounts(q);
    const [ua, ub] = [grab(q, /sell ([\d,]+) units/), grab(q, /and ([\d,]+) of its small/)];
    const share = (percents(q)[0] ?? NaN) / 100;
    return (grab(q, /came to ([\d,]+) units/) * share - ua - ub) * ((ua * ca + ub * cb) / (ua + ub));
  },
});

// ---------------------------------------------------------------- decisions (c6)

const coverTheCut = figureTemplate({
  id: 'K30.units-that-cover-a-price-cut',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [fixed, profit] = [rng.step(10, 80, 5), rng.step(20, 100, 5)];
    const contribution = fixed + profit;
    const variable = rng.step(60, 300, 10);
    const cut = rng.pick([4, 5, 6, 8, 10, 12, 15, 20]);
    const units = rng.step(1000, 6000, 100);
    const more = (units * cut) / (contribution - cut);
    if (!isWhole(more) || more > 0.6 * units || cut >= 0.7 * profit) return null;
    const price = contribution + variable;
    return {
      text: `${pickMaker(rng)} sells ${count(units)} units a month at ${rupees(price)}. The full cost of a unit is ${rupees(variable + fixed)}, of which ${rupees(fixed)} are fixed overheads. The sales office wants to cut the price by ${rupees(cut)}. How many units **more** must be sold, so that the sales volume variance just makes up for the sales price variance?`,
      conventions: ['Marginal costing is used. The works have free capacity, and the fixed overheads stay as they are.'],
      hints: ['The cut is given on every unit, also on the additional ones.', 'What does an additional unit bring after the cut?'],
      working: [
        { title: 'Lost on the present units', text: `${count(units)} × ${rupees(cut)} = ${rupees(units * cut)}` },
        { title: 'Contribution after the cut', text: `${rupees(contribution)} − ${rupees(cut)} = ${rupees(contribution - cut)}` },
        { title: 'Units needed', text: `${rupees(units * cut)} ÷ ${rupees(contribution - cut)} = ${count(more)}` },
      ],
      explanation: `${count(more)} units more give a volume variance of ${rupees(more * contribution)} favourable. The price variance is then ${count(units + more)} × ${rupees(cut)} = ${rupees((units + more) * cut)} adverse, the same sum.`,
      answer: more,
      errors: anyKey(rng, [
        err(Math.round((units * cut) / contribution), 'Forgot the cut on the additional units.', 'They are sold at the lower price too.'),
        err(Math.round((units * cut) / (profit - cut)), 'Used the profit a unit.', 'The fixed overheads do not grow with the additional units.'),
        err(Math.round((units * cut) / profit), 'Used the profit a unit, without the cut.', 'The fixed overheads stay as they are, and the additional units are sold at the lower price.'),
        err(Math.round((units * cut) / (price - cut)), 'Used the new price.', 'Each additional unit causes variable costs as well.'),
        err(Math.round((units * cut) / price), 'Raised the units by the same percentage as the price falls.', 'This keeps the sales value about the same, but not the contribution.'),
      ]),
    };
  },
  check: (q) => {
    const [price = NaN, full = NaN, fixed = NaN, cut = NaN] = amounts(q);
    return (grab(q, /sells ([\d,]+) units/) * cut) / (price - full + fixed - cut);
  },
});

const bonus = figureTemplate({
  id: 'K30.bonus-earned-by-stock',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.step(40, 150, 10);
    const sold = rng.step(2000, 5000, 100);
    const extra = rng.step(200, 900, 100);
    const pct = rng.pick([2, 4, 5, 8, 10]);
    const target = rng.step(2_00_000, 5_00_000, 10_000);
    const inStock = extra * rate;
    const over = Math.round((inStock * rng.pick([0.3, 0.4, 0.5, 0.6, 1.4, 1.6, 2, 2.4])) / 1000) * 1000;
    const profit = target + over;
    const paid = (over * pct) / 100;
    const without = (Math.max(0, over - inStock) * pct) / 100;
    const answer = paid - without;
    if (![paid, answer].every(isWhole) || over < 5000 || Math.abs(over - inStock) < 1000) return null;
    return {
      text: `The head of a branch of ${pickMaker(rng)} gets ${pct}% of the profit above ${rupees(target)} as a bonus. The profit is worked by absorption costing, and was ${rupees(profit)} in ${pickMonth(rng)}. ${count(sold + extra)} units were made and ${count(sold)} sold. Fixed overheads are absorbed at ${rupees(rate)} a unit. How much of the bonus is owed **only to the growth of stock**?`,
      conventions: ['Below the limit there is no bonus, and nothing has to be paid back. Compare with the bonus on the profit under marginal costing.'],
      hints: ['What would the profit have been without fixed overheads in stock?', 'Is it still above the limit?'],
      working: [
        { title: 'Bonus paid', text: `${pct}% × ${rupees(over)} = ${rupees(paid)}` },
        { title: 'Fixed overheads in stock', text: `${count(extra)} × ${rupees(rate)} = ${rupees(inStock)}` },
        { title: 'Profit in marginal costing', text: `${rupees(profit - inStock)}, ${over > inStock ? `${rupees(over - inStock)} above the limit` : 'below the limit'}` },
        { title: 'Bonus on it', text: rupees(without) },
        { title: 'Owed to stock', text: rupees(answer) },
      ],
      explanation: `${over > inStock ? `Of the ${rupees(paid)} paid, ${rupees(answer)} come from units that nobody has bought yet.` : `The whole bonus of ${rupees(paid)} comes from units that nobody has bought yet. ${rupees(inStock)} went into stock, but only ${rupees(over)} of it lay above the limit.`} A bonus on contribution, or on the profit in marginal costing, would not reward stock.`,
      answer,
      errors: anyKey(rng, [
        over > inStock
          ? err(paid, 'Took the whole bonus.', 'Even in marginal costing the profit is above the limit.')
          : err((inStock * pct) / 100, 'Took the bonus percentage of all the overheads in stock.', 'Only the part above the limit led to a bonus.'),
        over > inStock
          ? err(without, 'Gave the bonus that is left in marginal costing.', 'The question asks for the rest.')
          : err(((inStock - over) * pct) / 100, 'Took the percentage of what lies below the limit.', 'Below the limit nothing is paid and nothing is paid back.'),
        err((extra * rate * pct) / 100 + paid, 'Added the bonus on stock to the bonus paid.', 'It is a part of it.'),
        err(Math.round((paid * extra) / (sold + extra)), 'Shared the bonus out by units.', 'The bonus hangs on the profit above a limit, and not on units.'),
        err(Math.round((paid * extra) / sold), 'Took stock as a part of sales.', 'The bonus hangs on the profit above a limit, and not on units.'),
      ]),
    };
  },
  check: (q) => {
    const [limit = NaN, profit = NaN, rate = NaN] = amounts(q);
    const pct = (percents(q)[0] ?? NaN) / 100;
    const other = profit - (grab(q, /([\d,]+) units were made/) - grab(q, /made and ([\d,]+) sold/)) * rate;
    return pct * (profit - limit) - pct * Math.max(0, other - limit);
  },
});

export const figureTemplates: Template<McqQuestion>[] = [
  otherProfit, volumeOnOutput, whatStays, marginalProfit, together, shareNeeded, coverTheCut, fullProfit, rateFromProfits, mixTwoWays, sizeOfTwo, bonus,
].map(twoMarks);
