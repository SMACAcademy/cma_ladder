/** C32.d2: fixed cost in three steps, the outputs at which the firm breaks even, and the best level of output. */
import { breakEvensInSteps } from '@/engine/costing/breakEven';
import type { Rng } from '@/generators/rng';
import { rupeeCheck, statement, unitCheck, grab } from '../P08/C22.kit';
import type { DeskSheet } from '../types';
import { pickMaker } from './C32.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('C32');
const CAPS = [[4000, 8000, 12_000], [3000, 6000, 9000], [5000, 10_000, 15_000], [2000, 4000, 6000]] as const;
const and = (xs: readonly string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const signed = (n: number) => (n < 0 ? `loss of ${inr(-n)}` : `profit of ${inr(n)}`);

function buildSteps(rng: Rng): DeskSheet | null {
  const caps = rng.pick(CAPS);
  const [a, b, c] = caps;
  const [variable, each] = [10 * rng.int(8, 30), 5 * rng.int(6, 24)];
  const even = rng.step(Math.round((a * 0.55) / 100) * 100, Math.round((a * 0.85) / 100) * 100, 100);
  const regain = rng.step(Math.round((a * 1.25) / 100) * 100, Math.round((b * 0.9) / 100) * 100, 100);
  const f1 = even * each;
  const f2 = f1 + (regain - a) * each;
  const f3 = f2 + rng.step(Math.round(((c - b) * 0.6) / 100) * 100, Math.round(((c - b) * 1.4) / 100) * 100, 100) * each;
  const fixed = [f1, f2, f3] as const;
  const profits = caps.map((u, i) => u * each - (fixed[i] as number)) as [number, number, number];
  const [p1, p2, p3] = profits;
  if (!clean(p1, p2, Math.abs(p3)) || p3 <= 0 || Math.abs(p3 - p2) < 5000 || p1 === f2 - f1) return null;
  const points = breakEvensInSteps(caps.map((upTo, i) => ({ upTo, fixed: fixed[i] as number })), each);
  const raw = fixed.map((f) => f / each);
  const best = p3 > p2 ? 2 : 1;
  const firm = pickMaker(rng);
  const names = ['One shift', 'Two shifts', 'Three shifts'];
  const span = [`up to ${num(a)}`, `${num(a + 1)} to ${num(b)}`, `${num(b + 1)} to ${num(c)}`];
  const again = points.length > 1;
  const just = a * each - f2;

  return {
    prompt: {
      text: `${firm} sells its product at ${inr(variable + each)} a unit. The variable cost is ${inr(variable)} a unit at any output. Its fixed cost depends on the number of shifts, as shown below.\n\n(a) Work out fixed cost ÷ contribution for each number of shifts, and say which of the results are true break-even points.\n(b) Find the profit at the full output of one, two and three shifts, and advise on the best output if all of it can be sold.\n(c) How many units must be sold with two shifts to earn as much as one full shift does?\n(d) Orders in hand are just above ${num(a)} units. Explain to the manager what a second shift would do to the profit.`,
      tables: [{ head: ['Shifts', 'Output in units a year', 'Fixed cost of the year'], rows: names.map((n, i) => [n, (span[i] as string).replace('up', 'Up'), inr(fixed[i] as number)]) }],
    },
    conventions: ['The fixed cost of a shift is paid in full once the shift is started.', 'All units made are sold.'],
    checkpoints: [
      unitCheck('even', 'First break-even point, with one shift', even, 'Fixed cost of one shift ÷ contribution per unit. Is it within one shift?'),
      rupeeCheck('p1', 'Profit at the full output of one shift', p1, 'Contribution of the full output less the fixed cost of one shift.', (o) => (a - (o.even ?? 0)) * each),
      rupeeCheck('p2', 'Profit at the full output of two shifts', p2, 'Use the fixed cost of two shifts for the whole output.', (o) => (o.p1 ?? 0) + (b - a) * each - (f2 - f1)),
      rupeeCheck('p3', 'Profit at the full output of three shifts', p3, 'Use the fixed cost of three shifts for the whole output.', (o) => (o.p2 ?? 0) + (c - b) * each - (f3 - f2)),
      unitCheck('regain', 'Output with two shifts that earns as much as one full shift', regain, 'The extra units have to pay for the extra fixed cost.', (o) => (f2 + (o.p1 ?? 0)) / each),
    ],
    answer: [
      {
        text: `**(a) Break-even points**\nContribution: ${inr(variable + each)} − ${inr(variable)} = ${inr(each)} a unit.`,
        tables: [{
          caption: 'A point for each number of shifts',
          head: ['Shifts', 'Fixed cost (₹)', 'Units', 'Output of these shifts', 'True point?'],
          rows: names.map((n, i) => [n, num(fixed[i] as number), num(raw[i] as number), (span[i] as string).replace('up', 'Up'), points.includes(raw[i] as number) ? 'Yes' : 'No']),
        }],
      },
      { text: `The firm breaks even at ${and(points.map(num))} units. ${points.length === 3 ? 'All three points lie in their own ranges.' : 'A result outside its own range does not count, because the fixed cost used does not apply at that output.'}` },
      {
        text: '**(b) Best output**',
        tables: [statement('Profit at the full output of each number of shifts', names, [
          ['Units', ...caps],
          ['Contribution (₹)', ...caps.map((u) => u * each)],
          ['Less: Fixed cost (₹)', ...fixed],
          ['**Profit (₹)**', ...profits],
        ])],
      },
      { text: `Within a range every further unit adds ${inr(each)}, so only the upper ends need to be compared. The best output is ${num(caps[best] as number)} units, with a profit of ${inr(profits[best] as number)}.` },
      { text: `**(c) Output that restores the profit**\nExtra fixed cost: ${inr(f2)} − ${inr(f1)} = ${inr(f2 - f1)}. Units to pay for it: ${inr(f2 - f1)} ÷ ${inr(each)} = ${num(regain - a)}. Output needed: ${num(a)} + ${num(regain - a)} = ${num(regain)} units.` },
      { text: `**(d) Advice**\nWith the second shift, fixed cost rises at once by ${inr(f2 - f1)}. At about ${num(a)} units the profit of ${inr(p1)} would become a ${signed(just)}. ${again && points.includes(raw[1] as number) ? `The firm would break even again only at ${num(raw[1] as number)} units.` : 'The firm would still make no loss.'} Unless orders are likely to pass ${num(regain)} units, it is better to stay at one full shift, or to meet the few extra orders in another way, such as overtime.` },
    ],
    guide: [
      step(0.5, `Contribution of ${inr(each)} a unit`),
      step(1, `Results of ${raw.map(num).join(', ')} units, one for each fixed cost`),
      step(1, `Each result tested against its own range, leaving ${and(points.map(num))}`),
      step(1, `Profits of ${inr(p1)}, ${inr(p2)} and ${inr(p3)} at full output`),
      step(0.5, `Best output of ${num(caps[best] as number)} units`),
      step(1, `Extra fixed cost of ${inr(f2 - f1)} turned into ${num(regain - a)} extra units`),
      step(0.5, `Output of ${num(regain)} units to earn as much as one full shift`),
      step(1, `Advice: the whole step falls on the first extra units, so profit drops by about ${inr(f2 - f1)}`),
      step(0.5, 'Advice tied to the orders expected, or another way to meet them'),
    ],
    watch: [
      'The fixed cost shown for two shifts is the **total** for the year, not an addition.',
      'Test every point against its range before you call it a break-even point.',
      'In (c), aim for the profit of one full shift, not for nil profit.',
    ],
  };
}

function verifySteps(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const n = (x: string | undefined) => Number((/([\d,]+)$/.exec(x ?? '')?.[1] ?? 'NaN').replace(/,/g, ''));
  const [caps, fixed] = [rows.map((r) => n(r[1])), rows.map((r) => n(r[2]))];
  const each = grab(s, /at ₹ ([\d,]+) a unit/) - grab(s, /variable cost is ₹ ([\d,]+)/);
  const p = caps.map((u, i) => u * each - (fixed[i] ?? NaN));
  return agrees(s, { even: (fixed[0] ?? NaN) / each, p1: p[0] ?? NaN, p2: p[1] ?? NaN, p3: p[2] ?? NaN, regain: (caps[0] ?? NaN) + ((fixed[1] ?? NaN) - (fixed[0] ?? NaN)) / each });
}

export const stepsUnit = unitOf(2, 'One, two or three shifts', 'Break-even with fixed cost in steps, the best output, and when a second shift pays', { build: buildSteps, verify: verifySteps });
