/** N05.d2: scarce goods, plants with different making costs, a barred route and a customer who must be served: highest profit and the price of the promise. */
import type { Rng } from '@/generators/rng';
import { improveAll, leastCostByRule } from '@/engine/operations/freightCases';
import { potentials, type Freight, type Loads } from '@/engine/operations/transport';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { TIES_LEAST, drawProblem, drawUntil, grab, listAnd, planTable, rupeeCheck, signed, type Names } from './N04.kit';
import { M, at, costTable, figures, highest, pickMaker, plan, planCost, priced, sum, testLines, usesBarred } from './N05.kit';

const NAMES: Names = { rows: ['A', 'B', 'C', 'Dummy'], cols: ['P', 'Q', 'R'] };
interface Case { freight: number[][]; make: number[]; price: number[]; have: number[]; want: number[]; ban: [number, number]; must: number }
const profitOf = (c: Case) => c.freight.map((r, i) => r.map((f, j) => at(c.price, j) - at(c.make, i) - f));
/** Relative losses with a dummy row; `promise` bars the dummy cell of the customer who must be served. */
function lossTable(c: Case, promise: boolean): Freight {
  const gain = profitOf(c);
  const real = gain.map((r, i) => r.filter((_, j) => !(i === c.ban[0] && j === c.ban[1])));
  const top = highest(real);
  return {
    cost: [...gain.map((r, i) => r.map((x, j) => (i === c.ban[0] && j === c.ban[1] ? M : top - x))), [0, 1, 2].map((j) => (promise && j === c.must ? M : top))],
    supply: [...c.have, sum(c.want) - sum(c.have)],
    demand: c.want,
  };
}
function bestOf(c: Case, promise: boolean): { q: Freight; plans: Loads[]; loads: Loads; profit: number } | null {
  const q = lossTable(c, promise);
  const s = leastCostByRule(q);
  if (s.open) return null;
  const plans = improveAll(q, s.loads);
  if (!plans) return null;
  const loads = at(plans, plans.length - 1);
  if (usesBarred(q, loads)) return null;
  return { q, plans, loads, profit: planCost([...profitOf(c), [0, 0, 0]], loads) };
}

function build(rng: Rng): DeskSheet | null {
  const g = pickMaker(rng);
  const p = drawProblem(rng, 3, 3, { low: 6, high: 30, gap: -rng.step(15, 30, 5) });
  if (!p) return null;
  const c: Case = {
    freight: p.cost.map((r) => [...r]), have: [...p.supply], want: [...p.demand],
    make: [0, 1, 2].map(() => rng.step(120, 150, 2)), price: [0, 1, 2].map(() => rng.step(190, 220, 5)),
    ban: [rng.int(0, 2), rng.int(0, 2)], must: rng.int(0, 2),
  };
  if (c.ban[1] === c.must) return null;
  const [a, b] = [bestOf(c, true), bestOf(c, false)];
  if (!a || !b || b.profit - a.profit < 100 || a.plans.length > 2 || a.loads.flat().includes(0) || at(a.plans, 0).flat().includes(0)) return null;
  const m = potentials(a.q, a.loads);
  if (!m) return null;
  const cost = b.profit - a.profit;
  const must = at(NAMES.cols, c.must);
  const want = at(c.want, c.must);
  const extra = Math.max(1, Math.round(cost / want) + rng.pick([-3, -2, 2, 3, 4]));
  const net = extra * want - cost;
  if (Math.abs(net) < 20 || extra > 15) return null;
  const gain = profitOf(c);
  const cell: [number, number] = [c.ban[0] === 0 ? 1 : 0, c.must];
  const gap = sum(c.want) - sum(c.have);
  const [r, s] = c.ban;
  const top = highest(gain.map((x, i) => x.filter((_, j) => !(i === r && j === s))));
  const shorts = (x: Loads) => listAnd(at(x, 3).flatMap((v, j) => (v ? [`${at(NAMES.cols, j)} by ${num(v)}`] : [])));
  const one = at(a.plans, 0);
  const moved = a.plans.length === 2;
  return {
    prompt: {
      text: `${g.firm} makes ${g.goods} in the plants A, B and C for the customers P, Q and R. The table shows the freight for one ${g.one}, the cost of making it, the price that each customer pays, and the ${g.goods} of a week. The plants cannot fill all orders. An order that is not filled only loses its profit. Goods from ${at(NAMES.rows, r)} may not go to ${at(NAMES.cols, s)}, as a permit is missing. Customer ${must} has a contract and must get all it has ordered.\n\n(a) Work out the profit on one ${g.one} for each route.\n(b) Set up the table that finds the highest profit. How do the missing goods, the permit and the contract enter it?\n(c) Find the best plan, prove it, and give the profit of the week.\n(d) The contract with ${must} is up for renewal. Without the promise, the best plan would earn ${inr(b.profit)} a week. For the promise, ${must} offers ${inr(extra)} more on each ${g.one}. Should the firm renew the promise? Give your reasons.`,
      tables: [{
        caption: `Freight, making cost and price of one ${g.one} (₹), and ${g.goods} of a week`,
        head: ['Plant', 'P', 'Q', 'R', 'Making', 'Can make'],
        rows: [...c.freight.map((x, i) => [at(NAMES.rows, i), ...x.map(String), String(at(c.make, i)), num(at(c.have, i))]), ['Price', ...c.price.map(String), '—', '—'], ['Ordered', ...c.want.map(num), '—', '—']],
      }],
    },
    conventions: [`Make the first plan by the least cost method on the table of relative losses. ${TIES_LEAST}`, 'The row figure of A is nil.', 'All goods that can be made are sold.'],
    checkpoints: [
      rupeeCheck('cell', `Profit on one ${g.one} from ${at(NAMES.rows, cell[0])} to ${must}`, at(at(gain, cell[0]), cell[1]), 'Price less making cost less freight.'),
      rupeeCheck('profit', 'Profit of the week with the promise', a.profit, 'Solve for the lowest relative loss. Then multiply the loads by the profits of part (a).'),
      rupeeCheck('cost', 'What the promise costs in a week', cost, 'Profit without the promise less profit with it.', (o) => b.profit - (o.profit ?? 0)),
      rupeeCheck('more', `Extra income from ${must} in a week`, extra * want, 'Extra price × all goods that the customer gets.'),
      rupeeCheck('net', 'Difference between the extra income and the cost of the promise', Math.abs(net), 'Compare the last two figures.', (o) => Math.abs((o.more ?? 0) - (o.cost ?? 0))),
    ],
    answer: [
      { text: `**(a) Profit on each route**\nPrice − making − freight. For example, ${at(NAMES.rows, cell[0])}–${must}: ${at(c.price, c.must)} − ${at(c.make, cell[0])} − ${at(at(c.freight, cell[0]), c.must)} = **${inr(at(at(gain, cell[0]), c.must))}**.`, tables: [{ caption: 'Profit on one unit (₹)', head: ['From', ...NAMES.cols], rows: gain.map((x, i) => [at(NAMES.rows, i), ...x.map((v, j) => (i === r && j === s ? 'barred' : signed(v)))]) }] },
      { text: `**(b) Table of relative losses**\n- **Missing goods:** ${num(sum(c.want))} − ${num(sum(c.have))} = ${num(gap)} go into a dummy row with a profit of nil.\n- **Turning:** each profit is taken from the highest one, ${top}. The dummy becomes ${top} − 0 = ${top}.\n- **Permit:** the cell ${at(NAMES.rows, r)}–${at(NAMES.cols, s)} gets M, a cost far above all others.\n- **Contract:** ${must} may not go short, so the cell Dummy–${must} gets M too.`, tables: [costTable('Relative losses for one unit (₹)', 'From', a.q, NAMES)] },
      { text: `**(c) Best plan**\nLeast cost method: ${plan(one, NAMES)}.${moved ? ' The test of this plan shows at least one cell below nil, and one improvement leads to the plan below.' : ' The test shows at once that this plan is the best.'}`, tables: [planTable('Best plan (load × relative loss)', a.q, a.loads, NAMES)] },
      { text: `**Proof**\n${figures(m, NAMES)}\nRelative loss − u − v on the empty cells:\n${testLines(a.q, a.loads, m, NAMES)}\n\nNo figure is below nil, so no plan earns more.\nProfit: ${priced(gain, a.loads.slice(0, 3))} = **${inr(a.profit)}**. Going short: ${shorts(a.loads)}.` },
      { text: `**(d) The promise**\nWithout it, the best plan is ${plan(b.loads, NAMES)}. It earns ${inr(b.profit)}. Going short: ${shorts(b.loads)}.\nThe promise costs ${num(b.profit)} − ${num(a.profit)} = **${inr(cost)}** a week.\nThe extra price brings ${num(want)} × ${extra} = **${inr(extra * want)}** a week.\n\n**Advice:** ${net > 0 ? `renew the promise. The firm gains ${inr(net)} a week by it. It should also keep the right to end the promise when plant capacity falls, as the promise can cost more when more goods are missing.` : `do not renew the promise on these terms. The firm would lose ${inr(-net)} a week. It should ask for at least ${inr(Math.ceil(cost / want))} more on each ${g.one}, or promise only a part of the order.`}\nOther points count as well. A firm promise keeps ${must} from looking for another maker. But the customers who go short instead may leave. More capacity or a second shift would help all of them, and its cost should be compared with the profits that are lost now.` },
    ],
    guide: [
      step(1, 'Nine profits worked out with price, making and freight'),
      step(1, `Dummy row for ${num(gap)}, turned like all other cells`),
      step(1, 'M for the missing permit, and M for the customer in the dummy row'),
      step(1, 'Plan found by the least cost method and improved if needed'),
      step(1, 'Proof with row and column figures'),
      step(1, `Profit of ${inr(a.profit)}, from the table of profits`),
      step(1, `Promise priced at ${inr(cost)}, compared with ${inr(extra * want)}, and clear advice`),
    ],
    watch: [
      'Turn the dummy row like the others. Only then does the total of the relative losses fit the profit.',
      'Take the highest profit from the routes that may be used.',
      'Give the profit from the first table. The total of the relative losses is only a help.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const n = (r: number, i: number) => Number((rows[r]?.[i] ?? '').replace(/,/g, ''));
  const t = s.prompt.text;
  const ban = /Goods from ([ABC]) may not go to ([PQR])/.exec(t);
  const c: Case = {
    freight: [0, 1, 2].map((r) => [1, 2, 3].map((i) => n(r, i))), make: [0, 1, 2].map((r) => n(r, 4)), have: [0, 1, 2].map((r) => n(r, 5)), price: [1, 2, 3].map((i) => n(3, i)), want: [1, 2, 3].map((i) => n(4, i)),
    ban: ['ABC'.indexOf(ban?.[1] ?? ''), 'PQR'.indexOf(ban?.[2] ?? '')], must: 'PQR'.indexOf(/Customer ([PQR]) has a contract/.exec(t)?.[1] ?? ''),
  };
  const [a, b] = [bestOf(c, true), bestOf(c, false)];
  if (!a || !b || b.profit !== grab(s, /would earn ₹ ([\d,]+)/)) return false;
  const row = 'ABC'.indexOf(/from ([ABC]) to/.exec(s.checkpoints[0]?.label ?? '')?.[1] ?? '');
  const more = grab(s, /offers ₹ ([\d,]+) more/) * at(c.want, c.must);
  return agrees(s, { cell: at(at(profitOf(c), row), c.must), profit: a.profit, cost: b.profit - a.profit, more, net: Math.abs(more - b.profit + a.profit) });
}
export const promiseUnit = unitsFor('N05')(2, 'The price of a promise', 'Profits by route, a dummy row, a missing permit and a customer who must be served, the best plan, and advice on the promise', { build: drawUntil(build, 3000), verify });
