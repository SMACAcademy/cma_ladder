/** N05.d4: making for three months with overtime and storage: the foreman's plan is the first plan, and one loop improves it. */
import type { Rng } from '@/generators/rng';
import { improveAll, overPeriods, type Period } from '@/engine/operations/freightCases';
import { potentials, shift, tieUp, worstChance, type Freight, type Loads } from '@/engine/operations/transport';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { drawUntil, falls, grab, listAnd, loadAt, loopText, planTable, route, rupeeCheck, signed, type Names } from './N04.kit';
import { M, at, costTable, figures, fill, pickMaker, plan, planCost, priced, solve, sum, testLines, usesBarred } from './N05.kit';

const MONTH = ['July', 'August', 'September'];
interface Made { q: Freight; names: Names; start: Loads }
/** Rows: normal time of each month and overtime where there is some; the last column is the dummy. */
function made(ps: readonly Period[], hold: number): Made | null {
  const { p, lines } = overPeriods(ps, hold);
  if (sum(p.supply) <= sum(p.demand)) return null;
  const q = fill(p);
  const names: Names = { rows: lines.map((l) => `${at(MONTH, l.period)}${l.overtime ? ' overtime' : ''}`), cols: [...MONTH, 'Dummy'] };
  const x: Loads = q.cost.map((r) => r.map(() => null));
  const s = [...q.supply];
  const need = [...p.demand];
  // Own month first: normal time, then overtime.
  for (let j = 0; j < 3; j++) for (const [i, l] of lines.entries()) if (l.period === j) { const v = Math.min(at(s, i), at(need, j)); if (v > 0) { (x[i] as (number | null)[])[j] = v; s[i] = at(s, i) - v; need[j] = at(need, j) - v; } }
  // What is missing comes from the month before, or from two months before.
  for (let j = 1; j < 3; j++) for (let back = 1; back <= j; back++) for (const [i, l] of lines.entries()) if (l.period === j - back && at(need, j) > 0) { const v = Math.min(at(s, i), at(need, j)); if (v > 0) { (x[i] as (number | null)[])[j] = v; s[i] = at(s, i) - v; need[j] = at(need, j) - v; } }
  if (need.some((v) => v > 0)) return null;
  s.forEach((v, i) => { if (v > 0) (x[i] as (number | null)[])[3] = v; });
  return { q, names, start: x };
}

function build(rng: Rng): DeskSheet | null {
  const g = pickMaker(rng);
  const base = rng.step(120, 180, 5);
  const ps: Period[] = [0, 1, 2].map((i) => {
    const cost = base + (i === 0 ? 0 : rng.int(0, 16));
    const extra = i === 0 ? 0 : rng.pick([0, 20, 30, 40]);
    return { want: rng.step(60, 160, 10), normal: rng.step(90, 130, 10), cost, extra, extraCost: extra > 0 ? cost + rng.step(16, 36, 4) : 0 };
  });
  if (ps.every((x) => x.extra === 0)) return null;
  const hold = rng.int(4, 9);
  const c = made(ps, hold);
  if (!c) return null;
  const { q, names, start } = c;
  if (start.flat().filter((v) => v !== null).length > q.supply.length + q.demand.length - 1) return null;
  let tied;
  try { tied = tieUp(q, start); } catch { return null; }
  if (tied.put.some(([r, k]) => at(at(q.cost, r), k) >= M)) return null;
  const m1 = potentials(q, tied.loads);
  const w = worstChance(q, tied.loads);
  const plans = improveAll(q, start);
  if (!m1 || !w || w.tie || !plans || plans.length !== 2) return null;
  const move = shift(tied.loads, w.cell);
  const best = at(plans, 1);
  const m2 = potentials(q, best);
  if (!move || move.moved < 10 || !m2) return null;
  const [old, z] = [planCost(q.cost, start), planCost(q.cost, best)];
  if (old - z < 150 || tied.tie || usesBarred(q, start) || usesBarred(q, best)) return null;
  const per = -w.value;
  const far = at(at(q.cost, 0), 2);
  const extraRows = ps.flatMap((x, i) => (x.extra > 0 ? [i] : []));
  const added = tied.put.length > 0 ? `\nThe plan uses fewer than ${q.supply.length} + 4 − 1 cells, so ${listAnd(tied.put.map((y) => route(names, y)))} ${tied.put.length > 1 ? 'get nil loads' : 'gets a nil load'} for the test.` : '';
  /** What the storage of a plan costs; the rest of its cost is making. */
  const stored = (x: Loads) => hold * sum(x.flatMap((r, i) => r.slice(0, 3).map((v, j) => (v ?? 0) * Math.max(0, j - MONTH.indexOf(at(names.rows, i).split(' ')[0] ?? '')))));
  const [s1, s2] = [stored(start), stored(best)];
  // The rule must really save storage and lose more on making.
  if (s2 <= s1) return null;
  const lines = `${at(names.rows, 0)}`;
  return {
    prompt: {
      text: `${g.firm} plans its output of ${g.goods} for three months. The table shows the orders, what can be made in normal time and in overtime, and the cost of making one ${g.one}. A ${g.one} that is made for a later month costs ${inr(hold)} for storage for each month that it waits. No order may be late. There is no stock at the start, and none is wanted at the end. Capacity that is not used costs nothing.\n\nThe foreman follows a simple rule: “Each month makes its own orders, first in normal time and then in overtime. Only what is still missing is made earlier, as short a time before as possible.”\n\n(a) Set up the problem as a transportation table. Which cells are barred, and why?\n(b) Write down the foreman’s plan. What does it cost?\n(c) Test this plan with row and column figures, and improve it until it is the best. What does the firm save?\n(d) Explain to the foreman in a few words what is wrong with the rule. Name one risk of the better plan.`,
      tables: [{
        caption: `Orders, capacity (${g.goods}) and cost of making one ${g.one} (₹)`,
        head: ['Month', 'Orders', 'Normal', 'Cost', 'Overtime', 'Overtime cost'],
        rows: ps.map((x, i) => [at(MONTH, i), num(x.want), num(x.normal), String(x.cost), x.extra > 0 ? num(x.extra) : '—', x.extra > 0 ? String(x.extraCost) : '—']),
      }],
    },
    conventions: [`The row figure of “${lines}” is nil.`, 'If a nil load is needed, it stands in the cheapest cell from which no loop can be drawn.', 'If several cells would save money, the one with the largest saving for each unit is used first.'],
    checkpoints: [
      rupeeCheck('far', `Cost in the cell “${lines} – September”`, far, 'Making in July + storage for the months between.'),
      rupeeCheck('old', 'Cost of the foreman’s plan', old, 'Units × cost of each cell, storage included.'),
      rupeeCheck('per', 'Saving on each unit that is moved', per, 'Cost − u − v for the empty cells. Look for the lowest figure.'),
      rupeeCheck('save', 'Saving in all', old - z, 'Saving on each unit × units moved round the loop.', (o) => (o.per ?? 0) * move.moved),
      rupeeCheck('z', 'Lowest cost of the three months', z, 'Cost of the foreman’s plan less the saving.', (o) => (o.old ?? 0) - (o.save ?? 0)),
    ],
    answer: [
      { text: `**(a) The table**\nThe months of making are the sources, with a row of its own for overtime in ${listAnd(extraRows.map((i) => at(MONTH, i)))}. The months of sale are the places. A cell holds making + storage. ${lines}–September: ${at(ps, 0).cost} + 2 × ${hold} = **${inr(far)}**.\nCells for an earlier month are **barred** (M), as goods cannot be sold before they are made. The dummy column takes ${num(sum(q.supply))} − ${num(sum(ps.map((x) => x.want)))} = ${num(at(q.demand, 3))} units of free capacity.`, tables: [costTable('Making and storage for one unit (₹)', 'Made in', q, names, 'Can make', 'Orders')] },
      { text: `**(b) The foreman’s plan**\n${plan(start, names)}.\nCost: ${priced(q.cost, start)} = **${inr(old)}**.`, tables: [planTable('Foreman’s plan (load × ₹)', q, tied.loads, names)] },
      { text: `**(c) Test**${added}\n${figures(m1, names)}\nCost − u − v on the empty cells:\n${testLines(q, tied.loads, m1, names)}\n\nThe cell ${route(names, w.cell)} shows ${signed(w.value)}, so each unit moved there saves **${inr(per)}**.\nLoop: ${loopText(move.path, names)}. The loads that fall are ${listAnd(falls(move.path).map((y) => num(loadAt(tied.loads, y))))}, so ${num(move.moved)} are moved. Saving: ${num(move.moved)} × ${per} = **${inr(old - z)}**.` },
      { text: '**Best plan**', tables: [planTable('Best plan (load × ₹)', q, best, names)] },
      { text: `Cost: ${num(old)} − ${num(old - z)} = **${inr(z)}**.\n\n**Second test**\n${figures(m2, names)}\nCost − u − v on the empty cells:\n${testLines(q, best, m2, names)}\n\nNo figure is below nil, so no plan is cheaper.` },
      { text: `**(d) To the foreman**\nThe rule saves storage at any price. But a ${g.one} made earlier in cheap normal time can cost less than one made later, even with ${inr(hold)} a month for storage. So each way has to be compared by its whole cost: making and storage. The better plan pays ${inr(s2)} for storage, against ${inr(s1)} under the rule. But its making costs ${inr(z - s2)}, against ${inr(old - s1)}.\n**Risk:** the ${g.goods} for later months are made before the orders are certain. If a customer cancels, they stay in the store. The firm should make first what is ordered firmly, and check that the store has room.` },
    ],
    guide: [
      step(1, 'Table with overtime rows, storage in the cells and a dummy column'),
      step(1, 'Barred cells named, with the reason'),
      step(1, `Foreman’s plan costed at ${inr(old)}`),
      step(1, `Test made, and the cell ${route(names, w.cell)} found`),
      step(1, `Loop drawn, with a saving of ${inr(old - z)}`),
      step(1, `Best plan at ${inr(z)}, proved by a second test`),
      step(1, 'Fault of the rule explained, with a risk of the better plan'),
    ],
    watch: [
      'The month of making is no month of storage. From July to September a unit waits two months.',
      'Barred cells never enter a loop.',
      'The dummy column stands for capacity that is not used. It costs nothing.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const num0 = (x: string | undefined) => (x === '—' || x === undefined ? 0 : Number(x.replace(/,/g, '')));
  const ps: Period[] = (s.prompt.tables?.[0]?.rows ?? []).map((r) => ({ want: num0(r[1]), normal: num0(r[2]), cost: num0(r[3]), extra: num0(r[4]), extraCost: num0(r[5]) }));
  const c = made(ps, grab(s, /costs ₹ (\d+) for storage/));
  if (!c) return false;
  const old = planCost(c.q.cost, c.start);
  const z = solve(c.q)?.cost ?? NaN;
  const w = worstChance(c.q, tieUp(c.q, c.start).loads);
  return agrees(s, { far: at(ps, 0).cost + 2 * grab(s, /costs ₹ (\d+) for storage/), old, per: -(w?.value ?? NaN), save: old - z, z });
}
export const monthsUnit = unitsFor('N05')(4, 'The foreman’s rule for three months', 'A table over months with overtime and storage, the test of a simple rule, the best plan, and what is wrong with the rule', { build: drawUntil(build, 6000), verify });
