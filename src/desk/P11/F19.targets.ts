/** F19.d3: working back from a payback limit and a wanted accounting rate to the sales that a project needs. */
import { toDecimals } from '@/engine/math/round';
import { averageInvestment } from '@/engine/finance/investment';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, statement, tidy, unitCheck } from './finance.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const GOODS = [['a moulding machine', 'buckets'], ['a printing machine', 'calendars'], ['a knitting machine', 'sweaters'], ['a filling machine', 'bottles of syrup'], ['a stamping press', 'steel plates'], ['a sewing line', 'uniforms']] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickFirm(rng);
  const [machine, goods] = rng.pick(GOODS);
  const [limit, life] = rng.pick([[3, 5], [4, 6], [3, 6], [4, 8], [5, 8]] as const);
  const tax = rng.pick([20, 25, 30, 40]);
  const target = rng.pick([12, 15, 16, 18, 20, 24]);
  const cost = rng.step(600_000, 1_800_000, 60_000);
  const scrap = rng.step(60_000, 240_000, 60_000);
  const each = rng.pick([20, 25, 40, 50, 80]);
  const fixed = rng.step(60_000, 200_000, 10_000);
  const kept = 1 - tax / 100;
  const dep = (cost - scrap) / life;
  const flow = cost / limit;
  const shield = (dep * tax) / 100;
  const byPayback = tidy((flow - shield) / kept);
  const base = averageInvestment(cost, scrap);
  const profit = (base * target) / 100;
  const byReturn = tidy(profit / kept + dep);
  const need = Math.max(byPayback, byReturn);
  const units = (need + fixed) / each;
  if (!clean(dep, flow, shield, byPayback, base, profit, profit / kept, byReturn, units) || Math.abs(byPayback - byReturn) < 10_000 || units > 60_000) return null;
  const binding = byPayback > byReturn ? 'payback' : 'return';
  const short = Math.min(byPayback, byReturn);

  return {
    prompt: {
      text: `${firm} may buy ${machine} for ${inr(cost)} to make ${goods}. It will last ${life} years and then be sold for ${inr(scrap)}. Each unit brings a contribution of ${inr(each)}. Fixed running costs, paid in cash, are ${inr(fixed)} a year. The tax rate is ${tax}%.\n\nThe firm has two rules. The outlay must be recovered within ${limit} years, and the accounting rate of return on the average investment must be at least ${target}% after tax. Sales will be the same each year.\n\n(a) What cash profit, before depreciation and tax, does the payback rule need each year?\n(b) What cash profit does the rule on return need?\n(c) How many units must be sold each year to satisfy both rules?\n(d) What does the result say about the two rules?`,
    },
    conventions: ['Depreciation is by equal amounts, down to the sale price, in the books and for tax.', 'Within a year, cash comes in evenly. Tax is paid in the same year.'],
    checkpoints: [
      rupeeCheck('flow', 'Yearly cash flow after tax that the payback rule needs', flow, 'With equal flows, how much a year returns the whole outlay in time?'),
      rupeeCheck('byPayback', 'Cash profit that the payback rule needs', byPayback, 'A part of the cash flow is the tax saved by depreciation. Only the rest has to come from cash profit after tax.', (o) => ((o.flow ?? 0) - shield) / kept),
      rupeeCheck('base', 'Average investment', base, 'Halfway between the first and the last value.'),
      rupeeCheck('byReturn', 'Cash profit that the rule on return needs', byReturn, 'Go back from profit after tax to profit before tax. Then add depreciation.', (o) => ((o.base ?? 0) * target) / 100 / kept + dep),
      unitCheck('units', 'Units to be sold each year', units, 'Take the stricter rule. The contribution has to cover the fixed costs as well.', (o) => (Math.max(o.byPayback ?? 0, o.byReturn ?? 0) + fixed) / each),
    ],
    answer: [
      { text: `**Working:** depreciation = (${inr(cost)} − ${inr(scrap)}) ÷ ${life} = ${inr(dep)} a year.` },
      { text: `**(a) Payback rule**\nCash flow needed: ${inr(cost)} ÷ ${limit} = ${inr(flow)} a year after tax.\nDepreciation saves tax of ${tax}% × ${inr(dep)} = ${inr(shield)}.\nCash profit = (${inr(flow)} − ${inr(shield)}) ÷ ${toDecimals(kept, 2)} = **${inr(byPayback)}**.` },
      { text: `**(b) Rule on return**\nAverage investment: (${inr(cost)} + ${inr(scrap)}) ÷ 2 = ${inr(base)}.\nProfit after tax: ${target}% of it = ${inr(profit)}. Before tax: ÷ ${toDecimals(kept, 2)} = ${inr(profit / kept)}.\nCash profit = ${inr(profit / kept)} + ${inr(dep)} = **${inr(byReturn)}**.` },
      { text: `**(c) Sales**\nThe rule on ${binding} asks for more, so it decides.\nContribution needed: ${inr(need)} + ${inr(fixed)} = ${inr(need + fixed)}.\n${inr(need + fixed)} ÷ ${inr(each)} = **${num(units)} units** a year.`, tables: [
        statement(`Proof at ${num(units)} units`, ['Amount (₹)'], [
          ['Contribution', units * each],
          ['Less: fixed running costs', -fixed],
          ['Cash profit', need],
          ['Less: depreciation', -dep],
          ['Profit before tax', need - dep],
          [`Less: tax at ${tax}%`, -((need - dep) * tax) / 100],
          ['**Profit after tax**', (need - dep) * kept],
          ['Add: depreciation', dep],
          ['**Cash flow after tax**', (need - dep) * kept + dep],
        ]),
      ] },
      { text: `**(d) The two rules**\nThe ${binding === 'payback' ? 'rule on return' : 'payback rule'} alone would be satisfied by ${inr(short)}, so it adds nothing here. ${binding === 'payback' ? 'A short limit asks for fast cash, even from a machine that goes on earning for years after it.' : 'The machine gives its cost back in time before its profit reaches the target.'} Neither rule discounts, and neither shows what the machine adds in today’s money. Net present value at the cost of capital should decide.` },
    ],
    guide: [
      step(0.5, `Depreciation of ${inr(dep)}`),
      step(0.5, `Cash flow of ${inr(flow)} for the payback rule`),
      step(1, 'Tax saved by depreciation taken off, and the tax undone'),
      step(1, `Average investment of ${inr(base)} and the profit that it asks for`),
      step(1, `Cash profit of ${inr(byReturn)} for the rule on return`),
      step(1, `Stricter rule picked: ${binding}`),
      step(1, `Sales of ${num(units)} units, with fixed costs covered`),
      step(1, 'Comment on the two rules'),
    ],
    watch: [
      `To undo a tax of ${tax}%, divide by ${toDecimals(kept, 2)}. Adding ${tax}% to the figure after tax falls short.`,
      'The payback rule works on cash flow after tax, and the other rule on profit after tax. Depreciation is the difference.',
      'The sale price enters the average investment and the depreciation. It does not shorten the payback.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [cost, scrap, each, fixed] = [g(/ for ₹ ([\d,]+) to make/), g(/be sold for ₹ ([\d,]+)/), g(/contribution of ₹ ([\d,]+)/), g(/in cash, are ₹ ([\d,]+)/)];
  const [life, limit, t, target] = [g(/last (\d+) years/), g(/within (\d+) years/), g(/tax rate is (\d+)%/) / 100, g(/least (\d+)% after/) / 100];
  const dep = (cost - scrap) / life;
  const [flow, base] = [cost / limit, cost - (cost - scrap) / 2];
  // Undo the tax on the profit that each rule leaves, then add depreciation.
  const [byPayback, byReturn] = [(flow - dep) / (1 - t) + dep, (base * target) / (1 - t) + dep].map(tidy) as [number, number];
  // Forward again from the answers: each rule must be met exactly.
  const after = (cash: number) => (cash - dep) * (1 - t);
  const good = Math.abs((after(byPayback) + dep) * limit - cost) < 0.01 && Math.abs(after(byReturn) / ((cost + scrap) / 2) - target) < 1e-9;
  return good && agrees(s, { flow, byPayback, base, byReturn, units: (Math.max(byPayback, byReturn) + fixed) / each });
}

export const targetsUnit = unitsFor('F19')(3, 'How much must a machine sell to pass?', 'Cash profit needed for a payback limit and for a target return, and the sales behind it', { build, verify });
