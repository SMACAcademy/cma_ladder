/**
 * C45 figure templates: flexible budgets with steps, profit changes split between activity and the rest, functional
 * budgets that feed one another, lines of the master budget, and activity-based and rolling budgets.
 * Each `check` works the figure again from the question.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { productionPlan, toSupply } from '@/engine/costing/budget';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, percents, pickFirm, pickMonth, pickProduct, rupees, sum, val } from './costing.shared';
import { signOf, signedTemplate, twoMarks, way } from './C40.shared';

const PROFIT_FLIP = { mistake: 'Read the direction the wrong way round.', why: 'A change that raises the profit is favourable, and one that lowers it is adverse.' };
const round2 = (n: number) => Math.round(n * 100) / 100;
/** Exactly between two figures of two decimals: rounding could go either way. */
const onEdge = (n: number) => Math.abs(((n * 100) % 1) - 0.5) < 1e-4;
const more = (n: number, up = 'more', down = 'fewer') => (n > 0 ? up : down);

// ---------------------------------------------------------------- flexible budgets

const flexed = figureTemplate({
  id: 'C45.profit-in-the-flexible-budget',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = pickProduct(rng);
    const [n, price] = [rng.step(1000, 5000, 100), rng.step(100, 400, 10)];
    const variable = Math.round((price * rng.pick([0.5, 0.55, 0.6, 0.65])) / 5) * 5;
    const m = n + signOf(rng) * rng.step(100, Math.round(n / 500) * 100, 100);
    const fixed = Math.round((n * (price - variable) * rng.pick([0.4, 0.5, 0.6])) / 1000) * 1000;
    const [s, v] = [n * price, n * variable];
    const plan = s - v - fixed;
    const answer = m * (price - variable) - fixed;
    if (m === n || answer < 5000) return null;
    return {
      text: `The budget of ${pickFirm(rng)} for ${pickMonth(rng)} was drawn up for ${count(n)} ${p.many}. In fact ${count(m)} were made and sold. What profit does the budget show when it is **flexed** to this output?`,
      tables: [table(['Budget', 'Amount'], [['Sales', rupees(s)], ['Variable costs', rupees(v)], ['Fixed costs', rupees(fixed)], ['Profit', rupees(plan)]])],
      conventions: ['Fixed costs do not change between these two levels of output.'],
      hints: ['Which lines of the budget move with the units, and which one stays?'],
      working: [
        { title: 'Contribution a unit', text: `(${rupees(s)} − ${rupees(v)}) ÷ ${count(n)} = ${rupees(price - variable)}` },
        { title: 'Flexed', text: `${count(m)} × ${rupees(price - variable)} − ${rupees(fixed)} = ${rupees(answer)}` },
      ],
      explanation: `Sales and variable costs move with the units and fixed costs stay: ${rupees(answer)}.`,
      answer,
      errors: [
        err((plan * m) / n, 'Moved the whole profit with the units.', 'A part of the budget, the fixed costs, does not move.', true),
        err(plan, 'Kept the profit of the first budget.', `It belongs to ${count(n)} units.`),
        err(m * price - v - fixed, 'Moved the sales only.', 'Variable costs move as well.'),
        err(m * (price - variable), 'Left out the fixed costs.', 'They have to be covered at any output.'),
      ],
    };
  },
  check: (q) => {
    const [n, m] = [grab(q, /drawn up for ([\d,]+) /), grab(q, /In fact ([\d,]+) were/)];
    return ((val(q, 'Sales') - val(q, 'Variable costs')) * m) / n - val(q, 'Fixed costs');
  },
});

/** Budget and result of one month: used by the two halves of the change in profit. */
function month(rng: Parameters<typeof pickFirm>[0]) {
  const n = rng.step(1000, 5000, 100);
  const price = rng.step(100, 400, 10);
  const variable = Math.round((price * rng.pick([0.5, 0.55, 0.6, 0.65])) / 5) * 5;
  const fixed = Math.round((n * (price - variable) * rng.pick([0.4, 0.5, 0.6])) / 1000) * 1000;
  const m = n + signOf(rng) * rng.step(100, Math.max(200, Math.round(n / 500) * 100), 100);
  const c = price - variable;
  const activity = (m - n) * c;
  const rest = signOf(rng) * rng.step(3000, 48_000, 500);
  const actual = m * c - fixed + rest;
  return { n, m, price, variable, fixed, c, plan: n * c - fixed, activity, rest, actual };
}
type Month = ReturnType<typeof month>;
const sheet = (x: Month) => [table(['Particulars', 'Budget', 'Actual'], [['Units made and sold', count(x.n), count(x.m)], ['Contribution a unit', rupees(x.c), 'Not known'], ['Fixed costs', rupees(x.fixed), 'Not known'], ['Profit', rupees(x.plan), rupees(x.actual)]])];

const byActivity = signedTemplate({
  id: 'C45.profit-change-from-activity',
  conceptId: 'c2',
  difficulty: 'medium',
  flip: PROFIT_FLIP,
  build(rng) {
    const [p, x] = [pickProduct(rng), month(rng)];
    if (x.actual < 5000 || x.plan < 5000 || Math.abs(x.activity + x.rest) < 1000) return null;
    return {
      text: `${pickFirm(rng)} makes ${p.many}. The figures for ${pickMonth(rng)} are below. How much of the change in profit comes from the **change in activity** alone, that is, from the first budget to the budget flexed to actual output?`,
      tables: sheet(x),
      conventions: ['Budgeted fixed costs do not change with output. Favourable means that the profit rises.'],
      hints: ['What does one unit more or less do to the budgeted profit?'],
      working: [
        { title: 'Change in units', text: `${count(x.m)} against ${count(x.n)}: ${count(Math.abs(x.m - x.n))} ${more(x.m - x.n)}` },
        { title: 'At the budgeted contribution', text: `${count(Math.abs(x.m - x.n))} × ${rupees(x.c)} = ${way(x.activity)}` },
      ],
      explanation: `Each unit changes the budgeted profit by its contribution of ${rupees(x.c)}: ${way(x.activity)}. The rest of the change comes from prices and costs.`,
      answer: x.activity,
      slips: [
        err(x.actual - x.plan, 'Gave the whole change in profit.', 'A part of it comes from prices and costs.', true),
        err(x.rest, 'Gave the part that comes from prices and costs.', 'That is the step from the flexed budget to the result.'),
        err(((x.m - x.n) * x.plan) / x.n, 'Used the profit a unit.', 'Fixed costs do not change, so each unit counts with its contribution.'),
      ],
    };
  },
  check: (q) => (val(q, 'Units made and sold', 2) - val(q, 'Units made and sold')) * val(q, 'Contribution a unit'),
});

const byCosts = signedTemplate({
  id: 'C45.profit-change-from-prices-and-costs',
  conceptId: 'c2',
  difficulty: 'medium',
  flip: PROFIT_FLIP,
  build(rng) {
    const [p, x] = [pickProduct(rng), month(rng)];
    if (x.actual < 5000 || x.plan < 5000 || Math.abs(x.activity + x.rest) < 1000) return null;
    const flex = x.m * x.c - x.fixed;
    return {
      text: `${pickFirm(rng)} makes ${p.many}. From the figures for ${pickMonth(rng)} below, find the **flexible budget variance** of profit: the actual profit against the profit of the budget flexed to actual output.`,
      tables: sheet(x),
      conventions: ['Budgeted fixed costs do not change with output. Favourable means that the profit is higher than in the flexed budget.'],
      hints: ['Flex the budget first. The actual profit is then compared with it.'],
      working: [
        { title: 'Flexed profit', text: `${count(x.m)} × ${rupees(x.c)} − ${rupees(x.fixed)} = ${rupees(flex)}` },
        { title: 'Actual against flexed', text: `${rupees(x.actual)} against ${rupees(flex)}: ${way(x.rest)}` },
      ],
      explanation: `For ${count(x.m)} units the budget allows a profit of ${rupees(flex)}. The actual profit differs from it by ${way(x.rest)}, which is due to prices and costs.`,
      answer: x.rest,
      slips: [
        err(x.actual - x.plan, 'Compared with the first budget.', `It was made for ${count(x.n)} units, so the change in activity is mixed in.`, true),
        err(x.activity, 'Gave the part that comes from activity.', 'That is the step from the first budget to the flexed one.'),
        err(x.actual - (x.plan * x.m) / x.n, 'Flexed the fixed costs too.', 'They stay the same in total.'),
      ],
    };
  },
  check: (q) => val(q, 'Profit', 2) - (val(q, 'Units made and sold', 2) * val(q, 'Contribution a unit') - val(q, 'Fixed costs')),
});

const step = figureTemplate({
  id: 'C45.total-cost-with-steps',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const variable = rng.step(100_000, 600_000, 10_000);
    const semi = rng.step(40_000, 200_000, 5000);
    const fixed = rng.step(60_000, 300_000, 10_000);
    const [low, high] = rng.pick([[10, 15], [10, 20], [5, 10], [8, 12]] as const);
    const at = rng.pick([75, 80, 90, 95, 100]);
    const up = at <= 85 ? low : high;
    const v = (variable * at) / 50;
    const s = (semi * (100 + up)) / 100;
    const answer = v + s + fixed;
    return {
      text: `${pickFirm(rng)} has these costs at 50% of capacity. Semi-variable costs stay the same from 40% up to 70% of capacity. They are ${low}% above this figure from over 70% to 85%, and ${high}% above it beyond 85%. What total cost should the flexible budget show at **${at}%** of capacity?`,
      tables: [table(['Costs at 50% of capacity', 'Amount'], [['Variable', rupees(variable)], ['Semi-variable', rupees(semi)], ['Fixed', rupees(fixed)]])],
      conventions: ['Both percentages are taken on the semi-variable costs at 50%.'],
      hints: ['Treat the three lines one by one. Only one of them moves in proportion.'],
      working: [
        { title: 'Variable', text: `${rupees(variable)} × ${at}/50 = ${rupees(v)}` },
        { title: 'Semi-variable', text: `${rupees(semi)} × ${100 + up}% = ${rupees(s)}` },
        { title: 'Total', text: `${rupees(v)} + ${rupees(s)} + ${rupees(fixed)} = ${rupees(answer)}` },
      ],
      explanation: `Variable costs follow capacity, semi-variable ones stand ${up}% above the figure at 50%, and fixed ones stay: ${rupees(answer)}.`,
      answer,
      errors: [
        err(v + semi + fixed, 'Left the semi-variable costs unchanged.', 'They are constant only up to 70%.', true),
        err(v + (semi * at) / 50 + fixed, 'Moved the semi-variable costs in proportion.', 'They rise in steps, not with each unit.'),
        err(((variable + fixed) * at) / 50 + s, 'Moved the fixed costs.', 'They stay the same at every level.'),
        err(((variable + semi) * (100 + up)) / 100 + fixed, 'Raised the variable costs by the step only.', `They move in proportion, by ${at}/50.`),
      ],
    };
  },
  check: (q) => {
    const at = grab(q, /at \*\*(\d+)%\*\*/);
    const up = at > 85 ? grab(q, /and (\d+)% above it beyond/) : grab(q, /They are (\d+)% above/);
    return (val(q, 'Variable') * at) / 50 + val(q, 'Semi-variable') * (1 + up / 100) + val(q, 'Fixed');
  },
});

const payStep = figureTemplate({
  id: 'C45.units-that-pay-for-a-step',
  conceptId: 'c1',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const p = pickProduct(rng);
    const price = rng.step(100, 400, 10);
    const variable = Math.round((price * rng.pick([0.5, 0.6, 0.7])) / 10) * 10;
    const c = price - variable;
    const top = rng.step(2000, 8000, 500);
    const extra = rng.step(200, 1500, 50);
    const fixed = Math.round((top * c * rng.pick([0.4, 0.5, 0.6])) / 1000) * 1000;
    const add = extra * c;
    const each = c - fixed / top;
    return {
      text: `${pickFirm(rng)} sells ${p.many} at ${rupees(price)}, with variable costs of ${rupees(variable)} each. Fixed costs are ${rupees(fixed)} up to ${count(top)} units a year. For any larger output a second shed has to be rented, which adds ${rupees(add)} a year. How many units in all must be sold in the higher range to earn **the same profit** as at ${count(top)} units?`,
      hints: ['The units above the old limit have one task: to pay for the shed.'],
      working: [
        { title: 'Contribution a unit', text: `${rupees(price)} − ${rupees(variable)} = ${rupees(c)}` },
        { title: 'Units that pay for the shed', text: `${rupees(add)} ÷ ${rupees(c)} = ${count(extra)}` },
        { title: 'In all', text: `${count(top)} + ${count(extra)} = ${count(top + extra)}` },
      ],
      explanation: `The first ${count(top)} units earn the old profit, and ${count(extra)} more pay for the shed. A budget between ${count(top)} and ${count(top + extra)} units would earn less than one that stops at the limit.`,
      answer: top + extra,
      errors: [
        err((fixed + add) / c, 'Found the units at which there is no profit.', 'The question asks for the profit of the old limit, not for zero.', true),
        err(top + add / price, 'Divided by the price.', 'Only the contribution is left to pay for the shed.'),
        err(top + add / variable, 'Divided by the variable cost.', 'Only the contribution is left to pay for the shed.'),
        err(top + add / each, 'Divided by the profit a unit.', 'The old fixed costs are covered already, so each further unit brings its full contribution.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, , add = NaN] = amounts(q);
    return grab(q, /up to ([\d,]+) units a year/) + add / (price - variable);
  },
});

// ---------------------------------------------------------------- sales

const area = figureTemplate({
  id: 'C45.sales-budget-of-an-area',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = pickProduct(rng);
    const units = rng.step(2000, 12_000, 500);
    const share = rng.pick([20, 30, 40, 60, 70]);
    const growth = rng.pick([5, 10, 15, 20, 25]);
    const price = rng.step(40, 300, 10);
    const change = signOf(rng) * rng.pick([2, 3, 4, 5, 6, 8, 10]);
    if (Math.abs(change) > price * 0.12) return null;
    const sold = (units * share * (100 + growth)) / 10_000;
    if (!isWhole(sold)) return null;
    const answer = sold * (price + change);
    return {
      text: `${pickFirm(rng)} sold ${count(units)} ${p.many} this year at ${rupees(price)} each. The north takes ${share}% of the units. For next year the price will be ${change > 0 ? 'raised' : 'cut'} by ${rupees(Math.abs(change))}, and the manager of the north expects to sell ${growth}% more units. What amount should the sales budget show for the north?`,
      hints: ['Units first, then the new price.'],
      working: [
        { title: 'Units', text: `${count(units)} × ${share}% × ${100 + growth}% = ${count(sold)}` },
        { title: 'Amount', text: `${count(sold)} × ${rupees(price + change)} = ${rupees(answer)}` },
      ],
      explanation: `The north is to sell ${count(sold)} units at the new price of ${rupees(price + change)}: ${rupees(answer)}.`,
      answer,
      errors: [
        err(sold * price, 'Kept the old price.', `The price will be ${rupees(price + change)}.`, true),
        err(((units * share) / 100) * (price + change), 'Left out the growth in units.', `The north expects to sell ${growth}% more.`),
        err(sold * (price - change), 'Changed the price in the wrong direction.', `It will be ${change > 0 ? 'raised' : 'cut'}.`),
        err(((units * (100 - share)) / 100) * (1 + growth / 100) * (price + change), 'Took the share of the other areas.', `The north takes ${share}%.`),
      ],
    };
  },
  check: (q) => {
    const [share = NaN, growth = NaN] = percents(q);
    const [price = NaN, change = NaN] = amounts(q);
    const units = (grab(q, /sold ([\d,]+) /) * share) / 100;
    return units * (1 + growth / 100) * (/raised by/.test(q.prompt.text) ? price + change : price - change);
  },
});

const campaign = figureTemplate({
  id: 'C45.contribution-with-a-campaign',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickProduct(rng);
    const rows = (['North', 'South'] as const).map((name) => ({ name, now: rng.step(2000, 9000, 500), growth: rng.pick([4, 6, 8, 10, 12, 20]), extra: rng.step(200, 900, 50) }));
    const c = rng.step(20, 90, 5);
    const all = sum(rows.map((r) => (r.now * (100 + r.growth)) / 100 + r.extra));
    const extra = sum(rows.map((r) => r.extra));
    const cost = Math.round((extra * c * rng.pick([0.5, 0.7, 0.8, 1.2])) / 1000) * 1000;
    if (!isWhole(all) || cost < 5000 || cost === extra * c) return null;
    const answer = all * c - cost;
    return {
      text: `${pickFirm(rng)} plans its sales of ${p.many} for next year from the figures below. The growth is what the area managers expect **without** a campaign, on this year’s units. The campaign costs ${rupees(cost)}. A unit brings a contribution of ${rupees(c)}. What contribution should the budget show **after the cost of the campaign**?`,
      tables: [table(['Area', 'Units this year', 'Expected growth', 'Further units through the campaign'], rows.map((r) => [r.name, count(r.now), `${r.growth}%`, count(r.extra)]))],
      hints: ['Build up the units of each area in two steps.'],
      working: [
        ...rows.map((r) => ({ title: r.name, text: `${count(r.now)} × ${100 + r.growth}% + ${count(r.extra)} = ${count((r.now * (100 + r.growth)) / 100 + r.extra)}` })),
        { title: 'Contribution', text: `${count(all)} × ${rupees(c)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `The two areas are to sell ${count(all)} units. After the campaign ${rupees(answer)} is left.`,
      answer,
      errors: [
        err(all * c, 'Left out the cost of the campaign.', 'The question asks for the contribution after this cost.', true),
        err((all - extra) * c - cost, 'Left out the units that the campaign brings.', 'Its cost and its units belong together.'),
        err((sum(rows.map((r) => r.now)) + extra) * c - cost, 'Left out the expected growth.', 'The managers expect it even without a campaign.'),
        err(sum(rows.map((r) => ((r.now + r.extra) * (100 + r.growth)) / 100)) * c - cost, 'Let the campaign units grow as well.', 'The growth is stated on this year’s units.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, c = NaN] = amounts(q);
    return sum(['North', 'South'].map((a) => val(q, a) + (val(q, a) * Number((q.prompt.tables?.[0]?.rows.find((r) => r[0] === a)?.[2] ?? '').replace('%', ''))) / 100 + val(q, a, 3))) * c - cost;
  },
});

// ---------------------------------------------------------------- production, material, labour, plant

const ingredient = figureTemplate({
  id: 'C45.shared-ingredient-of-two-mixes',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const loss = rng.pick([4, 5, 10, 20]);
    const good = 100 - loss;
    const [inA, inB] = [rng.step(2000, 20_000, 1000), rng.step(3000, 24_000, 1500)];
    const [a, b] = [(inA * good) / 100, (inB * good) / 100];
    const mix = rng.pick([[3, 5, 2], [2, 3, 5], [5, 1, 4], [4, 4, 2], [1, 6, 3]] as const);
    const [y, z] = rng.pick([[1, 2], [2, 1], [1, 4], [3, 2]] as const);
    const [fromA, fromB] = [(inA * mix[1]) / 10, (inB * y) / (y + z)];
    const answer = fromA + fromB;
    if (![a, b, fromA, fromB].every(isWhole)) return null;
    return {
      text: `${pickFirm(rng)} plans to turn out ${count(a)} kg of paint X and ${count(b)} kg of paint Y. X is mixed from the materials P, Q and R in the ratio ${mix.join(' : ')}, and Y from Q and R in the ratio ${y} : ${z}. In both processes ${loss}% of the material put in is lost. How many kilograms of **Q** does the material usage budget need?`,
      hints: ['How much material goes in, if some of it is lost?', 'Then take the part of Q in each mix.'],
      working: [
        { title: 'Material for X', text: `${count(a)} ÷ ${good}% = ${count(inA)} kg, of which Q ${mix[1]}/10 = ${count(fromA)}` },
        { title: 'Material for Y', text: `${count(b)} ÷ ${good}% = ${count(inB)} kg, of which Q ${y}/${y + z} = ${count(fromB)}` },
        { title: 'Q in all', text: `${count(fromA)} + ${count(fromB)} = ${count(answer)} kg` },
      ],
      explanation: `Q is needed for both paints, on the material put in: ${count(answer)} kg.`,
      answer,
      errors: [
        err((answer * good) / 100, 'Worked on the output.', `${loss}% is lost, so more has to be put in.`, true),
        err((answer * good * (100 + loss)) / 10_000, 'Added the loss to the output.', 'The loss is a percentage of the material put in, so divide by what is left.'),
        err((inA * mix[2]) / 10 + (inB * z) / (y + z), 'Took the part of R.', 'Q is the second material of X and the first of Y.'),
        err(((inA + inB) * mix[1]) / 10, 'Used the mix of X for both.', 'Y has a mix of its own.'),
        err(((inA + inB) * y) / (y + z), 'Used the mix of Y for both.', 'X has a mix of its own.'),
      ],
    };
  },
  check: (q) => {
    const m = /ratio (\d) : (\d) : (\d), and Y from Q and R in the ratio (\d) : (\d)/.exec(q.prompt.text)?.slice(1).map(Number) ?? [];
    const left = 1 - (percents(q)[0] ?? NaN) / 100;
    const [a, b] = [grab(q, /turn out ([\d,]+) kg/), grab(q, /and ([\d,]+) kg of paint Y/)];
    return Math.round(((a * (m[1] ?? NaN)) / 10 + (b * (m[3] ?? NaN)) / ((m[3] ?? NaN) + (m[4] ?? NaN))) / left);
  },
});

const chain = figureTemplate({
  id: 'C45.material-to-buy-from-sales',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const p = pickProduct(rng);
    const sales = [0, 1, 2].map(() => rng.step(2000, 8000, 200)) as [number, number, number];
    const [f, m] = [rng.pick([10, 20, 25, 30, 50]), rng.pick([10, 20, 25, 40, 50])];
    const kg = rng.int(2, 5);
    const [first = 0, second = 0] = productionPlan(sales, f);
    const need = [first * kg, second * kg] as const;
    const answer = toSupply(need[0], (need[0] * m) / 100, (need[1] * m) / 100);
    if (![first, second, answer].every(isWhole) || Math.abs(sales[1] - sales[0]) < 400 || Math.abs(second - first) < 200 || answer <= 0) return null;
    return {
      text: `${pickFirm(rng)} expects to sell ${count(sales[0])} ${p.many} in April, ${count(sales[1])} in May and ${count(sales[2])} in June. At the end of each month it holds finished goods for ${f}% of the next month’s sales, and material for ${m}% of the next month’s **production**. A unit needs ${kg} kg. How many kilograms should be **bought in April**?`,
      conventions: ['The stocks on 1 April follow the same two rules.'],
      hints: ['Go down the chain: sales, production, material used, material bought.', 'You need the production of May as well.'],
      working: [
        { title: 'Production', text: `April ${count(sales[0])} + ${f}% × (${count(sales[1])} − ${count(sales[0])}) = ${count(first)}; May ${count(sales[1])} + ${f}% × (${count(sales[2])} − ${count(sales[1])}) = ${count(second)}` },
        { title: 'Material used', text: `April ${count(need[0])} kg; May ${count(need[1])} kg` },
        { title: 'Bought in April', text: `${count(need[0])} + ${m}% × ${count(need[1])} − ${m}% × ${count(need[0])} = ${count(answer)} kg` },
      ],
      explanation: `April uses ${count(need[0])} kg, and the stock of material moves from ${m}% of April’s need to ${m}% of May’s: ${count(answer)} kg.`,
      answer,
      errors: [
        err(need[0], 'Stopped at the material used.', 'The stock of material changes as well.', true),
        err(kg * (sales[0] + (m * (sales[1] - sales[0])) / 100), 'Went from sales straight to material.', 'Material follows production, and that differs from sales.'),
        err(need[0] + (m * need[1]) / 100, 'Forgot the material that is there on 1 April.', 'The opening stock follows the same rule and need not be bought.'),
        err(need[0] + (m * (need[0] - need[1])) / 100, 'Exchanged opening and closing stock.', 'Closing stock is added and opening stock comes off.'),
      ],
    };
  },
  check: (q) => {
    const s = [grab(q, /sell ([\d,]+) /), grab(q, /([\d,]+) in May/), grab(q, /([\d,]+) in June/)] as const;
    const [f = NaN, m = NaN] = percents(q).map((x) => x / 100);
    const make = [s[0] * (1 - f) + s[1] * f, s[1] * (1 - f) + s[2] * f] as const;
    return Math.round(grab(q, /needs (\d+) kg/) * (make[0] * (1 - m) + make[1] * m) * 1e6) / 1e6;
  },
});

const overtime = figureTemplate({
  id: 'C45.wages-with-overtime',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [ux, uy] = [rng.step(400, 2000, 100), rng.step(400, 2000, 100)];
    const [hx, hy] = rng.pick([[2, 3], [3, 5], [4, 2], [5, 3], [2, 5], [3, 4]] as const);
    const need = ux * hx + uy * hy;
    const workers = Math.floor((need * rng.pick([0.8, 0.85, 0.9])) / 160);
    const normal = workers * 160;
    const wage = rng.step(40, 100, 10);
    const [name, rate] = rng.pick([['one and a half times', 1.5], ['twice', 2]] as const);
    const extra = need - normal;
    const answer = normal * wage + extra * wage * rate;
    if (extra < 100 || workers < 5) return null;
    return {
      text: `The production budget of ${pickFirm(rng)} for ${pickMonth(rng)} is given below. The firm has ${workers} workers, and each can give 160 hours in the month at ${rupees(wage)} an hour. Hours beyond that are worked as overtime by the same people, at ${name} the normal wage. What amount should the **labour budget** show?`,
      tables: [table(['Product', 'Units', 'Hours a unit'], [['Chairs', count(ux), String(hx)], ['Tables', count(uy), String(hy)]])],
      hints: ['How many hours are needed, and how many can be had at the normal wage?'],
      working: [
        { title: 'Hours needed', text: `${count(ux)} × ${hx} + ${count(uy)} × ${hy} = ${count(need)}` },
        { title: 'Normal and overtime', text: `${workers} × 160 = ${count(normal)} normal hours, and ${count(extra)} hours of overtime` },
        { title: 'Wages', text: `${count(normal)} × ${rupees(wage)} + ${count(extra)} × ${rupees(wage * rate)} = ${rupees(answer)}` },
      ],
      explanation: `${count(extra)} hours do not fit into the normal time and cost ${rupees(wage * rate)} each. The labour budget is ${rupees(answer)}.`,
      answer,
      errors: [
        err(need * wage, 'Paid all hours at the normal wage.', `${count(extra)} of them are overtime.`, true),
        err(normal * wage, 'Left out the overtime.', 'The production budget needs those hours.'),
        err(need * wage * rate, 'Paid all hours at the overtime wage.', 'It applies only to the hours beyond the normal time.'),
        err(need * wage + extra * wage * rate, 'Counted the overtime hours twice.', 'They are paid once, at the higher wage.'),
      ],
    };
  },
  check: (q) => {
    const need = sum(['Chairs', 'Tables'].map((x) => val(q, x) * val(q, x, 2)));
    const normal = grab(q, /has (\d+) workers/) * 160;
    return (normal + (need - normal) * (/twice/.test(q.prompt.text) ? 2 : 1.5)) * (amounts(q)[0] ?? NaN);
  },
});

const plant = figureTemplate({
  id: 'C45.use-of-a-department',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [ux, uy] = [rng.step(500, 3000, 100), rng.step(500, 3000, 100)];
    const h = { Cutting: [rng.int(1, 4), rng.int(1, 4)], Finishing: [rng.int(1, 4), rng.int(1, 4)] } as const;
    const dept = rng.pick(['Cutting', 'Finishing'] as const);
    const other = dept === 'Cutting' ? 'Finishing' : 'Cutting';
    const down = rng.pick([5, 10, 15, 20]);
    const need = (d: 'Cutting' | 'Finishing') => ux * h[d][0]! + uy * h[d][1]!;
    const gross = Math.round((need(dept) / rng.pick([0.6, 0.65, 0.7, 0.75])) / 500) * 500;
    const net = (gross * (100 - down)) / 100;
    const answer = (100 * need(dept)) / net;
    if (answer > 99 || answer < 55 || onEdge(answer) || h.Cutting.join() === h.Finishing.join()) return null;
    return {
      text: `${pickFirm(rng)} draws up a plant utilisation budget for the quarter. The machines of each department can run for ${count(gross)} hours, of which ${down}% is lost through repairs and setting up. What per cent of the hours **left after this loss** will the ${dept.toLowerCase()} department use?`,
      tables: [table(['Product', 'Units', 'Cutting (hours a unit)', 'Finishing (hours a unit)'], [['Doors', count(ux), String(h.Cutting[0]), String(h.Finishing[0])], ['Windows', count(uy), String(h.Cutting[1]), String(h.Finishing[1])]])],
      hints: ['Hours needed ÷ hours that can really be used.'],
      working: [
        { title: 'Hours needed', text: `${count(ux)} × ${h[dept][0]} + ${count(uy)} × ${h[dept][1]} = ${count(need(dept))}` },
        { title: 'Hours left', text: `${count(gross)} × ${100 - down}% = ${count(net)}` },
        { title: 'Use', text: `${count(need(dept))} ÷ ${count(net)} = ${round2(answer)}%` },
      ],
      explanation: `The ${dept.toLowerCase()} department needs ${count(need(dept))} of ${count(net)} hours: ${round2(answer)}%.`,
      answer,
      errors: [
        err((100 * need(dept)) / gross, 'Took all the hours of the machines.', `${down}% of them are lost.`, true),
        err((100 * need(other)) / net, `Worked with the ${other.toLowerCase()} department.`, `The question asks for the ${dept.toLowerCase()} department.`),
        err((100 * need(dept)) / gross + down, 'Added the loss to the use.', 'The loss makes the base smaller. It is not added to the result.'),
        err(100 - (100 * need(dept)) / net, 'Gave the share that stays idle.', 'The question asks for the share that is used.'),
      ],
    };
  },
  check: (q) => {
    const col = /will the cutting/.test(q.prompt.text) ? 2 : 3;
    return (100 * (val(q, 'Doors') * val(q, 'Doors', col) + val(q, 'Windows') * val(q, 'Windows', col))) / (grab(q, /run for ([\d,]+) hours/) * (1 - (percents(q)[0] ?? NaN) / 100));
  },
});

// ---------------------------------------------------------------- the master budget

const stock = figureTemplate({
  id: 'C45.closing-stock-in-the-balance-sheet',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickProduct(rng);
    const [units, kg, kgPrice, hours, wage, fo, selling] = [rng.step(200, 1500, 50), rng.int(2, 5), rng.step(10, 40, 5), rng.int(2, 4), rng.step(20, 60, 5), rng.step(10, 40, 5), rng.step(5, 40, 5)];
    const [prime, overhead] = [kg * kgPrice + hours * wage, hours * fo];
    const cost = prime + overhead;
    const price = Math.round(((cost + selling) * rng.pick([1.15, 1.2, 1.25])) / 5) * 5;
    return {
      text: `At the end of the budget year ${pickFirm(rng)} plans to hold ${count(units)} finished ${p.many}. For one unit the budgets show ${kg} kg of material at ${rupees(kgPrice)}, ${hours} hours of labour at ${rupees(wage)}, works overheads of ${rupees(fo)} for each of these hours, selling costs of ${rupees(selling)} and a price of ${rupees(price)}. At what amount does this stock stand in the **budgeted balance sheet**?`,
      conventions: ['Finished goods are valued at budgeted works cost.'],
      hints: ['Which costs has a unit caused that is made but not yet sold?'],
      working: [
        { title: 'Works cost of a unit', text: `${rupees(kg * kgPrice)} + ${rupees(hours * wage)} + ${rupees(overhead)} = ${rupees(cost)}` },
        { title: 'Stock', text: `${count(units)} × ${rupees(cost)} = ${rupees(units * cost)}` },
      ],
      explanation: `Material, labour and works overheads make ${rupees(cost)} a unit. Selling costs arise later, and the profit only with the sale. The stock is ${rupees(units * cost)}.`,
      answer: units * cost,
      errors: [
        err(units * (cost + selling), 'Added the selling costs.', 'The goods have not been sold yet.', true),
        err(units * prime, 'Left out the works overheads.', 'Works cost includes them.'),
        err(units * price, 'Valued the stock at the selling price.', 'That would show a profit before the sale.'),
        err(units * (prime + fo), 'Took the overheads of one hour.', `A unit takes ${hours} hours.`),
      ],
    };
  },
  check: (q) => {
    const [material = NaN, wage = NaN, fo = NaN] = amounts(q);
    return grab(q, /hold ([\d,]+) finished/) * (grab(q, /show (\d+) kg/) * material + grab(q, /, (\d+) hours of labour/) * (wage + fo));
  },
});

const plan = figureTemplate({
  id: 'C45.return-after-a-new-plan',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const sales = rng.step(400_000, 1_200_000, 50_000);
    const variable = (sales * rng.pick([60, 65, 70])) / 100;
    const fixed = (sales * rng.pick([15, 18, 20])) / 100;
    const capital = Math.round((sales * rng.pick([0.6, 0.7, 0.8])) / 10_000) * 10_000;
    const [v, p, r] = [rng.pick([5, 10, 15, 20]), rng.pick([2, 3, 4, 5]), rng.pick([2, 3, 4, 5])];
    const s = (sales * (100 + v) * (100 + p)) / 10_000;
    const vc = (variable * (100 + v) * (100 - r)) / 10_000;
    const fc = (fixed * (100 - r)) / 100;
    const answer = (100 * (s - vc - fc)) / capital;
    if (![s, vc, fc].every(isWhole) || onEdge(answer)) return null;
    const rate = (x: number) => (100 * x) / capital;
    return {
      text: `The new sales manager of ${pickFirm(rng)} proposes a plan for next year: ${v}% more units, prices up by ${p}%, and savings that lower both the variable cost of a unit and the fixed costs by ${r}%. What **return on capital employed** would the budget show, if the plan works?`,
      tables: [table(['This year', 'Amount'], [['Sales', rupees(sales)], ['Variable costs', rupees(variable)], ['Fixed costs', rupees(fixed)], ['Capital employed', rupees(capital)]])],
      conventions: ['Return is profit as a percentage of capital employed. The capital does not change.'],
      hints: ['Sales have two changes, variable costs have two, and fixed costs have one.'],
      working: [
        { title: 'Sales', text: `${rupees(sales)} × ${100 + v}% × ${100 + p}% = ${rupees(s)}` },
        { title: 'Variable costs', text: `${rupees(variable)} × ${100 + v}% × ${100 - r}% = ${rupees(vc)}` },
        { title: 'Fixed costs', text: `${rupees(fixed)} × ${100 - r}% = ${rupees(fc)}` },
        { title: 'Return', text: `${rupees(s - vc - fc)} ÷ ${rupees(capital)} = ${round2(answer)}%` },
      ],
      explanation: `The plan promises a profit of ${rupees(s - vc - fc)}, or ${round2(answer)}% on ${rupees(capital)}. This year the return is ${round2(rate(sales - variable - fixed))}%, so all three parts of the plan should be tested before it becomes the budget.`,
      answer,
      errors: [
        err(rate(s - vc - (fc * (100 + v)) / 100), 'Raised the fixed costs with the units.', 'They do not follow the number of units.', true),
        err(rate((s * 100) / (100 + p) - vc - fc), 'Left out the rise in prices.', `Prices go up by ${p}% on all units.`),
        err(rate(s - (variable * (100 - r)) / 100 - fc), 'Left the variable costs at the old number of units.', `${v}% more units need ${v}% more material and labour.`),
        err(rate(s - (vc * 100) / (100 - r) - fc), 'Left out the saving on variable costs.', `A unit is to cost ${r}% less.`),
        err((100 * (s - vc - fc)) / s, 'Measured the profit on sales.', 'The question asks for the return on capital.'),
      ],
    };
  },
  check: (q) => {
    const [v = NaN, p = NaN, r = NaN] = percents(q).map((x) => x / 100);
    return (100 * (val(q, 'Sales') * (1 + v) * (1 + p) - (val(q, 'Variable costs') * (1 + v) + val(q, 'Fixed costs')) * (1 - r))) / val(q, 'Capital employed');
  },
});

const cash = figureTemplate({
  id: 'C45.cash-in-the-budgeted-balance-sheet',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [capital, reserves] = [rng.step(500_000, 1_500_000, 50_000), rng.step(50_000, 300_000, 10_000)];
    const [profit, dividend, creditors] = [rng.step(100_000, 400_000, 10_000), rng.step(30_000, 90_000, 5000), rng.step(60_000, 250_000, 10_000)];
    const [assets, bought, dep] = [rng.step(400_000, 1_300_000, 50_000), rng.step(50_000, 250_000, 10_000), rng.step(20_000, 140_000, 5000)];
    const [stocks, debtors] = [rng.step(80_000, 300_000, 10_000), rng.step(80_000, 300_000, 10_000)];
    const [owners, net] = [capital + reserves + profit - dividend, assets + bought - dep];
    const answer = owners + creditors - net - stocks - debtors;
    if (answer < 40_000 || answer > 500_000) return null;
    return {
      text: `${pickFirm(rng)} has all its budgets for the year ready except the cash budget. The figures below are taken from them. What cash balance must the **budgeted balance sheet** show at the end of the year?`,
      tables: [
        table(['Item', 'Amount'], [
          ['Share capital', rupees(capital)], ['Reserves at the start', rupees(reserves)], ['Budgeted profit', rupees(profit)], ['Dividend to be paid in the year', rupees(dividend)],
          ['Fixed assets at the start, net', rupees(assets)], ['Machines to be bought and paid for', rupees(bought)], ['Depreciation of the year', rupees(dep)],
          ['Closing stocks', rupees(stocks)], ['Debtors at the end', rupees(debtors)], ['Creditors at the end', rupees(creditors)],
        ]),
      ],
      conventions: ['The budgeted profit is stated after depreciation. There are no other assets or liabilities.'],
      hints: ['Both sides of a balance sheet are equal, so one missing figure can be found.'],
      working: [
        { title: 'Capital and liabilities', text: `${rupees(capital)} + ${rupees(reserves)} + ${rupees(profit)} − ${rupees(dividend)} + ${rupees(creditors)} = ${rupees(owners + creditors)}` },
        { title: 'Fixed assets, net', text: `${rupees(assets)} + ${rupees(bought)} − ${rupees(dep)} = ${rupees(net)}` },
        { title: 'Cash', text: `${rupees(owners + creditors)} − ${rupees(net)} − ${rupees(stocks)} − ${rupees(debtors)} = ${rupees(answer)}` },
      ],
      explanation: `Cash is what is needed to make both sides equal: ${rupees(answer)}. The cash budget, when it is ready, must end at the same figure. If it does not, one of the budgets has a slip.`,
      answer,
      errors: [
        err(answer + dividend, 'Left the dividend in the reserves.', 'It is paid out and lowers the reserves.', true),
        err(answer - dep, 'Left out the depreciation.', 'It lowers the value of the fixed assets.'),
        err(answer + bought, 'Left out the new machines.', 'They are added to the fixed assets.'),
        err(answer - creditors, 'Left out the creditors.', 'They finance a part of the assets.'),
        err(answer - 2 * dep, 'Added the depreciation to the fixed assets.', 'It comes off.'),
      ],
    };
  },
  check: (q) => {
    const x = (l: string) => val(q, l);
    return x('Share capital') + x('Reserves at the start') + x('Budgeted profit') - x('Dividend to be paid in the year') + x('Creditors at the end') -
      (x('Fixed assets at the start, net') + x('Machines to be bought and paid for') - x('Depreciation of the year')) - x('Closing stocks') - x('Debtors at the end');
  },
});

const surplus = figureTemplate({
  id: 'C45.cash-surplus-of-a-month',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickProduct(rng);
    const [may, june, july] = [rng.step(1000, 5000, 100), rng.step(1000, 5000, 100), rng.step(1000, 5000, 100)];
    const [material, wage] = [rng.step(20, 80, 5), rng.step(15, 60, 5)];
    const price = Math.round(((material + wage) * rng.pick([1.5, 1.6, 1.8])) / 10) * 10;
    const now = rng.pick([20, 25, 30, 40, 60]);
    const received = ((june * now + may * (100 - now)) * price) / 100;
    const [bought, wages] = [june * material, july * wage];
    const answer = received - bought - wages;
    if (!isWhole(received) || answer < 10_000 || Math.min(Math.abs(may - june), Math.abs(june - july)) < 300) return null;
    return {
      text: `${pickFirm(rng)} expects to sell ${count(may)} ${p.many} in May, ${count(june)} in June and ${count(july)} in July, at ${rupees(price)} each. Customers pay ${now}% of the sales of a month in that month and the rest in the next. The goods are made in the month before they are sold. Their material costs ${rupees(material)} a unit. It is bought in the month in which the goods are made and paid for one month later. Wages of ${rupees(wage)} a unit are paid in the month in which the goods are made. What **surplus of cash** do these three items leave in June?`,
      hints: ['Which goods are made in June, and which were made in May?'],
      working: [
        { title: 'From customers', text: `${count(june)} × ${rupees(price)} × ${now}% + ${count(may)} × ${rupees(price)} × ${100 - now}% = ${rupees(received)}` },
        { title: 'To suppliers', text: `Goods sold in June, made in May: ${count(june)} × ${rupees(material)} = ${rupees(bought)}` },
        { title: 'Wages', text: `Goods made in June, sold in July: ${count(july)} × ${rupees(wage)} = ${rupees(wages)}` },
        { title: 'Surplus', text: `${rupees(received)} − ${rupees(bought)} − ${rupees(wages)} = ${rupees(answer)}` },
      ],
      explanation: `June pays for the material of the goods made in May and for the wages of the goods made in June. The surplus is ${rupees(answer)}.`,
      answer,
      errors: [
        err(received - bought - june * wage, 'Paid the wages of the units sold in June.', 'Those units were made in May. In June the goods for July are made.', true),
        err(received - july * material - wages, 'Paid for the material bought in June.', 'It is paid for in July. June pays for the material of May.'),
        err(june * price - bought - wages, 'Took all sales of June as received in June.', `Only ${now}% is received at once, and the rest of May comes in.`),
        err(((june * (100 - now) + may * now) * price) / 100 - bought - wages, 'Exchanged the shares of the two months.', `${now}% is paid in the month of sale.`),
      ],
    };
  },
  check: (q) => {
    const [may, june, july] = [grab(q, /sell ([\d,]+) /), grab(q, /([\d,]+) in June and/), grab(q, /([\d,]+) in July,/)];
    const [price = NaN, material = NaN, wage = NaN] = amounts(q);
    const later = 1 - (percents(q)[0] ?? NaN) / 100;
    return june * (price - material) - (june - may) * price * later - july * wage;
  },
});

// ---------------------------------------------------------------- activity-based and rolling budgets

/** Two products made in batches. */
function batches(rng: Parameters<typeof pickFirm>[0]) {
  const [sa, sb] = [rng.pick([50, 100, 200]), rng.pick([250, 400, 500])];
  const [ba, bb] = [rng.int(12, 60), rng.int(6, 30)];
  return { sa, sb, ba, bb, ua: sa * ba, ub: sb * bb, setups: ba + bb };
}
type Batches = ReturnType<typeof batches>;
const batchTable = (x: Batches) => [table(['Product', 'Units', 'Units in a batch'], [['Small pumps', count(x.ua), String(x.sa)], ['Large pumps', count(x.ub), String(x.sb)]])];

const activity = figureTemplate({
  id: 'C45.activity-based-allowance',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const x = batches(rng);
    const rate = rng.step(400, 1500, 50);
    return {
      text: `${pickFirm(rng)} uses an **activity-based budget**. The machines are set up once for each batch, and a set-up costs ${rupees(rate)}. What amount should be budgeted for setting up?`,
      tables: batchTable(x),
      hints: ['What drives this cost: the units or the batches?'],
      working: [
        { title: 'Set-ups', text: `${count(x.ua)} ÷ ${x.sa} + ${count(x.ub)} ÷ ${x.sb} = ${x.ba} + ${x.bb} = ${x.setups}` },
        { title: 'Budget', text: `${x.setups} × ${rupees(rate)} = ${rupees(x.setups * rate)}` },
      ],
      explanation: `The cost follows the ${x.setups} set-ups and not the units: ${rupees(x.setups * rate)}.`,
      answer: x.setups * rate,
      errors: [
        err(((x.ua + x.ub) / x.sb) * rate, 'Divided all units by the larger batch.', 'Each product has a batch size of its own.', true),
        err(((x.ua + x.ub) / x.sa) * rate, 'Divided all units by the smaller batch.', 'Each product has a batch size of its own.'),
        err(((2 * (x.ua + x.ub)) / (x.sa + x.sb)) * rate, 'Used the average batch size.', 'The products have different numbers of batches.'),
        err(x.ba * rate, 'Budgeted for one product only.', 'Both products need set-ups.'),
      ],
    };
  },
  check: (q) => sum(['Small pumps', 'Large pumps'].map((p) => val(q, p) / val(q, p, 2))) * (amounts(q)[0] ?? NaN),
});

const teams = figureTemplate({
  id: 'C45.teams-for-an-activity',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const x = batches(rng);
    const each = rng.pick([8, 10, 12, 15, 20]);
    const [team, oil] = [rng.step(120, 360, 10) * each * 5, rng.step(50, 300, 10)];
    const exact = x.setups / each;
    const need = Math.ceil(exact);
    if (isWhole(exact) || need < 2) return null;
    const answer = need * team + x.setups * oil;
    const apart = Math.ceil(x.ba / each) + Math.ceil(x.bb / each);
    return {
      text: `${pickFirm(rng)} budgets by activities. The machines are set up once for each batch. A team can do ${each} set-ups in the quarter and costs ${rupees(team)} for the quarter, whether it is busy or not. Each set-up also uses oil and test pieces for ${rupees(oil)}. What amount should be budgeted for this activity?`,
      tables: batchTable(x),
      conventions: ['Only whole teams can be employed. Any team can work on both products.'],
      hints: ['One part of the cost follows the set-ups, the other comes in steps.'],
      working: [
        { title: 'Set-ups', text: `${x.ba} + ${x.bb} = ${x.setups}` },
        { title: 'Teams', text: `${x.setups} ÷ ${each} = ${round2(exact)}, so ${need} teams: ${rupees(need * team)}` },
        { title: 'Oil and test pieces', text: `${x.setups} × ${rupees(oil)} = ${rupees(x.setups * oil)}` },
        { title: 'Budget', text: `${rupees(need * team)} + ${rupees(x.setups * oil)} = ${rupees(answer)}` },
      ],
      explanation: `${x.setups} set-ups need ${need} whole teams, and there is room for ${need * each - x.setups} more. The budget is ${rupees(answer)}.`,
      answer,
      errors: [
        err(exact * team + x.setups * oil, 'Budgeted for a part of a team.', 'A team costs the same whether it is busy or not.', true),
        err((need - 1) * team + x.setups * oil, 'Rounded the teams down.', `${need - 1} ${need === 2 ? 'team' : 'teams'} can do only ${(need - 1) * each} set-ups.`),
        ...(apart > need ? [err(apart * team + x.setups * oil, 'Rounded up for each product.', 'Any team can work on both products.')] : []),
        err((need + 1) * team + x.setups * oil, 'Added a spare team.', `${need} teams can do ${need * each} set-ups, which is enough.`),
        err(need * (team + each * oil), 'Budgeted oil for all the set-ups that the teams could do.', 'Oil is used only for set-ups that are done.'),
      ],
    };
  },
  check: (q) => {
    const n = sum(['Small pumps', 'Large pumps'].map((p) => val(q, p) / val(q, p, 2)));
    return Math.ceil(n / grab(q, /can do (\d+) set-ups/)) * (amounts(q)[0] ?? NaN) + n * (amounts(q)[1] ?? NaN);
  },
});

const rolling = figureTemplate({
  id: 'C45.next-four-quarters',
  conceptId: 'c8',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const p = pickProduct(rng);
    const b = [0, 1, 2, 3].map(() => rng.step(2000, 9000, 200)) as [number, number, number, number];
    const change = signOf(rng) * rng.pick([5, 10, 15, 20]);
    const actual = Math.round((b[0] * (100 + change + rng.pick([-3, 0, 3]))) / 1000) * 10;
    const growth = rng.pick([5, 10, 20]);
    const rest = ((b[1] + b[2] + b[3]) * (100 + change)) / 100;
    const fresh = (actual * (100 + growth)) / 100;
    const answer = rest + fresh;
    if (!isWhole(rest) || !isWhole(fresh) || actual === b[0]) return null;
    return {
      text: `${pickFirm(rng)} uses a **rolling budget** that always covers four quarters. The budget of its sales of ${p.many} at the start of the year is below. In the first quarter ${count(actual)} were sold. The other three quarters are therefore ${change > 0 ? 'raised' : 'lowered'} by ${Math.abs(change)}%, and the first quarter of next year is planned at ${growth}% above the actual sales of the quarter that has just ended. How many units does the new budget show in all?`,
      tables: [table(['Quarter', 'Budget (units)'], b.map((n, i) => [['First', 'Second', 'Third', 'Fourth'][i] as string, count(n)]))],
      hints: ['Which quarter drops out, and which one comes in?'],
      working: [
        { title: 'Second to fourth quarter', text: `${count(b[1] + b[2] + b[3])} × ${100 + change}% = ${count(rest)}` },
        { title: 'New quarter', text: `${count(actual)} × ${100 + growth}% = ${count(fresh)}` },
        { title: 'Four quarters', text: `${count(rest)} + ${count(fresh)} = ${count(answer)}` },
      ],
      explanation: `The first quarter drops out, three quarters are revised and a new one is added: ${count(answer)} units.`,
      answer,
      errors: [
        err(rest, 'Left out the new quarter.', 'A rolling budget always covers four quarters.', true),
        err(b[1] + b[2] + b[3] + fresh, 'Kept the old figures for the three quarters.', `They are ${change > 0 ? 'raised' : 'lowered'} by ${Math.abs(change)}%.`),
        err(rest + actual + fresh, 'Kept the quarter that has ended.', 'It drops out when a new one is added.'),
        err(rest + (b[0] * (100 + growth)) / 100, 'Planned the new quarter from the old budget.', 'It is based on the actual sales.'),
      ],
    };
  },
  check: (q) => {
    const [change = NaN, growth = NaN] = percents(q);
    const factor = 1 + (/are therefore raised/.test(q.prompt.text) ? change : -change) / 100;
    return Math.round((sum(['Second', 'Third', 'Fourth'].map((x) => val(q, x))) * factor + grab(q, /quarter ([\d,]+) were sold/) * (1 + growth / 100)) * 1e6) / 1e6;
  },
});

export const figureTemplates: Template<McqQuestion>[] = [
  flexed, area, activity, byActivity, byCosts, step, campaign, ingredient, overtime, plant, stock, rolling, payStep, chain, plan, cash, surplus, teams,
].map(twoMarks);
