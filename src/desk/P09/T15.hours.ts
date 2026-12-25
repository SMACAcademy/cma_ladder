/** T15.d2: four people and four tasks at the lowest cost, with at least one improvement, and then a pair that is barred. */
import type { Rng } from '@/generators/rng';
import { best, hungarian, totalOf, type Costs } from '@/engine/operations/assignment';
import { NAMES, costTable, drawCosts, heads, many, planText, readCosts, sumOf } from '@/generators/T/T15.shared';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, cap, grab, plainCheck, rupeeCheck } from './T12.kit';
import { grid, stepsOf } from './T15.kit';

const PLACES = [
  { firm: 'Bhagirathi Motors', who: 'fitter', what: 'machine', head: 'Machine', reason: 'has no training for' },
  { firm: 'Malabar Audit Services', who: 'clerk', what: 'branch', head: 'Branch', reason: 'has a brother who runs' },
  { firm: 'Tapti Couriers', who: 'driver', what: 'route', head: 'Route', reason: 'has no permit for' },
  { firm: 'Aravalli Decorators', who: 'painter', what: 'house', head: 'House', reason: 'has had a quarrel with the owner of' },
];

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(PLACES);
  const t = drawCosts(rng, 4, 4, 6, 28);
  const h = hungarian(t);
  if (h.covered.length !== 2 || best(t).plans.length !== 1) return null;
  const r = rng.int(0, 3);
  const shut: Costs = t.map((row, i) => row.map((x, j) => (i === r && j === h.plan[r] ? null : x)));
  const h2 = hungarian(shut);
  if (h2.covered.length > 2 || best(shut).plans.length !== 1) return null;
  const [z, z2] = [totalOf(t, h.plan), totalOf(shut, h2.plan)];
  if (z2 === z) return null;
  const rate = rng.step(60, 150, 5);
  const c = at(h.plan, r);
  const cols = heads(g, 4);
  const other = at([0, 1, 2, 3].filter((i) => i !== r), rng.int(0, 2));
  return {
    prompt: {
      text: `${g.firm} has four ${many(g.who)}, A to D, for four ${many(g.what)}. Each ${g.who} takes one ${g.what}. The table shows the hours each would need. An hour costs ${inr(rate)}, whoever works.\n\n(a) Find the plan with the fewest hours by the Hungarian method. Show each table.\n(b) What does this plan cost?\n(c) It turns out that ${g.who} ${at(NAMES, r)} ${g.reason} ${g.what} ${c + 1}, so this pair is not allowed. Find the best plan again. What does the ban cost the firm?`,
      tables: [costTable(g, t, 'Hours needed')],
    },
    conventions: ['Rows are reduced before columns.', 'M stands for a figure so high that no plan would use it.'],
    checkpoints: [
      plainCheck('a', `Number of the ${g.what} that ${g.who} ${at(NAMES, other)} gets in (a)`, at(h.plan, other) + 1, 'Begin with a row or column of the last table that has a single zero.'),
      plainCheck('z', 'Hours of the best plan in (a)', z, 'Add up the hours of the first table, not of the last one.'),
      rupeeCheck('cost', 'Cost of this plan', z * rate, 'Hours × cost of an hour.', (o) => (o.z ?? 0) * rate),
      plainCheck('z2', 'Hours of the best plan without the pair', z2, 'Put M in the cell of the pair and start again with the rows.'),
      rupeeCheck('more', 'Cost of the ban', (z2 - z) * rate, 'Extra hours × cost of an hour.', (o) => ((o.z2 ?? 0) - (o.z ?? 0)) * rate),
    ],
    answer: [
      { text: '**(a) Hungarian method**' },
      ...stepsOf(h, cap(g.who), cols),
      { text: `**Plan:** ${planText(h.plan, 4, 4)}. Hours: ${sumOf(t, h.plan, 4, 4)} = **${num(z)}**. No other choice of zeros gives one in each row and column, so this is the only best plan.` },
      { text: `**(b) Cost**\n${num(z)} × ${rate} = **${inr(z * rate)}**.` },
      { text: `**(c) Without the pair ${at(NAMES, r)}–${c + 1}**`, tables: [grid('Hours, with M for the pair', cap(g.who), cols, shut)] },
      ...stepsOf(h2, cap(g.who), cols),
      { text: `**Plan:** ${planText(h2.plan, 4, 4)}. Hours: ${sumOf(shut, h2.plan, 4, 4)} = **${num(z2)}**.\nThe ban costs ${num(z2)} − ${num(z)} = ${num(z2 - z)} hour${z2 - z === 1 ? '' : 's'}, or ${num(z2 - z)} × ${rate} = **${inr((z2 - z) * rate)}**.` },
    ],
    guide: [
      step(1, 'Row and column operations made in this order'),
      step(1, 'Lines drawn and counted, and the table improved'),
      step(1, `Plan read from the zeros: ${planText(h.plan, 4, 4)}`),
      step(1, `Hours added from the first table, with a cost of ${inr(z * rate)}`),
      step(1, 'Barred pair given a very high figure, and the method started again'),
      step(1, `New plan read: ${planText(h2.plan, 4, 4)}`),
      step(1, `Cost of the ban found: ${inr((z2 - z) * rate)}`),
    ],
    watch: [
      'Take the lowest figures of the columns from the table after the row operation.',
      'Use as few lines as possible. With a line too many, the plan is read too early.',
      `Do not just give ${g.who} ${at(NAMES, r)} the next best ${g.what}. The others may have to move too.`,
    ],
  };
}

/** Every plan is tried here, in place of the method of the answer. */
function verify(s: DeskSheet): boolean {
  const t = readCosts(s);
  const rate = grab(s, /An hour costs ₹ ([\d,]+)/);
  const m = /that \w+ ([A-D]) .*? (\d), so this pair/.exec(s.prompt.text);
  const [r, c] = [NAMES.indexOf(m?.[1] ?? ''), Number(m?.[2]) - 1];
  const first = best(t);
  const plan = at(first.plans, 0);
  if (first.plans.length !== 1 || plan[r] !== c) return false;
  const second = best(t.map((row, i) => row.map((x, j) => (i === r && j === c ? null : x))));
  const who = / ([A-D]) gets in/.exec(s.checkpoints[0]?.label ?? '')?.[1] ?? '';
  return agrees(s, { a: at(plan, NAMES.indexOf(who)) + 1, z: first.total, cost: first.total * rate, z2: second.total, more: (second.total - first.total) * rate });
}

export const hoursUnit = unitsFor('T15')(2, 'Who does which task', 'The Hungarian method with an improvement, the cost of the plan, and the price of a pair that is not allowed', { build, verify });
