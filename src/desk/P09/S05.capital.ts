/** S05.d3: limited capital shared among the plans of four centres, against the rule “highest rate first”. */
import { eva } from '@/engine/costing/divisions';
import { choicesWithin, type Plan } from '@/engine/operations/valuecentres';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';
import { grab, rowsOf, rupeeCheck, statement } from './T16.kit';

const unitOf = unitsFor('S05');
const LAKH = 1_00_000;
const TEAMS = [['Hats', 'Gloves', 'Belts', 'Bags'], ['Bread', 'Cakes', 'Noodles', 'Snacks'], ['Lamps', 'Fans', 'Heaters', 'Irons'], ['Boats', 'Tents', 'Kites', 'Cycles'], ['Bricks', 'Tiles', 'Pipes', 'Glass']] as const;
const list = (names: readonly string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/** The plans taken by the rule “highest rate first, as long as the money lasts”. */
function byRate(budget: number, plans: readonly Plan[]): Plan[] {
  let left = budget;
  return [...plans].sort((a, b) => b.nopat / b.capital - a.nopat / a.capital).filter((p) => p.capital <= left && (left -= p.capital) >= 0);
}

function buildCapital(rng: Rng): DeskSheet | null {
  const k = rng.pick([10, 12, 15]);
  const budget = rng.pick([100, 110, 120, 130]) * LAKH;
  const bad = rng.int(0, 3);
  const rates = rng.shuffle([4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 4).map((x, i) => k + (i === bad ? -rng.int(1, 3) : x));
  const capitals = rng.shuffle([30, 40, 50, 60, 70, 80, 90]).slice(0, 4).map((c) => c * LAKH);
  const names = rng.pick(TEAMS);
  const plans = names.map((name, i) => ({ name, capital: capitals[i] as number, nopat: ((capitals[i] as number) * (rates[i] as number)) / 100, rate: rates[i] as number }));
  const good = plans.filter((_, i) => i !== bad);
  const worst = plans[bad] as (typeof plans)[number];
  const value = (p: Plan) => eva(p.nopat, p.capital, k);
  const [best, next] = choicesWithin(budget, plans, k);
  const rule = byRate(budget, good);
  if (!best || !next || best.names.length < 2 || best.value - next.value < 0.2 * LAKH) return null;
  const ruleValue = rule.reduce((a, p) => a + value(p), 0);
  const lost = best.value - ruleValue;
  const values = good.map(value);
  if (lost < 0.3 * LAKH || !clean(...plans.map((p) => p.nopat), ...values, best.value, lost) || good.some((p) => p.capital > budget) || new Set([...values, best.value, lost]).size < 5) return null;
  const top = rule[0] as Plan & { rate: number };
  const ids = ['v1', 'v2', 'v3'] as const;
  const signed = (x: number) => (x < 0 ? `−${inr(-x)}` : inr(x));
  return {
    prompt: {
      text: `Four centres of ${pickFirm(rng)} have each handed in one plan. The firm has ${inr(budget)} of new capital for this year and cannot raise more. Capital costs ${k}% a year. A plan is carried out in full or not at all.\n\n(a) Find the economic value added (EVA) that each plan brings in a year.\n(b) Which plans should the firm choose, and how much EVA do they add together?\n(c) A director wants to go by the rate of return: “Start with the highest rate and go on as long as the money lasts.” How much EVA would this rule lose, and why?`,
      tables: [{ head: ['Centre', 'Capital needed (₹)', 'Yearly operating profit after tax (₹)'], rows: plans.map((p) => [p.name, num(p.capital), num(p.nopat)]) }],
    },
    conventions: ['Capital that is not used is not raised and costs nothing.', 'The director’s rule leaves out plans that earn less than the cost of capital, and skips a plan for which the money left is not enough.'],
    checkpoints: [
      ...good.map((p, i) => rupeeCheck(ids[i] as string, `EVA of the plan of ${p.name}`, value(p), 'Profit after tax less the charge for the capital of this plan.', undefined, 0)),
      rupeeCheck('best', 'EVA of the best choice', best.value, 'Try the pairs that fit into the capital, and not only the plan that looks best alone.', (own) => good.reduce((a, p, i) => a + (best.names.includes(p.name) ? own[ids[i] as string] ?? 0 : 0), 0)),
      rupeeCheck('lost', 'EVA lost by the director’s rule', lost, 'Find what the rule would choose, and compare its EVA with the best choice.', (own) => (own.best ?? 0) - good.reduce((a, p, i) => a + (rule.includes(p) ? own[ids[i] as string] ?? 0 : 0), 0)),
    ],
    answer: [
      {
        text: '**(a) EVA of each plan**',
        tables: [statement(`Yearly EVA of the plans at ${k}% (₹)`, plans.map((p) => p.name), [
          ['Operating profit after tax', ...plans.map((p) => p.nopat)],
          [`Less: capital charge at ${k}%`, ...plans.map((p) => (p.capital * k) / 100)],
          ['**Economic value added**', ...plans.map(value)],
        ])],
      },
      {
        text: [
          '**(b) The best choice**',
          `The plan of ${worst.name} is out, as it does not earn the cost of its capital. Of the others, these choices fit into ${inr(budget)}:`,
          ...choicesWithin(budget, good, k).map((c) => `- ${list(c.names)}: capital ${inr(c.capital)}, EVA ${signed(c.value)}`),
          `The firm should choose **${list(best.names)}**. Together they add **${inr(best.value)}** a year.`,
        ].join('\n'),
      },
      {
        text: [
          '**(c) Highest rate first**',
          `Rates of return: ${list(plans.map((p) => `${p.name} ${p.rate}%`))}. The rule begins with ${top.name}. In the end it has chosen ${rule.length === 1 ? `${top.name} alone` : list(rule.map((p) => p.name))}. This uses ${inr(rule.reduce((a, p) => a + p.capital, 0))} and adds ${inr(ruleValue)}.`,
          `It loses ${inr(best.value)} − ${inr(ruleValue)} = **${inr(lost)}** a year. A rate does not say on how much capital it is earned. The plan with the highest rate can take up room that a better set of plans needs.`,
        ].join('\n'),
      },
    ],
    guide: [
      ...good.map((p) => step(1, `EVA of ${p.name}: ${inr(value(p))}`)),
      step(1, `${worst.name} left out, as its EVA is negative`),
      step(1, `Best choice: ${list(best.names)}, with ${inr(best.value)}`),
      step(1, `The director’s rule: ${list(rule.map((p) => p.name))}, with a loss of ${inr(lost)}`),
      step(1, 'Reason: a rate says nothing about the amount of capital on which it is earned'),
    ],
    watch: [
      'Compare sets of plans and not single plans. Write down the capital of each set before you add up its EVA.',
      'A plan that earns less than the cost of capital is left out even if there is money for it.',
      'Past results of the centres do not matter here. What counts is what the new capital earns.',
    ],
  };
}

function verifyCapital(s: DeskSheet): boolean {
  const [budget, k] = [grab(s, /has ₹ ([\d,]+) of new/), grab(s, /costs (\d+)%/) / 100];
  const plans = rowsOf(s).map(({ id, x: [c = NaN, n = NaN] }) => ({ id, c, v: n - k * c, r: n / c }));
  const good = plans.filter((p) => p.v > 0);
  const most = (i: number, left: number): number => {
    const p = good[i];
    if (!p) return 0;
    const without = most(i + 1, left);
    return p.c <= left ? Math.max(without, p.v + most(i + 1, left - p.c)) : without;
  };
  const best = most(0, budget);
  let [left, rule] = [budget, 0];
  for (const p of [...good].sort((a, b) => b.r - a.r)) if (p.c <= left) [left, rule] = [left - p.c, rule + p.v];
  return good.length === 3 && agrees(s, { v1: good[0]?.v ?? NaN, v2: good[1]?.v ?? NaN, v3: good[2]?.v ?? NaN, best, lost: best - rule });
}

export const capitalUnit = unitOf(3, 'Limited capital and the plans of four centres', 'EVA of each plan, the best choice within the capital, and the loss from “highest rate first”', { build: buildCapital, verify: verifyCapital });
