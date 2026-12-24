/** N05.d1: two plants with overtime, three shops, a dummy column, the best plan, and an offer of an outside maker. A whole exam question. */
import type { Rng } from '@/generators/rng';
import { improveAll, vogelByRule } from '@/engine/operations/freightCases';
import { chances, potentials, shift, worstChance, type Freight } from '@/engine/operations/transport';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { TIES_VOGEL, CLOSED, drawUntil, falls, grab, listAnd, loadAt, loopText, planTable, plainCheck, route, rupeeCheck, signed, vogelTable, type Names } from './N04.kit';
import { at, costTable, figures, fill, pickMaker, plan, planCost, priced, solve, sum, testLines } from './N05.kit';

const NAMES: Names = { rows: ['A normal', 'A overtime', 'B normal', 'B overtime'], cols: ['P', 'Q', 'R', 'Dummy'] };
interface Case { freight: number[][]; make: number[]; normal: number[]; extra: number[]; more: number[]; want: number[] }
const tableOf = (c: Case): Freight => ({
  cost: [0, 1].flatMap((i) => [0, at(c.more, i)].map((m) => at(c.freight, i).map((f) => f + at(c.make, i) + m))),
  supply: [0, 1].flatMap((i) => [at(c.normal, i), at(c.extra, i)]),
  demand: c.want,
});
/** The outside maker is a fifth source that sends to any shop at one price. */
const withOffer = (q: Freight, price: number, n: number): Freight => ({ cost: [...q.cost, [price, price, price, 0]], supply: [...q.supply, n], demand: q.demand.map((d, j) => (j === 3 ? d + n : d)) });

function build(rng: Rng): DeskSheet | null {
  const g = pickMaker(rng);
  const c: Case = {
    freight: [0, 1].map(() => [0, 1, 2].map(() => rng.int(8, 60))),
    make: [rng.step(150, 200, 2), rng.step(150, 200, 2)],
    more: [rng.step(14, 40, 2), rng.step(14, 40, 2)],
    normal: [rng.step(80, 160, 10), rng.step(80, 160, 10)],
    extra: [rng.step(30, 60, 10), rng.step(30, 60, 10)],
    want: [],
  };
  const total = sum(c.normal) + rng.step(30, sum(c.extra) - 20, 10);
  const [d1, d2] = [rng.step(50, 130, 10), rng.step(50, 130, 10)];
  if (total - d1 - d2 < 50 || total - d1 - d2 > 140) return null;
  c.want = [d1, d2, total - d1 - d2];
  const p = tableOf(c);
  const q = fill(p);
  const start = vogelByRule(q);
  if (start.open || start.degenerate) return null;
  const plans = improveAll(q, start.loads);
  const w = worstChance(q, start.loads);
  if (!plans || plans.length !== 2 || !w || w.tie || w.value > -4) return null;
  const best = at(plans, 1);
  const move = shift(start.loads, w.cell);
  const [m1, m2, test] = [potentials(q, start.loads), potentials(q, best), chances(q, best)];
  // Normal time is used in full in every best plan: its dummy cells are above nil.
  if (!move || !m1 || !m2 || !test || best.flat().includes(0) || (test[0]?.[3] ?? 0) <= 0 || (test[2]?.[3] ?? 0) <= 0) return null;
  const [first, z] = [planCost(q.cost, start.loads), planCost(q.cost, best)];
  const worth = [0, 1, 2].map((j) => at(m2.v, j) - at(m2.v, 3));
  const top = Math.max(...worth);
  const j = worth.indexOf(top);
  if (worth.filter((x) => x === top).length > 1) return null;
  const n = rng.pick([20, 30]);
  const price = top + rng.pick([-9, -7, -6, -5, -4, -4, 5, 9]);
  const gain = n * (top - price);
  const next = solve(withOffer(q, price, n));
  if (!next || next.cost !== z - Math.max(0, gain) || worth.some((x, k) => k !== j && x > price)) return null;
  // Both plants work overtime, or part (c) would have nothing to explain.
  if ([1, 3].some((i) => sum(at(best, i).slice(0, 3).map((x) => x ?? 0)) === 0)) return null;
  // The cheaper overtime is not used up, so the question why it is not used first has an answer.
  const low = at(c.more, 0) < at(c.more, 1) ? 0 : 1;
  const idle = best[2 * low + 1]?.[3] ?? 0;
  if (c.more[0] === c.more[1] || idle <= 0) return null;
  const over = total - sum(c.normal);
  const shop = at(NAMES.cols, j);
  const cell = rng.int(0, 2);
  const over1 = at(q.cost, 1);
  const nil = test.some((r) => r.some((x) => x === 0));
  const per = -w.value;
  return {
    prompt: {
      text: `${g.firm} makes ${g.goods} in the plants A and B and sends them to the shops P, Q and R. The table shows the freight for one ${g.one}, the cost of making one in normal time, and what each plant can make in a month. Overtime adds ${inr(at(c.more, 0))} to the cost of a ${g.one} at A and ${inr(at(c.more, 1))} at B. Capacity that is not used costs nothing. All orders are filled.\n\n(a) Set up one table for making and sending the ${g.goods}. Explain the rows, the dummy and the figures in the cells.\n(b) Make a first plan by Vogel’s method, test it with row and column figures, and improve it until it is the best. What does the month cost?\n(c) How many ${g.goods} are made in overtime? Why does the plan not simply use the plant with the cheaper overtime?\n(d) Another maker offers up to ${n} ${g.goods} a month at ${inr(price)} each, delivered to any shop. What is the most that such a ${g.one} is worth to the firm, and at which shop? Should the firm accept? Give a reasoned recommendation with one point that is not a matter of cost.`,
      tables: [{
        caption: `Freight and making cost of one ${g.one} (₹), and ${g.goods} of a month`,
        head: ['Plant', 'P', 'Q', 'R', 'Making', 'Normal', 'Overtime'],
        rows: [...[0, 1].map((i) => [i === 0 ? 'A' : 'B', ...at(c.freight, i).map(String), String(at(c.make, i)), num(at(c.normal, i)), num(at(c.extra, i))]), ['Wanted', ...c.want.map(num), '—', '—', '—']],
      }],
    },
    conventions: [CLOSED, TIES_VOGEL, 'The row figure of “A normal” is nil.', 'If several empty cells would save money, the one with the largest saving for each unit is used first.', `The offer may be used in part. It does not change the other costs.`],
    checkpoints: [
      rupeeCheck('cell', `Cost in the cell “A overtime – ${at(NAMES.cols, cell)}”`, at(over1, cell), 'Making in normal time + extra cost of overtime + freight.'),
      rupeeCheck('first', 'Cost of Vogel’s plan', first, 'Units × cost for each used cell. The dummy column costs nothing.'),
      rupeeCheck('z', 'Lowest cost of the month', z, 'Index of the empty cell × units moved round the loop. Take this from the first cost.', (o) => (o.first ?? 0) - per * move.moved),
      plainCheck('over', `${g.goods.charAt(0).toUpperCase()}${g.goods.slice(1)} made in overtime`, over, 'All orders less the normal time of both plants.'),
      rupeeCheck('top', `Most that a ${g.one} from outside is worth`, top, 'For each shop: column figure less the column figure of the dummy. Take the highest.'),
      rupeeCheck('save', `Difference between this worth and the price, for all ${n} ${g.goods}`, Math.abs(gain), 'Worth and price of one, compared, × units of the offer.', (o) => n * Math.abs((o.top ?? 0) - price)),
    ],
    answer: [
      { text: `**(a) One table**\nEach plant has two sources: normal time and overtime. They have limits and costs of their own. A cell holds the whole cost up to the shop: making + overtime + freight. For example, A overtime–${at(NAMES.cols, cell)}: ${at(c.make, 0)} + ${at(c.more, 0)} + ${at(at(c.freight, 0), cell)} = **${inr(at(over1, cell))}**.\nThe plants can make ${num(sum(p.supply))}, and the shops want ${num(total)}. The dummy column takes the ${num(sum(p.supply) - total)} that are not made. It costs nothing.`, tables: [costTable('Making and freight for one unit (₹)', 'Made in', q, NAMES, 'Can make', 'Wanted')] },
      { text: '**(b) First plan by Vogel’s method**\nThe highest penalty is in bold.', tables: [vogelTable(start.steps, start.loads, NAMES), planTable('First plan (load × ₹)', q, start.loads, NAMES)] },
      { text: `Cost: ${priced(q.cost, start.loads)} = **${inr(first)}**.\n\n**Test**\n${figures(m1, NAMES)}\nCost − u − v on the empty cells:\n${testLines(q, start.loads, m1, NAMES)}\n\nThe cell ${route(NAMES, w.cell)} shows ${signed(w.value)}. Loop: ${loopText(move.path, NAMES)}. The loads that fall are ${listAnd(falls(move.path).map((e) => num(loadAt(start.loads, e))))}, so ${num(move.moved)} are moved. Saving: ${num(move.moved)} × ${per} = ${inr(per * move.moved)}.` },
      { text: '**Best plan**', tables: [planTable('Best plan (load × ₹)', q, best, NAMES)] },
      { text: `Cost: ${num(first)} − ${num(per * move.moved)} = **${inr(z)}**.\n\n**Second test**\n${figures(m2, NAMES)}\nCost − u − v on the empty cells:\n${testLines(q, best, m2, NAMES)}\n\nNo figure is below nil, so no plan is cheaper.${nil ? ' A figure of nil shows that another plan costs the same. This is common here, as the two rows of a plant differ by the same amount in every shop column.' : ''}` },
      { text: `**(c) Overtime**\nOrders ${num(total)} − normal time ${num(sum(c.normal))} = **${num(over)} ${g.goods}** in overtime. In this plan A works ${num(sum(at(best, 1).slice(0, 3).map((x) => x ?? 0)))} and B ${num(sum(at(best, 3).slice(0, 3).map((x) => x ?? 0)))} of them.\nThe extra cost of overtime is ${inr(at(c.more, 0))} at A and ${inr(at(c.more, 1))} at B. So the cheaper overtime is at ${at(['A', 'B'], low)}, and ${num(idle)} units of it stay unused. But making and freight differ too. Only the whole cost up to the shop can decide.` },
      { text: `**(d) The offer**\nOne more unit at a shop is worth its column figure less that of the dummy, as a unit from outside lets one unit of capacity go idle.\n${[0, 1, 2].map((k) => `- ${at(NAMES.cols, k)}: ${signed(at(m2.v, k))} − ${at(m2.v, 3) < 0 ? `(${signed(at(m2.v, 3))})` : at(m2.v, 3)} = ${inr(at(worth, k))}`).join('\n')}\nThe highest worth is **${inr(top)}**, at shop ${shop}. The offer costs ${inr(price)}${gain > 0 ? `, so each ${g.one} saves ${inr(top - price)} there. At the other two shops it would save nothing.\nSaving: ${n} × ${top - price} = **${inr(gain)}** a month. Solved with the offer as a fifth source, the table gives ${plan(next.loads, { rows: [...NAMES.rows, 'Outside'], cols: NAMES.cols })}, at ${inr(next.cost)}.` : `, so each ${g.one} would cost ${inr(price - top)} more than it is worth even there. For all of them: ${n} × ${price - top} = **${inr(-gain)}** a month. Solved with the offer as a fifth source, the table leaves the outside maker without an order, and the cost stays at ${inr(next.cost)}.`}\n\n**Recommendation:** ${gain < 0 ? `do not accept at this price. Taking all ${n} would add at least ${inr(-gain)} to the cost of the month. The firm can offer a price below ${inr(top)} for shop ${shop}. Other points can still speak for a second maker: it could step in when a machine breaks down, and the workers would be spared some overtime. The firm should then know that this safety costs ${inr(price - top)} for each ${g.one}, and ask for a sample to check the quality first.` : `accept all ${n} for shop ${shop}, as long as the price stays below ${inr(top)}. The gain is ${gain * 100 < z ? 'small, less than 1% of the cost of the month' : 'clear'}. So other points weigh heavily: is the quality the same, does the maker deliver on time, and may the maker win the shop as a customer of its own? A trial for a month with a check of the goods is wise. The workers also lose part of their overtime pay, and they should hear the reason early.`}` },
    ],
    guide: [
      step(1, 'Four sources, a dummy column, and whole costs in the cells'),
      step(1, `Vogel’s method carried out, with a first cost of ${inr(first)}`),
      step(1, `Test made, and the cell ${route(NAMES, w.cell)} found with its loop`),
      step(1, `Best plan at ${inr(z)}, proved by a second test`),
      step(1, `Overtime of ${num(over)} found, and its place explained by the whole cost`),
      step(1, `Worth of ${inr(top)} at shop ${shop}, compared with the price of ${inr(price)}`),
      step(1, 'Clear recommendation with a limit for the price and a point beyond cost'),
    ],
    watch: [
      'Do not plan by freight alone. The plants make at different costs.',
      'The dummy column has the cost 0, and its loads count as used cells.',
      'Compare the offer with the worth at each shop, not with the average cost.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const n = (r: number, i: number) => Number((rows[r]?.[i] ?? '').replace(/,/g, ''));
  const c: Case = {
    freight: [0, 1].map((r) => [1, 2, 3].map((i) => n(r, i))), make: [n(0, 4), n(1, 4)], normal: [n(0, 5), n(1, 5)], extra: [n(0, 6), n(1, 6)], want: [1, 2, 3].map((i) => n(2, i)),
    more: [grab(s, /adds ₹ ([\d,]+) to the cost/), grab(s, /at A and ₹ ([\d,]+) at B/)],
  };
  const q = fill(tableOf(c));
  const [units, price] = [grab(s, /offers up to (\d+)/), grab(s, /a month at ₹ ([\d,]+) each/)];
  const z = solve(q)?.cost ?? NaN;
  const j = ['P', 'Q', 'R'].indexOf(/A overtime – ([PQR])/.exec(s.checkpoints[0]?.label ?? '')?.[1] ?? '');
  const saved = (at0: number, k: number) => z - (solve(withOffer(q, at0, k))?.cost ?? NaN);
  // One unit given away saves its full worth.
  const top = saved(0, 1);
  if (saved(price, units) !== Math.max(0, units * (top - price))) return false;
  return agrees(s, { cell: at(at(q.cost, 1), j), first: planCost(q.cost, vogelByRule(q).loads), z, over: sum(c.want) - sum(c.normal), top, save: units * Math.abs(top - price) });
}
export const overtimeUnit = unitsFor('N05')(1, 'Two plants, overtime and an offer', 'One table for making, overtime and freight, the best plan with its proof, and a reasoned answer to an outside maker', { build: drawUntil(build, 6000), verify });
