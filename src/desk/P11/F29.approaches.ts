/** F29.d1: one company at two levels of debt, valued by the net income and by the net operating income approach. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, pct, pickCompany, rupeeCheck, statement, whole } from './F16.kit';
import { agrees, inr, step, unitsFor } from './kit';

const unitOf = unitsFor('F29');
const L = 100_000;
/** All-equity cost and cost of debt, chosen so that interest has a whole value at the cost of equity. */
const RATES = [[12, 6], [12, 9], [14, 7], [15, 6], [15, 9], [16, 8], [16, 10], [18, 9]] as const;

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const [k, kd] = rng.pick(RATES);
  const base = rng.step(60, 200, 20) * L;
  const small = rng.step(10, 40, 5) * L;
  const large = small * rng.pick([2, 3]);
  if (large > 0.6 * base) return null;
  const profit = (base * k) / 100;
  const at = (debt: number) => {
    const interest = (debt * kd) / 100;
    const left = profit - interest;
    const equityNi = (left * 100) / k;
    const equityNoi = base - debt;
    return { debt, interest, left, equityNi, valueNi: equityNi + debt, k0: (100 * profit) / (equityNi + debt), equityNoi, ke: (100 * left) / equityNoi };
  };
  const [a, b] = [at(small), at(large)];
  if (!whole(a.equityNi, b.equityNi, a.interest, b.interest, profit)) return null;

  return {
    prompt: {
      text: `${firm} has no debt, and its cost of equity is ${k}%. It has a yearly profit before interest and tax of ${inr(profit)}, which is not expected to change. The board thinks of taking debt at ${kd}% and using the money to buy back shares. Two plans are before it:\n- Plan 1: debt of ${inr(small)}.\n- Plan 2: debt of ${inr(large)}.\n\nThere is no tax.\n\n(a) What is the company worth now?\n(b) By the net income approach, work out the value of the company and its overall cost of capital under each plan.\n(c) By the net operating income approach, work out the value of the equity and its cost under each plan.\n(d) In three or four sentences, say why the two approaches disagree, and what the traditional view would add.`,
    },
    conventions: ['Debt is worth its face value, and its cost does not change with the amount.', 'All profit is paid out.', 'Give rates to two decimal places where they are not whole.'],
    checkpoints: [
      rupeeCheck('base', 'Value of the company without debt', base, 'A level yearly profit ÷ the rate that shareholders ask.'),
      rupeeCheck('ea', 'Value of equity under Plan 1, net income approach', a.equityNi, 'Take off the interest first, and keep the cost of equity as it is.'),
      rupeeCheck('va', 'Value of the company under Plan 1, net income approach', a.valueNi, 'Lenders have a claim too.', (o) => (o.ea ?? 0) + small),
      rupeeCheck('vb', 'Value of the company under Plan 2, net income approach', b.valueNi, 'Work as for Plan 1, with more interest and more debt.'),
      rupeeCheck('oa', 'Value of equity under Plan 1, net operating income approach', a.equityNoi, 'Here the company as a whole keeps its value.', (o) => (o.base ?? 0) - small),
      rupeeCheck('ob', 'Value of equity under Plan 2, net operating income approach', b.equityNoi, 'Take the debt off the value of the whole company.', (o) => (o.base ?? 0) - large),
    ],
    answer: [
      { text: `**(a) Value without debt**\n${inr(profit)} ÷ ${k}% = **${inr(base)}**. The overall cost of capital is ${k}%, the cost of equity.` },
      {
        text: `**(b) Net income approach**\nBoth costs stay as they are: ${k}% for equity and ${kd}% for debt.`,
        tables: [
          statement('Net income approach (₹)', ['Plan 1', 'Plan 2'], [
            ['Profit before interest and tax', profit, profit],
            [`Less: Interest at ${kd}%`, a.interest, b.interest],
            ['**Net income for equity**', a.left, b.left],
            [`Value of equity, at ${k}%`, a.equityNi, b.equityNi],
            ['Add: Value of debt', small, large],
            ['**Value of the company**', a.valueNi, b.valueNi],
            ['**Overall cost of capital**', pct(a.k0), pct(b.k0)],
          ]),
        ],
      },
      { text: `The overall cost is profit ÷ value: ${inr(profit)} ÷ ${inr(a.valueNi)} = ${pct(a.k0)}, and ${inr(profit)} ÷ ${inr(b.valueNi)} = ${pct(b.k0)}.` },
      {
        text: `**(c) Net operating income approach**\nThe overall cost stays at ${k}%, so the company is worth ${inr(base)} under both plans.`,
        tables: [
          statement('Net operating income approach (₹)', ['Plan 1', 'Plan 2'], [
            ['Value of the company', base, base],
            ['Less: Value of debt', small, large],
            ['**Value of equity**', a.equityNoi, b.equityNoi],
            ['Net income for equity', a.left, b.left],
            ['**Cost of equity**', pct(a.ke), pct(b.ke)],
          ]),
        ],
      },
      {
        text: `**(d) Why they disagree**\n- The net income approach takes it that shareholders do not react to debt. So each loan at ${kd}% in place of equity at ${k}% adds value, and the best mix would be nearly all debt.\n- The net operating income approach takes it that shareholders ask for more as their risk grows. Their rate goes up to ${pct(a.ke)} and ${pct(b.ke)}, which uses up the whole gain. Every mix is as good as any other.\n- The traditional view stands between the two. Some debt lowers the overall cost, but beyond a reasonable level shareholders and lenders both ask for more, and the cost rises. So there is a best range of debt.`,
      },
    ],
    guide: [
      step(1, `Value without debt of ${inr(base)}`),
      step(1, `Net income of ${inr(a.left)} and ${inr(b.left)} after interest`),
      step(1, `Net income approach: values of ${inr(a.valueNi)} and ${inr(b.valueNi)}, with the debt added`),
      step(1, `Overall costs of ${pct(a.k0)} and ${pct(b.k0)}`),
      step(1, `Net operating income approach: equity of ${inr(a.equityNoi)} and ${inr(b.equityNoi)}`),
      step(1, `Costs of equity of ${pct(a.ke)} and ${pct(b.ke)}`),
      step(1, 'Reason for the difference, in what each approach holds fixed, and the traditional view'),
    ],
    watch: [
      'Say in each part which rate you hold fixed. The whole answer follows from that.',
      'In the first approach debt is added to equity. In the second it is taken off the whole.',
      'Do not value the company at the average of the two approaches.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [k, kd, e] = [g(/cost of equity is (\d+)%/) / 100, g(/debt at (\d+)%/) / 100, g(/tax of ₹ ([\d,]+)/)];
  const [x, y] = [g(/Plan 1: debt of ₹ ([\d,]+)/), g(/Plan 2: debt of ₹ ([\d,]+)/)];
  // Each rupee of debt adds 1 and takes away kd ÷ k of equity.
  const ni = (d: number) => e / k + d * (1 - kd / k);
  return agrees(s, { base: e / k, ea: ni(x) - x, va: ni(x), vb: ni(y), oa: e / k - x, ob: e / k - y });
}

export const approachesUnit = unitOf(1, 'Two approaches to the same company', 'Value and cost of capital at two levels of debt, by the net income and the net operating income approach', { build, verify });
