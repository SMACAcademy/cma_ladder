/**
 * C22 figure templates: marginal cost and contribution, stock and profit under both systems, under-
 * and over-absorption, and the reconciliation of the two profits. Each `check` works the figure again
 * from the printed question.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { bothProfits, type BothProfits, type Period } from '@/engine/costing/marginal';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, money, pickFirm, pickMonth, pickProduct, rupees, val } from './costing.shared';
import { FIFO_STOCK, NO_OPENING, NO_WIP, VARIANCE_TO_PL, absorbedBy, higherUnder, signedErrors, twoMarks } from './C22.shared';

// ---------------------------------------------------------------- one unit

interface Unit {
  price: number;
  material: number;
  labour: number;
  overhead: number;
  selling: number;
  fixed: number;
}

function drawUnit(rng: Rng): Unit {
  const [material, labour, overhead, selling, fixed] = [rng.int(60, 180), rng.int(30, 90), rng.int(12, 45), rng.int(8, 28), rng.int(20, 60)];
  return { material, labour, overhead, selling, fixed, price: 5 * Math.ceil(((material + labour + overhead + selling + fixed) * (1.15 + 0.25 * rng.next())) / 5) };
}
const production = (u: Unit) => u.material + u.labour + u.overhead;

const unitRows = (u: Unit): [string, number][] => [
  ['Direct material', u.material],
  ['Direct wages', u.labour],
  ['Variable production overhead', u.overhead],
  ['Fixed production overhead', u.fixed],
  ['Variable selling cost', u.selling],
];
const readUnit = (q: McqQuestion) => ({
  production: val(q, 'Direct material') + val(q, 'Direct wages') + val(q, 'Variable production overhead'),
  fixed: val(q, 'Fixed production overhead'),
  selling: val(q, 'Variable selling cost'),
});

const contributionPerUnit = figureTemplate({
  id: 'C22.contribution-per-unit',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p, u] = [pickFirm(rng), pickProduct(rng), drawUnit(rng)];
    const answer = u.price - production(u) - u.selling;
    return {
      text: `${f} makes ${p.many} and sells them at ${rupees(u.price)} each. What does each ${p.one} contribute?`,
      tables: [money(unitRows(u), ['Cost per unit', 'Amount'])],
      hints: ['Which of these costs would not arise if one unit fewer were made and sold?'],
      working: [
        { title: 'Variable cost', text: `${rupees(u.material)} + ${rupees(u.labour)} + ${rupees(u.overhead)} + ${rupees(u.selling)} = ${rupees(production(u) + u.selling)}` },
        { title: 'Contribution', text: `${rupees(u.price)} − ${rupees(production(u) + u.selling)} = ${rupees(answer)}` },
      ],
      explanation: `Contribution is price less every variable cost, the selling cost included: ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer - u.fixed, 'Deducted the fixed production overhead.', 'That gives profit per unit. Fixed cost is met out of the total contribution.', true),
        err(answer + u.selling, 'Left out the variable selling cost.', 'It arises with every unit sold, so it comes off before contribution.'),
        err(answer + u.overhead, 'Left out the variable production overhead.', 'It varies with output, so it is part of marginal cost.'),
        err(answer - u.fixed + u.selling, 'Deducted all production costs and no selling cost.', 'That is the gross profit of a full cost statement.'),
      ],
    };
  },
  check: (q) => {
    const u = readUnit(q);
    return (amounts(q)[0] ?? NaN) - u.production - u.selling;
  },
});

const oneMoreUnit = figureTemplate({
  id: 'C22.cost-of-one-more-unit',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, m, p] = [pickFirm(rng), pickMonth(rng), pickProduct(rng)];
    const units = rng.step(800, 4000, 200);
    const [variable, fixedRate] = [rng.int(90, 320), rng.int(25, 90)];
    const [total, fixed] = [units * (variable + fixedRate), units * fixedRate];
    return {
      text: `In ${m} ${f} made ${count(units)} ${p.many} at a total cost of ${rupees(total)}, of which ${rupees(fixed)} was fixed. How much would one more ${p.one} have added to the total cost?`,
      conventions: ['There was spare capacity, and variable cost per unit does not change.'],
      hints: ['Which part of the total stays as it is?'],
      working: [
        { title: 'Variable cost', text: `${rupees(total)} − ${rupees(fixed)} = ${rupees(total - fixed)}` },
        { title: 'For one unit', text: `${rupees(total - fixed)} ÷ ${count(units)} = ${rupees(variable)}` },
      ],
      explanation: `Only the variable cost grows with one more unit, so the marginal cost is ${rupees(variable)}.`,
      answer: variable,
      errors: [
        err(variable + fixedRate, 'Took the average total cost of a unit.', 'The average holds a share of fixed cost, and that does not rise with one more unit.', true),
        err(fixedRate, 'Took the fixed cost per unit.', 'Fixed cost is just what one more unit does not add.'),
        err(variable + 2 * fixedRate, 'Added the fixed cost to the total instead of taking it out.', 'The total already includes the fixed cost.'),
        err(variable - fixedRate, 'Took the fixed cost out twice.', 'One deduction leaves the variable cost.'),
      ],
    };
  },
  check: (q) => ((amounts(q)[0] ?? NaN) - (amounts(q)[1] ?? NaN)) / grab(q, /made ([\d,]+)/),
});

const stockMarginal = figureTemplate({
  id: 'C22.stock-at-marginal-cost',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, m, p, u] = [pickFirm(rng), pickMonth(rng), pickProduct(rng), drawUnit(rng)];
    const made = rng.step(1200, 5000, 100);
    const left = rng.step(100, 600, 50);
    const answer = left * production(u);
    return {
      text: `${f} made ${count(made)} ${p.many} in ${m} and sold ${count(made - left)}. Its costs per unit are below. At what figure is the closing stock valued under marginal costing?`,
      tables: [money(unitRows(u), ['Cost per unit', 'Amount'])],
      conventions: [NO_OPENING, NO_WIP],
      hints: ['Only variable cost of making the goods belongs in stock.'],
      working: [
        { title: 'Units left', text: `${count(made)} − ${count(made - left)} = ${count(left)}` },
        { title: 'Marginal cost of production', text: `${rupees(u.material)} + ${rupees(u.labour)} + ${rupees(u.overhead)} = ${rupees(production(u))}` },
        { title: 'Value', text: `${count(left)} × ${rupees(production(u))} = ${rupees(answer)}` },
      ],
      explanation: `Stock carries variable production cost only: ${count(left)} units at ${rupees(production(u))}. Selling cost has not yet arisen on unsold goods.`,
      answer,
      errors: [
        err(left * (production(u) + u.fixed), 'Included the fixed production overhead.', 'That is the value under absorption costing.', true),
        err(left * (production(u) + u.selling), 'Included the variable selling cost.', 'It arises only when the goods are sold.'),
        err(left * (u.material + u.labour), 'Took prime cost only.', 'Variable production overhead is part of the marginal cost of making a unit.'),
        err(left * (production(u) + u.selling + u.fixed), 'Included every cost in the table.', 'Fixed cost belongs to the period, and selling cost to the goods sold.'),
      ],
    };
  },
  check: (q) => (grab(q, /made ([\d,]+)/) - grab(q, /sold ([\d,]+)/)) * readUnit(q).production,
});

// ---------------------------------------------------------------- a period, both ways

interface Case extends Period {
  variableSelling: number;
  fixedOther: number;
  normal: number;
  r: BothProfits;
}

/** A period in which stock moves; `normal` equals output unless `off` asks for under- or over-absorption. */
function drawCase(rng: Rng, p: { off?: boolean; opening?: boolean; stockUp?: boolean } = {}): Case | null {
  const u = drawUnit(rng);
  const made = rng.step(2000, 6000, 200);
  const normal = p.off ? made + 100 * rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]) : made;
  const up = p.stockUp ?? (p.opening ? rng.bool() : true);
  const change = rng.step(100, 700, 50);
  const opening = p.opening ? { units: up ? rng.step(100, 400, 50) : change + rng.step(50, 300, 50) } : undefined;
  const sold = up ? made - change : made + change;
  const period: Period = {
    price: u.price, variable: production(u), variableSelling: u.selling, fixedRate: u.fixed,
    fixedProduction: u.fixed * normal, fixedOther: 1000 * rng.int(8, 30), made, sold, ...(opening ? { opening } : {}),
  };
  const r = bothProfits(period);
  if (r.marginal < 15_000 || r.absorption < 15_000) return null;
  return { ...period, variableSelling: u.selling, fixedOther: period.fixedOther ?? 0, normal, r };
}

const periodTable = (c: Case, m: string) =>
  table(
    ['Particulars', m],
    [
      ['Units made', count(c.made)],
      ['Units sold', count(c.sold)],
      ['Selling price per unit', rupees(c.price)],
      ['Variable production cost per unit', rupees(c.variable)],
      ['Variable selling cost per unit', rupees(c.variableSelling)],
      ['Fixed production overhead', rupees(c.fixedProduction)],
      ['Fixed selling and office cost', rupees(c.fixedOther)],
    ],
  );
const readPeriod = (q: McqQuestion) => ({
  made: val(q, 'Units made'),
  sold: val(q, 'Units sold'),
  contribution: val(q, 'Selling price per unit') - val(q, 'Variable production cost per unit') - val(q, 'Variable selling cost per unit'),
  variable: val(q, 'Variable production cost per unit'),
  production: val(q, 'Fixed production overhead'),
  other: val(q, 'Fixed selling and office cost'),
});

const stockAbsorption = figureTemplate({
  id: 'C22.stock-under-absorption',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, m, p, c] = [pickFirm(rng), pickMonth(rng), pickProduct(rng), drawCase(rng, { off: true })];
    if (!c) return null;
    const left = c.r.closingUnits;
    const answer = c.r.closing.absorption;
    return {
      text: `${f} makes ${p.many}. Its normal output is ${count(c.normal)} units a month. Its figures for ${m} are below. At what figure is the closing stock valued under absorption costing?`,
      tables: [periodTable(c, m)],
      conventions: [NO_OPENING, NO_WIP, 'Fixed production overhead is absorbed at a rate per unit based on normal output. The amount incurred was as budgeted.'],
      hints: ['Divide the fixed production overhead by the output on which the rate is based.', 'Then value only the units left.'],
      working: [
        { title: 'Fixed overhead rate', text: `${rupees(c.fixedProduction)} ÷ ${count(c.normal)} = ${rupees(c.fixedRate)}` },
        { title: 'Units left', text: `${count(c.made)} − ${count(c.sold)} = ${count(left)}` },
        { title: 'Value', text: `${count(left)} × (${rupees(c.variable)} + ${rupees(c.fixedRate)}) = ${rupees(answer)}` },
      ],
      explanation: `Each unit carries ${rupees(c.variable)} of variable production cost and ${rupees(c.fixedRate)} of fixed overhead. The rate rests on normal output, not on what was made in the month.`,
      answer,
      errors: [
        err(left * (c.variable + c.fixedProduction / c.made), 'Based the overhead rate on the units actually made.', 'The rate is fixed in advance on normal output, so that stock values do not swing with the output of one month.', true),
        err(c.r.closing.marginal, 'Left out the fixed production overhead.', 'That is the value under marginal costing.'),
        err(left * (c.variable + c.fixedRate + c.variableSelling), 'Added the variable selling cost.', 'Selling cost arises only when goods are sold, so it is never in stock.'),
        err(left * (c.variable + (c.fixedProduction + c.fixedOther) / c.normal), 'Spread the fixed selling and office cost over units as well.', 'Only production overhead is absorbed into units.'),
        err(left * (c.variable + c.fixedProduction / c.sold), 'Based the overhead rate on the units sold.', 'Overhead is absorbed by units made, at the rate for normal output.'),
      ],
    };
  },
  check: (q) => {
    const c = readPeriod(q);
    return (c.made - c.sold) * (c.variable + c.production / grab(q, /normal output is ([\d,]+)/));
  },
});

const underOver = computedTextTemplate({
  id: 'C22.under-or-over-absorbed',
  conceptId: 'c4',
  difficulty: 'medium',
  build(rng) {
    const [f, m, p] = [pickFirm(rng), pickMonth(rng), pickProduct(rng)];
    const normal = rng.step(2000, 6000, 200);
    const rate = rng.int(24, 85);
    const made = normal + 100 * rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
    const incurred = normal * rate + 500 * rng.pick([-9, -7, -5, -4, -3, 3, 4, 5, 7, 9]);
    const answer = made * rate - incurred;
    const errors = signedErrors(
      rng,
      answer,
      [
        err(made * rate - normal * rate, 'Compared the overhead absorbed with the budget.', 'What matters is the overhead really incurred.', true),
        err(normal * rate - incurred, 'Compared the budget with the overhead incurred.', 'Overhead is absorbed on the units actually made, so the output of the month counts.'),
        err(made * (incurred / normal) - incurred, 'Found the rate from the overhead incurred.', 'The rate is set in advance from the budget and normal output.'),
        err(made * rate - incurred + 2 * (normal - made) * rate, 'Took the change in output the wrong way.', 'Multiply the units really made by the rate.'),
      ],
      absorbedBy,
      { mistake: 'Read the direction the wrong way.', why: 'Overhead is under-absorbed when less was charged to units than was incurred.' },
    );
    if (!errors) return null;
    return {
      text: `${f} absorbs fixed production overhead at a rate per unit. For ${m} it budgeted ${rupees(normal * rate)} for its normal output of ${count(normal)} ${p.many}. It made ${count(made)} units and incurred ${rupees(incurred)}. What does its absorption costing show?`,
      conventions: ['The rate is based on the budget and on normal output.'],
      hints: ['How much was charged to the units made?', 'Compare that with what was spent.'],
      working: [
        { title: 'Rate', text: `${rupees(normal * rate)} ÷ ${count(normal)} = ${rupees(rate)} a unit` },
        { title: 'Absorbed', text: `${count(made)} × ${rupees(rate)} = ${rupees(made * rate)}` },
        { title: 'Against overhead incurred', text: `${rupees(made * rate)} against ${rupees(incurred)}: ${absorbedBy(answer).toLowerCase()}` },
      ],
      explanation: `The units took ${rupees(made * rate)} and ${rupees(incurred)} was incurred, so the overhead is ${absorbedBy(answer).toLowerCase()}.`,
      correct: absorbedBy(answer),
      errors,
    };
  },
  check: (q) => {
    const [budget = NaN, incurred = NaN] = amounts(q);
    return absorbedBy((budget / grab(q, /normal output of ([\d,]+)/)) * grab(q, /made ([\d,]+) units/) - incurred);
  },
});

const contributionWorking = (c: Case) => {
  const each = c.price - c.variable - c.variableSelling;
  return { each, step: { title: 'Contribution', text: `${count(c.sold)} × (${rupees(c.price)} − ${rupees(c.variable)} − ${rupees(c.variableSelling)}) = ${count(c.sold)} × ${rupees(each)} = ${rupees(c.sold * each)}` } };
};

const profitMarginal = figureTemplate({
  id: 'C22.profit-under-marginal',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, m, p, c] = [pickFirm(rng), pickMonth(rng), pickProduct(rng), drawCase(rng)];
    if (!c) return null;
    const { each, step } = contributionWorking(c);
    const answer = c.r.marginal;
    return {
      text: `${f} makes ${p.many}. What was its profit for ${m} under marginal costing?`,
      tables: [periodTable(c, m)],
      conventions: [NO_OPENING, NO_WIP],
      hints: ['Contribution comes from the units sold.', 'Which fixed costs belong to the month?'],
      working: [step, { title: 'Profit', text: `${rupees(c.sold * each)} − ${rupees(c.fixedProduction)} − ${rupees(c.fixedOther)} = ${rupees(answer)}` }],
      explanation: `The ${count(c.sold)} units sold contribute ${rupees(c.sold * each)}, and the whole fixed cost of the month comes off: ${rupees(answer)}.`,
      answer,
      errors: [
        err(c.r.absorption, 'Left the fixed overhead of the unsold units in stock.', 'That is absorption costing. Here the whole fixed cost is charged to the month.', true),
        err(c.made * each - c.fixedProduction - c.fixedOther, 'Took contribution on all the units made.', 'A unit contributes only when it is sold.'),
        err(answer + c.sold * c.variableSelling, 'Left out the variable selling cost.', 'It is a variable cost and comes off before contribution.'),
        err(answer + c.fixedOther, 'Left out the fixed selling and office cost.', 'All fixed costs of the month are charged against contribution.'),
        err(answer - (c.made - c.sold) * c.variable, 'Charged the variable cost of the unsold units too.', 'Unsold units are carried forward in stock at variable production cost.'),
      ],
    };
  },
  check: (q) => {
    const c = readPeriod(q);
    return c.sold * c.contribution - c.production - c.other;
  },
});

const profitAbsorption = figureTemplate({
  id: 'C22.profit-under-absorption',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, m, p, c] = [pickFirm(rng), pickMonth(rng), pickProduct(rng), drawCase(rng)];
    if (!c) return null;
    const answer = c.r.absorption;
    const full = c.variable + c.fixedRate;
    const gross = c.sold * (c.price - full);
    return {
      text: `${f} makes ${p.many}. What was its profit for ${m} under absorption costing?`,
      tables: [periodTable(c, m)],
      conventions: [NO_OPENING, NO_WIP, `Fixed production overhead is absorbed on normal output, which is the ${count(c.made)} units made in the month.`],
      hints: ['Find the full production cost of a unit first.', 'Selling costs are charged to the month, not to stock.'],
      working: [
        { title: 'Production cost per unit', text: `${rupees(c.variable)} + ${rupees(c.fixedProduction)} ÷ ${count(c.made)} = ${rupees(full)}` },
        { title: 'Gross profit', text: `${count(c.sold)} × (${rupees(c.price)} − ${rupees(full)}) = ${rupees(gross)}` },
        { title: 'Profit', text: `${rupees(gross)} − ${count(c.sold)} × ${rupees(c.variableSelling)} − ${rupees(c.fixedOther)} = ${rupees(answer)}` },
      ],
      explanation: `Units sold bear full production cost of ${rupees(full)} each. The unsold ${count(c.made - c.sold)} units carry their fixed overhead forward, and selling costs are charged in full: ${rupees(answer)}.`,
      answer,
      errors: [
        err(c.r.marginal, 'Charged the whole fixed production overhead to the month.', 'That is marginal costing. Here the unsold units take their share into stock.', true),
        err(answer + c.sold * c.variableSelling, 'Left out the variable selling cost.', 'It comes off the gross profit for every unit sold.'),
        err(answer + c.fixedOther, 'Left out the fixed selling and office cost.', 'It is a cost of the period under both systems.'),
        err(gross - c.made * c.variableSelling - c.fixedOther, 'Charged variable selling cost on the units made.', 'Selling cost arises only on units sold.'),
        err(answer + ((c.made - c.sold) * c.fixedOther) / c.made, 'Carried part of the fixed selling and office cost forward in stock.', 'Only production cost goes into stock.'),
      ],
    };
  },
  check: (q) => {
    const c = readPeriod(q);
    return c.sold * c.contribution - (c.production * c.sold) / c.made - c.other;
  },
});

const absorptionOff = figureTemplate({
  id: 'C22.absorption-profit-off-normal',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, m, p, c] = [pickFirm(rng), pickMonth(rng), pickProduct(rng), drawCase(rng, { off: true })];
    if (!c) return null;
    const answer = c.r.absorption;
    const full = c.variable + c.fixedRate;
    const before = c.sold * (c.price - full - c.variableSelling) - c.fixedOther;
    const gap = c.r.overAbsorbed;
    if (before < 5000) return null;
    const over = gap > 0;
    return {
      text: `${f} makes ${p.many}. Its normal output is ${count(c.normal)} units a month. What was its profit for ${m} under absorption costing?`,
      tables: [periodTable(c, m)],
      conventions: [NO_OPENING, NO_WIP, 'Fixed production overhead is absorbed on normal output, and the amount incurred was as budgeted.', VARIANCE_TO_PL],
      hints: ['The rate per unit rests on normal output.', 'Did the units made absorb more or less than was incurred?'],
      working: [
        { title: 'Production cost per unit', text: `${rupees(c.variable)} + ${rupees(c.fixedProduction)} ÷ ${count(c.normal)} = ${rupees(full)}` },
        { title: 'Before adjustment', text: `${count(c.sold)} × (${rupees(c.price)} − ${rupees(full)} − ${rupees(c.variableSelling)}) − ${rupees(c.fixedOther)} = ${rupees(before)}` },
        { title: over ? 'Over-absorbed' : 'Under-absorbed', text: `(${count(Math.max(c.made, c.normal))} − ${count(Math.min(c.made, c.normal))}) × ${rupees(c.fixedRate)} = ${rupees(Math.abs(gap))}` },
        { title: 'Profit', text: `${rupees(before)} ${over ? '+' : '−'} ${rupees(Math.abs(gap))} = ${rupees(answer)}` },
      ],
      explanation: `Output was ${over ? 'above' : 'below'} normal, so ${rupees(Math.abs(gap))} of fixed overhead was ${over ? 'over' : 'under'}-absorbed. It is ${over ? 'added to' : 'taken off'} the profit: ${rupees(answer)}.`,
      answer,
      errors: [
        err(before, `Left out the ${over ? 'over' : 'under'}-absorbed overhead.`, 'The units did not take exactly what was incurred, and the difference goes to the period’s profit.', true),
        err(before - gap, 'Adjusted for the difference in the wrong direction.', 'Over-absorption is added back; under-absorption is a further charge.'),
        err(c.r.marginal, 'Charged the whole fixed production overhead to the month.', 'That is marginal costing; the unsold units should carry part of it.'),
        err(c.sold * (c.price - c.variable - c.variableSelling - c.fixedProduction / c.made) - c.fixedOther, 'Based the overhead rate on the units actually made.', 'The question fixes the rate on normal output.'),
        err(answer + c.fixedOther, 'Left out the fixed selling and office cost.', 'It is charged to the period under both systems.'),
      ],
    };
  },
  check: (q) => {
    const c = readPeriod(q);
    const rate = c.production / grab(q, /normal output is ([\d,]+)/);
    return c.sold * c.contribution - c.production - c.other + (c.made - c.sold) * rate;
  },
});

const quarterProfit = figureTemplate({
  id: 'C22.marginal-profit-for-a-quarter',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p, u] = [pickFirm(rng), pickProduct(rng), drawUnit(rng)];
    const normal = rng.step(8000, 24_000, 800);
    const fixed = normal * u.fixed;
    const other = 4000 * rng.int(20, 60);
    const made = normal / 4 + rng.pick([100, 200, 300, 400]);
    const sold = made - rng.step(150, 700, 50);
    const each = u.price - production(u) - u.selling;
    const answer = sold * each - (fixed + other) / 4;
    if (answer < 20_000) return null;
    return {
      text: `${f} makes ${p.many} and sells them at ${rupees(u.price)} each. Variable production cost is ${rupees(production(u))} a unit and variable selling cost ${rupees(u.selling)}. For a whole year, fixed production overhead is ${rupees(fixed)} and other fixed cost ${rupees(other)}. In the first quarter it made ${count(made)} units and sold ${count(sold)}. What was the profit of the quarter under marginal costing?`,
      conventions: ['Fixed costs arise evenly through the year.', NO_OPENING, NO_WIP, `Normal output is ${count(normal)} units a year.`],
      hints: ['How much of the yearly fixed cost belongs to three months?', 'Which units bring in contribution?'],
      working: [
        { title: 'Contribution', text: `${count(sold)} × ${rupees(each)} = ${rupees(sold * each)}` },
        { title: 'Fixed cost of the quarter', text: `(${rupees(fixed)} + ${rupees(other)}) ÷ 4 = ${rupees((fixed + other) / 4)}` },
        { title: 'Profit', text: `${rupees(sold * each)} − ${rupees((fixed + other) / 4)} = ${rupees(answer)}` },
      ],
      explanation: `The units sold contribute ${rupees(sold * each)}. A quarter of each fixed cost is charged, whatever the output, which leaves ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer + (made - sold) * u.fixed, 'Carried the fixed overhead of the unsold units forward.', 'That gives the absorption costing profit.', true),
        err(sold * each - made * u.fixed - other / 4, 'Charged fixed production overhead at the rate per unit made.', 'Nothing is absorbed under marginal costing: a quarter of the year’s cost is charged.'),
        err(made * each - (fixed + other) / 4, 'Took contribution on the units made.', 'Contribution comes only from units sold.'),
        err(sold * each - fixed / 4, 'Left out the other fixed cost.', 'All fixed cost of the quarter comes off contribution.'),
        err(answer + sold * u.selling, 'Left out the variable selling cost.', 'It comes off before contribution.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, variable = NaN, selling = NaN, fixed = NaN, other = NaN] = amounts(q);
    return grab(q, /units and sold ([\d,]+)/) * (price - variable - selling) - fixed / 4 - other / 4;
  },
});

const twoProducts = figureTemplate({
  id: 'C22.profit-from-two-contributions',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const [a, b] = rng.shuffle(['Standard', 'Deluxe']) as [string, string];
    const line = () => ({ units: rng.step(600, 2400, 100), variable: rng.int(90, 260), each: rng.int(35, 110) });
    const [x, y] = [line(), line()];
    if (x.units === y.units || Math.abs(x.each - y.each) < 12) return null;
    const total = x.units * x.each + y.units * y.each;
    const fixed = 1000 * Math.round((total * (0.45 + 0.25 * rng.next())) / 1000);
    const answer = total - fixed;
    const half = (x.each + y.each) / 2;
    return {
      text: `${f} sells two models of one product. Fixed cost for ${m} was ${rupees(fixed)} in all. What was the profit?`,
      tables: [table(['Particulars', a, b], [['Units made and sold', count(x.units), count(y.units)], ['Selling price', rupees(x.variable + x.each), rupees(y.variable + y.each)], ['Variable cost per unit', rupees(x.variable), rupees(y.variable)]])],
      hints: ['Find the contribution of each model first.', 'The fixed cost is met once, from both together.'],
      working: [
        { title: a, text: `${count(x.units)} × ${rupees(x.each)} = ${rupees(x.units * x.each)}` },
        { title: b, text: `${count(y.units)} × ${rupees(y.each)} = ${rupees(y.units * y.each)}` },
        { title: 'Profit', text: `${rupees(total)} − ${rupees(fixed)} = ${rupees(answer)}` },
      ],
      explanation: `The two models together contribute ${rupees(total)}. The fixed cost comes off once, which leaves ${rupees(answer)}.`,
      answer,
      errors: [
        err((x.units + y.units) * half - fixed, 'Multiplied all the units by a simple average of the two contributions.', 'The models sell in different numbers, so each needs its own contribution.', true),
        err(total, 'Stopped at the total contribution.', 'The fixed cost still has to be met.'),
        err(total - 2 * fixed, 'Charged the fixed cost to each model.', 'It is one sum for the whole firm.'),
        err(total - fixed / 2, 'Charged only half of the fixed cost.', 'The whole of it must be met from the two contributions.'),
        err(x.units * x.each - fixed, 'Took the contribution of one model only.', 'Both models help to cover the fixed cost.'),
      ],
    };
  },
  check: (q) => [1, 2].reduce((s, i) => s + val(q, 'Units made and sold', i) * (val(q, 'Selling price', i) - val(q, 'Variable cost per unit', i)), 0) - (amounts(q)[0] ?? NaN),
});

// ---------------------------------------------------------------- the two profits compared

const gapBetween = computedTextTemplate({
  id: 'C22.gap-between-the-profits',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const [f, m, p, c] = [pickFirm(rng), pickMonth(rng), pickProduct(rng), drawCase(rng, { opening: true })];
    if (!c) return null;
    const open = c.opening?.units ?? 0;
    const close = c.r.closingUnits;
    const answer = c.r.absorption - c.r.marginal;
    const errors = signedErrors(
      rng,
      answer,
      [
        err((close - open) * (c.variable + c.fixedRate), 'Valued the change in stock at full cost.', 'Variable cost is treated alike by both systems; only the fixed overhead makes a gap.', true),
        err((close - open) * c.variable, 'Valued the change in stock at variable cost.', 'Variable cost is in stock under both systems, so it causes no gap.'),
        err(close * c.fixedRate, 'Counted the closing stock only.', 'The fixed overhead that came in with opening stock is charged in this month.'),
        err(-open * c.fixedRate, 'Counted the opening stock only.', 'The fixed overhead that leaves in closing stock matters too.'),
      ],
      higherUnder,
      { mistake: 'Named the wrong system.', why: 'When stock rises, absorption costing carries fixed overhead forward and shows more profit. When it falls, the opposite holds.' },
    );
    if (!errors) return null;
    return {
      text: `${f} makes ${p.many}. It began ${m} with ${count(open)} units in stock, made ${count(c.made)} and sold ${count(c.sold)}. A unit has ${rupees(c.variable)} of variable production cost and is charged ${rupees(c.fixedRate)} of fixed production overhead under absorption costing. How does the profit of the month compare under the two systems?`,
      conventions: ['The costs and rates per unit were the same in the month before.', VARIANCE_TO_PL],
      hints: ['By how many units did stock change?', 'Which cost is in stock under one system and not under the other?'],
      working: [
        { title: 'Closing stock', text: `${count(open)} + ${count(c.made)} − ${count(c.sold)} = ${count(close)} units` },
        { title: 'Change in stock', text: `${count(Math.abs(close - open))} units ${close > open ? 'up' : 'down'}` },
        { title: 'Fixed overhead in the change', text: `${count(Math.abs(close - open))} × ${rupees(c.fixedRate)} = ${rupees(Math.abs(answer))}` },
      ],
      explanation: `Stock went ${close > open ? 'up' : 'down'} by ${count(Math.abs(close - open))} units holding ${rupees(c.fixedRate)} of fixed overhead each. Profit is ${higherUnder(answer).toLowerCase()}.`,
      correct: higherUnder(answer),
      errors,
    };
  },
  check: (q) => higherUnder((grab(q, /made ([\d,]+)/) - grab(q, /and sold ([\d,]+)/)) * (amounts(q)[1] ?? NaN)),
});

const otherProfit = figureTemplate({
  id: 'C22.from-one-profit-to-the-other',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const rate = rng.int(18, 75);
    const [open, close] = [rng.step(200, 1200, 50), rng.step(200, 1200, 50)];
    if (Math.abs(open - close) < 150) return null;
    const gap = (close - open) * rate;
    const toAbsorption = rng.bool();
    const from = rng.step(80_000, 240_000, 1000) + rng.step(0, 900, 100);
    const answer = toAbsorption ? from + gap : from - gap;
    const [given, wanted] = toAbsorption ? ['marginal', 'absorption'] : ['absorption', 'marginal'];
    const sign = toAbsorption ? 1 : -1;
    return {
      text: `The ${given} costing profit of ${f} for ${m} is ${rupees(from)}. Stock was ${count(open)} units at the start and ${count(close)} units at the end. Fixed production overhead is absorbed at ${rupees(rate)} a unit. What is the profit under ${wanted} costing?`,
      conventions: ['The absorption rate was the same in the month before.', VARIANCE_TO_PL],
      hints: ['How much fixed overhead came in with stock, and how much went out?', 'Did stock rise or fall?'],
      working: [
        { title: 'Fixed overhead in closing stock', text: `${count(close)} × ${rupees(rate)} = ${rupees(close * rate)}` },
        { title: 'Fixed overhead in opening stock', text: `${count(open)} × ${rupees(rate)} = ${rupees(open * rate)}` },
        { title: 'Profit', text: `${rupees(from)} ${toAbsorption ? '+' : '−'} ${rupees(close * rate)} ${toAbsorption ? '−' : '+'} ${rupees(open * rate)} = ${rupees(answer)}` },
      ],
      explanation: `Stock ${close > open ? 'rose' : 'fell'}, so absorption costing shows ${close > open ? 'more' : 'less'} profit than marginal costing, by ${rupees(Math.abs(gap))}. The ${wanted} costing profit is ${rupees(answer)}.`,
      answer,
      errors: [
        err(from - sign * gap, 'Made the adjustment the wrong way round.', 'Closing stock carries fixed overhead out of the month and raises absorption profit; opening stock brings it in and lowers it.', true),
        err(from + sign * close * rate, 'Adjusted for closing stock only.', 'The fixed overhead in opening stock is charged to this month under absorption costing.'),
        err(from - sign * open * rate, 'Adjusted for opening stock only.', 'The fixed overhead in closing stock is carried forward under absorption costing.'),
        err(from + sign * (open + close) * rate, 'Added the two stocks together.', 'One brings fixed overhead in and the other takes it out, so they work against each other.'),
      ],
    };
  },
  check: (q) => {
    const [from = NaN, rate = NaN] = amounts(q);
    const gap = (grab(q, /and ([\d,]+) units at the end/) - grab(q, /Stock was ([\d,]+)/)) * rate;
    return q.prompt.text.startsWith('The marginal') ? from + gap : from - gap;
  },
});

const twoRates = figureTemplate({
  id: 'C22.reconcile-with-a-new-rate',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [old, now] = [rng.int(18, 60), rng.int(18, 60)];
    const [open, close] = [rng.step(300, 1500, 50), rng.step(300, 1500, 50)];
    if (Math.abs(old - now) < 4 || Math.abs(old - now) > 14 || Math.abs(open - close) < 100) return null;
    const profit = rng.step(90_000, 260_000, 1000);
    const answer = profit - close * now + open * old;
    return {
      text: `${f} made a profit of ${rupees(profit)} in 2026-27 under absorption costing. Opening stock of ${count(open)} units had been charged with fixed production overhead at ${rupees(old)} a unit, the rate of the year before. Closing stock of ${count(close)} units was charged at this year’s rate of ${rupees(now)}. What would the profit be under marginal costing?`,
      conventions: [FIFO_STOCK, VARIANCE_TO_PL],
      hints: ['Each stock holds fixed overhead at its own rate.', 'What did opening stock add to this year’s charge?'],
      working: [
        { title: 'In opening stock', text: `${count(open)} × ${rupees(old)} = ${rupees(open * old)}` },
        { title: 'In closing stock', text: `${count(close)} × ${rupees(now)} = ${rupees(close * now)}` },
        { title: 'Marginal costing profit', text: `${rupees(profit)} + ${rupees(open * old)} − ${rupees(close * now)} = ${rupees(answer)}` },
      ],
      explanation: `Marginal costing would not have charged the ${rupees(open * old)} brought in with opening stock, and would not have carried ${rupees(close * now)} out. The profit would be ${rupees(answer)}.`,
      answer,
      errors: [
        err(profit + (open - close) * now, 'Used this year’s rate for both stocks.', 'Opening stock was made last year and holds overhead at last year’s rate.', true),
        err(profit + close * now - open * old, 'Turned the adjustment round.', 'Going from absorption to marginal profit, overhead in closing stock comes off and overhead in opening stock is added.'),
        err(profit - close * now, 'Left out the opening stock.', 'Absorption costing charged its fixed overhead to this year; marginal costing did not.'),
        err(profit + (open - close) * old, 'Used last year’s rate for both stocks.', 'Closing stock was made this year.'),
        err(profit + open * old, 'Left out the closing stock.', 'Its fixed overhead was carried forward and must now be charged.'),
      ],
    };
  },
  check: (q) => {
    const [profit = NaN, old = NaN, now = NaN] = amounts(q);
    return profit + grab(q, /Opening stock of ([\d,]+)/) * old - grab(q, /Closing stock of ([\d,]+)/) * now;
  },
});

const closingFromProfits = figureTemplate({
  id: 'C22.closing-stock-from-two-profits',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [f, m] = [pickFirm(rng), pickMonth(rng)];
    const rate = rng.pick([20, 24, 25, 30, 32, 36, 40, 45, 50]);
    const variable = rate * rng.pick([2, 3, 4]);
    const [open, close] = [rng.step(300, 1500, 50), rng.step(300, 1500, 50)];
    if (Math.abs(open - close) < 150) return null;
    const gap = (close - open) * rate;
    const marginal = rng.step(90_000, 260_000, 500);
    const change = close - open;
    return {
      text: `For ${m} ${f} finds a profit of ${rupees(marginal)} under marginal costing and ${rupees(marginal + gap)} under absorption costing. Opening stock was ${count(open)} units. A unit has a variable production cost of ${rupees(variable)} and absorbs ${rupees(rate)} of fixed production overhead. How many units were in closing stock?`,
      conventions: ['The costs and rates per unit were the same in the month before.', VARIANCE_TO_PL],
      hints: ['What does the gap between the profits stand for?', 'Which way did stock move?'],
      working: [
        { title: 'Gap between the profits', text: `${rupees(Math.abs(gap))}, with ${gap > 0 ? 'absorption' : 'marginal'} costing higher, so stock ${gap > 0 ? 'rose' : 'fell'}` },
        { title: 'Change in stock', text: `${rupees(Math.abs(gap))} ÷ ${rupees(rate)} = ${count(Math.abs(change))} units` },
        { title: 'Closing stock', text: `${count(open)} ${gap > 0 ? '+' : '−'} ${count(Math.abs(change))} = ${count(close)} units` },
      ],
      explanation: `The gap is the fixed overhead in the change of stock. ${count(Math.abs(change))} units ${gap > 0 ? 'more' : 'fewer'} than at the start leaves ${count(close)}.`,
      answer: close,
      errors: [
        err(open - change, 'Moved the stock the wrong way.', 'Absorption profit is the higher one when stock has risen.', true),
        err(Math.abs(change), 'Gave the change in stock.', 'The change is added to, or taken from, the opening stock.'),
        err(open + gap / (rate + variable), 'Divided the gap by the full cost of a unit.', 'Only fixed overhead makes the profits differ.'),
        err(open + gap / variable, 'Divided the gap by the variable cost of a unit.', 'Variable cost is treated alike by both systems.'),
      ],
    };
  },
  check: (q) => {
    const [marginal = NaN, absorption = NaN, , rate = NaN] = amounts(q);
    return grab(q, /stock was ([\d,]+)/) + (absorption - marginal) / rate;
  },
});

const moreOutput = figureTemplate({
  id: 'C22.profit-raised-by-output',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p, u] = [pickFirm(rng), pickProduct(rng), drawUnit(rng)];
    const sold = rng.step(4000, 9000, 500);
    const first = sold + rng.step(200, 800, 100);
    const second = first + rng.step(300, 1400, 100);
    const each = u.price - production(u) - u.selling;
    const answer = (second - first) * u.fixed;
    return {
      text: `${f}, a new firm, sold ${count(sold)} ${p.many} in its first year and the same number in its second. It made ${count(first)} in the first year and ${count(second)} in the second. Each unit sells at ${rupees(u.price)}, has a variable production cost of ${rupees(production(u))} and a variable selling cost of ${rupees(u.selling)}, and absorbs ${rupees(u.fixed)} of fixed production overhead. Prices, rates and fixed costs did not change. By how much is the second year’s absorption costing profit higher than the first year’s?`,
      conventions: [VARIANCE_TO_PL, 'The absorption rate is based on a normal output that is the same in both years.'],
      hints: ['Would the marginal costing profit differ between the years?', 'How much fixed overhead does each year pass on in stock?'],
      working: [
        { title: 'Marginal costing profit', text: 'The same in both years, because sales, prices and fixed costs are the same.' },
        { title: 'Fixed overhead carried forward', text: `Year 1: ${count(first - sold)} units more in stock. Year 2: a further ${count(second - sold)} units.` },
        { title: 'Extra profit', text: `(${count(second - sold)} − ${count(first - sold)}) × ${rupees(u.fixed)} = ${rupees(answer)}` },
      ],
      explanation: `The second year adds ${count(second - first)} units more to stock than the first year did, and each takes ${rupees(u.fixed)} of fixed overhead out of the year. Profit looks ${rupees(answer)} better though no more was sold.`,
      answer,
      errors: [
        err((second - sold) * u.fixed, 'Took the whole addition to stock in the second year.', 'The first year also passed fixed overhead on in its own addition to stock.', true),
        err((first - sold) * u.fixed, 'Took the addition to stock in the first year.', 'The question asks how much more the second year carries forward than the first did.'),
        err((second - first) * each, 'Counted contribution on the extra units made.', 'They were not sold, so they contributed nothing.'),
        err((second - first) * (production(u) + u.fixed), 'Valued the extra units at full production cost.', 'Their variable cost was spent and then carried in stock, so it leaves profit unchanged.'),
        err((second - sold + first - sold) * u.fixed, 'Took the whole stock at the end of the second year.', 'Compare the addition to stock in the two years, not the stock itself.'),
        err((second - first) * (u.price - production(u) - u.selling - u.fixed), 'Counted the full-cost profit on the extra units made.', 'Units still in stock have earned nothing.'),
      ],
    };
  },
  check: (q) => (grab(q, /and ([\d,]+) in the second\./) - grab(q, /made ([\d,]+) in the first/)) * (amounts(q)[3] ?? NaN),
});

// ---------------------------------------------------------------- c7: differential cost

const differential = figureTemplate({
  id: 'C22.differential-cost',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const units = rng.step(6000, 16_000, 500);
    const more = rng.step(1000, 3000, 500);
    const variable = rng.int(60, 180);
    const semi = 1000 * rng.int(40, 90);
    const semiUp = 1000 * rng.int(3, 12);
    const fixed = 1000 * rng.int(180, 420);
    const fixedUp = 1000 * rng.int(8, 30);
    const answer = more * variable + semiUp + fixedUp;
    const total = (units + more) * variable + semi + semiUp + fixed + fixedUp;
    return {
      text: `${f} now makes ${count(units)} ${p.many} a year and could make ${count(units + more)}. What is the differential cost of the extra units?`,
      tables: [
        table(['Cost', `At ${count(units)} units`, `At ${count(units + more)} units`], [
          ['Variable cost', rupees(units * variable), rupees((units + more) * variable)],
          ['Semi-variable cost', rupees(semi), rupees(semi + semiUp)],
          ['Fixed cost', rupees(fixed), rupees(fixed + fixedUp)],
        ]),
      ],
      hints: ['Compare the whole cost at the two levels.'],
      working: [
        { title: 'Change in each cost', text: `Variable ${rupees(more * variable)}, semi-variable ${rupees(semiUp)}, fixed ${rupees(fixedUp)}` },
        { title: 'Differential cost', text: `${rupees(more * variable)} + ${rupees(semiUp)} + ${rupees(fixedUp)} = ${rupees(answer)}` },
      ],
      explanation: `Differential cost is the whole change in cost between the two levels, with any step in fixed cost: ${rupees(answer)}.`,
      answer,
      errors: [
        err(more * variable, 'Took the change in variable cost only.', 'Semi-variable and fixed costs change here too, and they belong to the choice.', true),
        err(more * variable + semiUp, 'Left out the rise in fixed cost.', 'A fixed cost that moves with the choice is part of its differential cost.'),
        err((total * more) / (units + more), 'Took the average cost per unit for the extra units.', 'Most of the fixed cost is there already and is not caused by the extra units.'),
        err(more * variable + semi + semiUp + fixedUp, 'Counted the whole semi-variable cost at the higher level.', 'Only the part that changes is differential.'),
      ],
    };
  },
  check: (q) => ['Variable cost', 'Semi-variable cost', 'Fixed cost'].reduce((s, l) => s + val(q, l, 2) - val(q, l, 1), 0),
});

export const figureTemplates: Template[] = [
  contributionPerUnit, oneMoreUnit, stockMarginal, stockAbsorption, underOver, profitMarginal, profitAbsorption, absorptionOff, quarterProfit,
  twoProducts, gapBetween, otherProfit, twoRates, closingFromProfits, moreOutput, differential,
].map((t) => twoMarks(t));
