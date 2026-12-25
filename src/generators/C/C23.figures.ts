/**
 * C23 figure templates: P/V ratio, break-even point, target profit, margin of safety, figures of two
 * periods, readings from charts, several products, and changes in price, cost or volume. Each `check`
 * works the figure again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import { pvFromPeriods, pvRatio, salesFor, unitsFor } from '@/engine/costing/marginal';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, money, percents, pickFirm, pickProduct, rupees, sum, val } from './costing.shared';
import { twoMarks } from './C22.shared';

const SAME = 'Price, variable cost per unit and total fixed cost do not change.';
const RATIOS = [20, 24, 25, 30, 32, 35, 36, 40, 45] as const;
const pct = (n: number) => `${isWhole(n) ? n : toDecimals(n, 2)}%`;
const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);

// ---------------------------------------------------------------- P/V ratio

const ratioPerUnit = figureTemplate({
  id: 'C23.pv-ratio-per-unit',
  conceptId: 'c1',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const price = rng.step(200, 800, 20);
    const commission = rng.pick([5, 10]);
    const [material, wages] = [Math.round(price * (0.22 + 0.12 * rng.next())), Math.round(price * (0.1 + 0.08 * rng.next()))];
    const fixed = Math.round(price * (0.1 + 0.08 * rng.next()));
    const fee = (price * commission) / 100;
    const variable = material + wages + fee;
    const answer = pvRatio(price, variable);
    return {
      text: `${f} sells ${p.many} at ${rupees(price)} each and pays its agents ${commission}% of the price as commission. Its other costs are below. What is the P/V ratio?`,
      tables: [money([['Direct material', material], ['Direct wages', wages], ['Fixed overhead at present output', fixed]], ['Cost per unit', 'Amount'])],
      hints: ['Is the commission fixed or variable?'],
      working: [
        { title: 'Variable cost', text: `${rupees(material)} + ${rupees(wages)} + ${rupees(fee)} commission = ${rupees(variable)}` },
        { title: 'P/V ratio', text: `(${rupees(price)} − ${rupees(variable)}) ÷ ${rupees(price)} × 100 = ${toDecimals(answer, 2)}%` },
      ],
      explanation: `Contribution of ${rupees(price - variable)} on a price of ${rupees(price)} is ${toDecimals(answer, 2)}%.`,
      answer,
      errors: [
        err(pvRatio(price, variable - fee), 'Left out the commission.', 'It moves with sales, so it is a variable cost.', true),
        err(pvRatio(price, variable + fixed), 'Deducted the fixed overhead as well.', 'That gives profit on sales. The P/V ratio uses contribution.'),
        err(((price - variable) / variable) * 100, 'Divided contribution by variable cost.', 'The ratio is contribution to sales.'),
        err((variable / price) * 100, 'Gave the share of variable cost in sales.', 'The P/V ratio is the rest of the 100%.'),
      ],
    };
  },
  check: (q) => {
    const price = amounts(q)[0] ?? NaN;
    return 100 - (percents(q)[0] ?? NaN) - ((val(q, 'Direct material') + val(q, 'Direct wages')) / price) * 100;
  },
});

const priceToHold = figureTemplate({
  id: 'C23.price-to-hold-the-ratio',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const ratio = rng.pick([20, 25, 30, 40]);
    const price = rng.step(200, 900, 20);
    const variable = (price * (100 - ratio)) / 100;
    const rise = rng.int(4, 60);
    const answer = ((variable + rise) * 100) / (100 - ratio);
    if (!whole(variable, answer) || rise > variable * 0.2) return null;
    return {
      text: `${f} sells ${p.many} at ${rupees(price)} each. The variable cost is ${rupees(variable)} and is about to rise by ${rupees(rise)}. What price keeps the P/V ratio as it is?`,
      hints: ['Find the present ratio. What share of the new price may variable cost be?'],
      working: [
        { title: 'Present ratio', text: `(${rupees(price)} − ${rupees(variable)}) ÷ ${rupees(price)} = ${ratio}%, so variable cost is ${100 - ratio}% of price` },
        { title: 'New price', text: `${rupees(variable + rise)} ÷ ${100 - ratio}% = ${rupees(answer)}` },
      ],
      explanation: `The new variable cost of ${rupees(variable + rise)} must again be ${100 - ratio}% of the price, so the price is ${rupees(answer)}.`,
      answer,
      errors: [
        err(price + rise, 'Added the rise in cost to the price.', 'That keeps the contribution per unit, but the ratio falls because the price is higher.', true),
        err((variable + rise) * (1 + ratio / 100), 'Added the P/V ratio to the cost.', 'The ratio is a percentage of price, not of cost.'),
        err(price + (rise * 100) / ratio, 'Divided the rise by the P/V ratio.', 'The rise in variable cost is spread over the variable cost share of the price.'),
        err(price + 2 * rise, 'Passed on the rise twice.', 'Work from the share that variable cost has in the price.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, rise = NaN] = amounts(q);
    return price * (1 + rise / variable);
  },
});

// ---------------------------------------------------------------- break-even point

const breakEvenUnits = figureTemplate({
  id: 'C23.break-even-units',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const [variable, selling, each] = [rng.int(60, 240), rng.int(8, 30), rng.int(30, 110)];
    const answer = rng.step(1200, 6000, 100);
    const fixed = answer * each;
    const office = 1000 * rng.int(Math.ceil(fixed / 6000), Math.floor(fixed / 2500));
    const units = answer + rng.step(600, 3000, 200);
    return {
      text: `${f} makes and sells ${count(units)} ${p.many} a year. How many must it sell to break even?`,
      tables: [table(['Particulars', 'Amount'], [
        ['Selling price', `${rupees(variable + selling + each)} a unit`],
        ['Variable production cost', `${rupees(variable)} a unit`],
        ['Variable selling cost', `${rupees(selling)} a unit`],
        ['Fixed production overhead', `${rupees(fixed - office)} a year`],
        ['Fixed office and selling cost', `${rupees(office)} a year`],
      ])],
      hints: ['Which costs must the contribution of all units cover?'],
      working: [
        { title: 'Contribution per unit', text: `${rupees(variable + selling + each)} − ${rupees(variable)} − ${rupees(selling)} = ${rupees(each)}` },
        { title: 'Break-even point', text: `(${rupees(fixed - office)} + ${rupees(office)}) ÷ ${rupees(each)} = ${count(answer)}` },
      ],
      explanation: `All fixed cost, ${rupees(fixed)}, is met when ${count(answer)} units have contributed ${rupees(each)} each.`,
      answer,
      errors: [
        err((fixed - office) / each, 'Left out the fixed office and selling cost.', 'Every fixed cost must be met before there is a profit.', true),
        err(fixed / (each + selling), 'Left out the variable selling cost.', 'It arises on each unit sold, so it lowers contribution.'),
        err(units - answer, 'Gave the margin of safety.', 'That is the sales beyond the break-even point.'),
        err(fixed / (each - selling), 'Deducted the variable selling cost twice.', 'One deduction is enough to reach contribution.'),
        err(((variable + selling) * units + fixed) / (variable + selling + each), 'Divided the total cost of the present output by the price.', 'Variable cost falls when fewer units are sold. Only fixed cost must be covered by contribution.'),
      ],
    };
  },
  check: (q) => {
    const c = val(q, 'Selling price') - val(q, 'Variable production cost') - val(q, 'Variable selling cost');
    return (val(q, 'Fixed production overhead') + val(q, 'Fixed office and selling cost')) / c;
  },
});

const breakEvenSales = figureTemplate({
  id: 'C23.break-even-sales',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const sales = rng.step(800_000, 3_000_000, 50_000);
    const ratio = rng.pick(RATIOS);
    const share = rng.pick([40, 50, 60]);
    const semi = rng.step(40_000, 120_000, 10_000);
    const [semiFixed, semiVariable] = [(semi * share) / 100, (semi * (100 - share)) / 100];
    const variable = (sales * (100 - ratio)) / 100 - semiVariable;
    const answer = rng.step(Math.ceil((sales * 0.45) / 10_000) * 10_000, Math.floor((sales * 0.85) / 10_000) * 10_000, 10_000);
    const fixed = (answer * ratio) / 100 - semiFixed;
    if (!whole(variable, fixed, answer) || fixed < 30_000) return null;
    const c = (sales * ratio) / 100;
    return {
      text: `The results of ${f} for the year are below. ${share}% of the semi-variable cost is fixed. At what sales value does the firm break even?`,
      tables: [money([['Sales', sales], ['Variable cost', variable], ['Semi-variable cost', semi], ['Fixed cost', fixed]])],
      hints: ['Split the semi-variable cost first.', 'Then find the P/V ratio.'],
      working: [
        { title: 'Split', text: `Semi-variable cost: fixed ${rupees(semiFixed)}, variable ${rupees(semiVariable)}` },
        { title: 'P/V ratio', text: `(${rupees(sales)} − ${rupees(variable)} − ${rupees(semiVariable)}) ÷ ${rupees(sales)} = ${ratio}%` },
        { title: 'Break-even sales', text: `(${rupees(fixed)} + ${rupees(semiFixed)}) ÷ ${ratio}% = ${rupees(answer)}` },
      ],
      explanation: `Fixed cost of ${rupees(fixed + semiFixed)} at a P/V ratio of ${ratio}% needs sales of ${rupees(answer)}.`,
      answer,
      errors: [
        err((fixed * sales) / (sales - variable - semi), 'Treated the semi-variable cost as wholly variable.', `${share}% of it is fixed and belongs with the fixed cost.`, true),
        err(((fixed + semi) * sales) / (sales - variable), 'Treated the semi-variable cost as wholly fixed.', 'Its variable part lowers the P/V ratio.'),
        err((fixed * sales) / c, 'Left the fixed part of the semi-variable cost out of fixed cost.', 'It must be covered too.'),
        err(sales - answer, 'Gave the margin of safety.', 'That is what is left of sales after the break-even point.'),
        err(((fixed + semiFixed) * 100) / (100 - ratio), 'Divided by the variable cost ratio.', 'Fixed cost is met by contribution, so divide by the P/V ratio.'),
      ],
    };
  },
  check: (q) => {
    const s = (percents(q)[0] ?? NaN) / 100;
    const semi = val(q, 'Semi-variable cost');
    const profit = val(q, 'Sales') - val(q, 'Variable cost') - semi - val(q, 'Fixed cost');
    const fixed = val(q, 'Fixed cost') + s * semi;
    return (val(q, 'Sales') * fixed) / (fixed + profit);
  },
});

// ---------------------------------------------------------------- target profit

const unitsForProfit = figureTemplate({
  id: 'C23.units-for-a-profit',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const ratio = rng.pick([20, 25, 30, 40]);
    const price = rng.step(100, 600, 20);
    const each = (price * ratio) / 100;
    const fixed = rng.step(60_000, 240_000, 5000);
    const profit = rng.step(30_000, 150_000, 5000);
    const answer = unitsFor(fixed, each, profit);
    if (!whole(each, answer)) return null;
    return {
      text: `${f} sells ${p.many} at ${rupees(price)} each with a P/V ratio of ${ratio}%. Its fixed cost is ${rupees(fixed)} a month. How many must it sell in a month for a profit of ${rupees(profit)}?`,
      hints: ['What must the contribution cover, besides the profit wanted?'],
      working: [
        { title: 'Contribution per unit', text: `${rupees(price)} × ${ratio}% = ${rupees(each)}` },
        { title: 'Units', text: `(${rupees(fixed)} + ${rupees(profit)}) ÷ ${rupees(each)} = ${count(answer)}` },
      ],
      explanation: `Contribution must reach ${rupees(fixed + profit)}, which takes ${count(answer)} units at ${rupees(each)} each.`,
      answer,
      errors: [
        err(fixed / each, 'Found the break-even units.', 'At that point there is no profit at all.', true),
        err((fixed + profit) / (price - each), 'Divided by the variable cost per unit.', 'Each unit gives its contribution towards fixed cost and profit.'),
        err(unitsFor(fixed, each) + profit / (price - each), 'Divided the profit wanted by the variable cost per unit.', 'Beyond break-even, each unit adds its whole contribution to profit.'),
        err(profit / each, 'Left out the fixed cost.', 'It must be covered before any unit earns a profit.'),
        err((fixed + 2 * profit) / each, 'Added the profit twice.', 'Contribution = fixed cost + profit, once each.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, fixed = NaN, profit = NaN] = amounts(q);
    const c = price * (percents(q)[0] ?? NaN);
    return (100 * fixed) / c + (100 * profit) / c;
  },
});

const salesAfterTax = figureTemplate({
  id: 'C23.sales-for-a-profit-after-tax',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [ratio, tax] = [rng.pick(RATIOS), rng.pick([20, 25, 30, 40])];
    const before = rng.step(100_000, 500_000, 10_000);
    const fixed = rng.step(150_000, 600_000, 10_000);
    const after = (before * (100 - tax)) / 100;
    const answer = salesFor(fixed, ratio, before);
    if (!whole(after, answer)) return null;
    return {
      text: `${f} has a P/V ratio of ${ratio}% and fixed cost of ${rupees(fixed)} a year. Tax is ${tax}% of profit. What sales does it need for a profit of ${rupees(after)} after tax?`,
      hints: ['How much profit before tax leaves that sum?'],
      working: [
        { title: 'Profit before tax', text: `${rupees(after)} ÷ ${100 - tax}% = ${rupees(before)}` },
        { title: 'Contribution needed', text: `${rupees(fixed)} + ${rupees(before)} = ${rupees(fixed + before)}` },
        { title: 'Sales', text: `${rupees(fixed + before)} ÷ ${ratio}% = ${rupees(answer)}` },
      ],
      explanation: `Tax is taken from profit, so ${rupees(before)} is needed before tax. With fixed cost that calls for sales of ${rupees(answer)}.`,
      answer,
      errors: [
        err(salesFor(fixed, ratio, after), 'Used the profit after tax as it stands.', 'Contribution must cover the tax as well.', true),
        err(((fixed + after) * 10_000) / ((100 - tax) * ratio), 'Raised the fixed cost for tax as well.', 'Tax falls on profit only, not on the fixed cost.'),
        err(salesFor(fixed, ratio, (after * (100 + tax)) / 100), 'Added the tax rate to the profit after tax.', `The profit after tax is ${100 - tax}% of the profit before tax, so divide by ${100 - tax}%.`),
        err(((fixed + before) * 100) / (100 - ratio), 'Divided by the variable cost ratio.', 'Contribution is the P/V ratio times sales.'),
      ],
    };
  },
  check: (q) => {
    const [ratio = NaN, tax = NaN] = percents(q);
    const [fixed = NaN, after = NaN] = amounts(q);
    return (fixed + after + (after * tax) / (100 - tax)) / (ratio / 100);
  },
});

const profitOnSales = figureTemplate({
  id: 'C23.profit-as-a-share-of-sales',
  conceptId: 'c3',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const price = rng.step(100, 600, 20);
    const share = rng.pick([5, 10, 15, 20]);
    const variable = 5 * rng.int(Math.ceil(price * 0.09), Math.floor(price * 0.14));
    const each = price - variable;
    const left = each - (price * share) / 100;
    if (!whole(left) || left < 0.05 * price) return null;
    const answer = rng.step(1000, 6000, 100);
    const fixed = answer * left;
    return {
      text: `${f} sells ${p.many} at ${rupees(price)} each. The variable cost is ${rupees(variable)} a unit and fixed cost is ${rupees(fixed)} a year. How many must it sell in a year for the profit to be ${share}% of sales?`,
      hints: ['How much of each unit’s contribution must be kept as profit?'],
      working: [
        { title: 'Contribution per unit', text: `${rupees(price)} − ${rupees(variable)} = ${rupees(each)}` },
        { title: 'Kept as profit', text: `${share}% of ${rupees(price)} = ${rupees((price * share) / 100)}, so ${rupees(left)} a unit is left for fixed cost` },
        { title: 'Units', text: `${rupees(fixed)} ÷ ${rupees(left)} = ${count(answer)}` },
      ],
      explanation: `Each unit keeps ${rupees((price * share) / 100)} as profit and gives ${rupees(left)} to fixed cost, so ${count(answer)} units are needed.`,
      answer,
      errors: [
        err(fixed / each, 'Found the break-even units.', 'No profit is earned there.', true),
        err((fixed * (100 + share)) / (100 * each), 'Added the percentage to the fixed cost.', 'The profit wanted grows with sales, so it must come out of each unit’s price.'),
        err((fixed * (100 + share)) / (100 * left), 'Took the profit from each unit and raised the fixed cost too.', 'Allowing for the profit once is enough.'),
        err(answer + fixed / each, 'Added the break-even units to the answer.', 'The units found already cover the fixed cost.'),
        err((fixed * 100) / (100 * each - share * each), 'Took the percentage on contribution.', 'The profit is a share of sales, so it is worked on the price.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, fixed = NaN] = amounts(q);
    return (100 * fixed) / (100 * (price - variable) - (percents(q)[0] ?? NaN) * price);
  },
});

// ---------------------------------------------------------------- margin of safety

const safetyAmount = figureTemplate({
  id: 'C23.margin-of-safety-amount',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const sales = rng.step(500_000, 2_500_000, 50_000);
    const ratio = rng.pick(RATIOS);
    const answer = rng.step(Math.ceil((sales * 0.2) / 10_000) * 10_000, Math.floor((sales * 0.7) / 10_000) * 10_000, 10_000);
    const [contribution, profit] = [(sales * ratio) / 100, (answer * ratio) / 100];
    const fixed = contribution - profit;
    if (!whole(contribution, profit, fixed)) return null;
    return {
      text: `${f} had sales of ${rupees(sales)}, variable cost of ${rupees(sales - contribution)} and fixed cost of ${rupees(fixed)} last year. What was its margin of safety?`,
      hints: ['By how much could sales fall before the profit is gone?'],
      working: [
        { title: 'P/V ratio', text: `${rupees(contribution)} ÷ ${rupees(sales)} = ${ratio}%` },
        { title: 'Profit', text: `${rupees(contribution)} − ${rupees(fixed)} = ${rupees(profit)}` },
        { title: 'Margin of safety', text: `${rupees(profit)} ÷ ${ratio}% = ${rupees(answer)}` },
      ],
      explanation: `Sales could fall by ${rupees(answer)}, to the break-even point of ${rupees(sales - answer)}, before the profit is gone.`,
      answer,
      errors: [
        err(sales - answer, 'Gave the break-even sales.', 'The margin of safety is how far actual sales are above that point.', true),
        err((profit * 100) / (100 - ratio), 'Divided the profit by the variable cost ratio.', 'Beyond break-even, profit is the P/V ratio times sales.'),
        err(sales - fixed, 'Deducted the fixed cost from sales.', 'Fixed cost is not the break-even sales. Divide it by the P/V ratio first.'),
        err(contribution, 'Gave the contribution.', 'Contribution covers fixed cost as well as profit.'),
      ],
    };
  },
  check: (q) => {
    const [sales = NaN, variable = NaN, fixed = NaN] = amounts(q);
    return sales - (fixed * sales) / (sales - variable);
  },
});

const fixedFromSafety = figureTemplate({
  id: 'C23.fixed-cost-from-margin-of-safety',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const sales = rng.step(600_000, 3_000_000, 50_000);
    const [ratio, margin] = [rng.pick(RATIOS), rng.pick([20, 25, 30, 40, 60, 65])];
    const answer = (sales * (100 - margin) * ratio) / 10_000;
    if (!whole(answer)) return null;
    return {
      text: `${f} has yearly sales of ${rupees(sales)}. Its margin of safety is ${margin}% of sales and its P/V ratio is ${ratio}%. What is its fixed cost for the year?`,
      hints: ['What percentage of sales is the break-even point?', 'What is the contribution at that point equal to?'],
      working: [
        { title: 'Break-even sales', text: `${rupees(sales)} × ${100 - margin}% = ${rupees((sales * (100 - margin)) / 100)}` },
        { title: 'Fixed cost', text: `${rupees((sales * (100 - margin)) / 100)} × ${ratio}% = ${rupees(answer)}` },
      ],
      explanation: `At break-even, contribution equals fixed cost: ${ratio}% of ${rupees((sales * (100 - margin)) / 100)} is ${rupees(answer)}.`,
      answer,
      errors: [
        err((sales * margin * ratio) / 10_000, 'Took the P/V ratio on the margin of safety.', 'That gives the profit. Fixed cost is the contribution at the break-even point.', true),
        err((sales * ratio) / 100, 'Gave the whole contribution.', 'It holds the profit as well as the fixed cost.'),
        err((sales * (100 - margin) * (100 - ratio)) / 10_000, 'Used the variable cost ratio on the break-even sales.', 'That gives the variable cost at break-even.'),
        err((sales * margin * (100 - ratio)) / 10_000, 'Used both percentages the wrong way round.', 'Take the break-even share of sales, then the P/V ratio.'),
      ],
    };
  },
  check: (q) => {
    const [margin = NaN, ratio = NaN] = percents(q);
    const contribution = ((amounts(q)[0] ?? NaN) * ratio) / 100;
    return contribution - (contribution * margin) / 100;
  },
});

const widerSafety = figureTemplate({
  id: 'C23.sales-for-a-wider-margin',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const now = rng.pick([10, 15, 20, 25, 28]);
    const goal = rng.pick([35, 37.5, 40, 50]);
    const even = rng.step(300_000, 1_800_000, 15_000);
    const [sales, answer] = [(even * 100) / (100 - now), (even * 100) / (100 - goal)];
    if (!whole(sales, answer) || sales % 100 !== 0) return null;
    return {
      text: `${f} has sales of ${rupees(sales)} and a margin of safety of ${now}% of sales. What sales would raise the margin of safety to ${goal}% of sales?`,
      conventions: [SAME],
      hints: ['Which figure stays the same when sales rise?'],
      working: [
        { title: 'Break-even sales', text: `${rupees(sales)} × ${100 - now}% = ${rupees(even)}` },
        { title: 'New sales', text: `${rupees(even)} ÷ ${100 - goal}% = ${rupees(answer)}` },
      ],
      explanation: `The break-even point stays at ${rupees(even)}, and it must be ${100 - goal}% of the new sales, ${rupees(answer)}.`,
      answer,
      errors: [
        err((sales * (100 + goal - now)) / 100, 'Raised sales by the change in the percentage.', 'The margin is a percentage of the new sales, not of the old.', true),
        err((even * (100 + goal)) / 100, 'Added the new percentage to the break-even sales.', 'The margin is measured on sales, not on the break-even point.'),
        err((sales * 100) / (100 - goal), 'Took the present sales as the break-even point.', `Break-even sales are ${100 - now}% of the present sales.`),
        err(sales + (even * goal) / (100 - goal), 'Added the new margin to the present sales.', 'Add it to the break-even sales. The present sales already hold a margin.'),
      ],
    };
  },
  check: (q) => {
    const [now = NaN, goal = NaN] = percents(q);
    return ((amounts(q)[0] ?? NaN) * (100 - now)) / (100 - goal);
  },
});

// ---------------------------------------------------------------- two periods

interface Two { ratio: number; fixed: number; sales: [number, number]; profit: [number, number] }
/** Sales and profits of two periods on one line; `loss` makes the first period a loss. */
function drawTwo(rng: Rng, loss: boolean): Two | null {
  const ratio = rng.pick(RATIOS);
  const even = rng.step(300_000, 900_000, 25_000);
  const s1 = loss ? even - rng.step(50_000, 200_000, 25_000) : even + rng.step(50_000, 300_000, 25_000);
  const s2 = Math.max(even, s1) + rng.step(100_000, 500_000, 25_000);
  const p = (s: number) => ((s - even) * ratio) / 100;
  const fixed = (even * ratio) / 100;
  return whole(Math.abs(p(s1)), p(s2), fixed) ? { ratio, fixed, sales: [s1, s2], profit: [p(s1), p(s2)] } : null;
}
const PV_STEP = (d: Two) => `Change in profit ${rupees(d.profit[1] - d.profit[0])} ÷ change in sales ${rupees(d.sales[1] - d.sales[0])} = ${d.ratio}%`;

const fixedFromTwo = figureTemplate({
  id: 'C23.fixed-cost-from-two-years',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, d] = [pickFirm(rng), drawTwo(rng, false)];
    if (d === null) return null;
    const c = (d.sales[1] * d.ratio) / 100;
    return {
      text: `${f} gives these figures for two years. What is its fixed cost for a year?`,
      tables: [table(['Particulars', '2024-25', '2025-26'], [['Sales', rupees(d.sales[0]), rupees(d.sales[1])], ['Profit', rupees(d.profit[0]), rupees(d.profit[1])]])],
      conventions: [SAME],
      hints: ['Only contribution changed between the years.', 'Which ratio does that give?'],
      working: [
        { title: 'P/V ratio', text: PV_STEP(d) },
        { title: 'Contribution of 2025-26', text: `${rupees(d.sales[1])} × ${d.ratio}% = ${rupees(c)}` },
        { title: 'Fixed cost', text: `${rupees(c)} − ${rupees(d.profit[1])} = ${rupees(d.fixed)}` },
      ],
      explanation: `Contribution of ${rupees(c)} less profit of ${rupees(d.profit[1])} leaves the fixed cost, ${rupees(d.fixed)}. The other year gives the same.`,
      answer: d.fixed,
      errors: [
        err(c, 'Stopped at the contribution of the second year.', 'Take off the profit to reach the fixed cost.', true),
        err((d.sales[0] * d.ratio) / 100, 'Gave the contribution of the first year.', 'It covers fixed cost and that year’s profit.'),
        err((d.sales[0] * d.ratio) / 100 - d.profit[1], 'Mixed the sales of one year with the profit of the other.', 'Take both figures from the same year.'),
        err(d.profit[1] - d.profit[0], 'Took the change in profit as the fixed cost.', 'That change is the extra contribution.'),
        err(c + d.profit[1], 'Added the profit to the contribution.', 'Fixed cost is contribution less profit.'),
      ],
    };
  },
  check: (q) => {
    const [s1, s2, p1, p2] = [val(q, 'Sales', 1), val(q, 'Sales', 2), val(q, 'Profit', 1), val(q, 'Profit', 2)];
    return (s1 * (p2 - p1)) / (s2 - s1) - p1;
  },
});

const evenFromTwo = figureTemplate({
  id: 'C23.break-even-from-two-years',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, d] = [pickFirm(rng), drawTwo(rng, false)];
    if (d === null) return null;
    const cost = [d.sales[0] - d.profit[0], d.sales[1] - d.profit[1]] as const;
    const answer = (d.fixed * 100) / d.ratio;
    return {
      text: `${f} gives its sales and total cost for two years. At what sales value does it break even?`,
      tables: [table(['Particulars', '2024-25', '2025-26'], [['Sales', rupees(d.sales[0]), rupees(d.sales[1])], ['Total cost', rupees(cost[0]), rupees(cost[1])]])],
      conventions: [SAME],
      hints: ['How much of each extra rupee of sales went into cost?'],
      working: [
        { title: 'Profits', text: `${rupees(d.profit[0])} and ${rupees(d.profit[1])}` },
        { title: 'P/V ratio', text: PV_STEP(d) },
        { title: 'Fixed cost', text: `${rupees(d.sales[0])} × ${d.ratio}% − ${rupees(d.profit[0])} = ${rupees(d.fixed)}` },
        { title: 'Break-even sales', text: `${rupees(d.fixed)} ÷ ${d.ratio}% = ${rupees(answer)}` },
      ],
      explanation: `Fixed cost of ${rupees(d.fixed)} at a P/V ratio of ${d.ratio}% gives ${rupees(answer)}.`,
      answer,
      errors: [
        err((d.fixed * 100) / (100 - d.ratio), 'Divided the fixed cost by change in cost over change in sales.', 'That is the variable cost ratio. The rest of the 100% is the P/V ratio.', true),
        err(d.sales[1] - answer, 'Gave the margin of safety of the second year.', 'The question asks for the point where the margin begins.'),
        err(d.sales[0] - answer, 'Gave the margin of safety of the first year.', 'The question asks for the point where the margin begins.'),
        err(d.sales[0] - d.profit[0], 'Took the total cost of the first year.', 'At break-even, sales equal the total cost at that point, and it is less than the cost of a year with more sales.'),
        err(d.sales[1] - d.profit[1], 'Took the total cost of the second year.', 'At lower sales the variable cost is lower too.'),
      ],
    };
  },
  check: (q) => {
    const [s1, s2, c1, c2] = [val(q, 'Sales', 1), val(q, 'Sales', 2), val(q, 'Total cost', 1), val(q, 'Total cost', 2)];
    const v = (c2 - c1) / (s2 - s1);
    return (c1 - v * s1) / (1 - v);
  },
});

const thirdPeriod = figureTemplate({
  id: 'C23.profit-of-a-third-period',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, d] = [pickFirm(rng), drawTwo(rng, true)];
    if (d === null) return null;
    const next = d.sales[1] + rng.pick([-1, 1, 1]) * rng.step(50_000, 200_000, 25_000);
    const ratio = pvFromPeriods({ sales: d.sales[0], profit: d.profit[0] }, { sales: d.sales[1], profit: d.profit[1] });
    const answer = (next * ratio) / 100 - d.fixed;
    if (!whole(answer) || answer < 8000) return null;
    const loss = -d.profit[0];
    const wrongRatio = (d.profit[1] - loss) / (d.sales[1] - d.sales[0]);
    return {
      text: `${f} made a loss of ${rupees(loss)} on sales of ${rupees(d.sales[0])} in the first half of the year, and a profit of ${rupees(d.profit[1])} on sales of ${rupees(d.sales[1])} in the second. What profit should it expect in a half-year with sales of ${rupees(next)}?`,
      conventions: [SAME.replace('total fixed cost', 'fixed cost of a half-year')],
      hints: ['How much did the result improve from the first half to the second?'],
      working: [
        { title: 'Change in result', text: `From a loss of ${rupees(loss)} to a profit of ${rupees(d.profit[1])}: ${rupees(d.profit[1] + loss)}` },
        { title: 'P/V ratio', text: `${rupees(d.profit[1] + loss)} ÷ ${rupees(d.sales[1] - d.sales[0])} = ${d.ratio}%` },
        { title: 'Fixed cost', text: `${rupees(d.sales[1])} × ${d.ratio}% − ${rupees(d.profit[1])} = ${rupees(d.fixed)}` },
        { title: 'Expected profit', text: `${rupees(next)} × ${d.ratio}% − ${rupees(d.fixed)} = ${rupees(answer)}` },
      ],
      explanation: `A loss turned into a profit is a change of both sums together. The P/V ratio is ${d.ratio}% and the profit ${rupees(answer)}.`,
      answer,
      errors: [
        err(d.profit[1] + (next - d.sales[1]) * wrongRatio, 'Deducted the loss from the profit when finding the change.', 'Moving from a loss to a profit is a change of the two added together.', true),
        err((d.profit[1] * next) / d.sales[1], 'Took profit in proportion to sales.', 'Fixed cost does not move with sales, so profit changes faster than sales.'),
        err(d.profit[1] + (d.sales[1] - next) * (d.ratio / 100), 'Moved the profit in the wrong direction.', 'Higher sales bring more profit, and lower sales bring less.'),
        err((next * d.ratio) / 100 - d.fixed - loss, 'Took off the loss of the first half as well.', 'Each half-year stands by itself. The loss is not a cost of the next one.'),
        err((next * d.ratio) / 100 - d.fixed + loss, 'Added the loss of the first half.', 'Each half-year stands by itself.'),
      ],
    };
  },
  check: (q) => {
    const [loss = NaN, s1 = NaN, p = NaN, s2 = NaN, s3 = NaN] = amounts(q);
    return -loss + ((p + loss) * (s3 - s1)) / (s2 - s1);
  },
});

// ---------------------------------------------------------------- charts read in figures

const pvChart = figureTemplate({
  id: 'C23.reading-a-pv-chart',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const sales = rng.step(500_000, 2_000_000, 50_000);
    const ratio = rng.pick(RATIOS);
    const answer = rng.step(Math.ceil((sales * 0.3) / 10_000) * 10_000, Math.floor((sales * 0.8) / 10_000) * 10_000, 10_000);
    const [fixed, profit] = [(answer * ratio) / 100, ((sales - answer) * ratio) / 100];
    if (!whole(fixed, profit)) return null;
    return {
      text: `On the P/V chart of ${f}, sales are on the horizontal axis. The profit line starts ${rupees(fixed)} below it at zero sales and stands ${rupees(profit)} above it at sales of ${rupees(sales)}. At what sales does the line cross the axis?`,
      hints: ['What does the starting point below the axis stand for?', 'How far does the line rise for each rupee of sales?'],
      working: [
        { title: 'Fixed cost', text: `The loss at zero sales: ${rupees(fixed)}` },
        { title: 'P/V ratio', text: `The line rises ${rupees(fixed + profit)} over ${rupees(sales)} of sales: ${ratio}%` },
        { title: 'Crossing point', text: `${rupees(fixed)} ÷ ${ratio}% = ${rupees(answer)}` },
      ],
      explanation: `The line crosses the axis at the break-even sales, ${rupees(answer)}.`,
      answer,
      errors: [
        err(sales - answer, 'Measured from the crossing point to the present sales.', 'That distance is the margin of safety.', true),
        err((fixed * sales) / (sales - fixed), 'Took sales less fixed cost as the rise of the line.', 'The line rises by contribution, which is fixed cost plus profit.'),
        err((sales * ratio) / 100, 'Gave the whole rise of the line.', 'That is the contribution at the present sales.'),
        err((fixed * 100) / (100 - ratio), 'Divided by the variable cost ratio.', 'The line rises by the P/V ratio on each rupee of sales.'),
      ],
    };
  },
  check: (q) => {
    const [fixed = NaN, profit = NaN, sales = NaN] = amounts(q);
    return sales - (profit * sales) / (fixed + profit);
  },
});

const beChart = figureTemplate({
  id: 'C23.reading-a-break-even-chart',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [variable, each] = [rng.int(40, 160), rng.int(20, 90)];
    const answer = rng.step(1000, 5000, 100);
    const units = answer + rng.step(500, 4000, 500);
    const fixed = answer * each;
    const [cost, sales] = [fixed + units * variable, units * (variable + each)];
    return {
      text: `On the break-even chart of ${f}, the total cost line starts at ${rupees(fixed)} when output is nil and stands at ${rupees(cost)} at ${count(units)} units. The sales line starts at zero and stands at ${rupees(sales)} at the same ${count(units)} units. At how many units do the two lines cross?`,
      conventions: ['All units made are sold, and both lines are straight.'],
      hints: ['How much does each line rise for one unit?'],
      working: [
        { title: 'Variable cost per unit', text: `(${rupees(cost)} − ${rupees(fixed)}) ÷ ${count(units)} = ${rupees(variable)}` },
        { title: 'Price', text: `${rupees(sales)} ÷ ${count(units)} = ${rupees(variable + each)}` },
        { title: 'Crossing point', text: `${rupees(fixed)} ÷ (${rupees(variable + each)} − ${rupees(variable)}) = ${count(answer)}` },
      ],
      explanation: `The sales line gains ${rupees(each)} on the cost line with each unit, so it makes up the ${rupees(fixed)} in ${count(answer)} units.`,
      answer,
      errors: [
        err(cost / (variable + each), 'Divided the total cost at the higher output by the price.', 'Total cost is lower at the crossing point, because variable cost is lower there.', true),
        err(cost / variable, 'Divided the total cost by the variable cost per unit.', 'Total cost holds the fixed cost too, and the lines cross where sales equal total cost.'),
        err(fixed / variable, 'Divided the fixed cost by the variable cost per unit.', 'The gap closes by price less variable cost.'),
        err(units - answer, 'Measured the distance from the crossing point to the output given.', 'That is the margin of safety in units.'),
        err(fixed / (variable + each), 'Divided the fixed cost by the price.', 'The cost line rises too, so the gap closes by contribution only.'),
      ],
    };
  },
  check: (q) => {
    const [fixed = NaN, cost = NaN, sales = NaN] = amounts(q);
    const units = grab(q, /at ([\d,]+) units\./);
    return units - (units * (sales - cost)) / (sales - cost + fixed);
  },
});

// ---------------------------------------------------------------- several products

const NAMES = [['Asha', 'Usha', 'Nisha'], ['Alpha', 'Beta', 'Gamma'], ['Red', 'Blue', 'Green'], ['Small', 'Medium', 'Large']] as const;

const composite = figureTemplate({
  id: 'C23.composite-break-even',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, names] = [pickFirm(rng), rng.pick(NAMES)];
    const sales = [0, 1, 2].map(() => rng.step(100_000, 600_000, 50_000));
    const ratios = rng.shuffle([15, 20, 25, 30, 35, 40, 45, 50]).slice(0, 3);
    const total = sum(sales);
    const contribution = sum(sales.map((s, i) => (s * (ratios[i] as number)) / 100));
    const ratio = (contribution / total) * 100;
    if (!isWhole(ratio * 2)) return null;
    const answer = rng.step(Math.ceil((total * 0.45) / 10_000) * 10_000, Math.floor((total * 0.85) / 10_000) * 10_000, 10_000);
    const fixed = (answer * ratio) / 100;
    const simple = sum(ratios) / 3;
    if (!whole(fixed) || Math.abs(simple - ratio) < 1) return null;
    return {
      text: `${f} sells three products. Its fixed cost for the year is ${rupees(fixed)}. What total sales does it need to break even?`,
      tables: [table(['Product', 'Sales', 'P/V ratio'], names.map((n, i) => [n, rupees(sales[i] as number), pct(ratios[i] as number)]))],
      conventions: ['The share of each product in total sales stays the same.'],
      hints: ['Find the contribution of each product first.'],
      working: [
        { title: 'Contribution', text: `${sales.map((s, i) => rupees((s * (ratios[i] as number)) / 100)).join(' + ')} = ${rupees(contribution)}` },
        { title: 'Combined P/V ratio', text: `${rupees(contribution)} ÷ ${rupees(total)} = ${pct(ratio)}` },
        { title: 'Break-even sales', text: `${rupees(fixed)} ÷ ${pct(ratio)} = ${rupees(answer)}` },
      ],
      explanation: `The ratio of the firm is the average weighted by sales, ${pct(ratio)}, so it breaks even at ${rupees(answer)}.`,
      answer,
      errors: [
        err((fixed * 100) / simple, 'Took the simple average of the three P/V ratios.', 'The products do not have equal sales, so the ratios must be weighted by sales.', true),
        err(total - answer, 'Gave the margin of safety.', 'That is the sales beyond the break-even point.'),
        err((fixed * 100) / (100 - ratio), 'Divided by the variable cost ratio.', 'Fixed cost is met by contribution.'),
        err((fixed * 100) / Math.max(...ratios), 'Used the highest P/V ratio only.', 'All three products are sold in their usual shares.'),
        err((fixed * 100) / Math.min(...ratios), 'Used the lowest P/V ratio only.', 'All three products are sold in their usual shares.'),
      ],
    };
  },
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const s = rows.map((r) => Number((r[1] ?? '').replace(/[₹,\s]/g, '')));
    const v = rows.map((r, i) => (s[i] as number) * (1 - Number((r[2] ?? '').replace('%', '')) / 100));
    return ((amounts(q)[0] ?? NaN) * sum(s)) / (sum(s) - sum(v));
  },
});

const evenSets = figureTemplate({
  id: 'C23.break-even-units-of-a-mix',
  conceptId: 'c7',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [a, b] = rng.pick([[3, 2], [2, 1], [4, 1], [1, 3], [2, 5], [3, 1], [2, 3], [1, 2]] as const);
    const [va, vb, ca, cb] = [rng.int(40, 160), rng.int(40, 160), rng.int(20, 80), rng.int(20, 80)];
    if (Math.abs(ca - cb) < 6) return null;
    const sets = rng.step(300, 1500, 50);
    const set = a * ca + b * cb;
    const fixed = sets * set;
    return {
      text: `${f} sells two products, P and Q, in the ratio ${a}:${b} by units. Fixed cost is ${rupees(fixed)} a month. How many units of P does it sell in a month when it just breaks even?`,
      tables: [table(['Per unit', 'P', 'Q'], [['Selling price', rupees(va + ca), rupees(vb + cb)], ['Variable cost', rupees(va), rupees(vb)]])],
      hints: [`Think of ${a} ${a === 1 ? 'unit' : 'units'} of P and ${b} of Q as one set.`],
      working: [
        { title: 'Contribution per unit', text: `P ${rupees(ca)}, Q ${rupees(cb)}` },
        { title: 'Contribution of a set', text: `${a} × ${rupees(ca)} + ${b} × ${rupees(cb)} = ${rupees(set)}` },
        { title: 'Sets to break even', text: `${rupees(fixed)} ÷ ${rupees(set)} = ${count(sets)}` },
        { title: 'Units of P', text: `${count(sets)} × ${a} = ${count(sets * a)}` },
      ],
      explanation: `${count(sets)} sets cover the fixed cost, and each holds ${a} of P: ${count(sets * a)} units.`,
      answer: sets * a,
      errors: [
        err(sets * b, 'Gave the units of Q.', 'The question asks for P.', true),
        err(sets * (a + b), 'Gave the units of both products together.', 'Take only the share of P.'),
        err(fixed / ca, 'Let P carry the whole fixed cost.', 'Q contributes too, in its share of the mix.'),
        err((fixed * a) / ((a + b) * ((ca + cb) / 2)), 'Took the simple average of the two contributions.', 'The products are not sold in equal numbers, so weight by the mix.'),
        err(sets * a - sets * b, 'Took the difference between the two products.', 'Multiply the sets by the units of P in each.'),
        err(fixed / (2 * ca), 'Shared the fixed cost equally between the products.', 'Fixed cost is met by the sets sold, not by equal shares.'),
      ],
    };
  },
  check: (q) => {
    const [a, b] = [grab(q, /ratio (\d+):/), grab(q, /ratio \d+:(\d+)/)];
    const c = (col: number) => val(q, 'Selling price', col) - val(q, 'Variable cost', col);
    return (amounts(q)[0] ?? NaN) / (c(1) + (b / a) * c(2));
  },
});

const mixShift = figureTemplate({
  id: 'C23.break-even-when-the-mix-changes',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [ra, rb] = [rng.pick([40, 45, 50, 60]), rng.pick([15, 20, 25, 30])];
    const [x, y] = rng.bool() ? [rng.pick([60, 70, 75, 80]), rng.pick([25, 30, 40])] : [rng.pick([25, 30, 40]), rng.pick([60, 70, 75, 80])];
    const mixOf = (share: number) => (share * ra + (100 - share) * rb) / 100;
    const [oldRatio, ratio] = [mixOf(x), mixOf(y)];
    const scale = rng.step(12_000, 50_000, 2000);
    const [before, answer, fixed] = [ratio * scale, oldRatio * scale, (ratio * oldRatio * scale) / 100];
    if (!whole(before, answer, fixed)) return null;
    return {
      text: `${f} sells products A and B with P/V ratios of ${ra}% and ${rb}%. Product A now brings in ${x}% of total sales, and the firm breaks even at ${rupees(before)}. If the share of A changes to ${y}%, at what total sales will it break even?`,
      conventions: ['Prices, variable cost per unit and total fixed cost do not change. Shares are of sales value.'],
      hints: ['What is the P/V ratio of the present mix?', 'That gives the fixed cost.'],
      working: [
        { title: 'Present P/V ratio', text: `${x}% × ${ra}% + ${100 - x}% × ${rb}% = ${pct(oldRatio)}` },
        { title: 'Fixed cost', text: `${rupees(before)} × ${pct(oldRatio)} = ${rupees(fixed)}` },
        { title: 'New P/V ratio', text: `${y}% × ${ra}% + ${100 - y}% × ${rb}% = ${pct(ratio)}` },
        { title: 'New break-even sales', text: `${rupees(fixed)} ÷ ${pct(ratio)} = ${rupees(answer)}` },
      ],
      explanation: `The mix moves the combined ratio from ${pct(oldRatio)} to ${pct(ratio)}, so the break-even point moves to ${rupees(answer)}.`,
      answer,
      errors: [
        err((before * ratio) / oldRatio, 'Multiplied where division was needed.', 'A lower P/V ratio needs more sales to break even, and a higher one needs less.', true),
        err((fixed * 200) / (ra + rb), 'Took the simple average of the two ratios.', 'Weight each ratio by its share of sales.'),
        err(before, 'Left the break-even point as it was.', 'The combined P/V ratio changes with the mix.'),
        err((before * x) / y, 'Changed the sales in proportion to the share of A.', 'Work through the combined P/V ratio.'),
        err((before * (100 - y)) / (100 - x), 'Changed the sales in proportion to the share of B.', 'Work through the combined P/V ratio.'),
      ],
    };
  },
  check: (q) => {
    const [ra = NaN, rb = NaN, x = NaN, y = NaN] = percents(q);
    return ((amounts(q)[0] ?? NaN) * (rb + ((ra - rb) * x) / 100)) / (rb + ((ra - rb) * y) / 100);
  },
});

// ---------------------------------------------------------------- changes

const changedEven = figureTemplate({
  id: 'C23.break-even-after-changes',
  conceptId: 'c8',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const variable = rng.step(60, 240, 20);
    const rise = rng.pick([5, 10, 15, 20]);
    const each = rng.int(40, 100);
    const more = rng.int(4, 20);
    const add = (variable * rise) / 100;
    const now = each + more - add;
    if (!isWhole(add) || now < 20 || now === each) return null;
    const answer = rng.step(1500, 6000, 100);
    const extra = rng.step(10_000, 60_000, 5000);
    const fixed = answer * now - extra;
    if (fixed < 40_000) return null;
    return {
      text: `${f} sells ${p.many} at ${rupees(variable + each)} each. The variable cost is ${rupees(variable)} a unit and fixed cost is ${rupees(fixed)} a year. From next year the price goes up by ${rupees(more)}, variable cost by ${rise}% and fixed cost by ${rupees(extra)}. How many units will it take to break even?`,
      hints: ['Work out next year’s contribution per unit first.'],
      working: [
        { title: 'New contribution', text: `${rupees(variable + each + more)} − ${rupees(variable + add)} = ${rupees(now)} a unit` },
        { title: 'New fixed cost', text: `${rupees(fixed)} + ${rupees(extra)} = ${rupees(fixed + extra)}` },
        { title: 'Break-even point', text: `${rupees(fixed + extra)} ÷ ${rupees(now)} = ${count(answer)}` },
      ],
      explanation: `With ${rupees(now)} from each unit, ${rupees(fixed + extra)} of fixed cost takes ${count(answer)} units.`,
      answer,
      errors: [
        err((fixed + extra) / (each + more), 'Left out the rise in variable cost.', 'It lowers the contribution of every unit.', true),
        err(fixed / now, 'Left out the rise in fixed cost.', 'The higher fixed cost must be met too.'),
        ...(each > add ? [err((fixed + extra) / (each - add), 'Left out the rise in price.', 'It adds to the contribution of every unit.')] : []),
        err(fixed / each, 'Gave the present break-even point.', 'The question asks about next year.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, fixed = NaN, more = NaN, extra = NaN] = amounts(q);
    return (fixed + extra) / (price + more - variable * (1 + (percents(q)[0] ?? NaN) / 100));
  },
});

const priceCut = figureTemplate({
  id: 'C23.volume-to-make-up-a-price-cut',
  conceptId: 'c8',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const price = rng.step(100, 600, 20);
    const cut = rng.pick([5, 10, 15]);
    const each = (price * rng.pick([30, 35, 40, 45, 50])) / 100;
    const after = each - (price * cut) / 100;
    const units = rng.step(2000, 9000, 100);
    const answer = (units * each) / after;
    if (!whole(each, after, answer)) return null;
    const share = Math.round(each * (0.3 + 0.3 * rng.next()));
    const fixed = units * share;
    return {
      text: `${f} sells ${count(units)} ${p.many} a year at ${rupees(price)} each. The variable cost is ${rupees(price - each)} a unit and fixed cost is ${rupees(fixed)} a year. If it cuts the price by ${cut}%, how many must it sell to earn the same profit as now?`,
      hints: ['What total contribution must it still earn?'],
      working: [
        { title: 'Contribution needed', text: `${count(units)} × ${rupees(each)} = ${rupees(units * each)}` },
        { title: 'New contribution per unit', text: `${rupees(price - (price * cut) / 100)} − ${rupees(price - each)} = ${rupees(after)}` },
        { title: 'Units', text: `${rupees(units * each)} ÷ ${rupees(after)} = ${count(answer)}` },
      ],
      explanation: `Fixed cost is unchanged, so the same total contribution is needed. At ${rupees(after)} a unit that takes ${count(answer)} units.`,
      answer,
      errors: [
        err((units * 100) / (100 - cut), 'Kept the sales value the same.', 'The variable cost of the extra units has to be paid as well. Keep the total contribution the same.', true),
        err(units * (1 + cut / 100), 'Raised the units by the percentage of the price cut.', `The cut takes ${rupees((price * cut) / 100)} out of a contribution of ${rupees(each)}, a much larger share.`),
        err((units * (each - share)) / (after - share), 'Worked with profit per unit in place of contribution.', 'Fixed cost per unit falls when more units are sold, so it must be kept out.'),
        err(fixed / after, 'Found the new break-even point.', 'The present profit must be earned as well.'),
        err((units * (each + (price * cut) / 100)) / after, 'Added the price cut to the contribution now earned.', 'The contribution needed is the present one, before any cut.'),
      ],
    };
  },
  check: (q) => {
    const units = grab(q, /sells ([\d,]+)/);
    const [price = NaN, variable = NaN, fixed = NaN] = amounts(q);
    const profit = units * (price - variable) - fixed;
    return (profit + fixed) / (price * (1 - (percents(q)[0] ?? NaN) / 100) - variable);
  },
});

const cashEven = figureTemplate({
  id: 'C23.cash-break-even',
  conceptId: 'c8',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const [variable, each] = [rng.int(60, 260), rng.int(30, 110)];
    const answer = rng.step(800, 5000, 100);
    const cash = answer * each;
    const depreciation = 5000 * rng.int(Math.ceil((cash * 0.12) / 5000), Math.max(Math.ceil((cash * 0.12) / 5000), Math.floor((cash * 0.4) / 5000)));
    const fixed = cash + depreciation;
    return {
      text: `${f} sells ${p.many} at ${rupees(variable + each)} each, and the variable cost is ${rupees(variable)}. Fixed cost is ${rupees(fixed)} a year, and it includes depreciation of ${rupees(depreciation)}. How many units reach the cash break-even point?`,
      conventions: ['All sales are for cash, and all costs except depreciation are paid in cash in the year.'],
      hints: ['Which of the fixed costs takes no cash?'],
      working: [
        { title: 'Fixed cost paid in cash', text: `${rupees(fixed)} − ${rupees(depreciation)} = ${rupees(cash)}` },
        { title: 'Cash break-even point', text: `${rupees(cash)} ÷ ${rupees(each)} = ${count(answer)}` },
      ],
      explanation: `Depreciation takes no cash, so contribution has to cover only ${rupees(cash)}: ${count(answer)} units.`,
      answer,
      errors: [
        err(fixed / each, 'Included the depreciation.', 'That gives the usual break-even point. Depreciation is a cost, but no cash is paid for it.', true),
        err((fixed + depreciation) / each, 'Added the depreciation to the fixed cost.', 'It is already included, and it should come out.'),
        err(cash / (variable + each), 'Divided by the selling price.', 'The variable cost of each unit is paid in cash too.'),
        err(depreciation / each, 'Used the depreciation alone.', 'Take the fixed cost that is paid in cash.'),
        err(cash / variable, 'Divided by the variable cost.', 'Each unit brings in its price and takes out its variable cost.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, fixed = NaN, depreciation = NaN] = amounts(q);
    return (fixed - depreciation) / (price - variable);
  },
});

export const figureTemplates: Template[] = [
  ratioPerUnit, breakEvenUnits, unitsForProfit,
  priceToHold, breakEvenSales, salesAfterTax, safetyAmount, widerSafety, fixedFromTwo, evenFromTwo, pvChart, composite, evenSets, changedEven, cashEven,
  profitOnSales, fixedFromSafety, thirdPeriod, beChart, mixShift, priceCut,
].map((t) => twoMarks(t));
