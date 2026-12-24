/**
 * C43 figure templates: from budgeted to actual profit under absorption and marginal costing, totals and their parts,
 * figures worked back, one decision behind several variances, and what an investigation is worth.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, percents, pickFirm, pickMonth, pickProduct, rupees, sum } from './costing.shared';
import { SALES_FLIP, chain, signOf, signedIn, signedTemplate, twoMarks, way } from './C40.shared';

export const ABSORPTION = 'Absorption costing is used: the sales margin is the profit a unit, at standard total cost.';
export const MARGINAL = 'Marginal costing is used: the sales margin is the contribution a unit, and fixed overheads are a sum for the month.';
export const NO_STOCK = 'All that was made in the month was sold in it.';

/** For lists that mix costs, volume and margins, the direction is explained by the profit. */
const PROFIT_FLIP = { mistake: 'Read the direction the wrong way round.', why: 'A favourable variance raises the profit and an adverse one lowers it.' };

const plain = (n: number) => `${count(Math.abs(n))} ${n > 0 ? 'favourable' : 'adverse'}`;
type Entry = [name: string, amount: number];
const list = (rows: readonly Entry[]) => table(['Variance', 'Amount (₹)'], rows.map(([name, x]) => [name, plain(x)]));
/** Amounts with their direction from a variance table, by row label. */
const entries = (q: McqQuestion): Entry[] =>
  (q.prompt.tables?.[0]?.rows ?? []).map((r) => {
    const m = /^([\d,]+) (favourable|adverse)$/.exec(r[1] ?? '');
    return [r[0] ?? '', m === null ? NaN : (m[2] === 'adverse' ? -1 : 1) * Number(m[1]!.replace(/,/g, ''))];
  });
const totalOf = (rows: readonly Entry[], pick: (name: string) => boolean = () => true) => sum(rows.filter(([name]) => pick(name)).map(([, x]) => x));
const size = (rng: Rng, low = 800, high = 9000) => signOf(rng) * rng.step(low, high, 100);

const COSTS = ['Material price', 'Material usage', 'Labour rate', 'Labour efficiency', 'Variable overhead cost', 'Fixed overhead expenditure', 'Fixed overhead volume'] as const;

// ---------------------------------------------------------------- easy

const actualProfit = figureTemplate({
  id: 'C43.actual-profit',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const budget = rng.step(60_000, 1_80_000, 2000);
    const sales: Entry[] = [['Sales price', size(rng)], ['Sales margin volume', size(rng)]];
    const costs: Entry[] = rng.shuffle([...COSTS]).slice(0, 3).map((c) => [c, size(rng)]);
    const [s, c] = [totalOf(sales), totalOf(costs)];
    if (Math.abs(s) < 500 || Math.abs(c) < 500 || Math.abs(s + c) < 500) return null;
    return {
      text: `${pickFirm(rng)} budgeted a profit of ${rupees(budget)} for ${pickMonth(rng)}. All its variances are listed below. What was the actual profit?`,
      tables: [list(rng.shuffle([...sales, ...costs]))],
      conventions: [ABSORPTION],
      hints: ['Whatever its name, what does a favourable variance do to the profit?'],
      working: [
        { title: 'Favourable', text: rupees(totalOf([...sales, ...costs].filter(([, x]) => x > 0))) },
        { title: 'Adverse', text: rupees(-totalOf([...sales, ...costs].filter(([, x]) => x < 0))) },
        { title: 'Actual profit', text: `${chain(budget, s + c)} = ${rupees(budget + s + c)}` },
      ],
      explanation: `Favourable variances raise the profit and adverse ones lower it. In all they are ${way(s + c)}, so the profit was ${rupees(budget + s + c)}.`,
      answer: budget + s + c,
      errors: [
        err(budget + s - c, 'Turned the cost variances round.', 'A favourable cost variance is a saving, and it raises the profit.', true),
        err(budget - s - c, 'Took off what is favourable and added what is adverse.', 'Going from budget to actual, favourable amounts are added.'),
        err(budget + s, 'Left out the cost variances.', 'They change the profit as much as the sales variances do.'),
        err(budget + c, 'Left out the sales variances.', 'Price and volume of sales change the profit too.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) + totalOf(entries(q)),
});

const standardProfit = figureTemplate({
  id: 'C43.profit-on-actual-sales-at-standard-cost',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const p = pickProduct(rng);
    const [price, cost] = [rng.step(120, 400, 10), rng.step(60, 280, 10)];
    const budgeted = rng.step(500, 1800, 100);
    const sold = budgeted + signOf(rng) * rng.step(20, 160, 20);
    const actualPrice = price + signOf(rng) * rng.int(2, 9);
    const actualCost = cost + signOf(rng) * rng.int(2, 9);
    if (price - cost < 25 || price - cost > 0.5 * price) return null;
    return {
      text: `${pickFirm(rng)} budgeted ${count(budgeted)} ${p.many} at a price of ${rupees(price)} and a standard cost of ${rupees(cost)} each. In ${pickMonth(rng)} it made and sold ${count(sold)} at ${rupees(actualPrice)}, and they cost ${rupees(actualCost)} each. Which profit stands in the operating statement **after the sales variances and before the cost variances**?`,
      conventions: [ABSORPTION],
      hints: ['The sales variances have been dealt with. Which figures are therefore actual, and which one is still standard?'],
      working: [
        { title: 'Margin on the actual sales', text: `${rupees(actualPrice)} − ${rupees(cost)} = ${rupees(actualPrice - cost)} a unit` },
        { title: 'For the units sold', text: `${count(sold)} × ${rupees(actualPrice - cost)} = ${rupees(sold * (actualPrice - cost))}` },
      ],
      explanation: `After the sales variances, units and price are actual, and the cost is still standard: ${rupees(sold * (actualPrice - cost))}. The cost variances then lead to the actual profit.`,
      answer: sold * (actualPrice - cost),
      errors: [
        err(sold * (actualPrice - actualCost), 'Used the actual cost.', 'That is the actual profit, at the end of the statement.', true),
        err(sold * (price - cost), 'Used the budgeted price.', 'The price variance has already been counted at this point.'),
        err(budgeted * (price - cost), 'Gave the budgeted profit.', 'The statement starts with it.'),
        err(budgeted * (actualPrice - cost), 'Used the budgeted units.', 'The volume variance has already been counted at this point.'),
      ],
    };
  },
  check: (q) => grab(q, /sold ([\d,]+) at/) * ((amounts(q)[2] ?? NaN) - (amounts(q)[1] ?? NaN)),
});

const totalCost = signedTemplate({
  id: 'C43.total-of-the-cost-variances',
  conceptId: 'c4',
  difficulty: 'easy',
  build(rng) {
    const p = pickProduct(rng);
    const planned = rng.step(400, 1600, 50);
    const made = planned + signOf(rng) * rng.step(20, 90, 10);
    const parts = [rng.step(40, 120, 5), rng.step(20, 80, 5), rng.step(10, 60, 5)] as const;
    const std = sum(parts);
    const answer = signOf(rng) * rng.step(600, 12_000, 100);
    const actual = made * std - answer;
    if (Math.abs(planned * std - actual) < 300) return null;
    return {
      text: `The standard cost of a unit is ${rupees(parts[0])} for material, ${rupees(parts[1])} for labour and ${rupees(parts[2])} for overheads. ${pickFirm(rng)} planned to make ${count(planned)} ${p.many} in ${pickMonth(rng)}, made ${count(made)}, and spent ${rupees(actual)} in all. What should all its cost variances add up to?`,
      conventions: ['Overheads, fixed ones included, are absorbed on units at the standard rate.'],
      hints: ['What should the units that were made have cost?'],
      working: [
        { title: 'Standard cost of a unit', text: `${parts.map((x) => rupees(x)).join(' + ')} = ${rupees(std)}` },
        { title: 'Standard cost of the output', text: `${count(made)} × ${rupees(std)} = ${rupees(made * std)}` },
        { title: 'Against the amount spent', text: `${rupees(actual)}: ${way(answer)}` },
      ],
      explanation: `The output should have cost ${rupees(made * std)} and cost ${rupees(actual)}: ${way(answer)}. The material, labour and overhead variances of the month must add up to this sum.`,
      answer,
      slips: [
        err(planned * std - actual, 'Used the planned output.', 'Cost variances compare the actual cost with the standard cost of what was made.', true),
        err((made - planned) * std, 'Gave the cost of the change in output.', 'It says nothing about spending.'),
        err(made * (std - parts[2]) - actual, 'Left out the overheads in the standard cost.', 'The amount spent includes them.'),
      ],
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN, c = NaN, spent = NaN] = amounts(q);
    return grab(q, /made ([\d,]+), and/) * (a + b + c) - spent;
  },
});

/** Totals and parts in one list, as a clerk would hand them over. */
function doubled(rng: Rng): { rows: Entry[]; total: number; all: number; parts: number } | null {
  const [mp, mu, lr, le, spend, eff, capv] = Array.from({ length: 7 }, () => size(rng, 400, 6000)) as [number, number, number, number, number, number, number];
  const [m, l, vol] = [mp + mu, lr + le, eff + capv];
  if ([m, l, vol].some((x) => Math.abs(x) < 300)) return null;
  const rows: Entry[] = [
    ['Material cost', m], ['Material price', mp], ['Material usage', mu],
    ['Labour cost', l], ['Labour rate', lr], ['Labour efficiency', le],
    ['Fixed overhead expenditure', spend], ['Fixed overhead volume', vol], ['Fixed overhead efficiency', eff], ['Fixed overhead capacity', capv],
  ];
  return { rows, total: m + l + spend + vol, all: totalOf(rows), parts: m + l + vol };
}
const PARTS = new Set(['Material price', 'Material usage', 'Labour rate', 'Labour efficiency', 'Fixed overhead efficiency', 'Fixed overhead capacity']);

const onlyOnce = signedTemplate({
  id: 'C43.each-variance-once',
  conceptId: 'c3',
  difficulty: 'easy',
  flip: PROFIT_FLIP,
  build(rng) {
    const all = doubled(rng);
    if (all === null) return null;
    const rows = all.rows.slice(0, 6);
    const [m, l] = [rows[0]![1], rows[3]![1]];
    if (Math.abs(m + l) < 300) return null;
    return {
      text: `A clerk at ${pickFirm(rng)} has listed the direct cost variances for ${pickMonth(rng)} as below. By how much do they change the profit in all?`,
      tables: [list(rows)],
      hints: ['Which lines are only the parts of another line?'],
      working: [
        { title: 'Material', text: `Price and usage make up the material cost variance: ${way(m)}` },
        { title: 'Labour', text: `Rate and efficiency make up the labour cost variance: ${way(l)}` },
        { title: 'Together', text: way(m + l) },
      ],
      explanation: `The two cost variances hold the other four. So the effect on profit is ${way(m + l)}, whether you add the two totals or the four parts.`,
      answer: m + l,
      slips: [
        err(2 * (m + l), 'Added all six lines.', 'Each amount is then counted twice: once by itself and once in its total.', true),
        err(m + l + rows[1]![1], 'Added the material price variance to the two totals.', 'It is a part of the material cost variance.'),
        err(m, 'Stopped at material.', 'The labour variances change the profit as well.'),
        err(m - l, 'Took labour off material.', 'Both are added, each with its direction.'),
      ],
    };
  },
  check: (q) => totalOf(entries(q), (n) => PARTS.has(n)),
});

// ---------------------------------------------------------------- medium

const marginal = figureTemplate({
  id: 'C43.actual-profit-under-marginal-costing',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const contribution = rng.step(1_20_000, 2_40_000, 5000);
    const fixed = rng.step(40_000, 90_000, 5000);
    const [vol, price, cost, spend] = [size(rng, 1500), size(rng), size(rng), size(rng, 600, 5000)];
    const answer = contribution - fixed + vol + price + cost + spend;
    return {
      text: `The marginal costing budget of ${pickFirm(rng)} for ${pickMonth(rng)} shows a contribution of ${rupees(contribution)} and fixed overheads of ${rupees(fixed)}. The variances of the month are listed below. What was the actual profit?`,
      tables: [list(rng.shuffle<Entry>([['Sales volume, at contribution', vol], ['Sales price', price], ['Variable costs, in all', cost], ['Fixed overhead expenditure', spend]]))],
      conventions: [MARGINAL],
      hints: ['Start with the budgeted profit, not with the contribution.'],
      working: [
        { title: 'Budgeted profit', text: `${rupees(contribution)} − ${rupees(fixed)} = ${rupees(contribution - fixed)}` },
        { title: 'Variances', text: way(vol + price + cost + spend) },
        { title: 'Actual profit', text: `${chain(contribution - fixed, vol + price + cost + spend)} = ${rupees(answer)}` },
      ],
      explanation: `The budgeted profit is ${rupees(contribution - fixed)}, and the four variances change it by ${way(vol + price + cost + spend)}: ${rupees(answer)}. No volume variance is missing, because fixed overheads are not charged to units here.`,
      answer,
      errors: [
        err(answer - spend, 'Left out the fixed overhead expenditure variance.', 'Fixed overheads are still spent, and more or less than budgeted changes the profit.', true),
        err(answer + fixed, 'Forgot the fixed overheads.', 'That is the contribution. The profit comes after fixed overheads.'),
        err(answer - 2 * spend, 'Turned the fixed overhead variance round.', `It is ${spend > 0 ? 'favourable and raises' : 'adverse and lowers'} the profit.`),
        err(contribution - fixed + vol + price, 'Left out the cost variances.', 'Variable and fixed costs differ from the budget as well.'),
      ],
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN) + totalOf(entries(q)),
});

const bothSystems = signedTemplate({
  id: 'C43.margin-volume-under-the-other-system',
  conceptId: 'c2',
  difficulty: 'medium',
  flip: SALES_FLIP,
  build(rng) {
    const p = pickProduct(rng);
    const [profit, fixed] = [rng.step(15, 90, 5), rng.step(10, 80, 5)];
    const units = signOf(rng) * rng.step(40, 400, 10);
    const planned = rng.step(1000, 3000, 100);
    const answer = units * (profit + fixed);
    if (profit === fixed) return null;
    return {
      text: `Under absorption costing, a report of ${pickFirm(rng)} on ${p.many} shows a sales margin volume variance of ${way(units * profit)} and a fixed overhead volume variance of ${way(units * fixed)}. ${count(planned)} units had been budgeted for ${pickMonth(rng)}. Under **marginal costing**, what would the sales volume variance be?`,
      conventions: [NO_STOCK, 'Under marginal costing the sales volume variance is valued at contribution.'],
      hints: ['Contribution a unit = profit a unit + fixed cost a unit.'],
      working: [
        { title: 'What changes', text: 'Marginal costing has no fixed overhead volume variance. Its amount moves into the sales volume variance.' },
        { title: 'Volume at contribution', text: `${way(units * profit)} and ${way(units * fixed)} together: ${way(answer)}` },
      ],
      explanation: `Contribution is profit and fixed cost together, so the two volume variances of absorption costing become one: ${way(answer)}. The actual profit is the same under both systems when no stock is left.`,
      answer,
      slips: [
        err(units * profit, 'Kept the figure of absorption costing.', 'Its margin is after fixed cost. Marginal costing uses the contribution.', true),
        err(units * (profit - fixed), 'Took the overhead variance off.', 'Contribution is larger than profit, so the two amounts are added.'),
        err(units * fixed, 'Gave the overhead volume variance.', 'It is only one part of the figure.'),
      ],
    };
  },
  check: (q) => (signedIn(q)[0] ?? NaN) + (signedIn(q)[1] ?? NaN),
});

const missing = signedTemplate({
  id: 'C43.the-missing-variance',
  conceptId: 'c5',
  difficulty: 'medium',
  flip: PROFIT_FLIP,
  build(rng) {
    const budget = rng.step(50_000, 1_50_000, 5000);
    const names = rng.shuffle([...COSTS]).slice(0, 4);
    const lost = names[3]!;
    const known: Entry[] = [['Sales price', size(rng)], ['Sales margin volume', size(rng)], ...names.slice(0, 3).map((n): Entry => [n, size(rng)])];
    const answer = size(rng);
    const actual = budget + totalOf(known) + answer;
    if (Math.abs(actual - budget) < 400) return null;
    return {
      text: `${pickFirm(rng)} budgeted a profit of ${rupees(budget)} for ${pickMonth(rng)} and earned ${rupees(actual)}. One entry has been torn off its reconciliation, the ${lost.toLowerCase()} variance. The others are listed below. What was the missing variance?`,
      tables: [list(rng.shuffle(known))],
      conventions: [ABSORPTION],
      hints: ['How large must all the variances be together?'],
      working: [
        { title: 'All variances together', text: `${rupees(actual)} against ${rupees(budget)}: ${way(actual - budget)}` },
        { title: 'Those that are listed', text: totalOf(known) === 0 ? 'Nil' : way(totalOf(known)) },
        { title: 'Missing', text: way(answer) },
      ],
      explanation: `The profit changed by ${way(actual - budget)}. What the listed variances do not explain is ${way(answer)}.`,
      answer,
      slips: [
        err(actual - budget + totalOf(known), 'Added the listed variances to the change in profit.', 'They explain a part of the change, so they are taken off.', true),
        err(actual - budget, 'Gave the whole change in profit.', 'The listed variances explain a part of it.'),
        err(totalOf(known), 'Gave the total of the listed variances.', 'The missing one is the rest of the change.'),
      ],
    };
  },
  check: (q) => (amounts(q)[1] ?? NaN) - (amounts(q)[0] ?? NaN) - totalOf(entries(q)),
});

const worthIt = figureTemplate({
  id: 'C43.gain-from-an-investigation',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const chance = rng.pick([20, 25, 30, 40, 50, 60]);
    const months = rng.int(3, 8);
    const monthly = rng.step(4000, 12_000, 500);
    const look = rng.step(1000, 4000, 250);
    const repair = rng.step(2000, 6000, 500);
    const saved = monthly * months;
    const answer = (chance * (saved - repair)) / 100 - look;
    if (answer < 1000) return null;
    const smaller = rng.shuffle([
      err((chance * saved) / 100 - repair - look, 'Counted the cost of putting it right in full.', 'It arises only if a cause is found.'),
      err((chance * (saved - monthly - repair)) / 100 - look, 'Left out one month of savings.', 'The variance stops at once, so every month is saved.'),
      err((chance * (saved - 2 * repair)) / 100 - look, 'Counted the cost of putting it right twice.', 'It is spent once, if a cause is found.'),
    ]).filter((e) => e.value > 0);
    const larger = [
      err((chance * (saved - repair - look)) / 100, 'Took the cost of looking as uncertain.', 'It is spent whether or not a cause is found.'),
      err(saved - repair - look, 'Took success for certain.', `The chance is ${chance}%.`),
      err((chance * saved) / 100 - look, 'Left out the cost of putting it right.', 'A repair has to be paid for if a cause is found.'),
      err((chance * (saved - repair)) / 100, 'Left out the cost of looking.', 'It has to come off, as it is spent in any case.'),
    ];
    const few = rng.int(0, 3);
    if (smaller.length < few) return null;
    return {
      text: `An adverse usage variance of ${rupees(monthly)} a month at ${pickFirm(rng)} is expected to go on for ${months} months. To look into it costs ${rupees(look)}. There is a ${chance}% chance that a cause is found that can be put right, at a further cost of ${rupees(repair)}, and the variance then stops at once. What is the expected gain from looking into it?`,
      conventions: ['If no such cause is found, only the cost of looking into the variance is lost.'],
      hints: ['Which cost is certain, and which arises only if a cause is found?'],
      working: [
        { title: 'If a cause is found', text: `${months} × ${rupees(monthly)} − ${rupees(repair)} = ${rupees(saved - repair)}` },
        { title: 'Expected', text: `${chance}% of ${rupees(saved - repair)} = ${rupees((chance * (saved - repair)) / 100)}` },
        { title: 'Less the cost of looking', text: `${rupees((chance * (saved - repair)) / 100)} − ${rupees(look)} = ${rupees(answer)}` },
      ],
      explanation: `The firm can expect ${rupees((chance * (saved - repair)) / 100)} for a certain cost of ${rupees(look)}: a gain of ${rupees(answer)}, so it is worth a look.`,
      answer,
      errors: [
        ...rng.shuffle([...smaller.slice(0, few), ...rng.shuffle(larger).slice(0, 3 - few)]).map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const [monthly = NaN, look = NaN, repair = NaN] = amounts(q);
    return ((percents(q)[0] ?? NaN) / 100) * (monthly * grab(q, /for (\d+) months/) - repair) - look;
  },
});

// ---------------------------------------------------------------- complex

const budgetBack = figureTemplate({
  id: 'C43.budgeted-profit-from-a-mixed-list',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const d = doubled(rng);
    if (d === null) return null;
    const [price, volume] = [size(rng), size(rng)];
    const actual = rng.step(60_000, 1_60_000, 100);
    const answer = actual - d.total - price - volume;
    if (Math.abs(actual - answer) < 500) return null;
    return {
      text: `${pickFirm(rng)} earned ${rupees(actual)} in ${pickMonth(rng)}. Its accountant left the list below, with **totals and their parts together**. What was the budgeted profit?`,
      tables: [list([['Sales price', price], ['Sales margin volume', volume], ...d.rows])],
      conventions: [ABSORPTION, 'Material cost = price + usage. Labour cost = rate + efficiency. Fixed overhead volume = efficiency + capacity.'],
      hints: ['Cross out every line that is a part of another line.', 'From actual back to budget, the signs are reversed.'],
      working: [
        { title: 'Lines to keep', text: `Sales price ${way(price)}; margin volume ${way(volume)}; material ${way(d.rows[0]![1])}; labour ${way(d.rows[3]![1])}; overhead expenditure ${way(d.rows[6]![1])}; overhead volume ${way(d.rows[7]![1])}` },
        { title: 'Together', text: d.total + price + volume === 0 ? 'Nil' : way(d.total + price + volume) },
        { title: 'Budgeted profit', text: `${chain(actual, -(d.total + price + volume))} = ${rupees(answer)}` },
      ],
      explanation: `Without the parts, the variances add up to ${way(d.total + price + volume)}. Taken out of ${rupees(actual)}, they leave a budget of ${rupees(answer)}.`,
      answer,
      errors: [
        err(actual - d.all - price - volume, 'Used every line of the list.', 'The parts are then counted twice.', true),
        err(actual + d.total + price + volume, 'Went from budget to actual.', 'The actual profit is given, so the variances have to be taken out.'),
        err(actual - d.total, 'Left out the sales variances.', 'They are a part of the change in profit.'),
        err(actual - d.parts - price - volume, 'Left out the overhead expenditure variance.', 'It is not a part of any other line.'),
      ],
    };
  },
  check: (q) => {
    // The parts, with the lines that have no parts.
    const alone = new Set(['Sales price', 'Sales margin volume', 'Fixed overhead expenditure']);
    return (amounts(q)[0] ?? NaN) - totalOf(entries(q), (n) => PARTS.has(n) || alone.has(n));
  },
});

const unitsBack = figureTemplate({
  id: 'C43.units-sold-from-the-profit',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const p = pickProduct(rng);
    const margin = rng.step(20, 90, 5);
    const planned = rng.step(800, 2400, 100);
    const units = signOf(rng) * rng.step(40, 300, 20);
    const [price, cost] = [size(rng), size(rng)];
    const actual = planned * margin + units * margin + price + cost;
    if (actual < 5000 || price + cost === 0) return null;
    return {
      text: `${pickFirm(rng)} budgeted a profit of ${rupees(planned * margin)} on ${count(planned)} ${p.many} and earned ${rupees(actual)} in ${pickMonth(rng)}. The sales price variance was ${way(price)}, and all cost variances together were ${way(cost)}. How many units were sold?`,
      conventions: [ABSORPTION],
      hints: ['Which variance is missing from the list?', 'What is one unit worth in the budget?'],
      working: [
        { title: 'Margin volume variance', text: `${way(actual - planned * margin)} in all, less price and costs: ${way(units * margin)}` },
        { title: 'Budgeted margin', text: `${rupees(planned * margin)} ÷ ${count(planned)} = ${rupees(margin)} a unit` },
        { title: 'Units sold', text: `${count(planned)} ${units > 0 ? '+' : '−'} ${rupees(Math.abs(units * margin))} ÷ ${rupees(margin)} = ${count(planned + units)}` },
      ],
      explanation: `What price and costs do not explain is the volume variance, ${way(units * margin)}. At ${rupees(margin)} a unit it stands for ${count(Math.abs(units))} units ${units > 0 ? 'above' : 'below'} the budget: ${count(planned + units)}.`,
      answer: planned + units,
      errors: [
        err(actual / margin, 'Divided the actual profit by the budgeted margin.', 'Price and cost variances have changed the actual profit too.', true),
        err(planned - units, 'Read the direction the wrong way round.', `The volume variance is ${units > 0 ? 'favourable, so more' : 'adverse, so fewer'} units were sold.`),
        err((actual - price) / margin, 'Left out the cost variances.', 'They explain a part of the change in profit.'),
        err((actual + price + cost) / margin, 'Added the variances to the actual profit.', 'Going back, they have to be taken out.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[1] ?? NaN) - (signedIn(q)[0] ?? NaN) - (signedIn(q)[1] ?? NaN)) / ((amounts(q)[0] ?? NaN) / grab(q, /on ([\d,]+) /)),
});

const actualCostBack = figureTemplate({
  id: 'C43.actual-cost-from-the-variances',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const p = pickProduct(rng);
    const units = rng.step(400, 1500, 20);
    const planned = units + signOf(rng) * rng.step(40, 200, 20);
    const std = rng.step(80, 260, 5);
    // More units than planned give a favourable volume variance.
    const [mat, lab, spend, vol] = [size(rng, 600, 6000), size(rng, 600, 6000), size(rng, 600, 6000), (units - planned) * rng.step(10, 40, 5)];
    const all = mat + lab + spend + vol;
    const answer = units * std - all;
    if (Math.abs(all) < 500) return null;
    return {
      text: `The standard total cost of the ${p.many} of ${pickFirm(rng)} is ${rupees(std)} a unit. ${count(planned)} units were budgeted for ${pickMonth(rng)} and ${count(units)} were made. The cost variances are listed below. What did the output really cost in all?`,
      tables: [list([['Material cost', mat], ['Labour cost', lab], ['Fixed overhead expenditure', spend], ['Fixed overhead volume', vol]])],
      conventions: ['Overheads are absorbed on units. There are no variable overheads.'],
      hints: ['What should the units that were made have cost?', 'Does an adverse variance make the cost higher or lower?'],
      working: [
        { title: 'Standard cost of the output', text: `${count(units)} × ${rupees(std)} = ${rupees(units * std)}` },
        { title: 'All variances', text: way(all) },
        { title: 'Actual cost', text: `${chain(units * std, -all)} = ${rupees(answer)}` },
      ],
      explanation: `The output should have cost ${rupees(units * std)}. The variances are ${way(all)}, so it cost ${rupees(answer)}.`,
      answer,
      errors: [
        err(units * std + all, 'Moved the variances the wrong way.', 'An adverse variance means that more was spent than the standard, and a favourable one less.', true),
        err(planned * std - all, 'Used the budgeted output.', 'Variances are measured from the standard cost of what was made.'),
        err(units * std - all + vol, 'Left out the volume variance.', 'The standard cost holds absorbed overheads, so the volume variance is needed to get to the amount spent.'),
        err(units * std, 'Gave the standard cost.', 'The variances show by how much the actual cost differs from it.'),
      ],
    };
  },
  check: (q) => grab(q, /and ([\d,]+) were made/) * (amounts(q)[0] ?? NaN) - totalOf(entries(q)),
});

/**
 * Extra hours for the same output make fixed overhead efficiency worse and capacity better by the same amount, as the
 * volume variance follows the output. So the net effect holds no fixed overheads.
 */
const oneDecision = signedTemplate({
  id: 'C43.net-effect-of-a-decision',
  conceptId: 'c6',
  difficulty: 'complex',
  flip: PROFIT_FLIP,
  build(rng) {
    const kilos = rng.step(1000, 5000, 100);
    const [std, drop] = [rng.step(40, 120, 5), rng.int(2, 9)];
    const waste = rng.step(20, 160, 10);
    const hours = rng.step(20, 160, 10);
    const [wage, vo, fo] = [rng.step(60, 110, 5), rng.int(8, 30), rng.int(10, 40)];
    const price = kilos * drop;
    const [use, lab, over, idle] = [-waste * std, -hours * wage, -hours * vo, -hours * fo];
    const answer = price + use + lab + over;
    if (Math.abs(answer) < 300) return null;
    return {
      text: `The buyer of ${pickFirm(rng)} bought ${count(kilos)} kg of a cheaper material at ${rupees(std - drop)} a kg in place of the standard ${rupees(std)}. All of it was used. It led to ${waste} kg of extra waste and ${hours} extra labour hours for the same output. The standard rates an hour are ${rupees(wage)} for wages, ${rupees(vo)} for variable and ${rupees(fo)} for fixed overheads. What is the net effect of the decision on **all the variances** of the month, and so on the profit?`,
      conventions: ['The extra waste is included in the kilograms bought and is valued at the standard price. The extra hours were worked and paid at the standard rate. Overheads are absorbed on labour hours. Output, sales and the fixed overheads spent are the same as without the decision.'],
      hints: ['List every variance that the cheaper material has touched.', 'The extra hours touch four variances. Which two of them cancel?'],
      working: [
        { title: 'Material price', text: `${count(kilos)} × ${rupees(drop)} = ${way(price)}` },
        { title: 'Material usage', text: `${waste} × ${rupees(std)} = ${way(use)}` },
        { title: 'Labour and variable overhead efficiency', text: `${hours} × (${rupees(wage)} + ${rupees(vo)}) = ${way(lab + over)}` },
        { title: 'Fixed overheads', text: `${hours} × ${rupees(fo)}: efficiency ${way(idle)}, capacity ${way(-idle)}, together nil` },
        { title: 'Net effect', text: way(answer) },
      ],
      explanation: `The price variance looks good at ${way(price)}. Waste and extra hours bring ${way(use + lab + over)}, so the net effect is ${way(answer)}. Fixed overheads play no part: what efficiency loses, capacity gains, because more hours were worked for the same output.`,
      answer,
      slips: [
        err(answer + idle, 'Counted the fixed overhead efficiency variance alone.', 'The extra hours make the capacity variance better by the same amount. The fixed overheads spent have not changed.', true),
        err(price + use + lab, 'Left out the variable overheads of the extra hours.', 'They rise with the hours worked.'),
        err(price + use, 'Stopped at the material variances.', 'The poor material also slowed down the workers.'),
        err(price - use - lab - over, 'Added losses to the saving.', 'Waste and extra hours are adverse.'),
        err(price + lab + over, 'Left out the extra waste.', 'Each wasted kilogram costs its standard price.'),
        err(price, 'Looked at the price alone.', 'The decision has to be judged by all that it led to.'),
      ],
    };
  },
  check: (q) => {
    const [cheap = NaN, std = NaN, wage = NaN, vo = NaN] = amounts(q);
    return grab(q, /bought ([\d,]+) kg/) * (std - cheap) - grab(q, /to (\d+) kg of extra/) * std - grab(q, /and (\d+) extra labour/) * (wage + vo);
  },
});

const chanceNeeded = figureTemplate({
  id: 'C43.chance-that-makes-it-worthwhile',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const net = rng.step(8000, 40_000, 500);
    const look = rng.step(1500, 9000, 250);
    const answer = (100 * look) / net;
    const said = `${Math.round(answer * 100) / 100}%`;
    const repair = rng.step(1000, 6000, 500);
    const months = rng.int(2, 6);
    const monthly = (net + repair) / months;
    if (!isWhole(monthly / 50) || answer < 10 || answer > 45) return null;
    const smaller = rng.shuffle([
      err((100 * look) / (net + repair), 'Left out the cost of putting it right.', 'It is spent whenever a cause is found.'),
      err((100 * look) / (net + monthly), 'Counted one month of savings too many.', `The saving goes on for ${months} months.`),
      err((100 * look) / (net + 2 * repair), 'Added the cost of putting it right to the savings.', 'It has to come off, as it is money spent.'),
    ]);
    const larger = rng.shuffle([
      err((100 * (look + repair)) / (net + repair), 'Took both costs as certain.', 'The repair is paid for only if a cause is found.'),
      err((100 * look) / monthly, 'Counted one month only.', `The saving goes on for ${months} months.`),
      err(100 - answer, 'Gave the chance of finding nothing.', 'The question asks for the chance of finding a cause.'),
    ]).filter((e) => e.value > answer && e.value < 100);
    const few = rng.int(0, 3);
    if (larger.length < 3 - few) return null;
    return {
      text: `To look into an adverse efficiency variance would cost ${pickFirm(rng)} ${rupees(look)}. If a cause is found, putting it right costs ${rupees(repair)} and saves ${rupees(monthly)} a month for ${months} months. If none is found, nothing is saved. How large must the chance of finding a cause be **at the least**, so that the firm does not expect to lose by looking?`,
      conventions: ['The value of money over time is ignored.'],
      hints: ['What is the gain if a cause is found, before the cost of looking?', 'The chance × this gain must cover the cost of looking.'],
      working: [
        { title: 'Gain if a cause is found', text: `${months} × ${rupees(monthly)} − ${rupees(repair)} = ${rupees(net)}` },
        { title: 'Least chance', text: `${rupees(look)} ÷ ${rupees(net)} = ${said}` },
      ],
      explanation: `Finding a cause is worth ${rupees(net)}, and looking costs ${rupees(look)}, which is ${said} of it. With a smaller chance it is cheaper to leave the variance alone.`,
      answer,
      errors: [
        ...rng.shuffle([...smaller.slice(0, few), ...larger.slice(0, 3 - few)]).map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
      ],
    };
  },
  check: (q) => {
    const [look = NaN, repair = NaN, monthly = NaN] = amounts(q);
    return (100 * look) / (monthly * grab(q, /for (\d+) months/) - repair);
  },
});

export const figureTemplates: Template<McqQuestion>[] = [
  actualProfit, standardProfit, totalCost, onlyOnce, marginal, bothSystems, missing, worthIt, budgetBack, unitsBack, actualCostBack, oneDecision, chanceNeeded,
].map(twoMarks);
