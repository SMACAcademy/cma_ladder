/** K30.d1, a whole question: a month in which more was made than sold, in both systems, and a wish to make still more. */
import { fixedOverhead } from '@/engine/costing/overheadSales';
import { twoSystems } from '@/engine/strategic/twoSystems';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, apart, at, eitherWay, grab, inr, num, nums, pickFirm, pickMonth, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K30');

const GOODS = [['ceiling fans', 'fan'], ['pressure cookers', 'cooker'], ['school desks', 'desk'], ['bicycles for children', 'bicycle'], ['garden pumps', 'pump']] as const;

function build(rng: Rng): DeskSheet | null {
  const [goods, one] = rng.pick(GOODS);
  const hours = rng.int(2, 4);
  const hourly = rng.step(20, 60, 5);
  const rate = hours * hourly;
  const variableCost = rng.step(300, 800, 20);
  const margin = rng.step(60, 180, 10);
  const price = variableCost + rate + margin;
  const planned = rng.step(2000, 5000, 100);
  const sold = planned - rng.step(150, 500, 50);
  const made = planned + eitherWay(rng, [50, 100, 150, 200, 250, 300]);
  const actualPrice = price + eitherWay(rng, [5, 10, 15, 20]);
  const variable = eitherWay(rng, [6000, 8000, 11_000, 14_000, 18_000]);
  const worked = made * hours + eitherWay(rng, [100, 150, 200, 300]);
  const fixedActual = planned * rate + eitherWay(rng, [5000, 8000, 12_000, 15_000]);
  const m = twoSystems({ budgeted: planned, made, sold, price, actualPrice, variableCost, fixedRate: rate, fixedActual, variable });
  const f = fixedOverhead({ rate: hourly, budgetedHours: planned * hours, standardHours: made * hours, hoursWorked: worked, actual: fixedActual });
  const [a, c] = [m.absorption, m.marginal];
  if (made <= sold || !apart(f.efficiency, f.capacity, a.fixedVolume, a.salesVolume, m.salesPrice, m.expenditure) || c.profit < 20_000) return null;
  const spentVariable = made * variableCost - variable;
  const stock = made - sold;
  const better = a.profit > m.budget;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${goods}. For ${pickMonth(rng)} it planned to make and sell ${num(planned)}. Demand was weaker, and ${num(sold)} were sold at ${inr(actualPrice)}. The works made ${num(made)} in ${num(worked)} hours. There was no stock at the start.\n\n(a) Lead from the budgeted to the actual profit under absorption costing. Split the fixed overhead volume variance into efficiency and capacity.\n(b) Do the same under marginal costing.\n(c) Prove both profits, and explain the gap between them.\n(d) The managing director reads only the statement in absorption costing. For next month the director wants to make still more, “so that the overheads are well absorbed”. Advise the director.`,
      tables: [
        {
          head: ['Particulars', `Standard for a ${one}`, 'Actual for the month'],
          rows: [
            ['Selling price', inr(price), inr(actualPrice)],
            ['Variable cost', inr(variableCost), `${inr(spentVariable)} for all that was made`],
            ['Fixed overheads', `${hours} hours at ${inr(hourly)}`, inr(fixedActual)],
          ],
        },
      ],
    },
    conventions: ['Show the variances of variable cost in one line. Stock is valued at standard cost, and all variances are charged to the month.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('budget', 'Budgeted profit', m.budget, `Price less variable cost less fixed overheads of a ${one}, × units planned.`),
      rupeeCheck('atProfit', 'Sales volume variance under absorption costing, adverse', -a.salesVolume, 'Units sold less units planned × profit a unit.'),
      rupeeCheck('atContribution', 'Sales volume variance under marginal costing, adverse', -c.salesVolume, 'The same units × contribution a unit.'),
      rupeeCheck('volume', towards('Fixed overhead volume variance', a.fixedVolume), Math.abs(a.fixedVolume), 'Units made less units planned × fixed overheads a unit.'),
      rupeeCheck('absorption', 'Actual profit under absorption costing', a.profit, 'Budgeted profit and all the variances of this system.', (own) => (own.budget ?? 0) - (own.atProfit ?? 0) + Math.sign(a.fixedVolume) * (own.volume ?? 0) + m.salesPrice + variable + m.expenditure),
      rupeeCheck('marginal', 'Actual profit under marginal costing', c.profit, 'No volume variance of fixed overheads here.', (own) => (own.budget ?? 0) - (own.atContribution ?? 0) + m.salesPrice + variable + m.expenditure),
    ],
    answer: [
      { text: `**Workings**\nFixed overheads a unit: ${hours} × ${inr(hourly)} = ${inr(rate)}. Profit a unit: ${inr(price)} − ${inr(variableCost)} − ${inr(rate)} = ${inr(margin)}. Contribution a unit: ${inr(margin + rate)}.\nBudgeted fixed overheads: ${num(planned)} × ${inr(rate)} = ${inr(planned * rate)}. Hours: budgeted ${num(planned * hours)}, standard for the output ${num(made * hours)}, worked ${num(worked)}.` },
      {
        text: '**(a) and (b) From budgeted to actual profit**',
        tables: [
          statement('One month in two systems (₹)', ['Working', 'Absorption', 'Marginal'], [
            ['Budgeted profit', `${num(planned)} × ${inr(margin)}`, m.budget, m.budget],
            ['Sales volume', `${num(planned - sold)} × ${margin}, or × ${margin + rate}`, tag(a.salesVolume), tag(c.salesVolume)],
            ['Sales price', `${num(sold)} × (${num(actualPrice)} − ${num(price)})`, tag(m.salesPrice), tag(m.salesPrice)],
            ['Variable cost', `${num(made * variableCost)} − ${num(spentVariable)}`, tag(variable), tag(variable)],
            ['Fixed overhead expenditure', `${num(planned * rate)} − ${num(fixedActual)}`, tag(m.expenditure), tag(m.expenditure)],
            ['Fixed overhead efficiency', `(${num(made * hours)} − ${num(worked)}) × ${hourly}`, tag(f.efficiency), 'Does not arise'],
            ['Fixed overhead capacity', `(${num(worked)} − ${num(planned * hours)}) × ${hourly}`, tag(f.capacity), 'Does not arise'],
            ['**Actual profit**', null, a.profit, c.profit],
          ]),
        ],
      },
      {
        text: `**(c) Proof and gap**\nMarginal costing: sales ${inr(sold * actualPrice)}, less variable cost of the units sold ${inr(sold * variableCost)}, variable cost variance ${way(variable)}, less fixed overheads ${inr(fixedActual)}: ${inr(c.profit)}.\nAbsorption costing: the same, but ${num(stock)} units in stock keep ${inr(rate)} each of the fixed overheads: ${inr(c.profit)} + ${inr(m.inStock)} = ${inr(a.profit)}.\nEfficiency and capacity together are the volume variance of ${way(a.fixedVolume)}.`,
      },
      {
        text: [
          '**(d) Advice**',
          `**Do not make more until the ${num(stock)} units in stock are sold.**`,
          `- ${num(planned - sold)} fewer were sold than planned. ${better ? `Yet the statement shows ${inr(a.profit)}, more than the budget.` : `The statement shows ${inr(a.profit)}, and makes the month look better than it was.`} ${inr(m.inStock)} of it lies in the store. The month really brought ${inr(c.profit)}.`,
          `- Each further unit without a buyer lifts the profit of absorption costing by ${inr(rate)}. It earns nothing, and it costs ${inr(variableCost)} in cash as well as room in the store.`,
          `- Overheads are paid by contribution. Each ${one} that is really sold brings ${inr(actualPrice - variableCost)}. So ask the sales office why demand is weak${actualPrice > price ? ', and whether the higher price has a part in it' : ', although the price was cut'}.`,
          '- Plan next month’s output from the orders less the stock. The volume variance will then be adverse, and this is no fault of the works.',
          '- Let the director have both profits each month, with the overheads in stock as one line between them.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Profit of ${inr(margin)} and contribution of ${inr(margin + rate)} a unit`),
      step(0.5, `Budgeted profit of ${inr(m.budget)}`),
      step(0.5, `Sales volume in both systems: ${way(a.salesVolume)} and ${way(c.salesVolume)}`),
      step(0.5, `Sales price ${way(m.salesPrice)} and variable cost ${way(variable)}`),
      step(0.5, `Fixed overhead expenditure ${way(m.expenditure)} in both`),
      step(1, `Efficiency ${way(f.efficiency)} and capacity ${way(f.capacity)}, in absorption costing only`),
      step(0.5, `Profit of ${inr(a.profit)} under absorption costing`),
      step(0.5, `Profit of ${inr(c.profit)} under marginal costing`),
      step(0.5, 'Proof of both profits from the actual figures'),
      step(0.5, `The gap of ${inr(m.inStock)} explained by the units in stock`),
      step(0.5, 'Clear advice against more output'),
      step(0.5, 'Reason: absorbed overheads in stock are no money earned'),
      step(0.5, 'What to do: sell the stock, plan output from orders, report both profits'),
    ],
    watch: [
      'Write planned, made and sold side by side. Sales volume uses sold, and overhead volume uses made.',
      'The variable cost variance is worked on the units made, in both systems.',
      'If the gap of your two profits is not stock × fixed overheads a unit, look for a slip before you go on.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [planned, sold, made] = [grab(s, /make and sell ([\d,]+)\./), grab(s, /and ([\d,]+) were sold/), grab(s, /works made ([\d,]+) in/)];
  const [p, ap, v, spent, actual] = [at(s, 0, 0, 1), at(s, 0, 0, 2), at(s, 0, 1, 1), at(s, 0, 1, 2), at(s, 0, 2, 2)];
  const [h = NaN, w = NaN] = nums(s, 0, 2, 1);
  const f = h * w;
  // From the accounts: sales, cost of what was sold, and the variances charged to the month.
  const marginal = sold * ap - spent + (made - sold) * v - actual;
  return agrees(s, {
    budget: planned * (p - v - f), atProfit: (planned - sold) * (p - v - f), atContribution: (planned - sold) * (p - v), volume: Math.abs(made - planned) * f,
    absorption: marginal + (made - sold) * f, marginal,
  });
}
export const monthUnit = unitOf(1, 'More made than sold', 'One month in absorption and in marginal costing, the gap between the profits, and advice on output', { build, verify });
