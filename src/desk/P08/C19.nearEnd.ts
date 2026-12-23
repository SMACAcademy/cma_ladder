/** C19.d3: a contract near completion, with its estimated profit shared out in the four usual ways. */
import { estimatedProfit } from '@/engine/costing/contract';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { YEAR_END, pickBuilder, pickWork, unitOf } from './C19.shared';
import { agrees, figure, inr, num, step } from './kit';

const near = (x: number) => 1000 * Math.round(x / 1000);

function build(rng: Rng): DeskSheet | null {
  const [done, spent, paid] = [rng.pick([80, 85, 90]), rng.pick([75, 80, 85, 90]), rng.pick([75, 80, 90])];
  if (done === spent) return null;
  const price = 100_000 * rng.int(24, 80);
  const total = 10_000 * Math.round((price * (0.1 + 0.08 * rng.next())) / 10_000);
  const totalCost = price - total;
  const costToDate = (totalCost * spent) / 100;
  const costToCome = totalCost - costToDate;
  const ohPct = rng.pick([20, 25, 30, 40]);
  const [w1, w2] = [near(costToDate * 0.3), near(costToCome * 0.32)];
  const [d1, d2] = [near(costToDate * 0.08), near(costToCome * 0.07)];
  const allowance = near(costToCome * 0.05);
  const [oh1, oh2] = [(w1 * ohPct) / 100, (w2 * ohPct) / 100];
  const m1 = costToDate - w1 - d1 - oh1;
  const m2 = costToCome - w2 - d2 - oh2 - allowance;
  if (m2 < 10_000 || allowance < 5000) return null;
  const certified = (price * done) / 100;
  const cash = (certified * paid) / 100;
  const r = estimatedProfit({ price, costToDate, costToCome, certified, cash });
  const ways = [r.byWork, r.byWorkAndCash, r.byCost, r.byCostAndCash];
  if (!ways.every((x) => Number.isInteger(Math.round(x * 1e6) / 1e6))) return null;
  const [byWork, byWorkAndCash, byCost, byCostAndCash] = ways.map((x) => Math.round(x)) as [number, number, number, number];
  const lowest = byWorkAndCash < byCostAndCash ? 'work certified, reduced for cash' : 'cost, reduced for cash';
  const [firm, work] = [pickBuilder(rng), pickWork(rng)];

  const checkpoints: Checkpoint[] = [
    { id: 'totalCost', label: 'Estimated total cost of the contract', unit: 'rupees', value: totalCost, tolerance: 1, look: 'Add cost to date and further cost for every element, with overheads on both lots of wages, and the allowance for contingencies.' },
    { id: 'total', label: 'Estimated total profit', unit: 'rupees', value: total, tolerance: 1, look: 'Contract price less estimated total cost.', fromOwn: (own) => price - (own.totalCost ?? 0) },
    { id: 'byWork', label: 'Profit to date by work certified', unit: 'rupees', value: byWork, tolerance: 1, look: 'Multiply by work certified ÷ contract price.', fromOwn: (own) => ((own.total ?? 0) * certified) / price },
    { id: 'byWorkCash', label: 'Profit to date by work certified, reduced for cash', unit: 'rupees', value: byWorkAndCash, tolerance: 1, look: 'Multiply the last figure by cash received ÷ work certified.', fromOwn: (own) => ((own.byWork ?? 0) * cash) / certified },
    { id: 'byCost', label: 'Profit to date by cost', unit: 'rupees', value: byCost, tolerance: 1, look: 'Multiply estimated profit by cost to date ÷ estimated total cost.', fromOwn: (own) => ((own.total ?? 0) * costToDate) / (own.totalCost ?? 1) },
    { id: 'byCostCash', label: 'Profit to date by cost, reduced for cash', unit: 'rupees', value: byCostAndCash, tolerance: 1, look: 'Multiply the last figure by cash received ÷ work certified.', fromOwn: (own) => ((own.byCost ?? 0) * cash) / certified },
  ];
  return {
    prompt: {
      text: `${firm} has almost finished a contract for ${work} at a price of ${inr(price)}. Work worth ${inr(certified)} has been certified up to ${YEAR_END}, and ${inr(cash)} has been received. The costs are given below. An allowance of ${inr(allowance)} for contingencies is to be added to the further cost.\n\n(a) Prepare a statement of the estimated total cost and the estimated profit on the contract.\n(b) Work out the profit to date in the four usual ways: by work certified and by cost, each with and without a reduction for cash.\n(c) Which way is the most cautious here?`,
      tables: [
        {
          head: ['Particulars', `Cost up to ${YEAR_END}`, 'Further cost to finish'],
          rows: [
            ['Materials', inr(m1), inr(m2)],
            ['Wages', inr(w1), inr(w2)],
            ['Direct expenses', inr(d1), inr(d2)],
            ['Overheads, on wages', `${ohPct}%`, `${ohPct}%`],
          ],
        },
      ],
    },
    conventions: ['Work certified is compared with the contract price, cost to date with estimated total cost, and cash received with work certified.', 'The allowance for contingencies is part of the estimated total cost and not of the cost to date.'],
    checkpoints,
    answer: [
      {
        text: '**(a) Statement of estimated total cost and profit**',
        tables: [
          {
            head: ['Particulars', 'To date ₹', 'Further ₹', 'Total ₹'],
            rows: [
              ['Materials', num(m1), num(m2), num(m1 + m2)],
              ['Wages', num(w1), num(w2), num(w1 + w2)],
              ['Direct expenses', num(d1), num(d2), num(d1 + d2)],
              [`Overheads (${ohPct}% of wages)`, num(oh1), num(oh2), num(oh1 + oh2)],
              ['Allowance for contingencies', '—', num(allowance), num(allowance)],
              ['**Estimated total cost**', `**${num(costToDate)}**`, `**${num(costToCome)}**`, `**${num(totalCost)}**`],
              ['Estimated profit (balance)', '', '', num(total)],
              ['**Contract price**', '', '', `**${num(price)}**`],
            ],
          },
        ],
      },
      {
        text: [
          '**(b) Profit to date**',
          `1. By work certified: ${inr(total)} × ${inr(certified)} ÷ ${inr(price)} = ${inr(byWork)}.`,
          `2. The same, reduced for cash: ${inr(byWork)} × ${inr(cash)} ÷ ${inr(certified)} = ${inr(byWorkAndCash)}.`,
          `3. By cost: ${inr(total)} × ${inr(costToDate)} ÷ ${inr(totalCost)} = ${inr(byCost)}.`,
          `4. The same, reduced for cash: ${inr(byCost)} × ${inr(cash)} ÷ ${inr(certified)} = ${inr(byCostAndCash)}.`,
          '',
          `**(c)** The most cautious way is by ${lowest}: it takes the least profit, ${inr(Math.min(...ways.map(Math.round)))}, before the contract is finished.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Statement with cost to date and further cost for materials, wages and direct expenses'),
      step(0.5, `Overheads worked out on both lots of wages, ${inr(oh1)} and ${inr(oh2)}`),
      step(0.5, 'Allowance for contingencies added to the further cost'),
      step(1, `Estimated total cost of ${inr(totalCost)}`),
      step(0.5, `Estimated profit of ${inr(total)}`),
      step(1, `Profit by work certified, ${inr(byWork)}`),
      step(0.5, `The same reduced for cash, ${inr(byWorkAndCash)}`),
      step(1, `Profit by cost to date, ${inr(byCost)}`),
      step(0.5, `The same cut for cash not received, ${inr(byCostAndCash)}`),
      step(0.5, `Part (c): names the way that takes the least profit, by ${lowest}`),
    ],
    watch: [
      'Use estimated profit on the **whole** contract. The one-third and two-thirds fractions are for contracts that are not near completion.',
      'Match each pair: work certified with price, cost to date with total cost, cash with work certified.',
      'The allowance for contingencies is a further cost. It lowers the estimated profit.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [price = NaN, certified = NaN, cash = NaN, allowance = NaN] = [...s.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
  const column = (col: number) => figure(s, 'Materials', col) + figure(s, 'Direct expenses', col) + figure(s, 'Wages', col) * (1 + figure(s, 'Overheads, on wages', col) / 100);
  const [spent, further] = [column(1), column(2) + allowance];
  const profit = price - spent - further;
  const [work, cost, paid] = [certified / price, spent / (spent + further), cash / certified];
  return agrees(s, { totalCost: spent + further, total: profit, byWork: profit * work, byWorkCash: profit * work * paid, byCost: profit * cost, byCostCash: profit * cost * paid });
}

export const nearEndUnit = unitOf(3, 'Estimated profit on a contract near completion', 'A statement of estimated profit, and the profit to date in four ways', { build, verify });
