/**
 * T14 figure templates: first plans by the north-west corner, least cost and Vogel, the test with row and column
 * figures, loops, dummies, barred routes and profit tables. Each `check` works from the printed tables.
 */
import { table } from '@/content/rich';
import {
  chances, costOf, leastCost, level, loop, northWest, optimise, potentials, shift, tieUp, used, vogel, worstChance,
  type Cell, type Freight, type Loads,
} from '@/engine/operations/transport';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, computedTextTemplate, count, err, figureTemplate, grab, pickFirm, rupees, sum } from '../C/costing.shared';
import { BAR, COLS, ONE, ROWS, again, at, drawFreight, freightTable, intro, pickLoad, planTable, readFreight, readPlan, readRoute, routeText, shops, twoMarks } from './T14.shared';

const load = (ls: Loads, [r, c]: Cell) => at(ls, r)[c] as number;
const signed = (n: number) => `${n < 0 ? '−' : ''}${count(Math.abs(n))}`;
const mult = (p: Freight, ls: Loads) => used(ls).map((x) => `${routeText(x)} ${count(load(ls, x))} × ${at(at(p.cost, x[0]), x[1])}`).join('; ');
const lowest = (p: Freight): number | null => {
  const start = [vogel(p), leastCost(p), northWest(p)].find((s) => !s.degenerate);
  return start ? costOf(p, at(optimise(p, start.loads), optimise(p, start.loads).length - 1)) : null;
};
/** Every shop served by its cheapest plant, whatever that plant can supply. */
const dream = (p: Freight) => sum(p.demand.map((d, c) => d * Math.min(...p.cost.map((r) => at(r, c)))));
/** Every plant sends all it has to its cheapest shop. */
const push = (p: Freight) => sum(p.supply.map((s, r) => s * Math.min(...at(p.cost, r))));
const size = (rng: Rng): [number, number] => (rng.bool() ? [3, 3] : [3, 4]);

// ---------------------------------------------------------------- c1: the table

const routesNeeded = computedTextTemplate({
  id: 'T14.routes-a-plan-needs',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const [m, n] = [rng.int(3, 7), rng.int(3, 8)];
    if (m === n) return null;
    const goods = pickLoad(rng);
    return {
      text: `${pickFirm(rng)} sends ${goods} from ${m} plants to ${n} shops. Supply and demand are equal. How many routes must a first plan use, so that the test for the best plan can be made?`,
      hints: ['Think of the row and column figures that the test needs. One of them is set at nil.'],
      working: [
        { title: 'Rows and columns', text: `${m} + ${n} = ${m + n}` },
        { title: 'Less one', text: `${m + n} − 1 = ${m + n - 1}` },
      ],
      explanation: `A plan needs m + n − 1 = ${m + n - 1} used routes. If the last row and column are settled, supply and demand agree by themselves, so one line fewer has to be fixed.`,
      correct: `${m + n - 1} routes`,
      errors: [
        err(`${m + n} routes`, 'Forgot to take off one.', 'Supply equals demand, so the last line follows from the others.', true),
        err(`${m * n} routes`, 'Counted all routes of the table.', 'A plan uses only a few of the possible routes.'),
        err(`${(m - 1) * (n - 1)} routes`, 'Gave the number of empty routes.', 'These are the routes that are tested, not the ones that are used.'),
        err(`${Math.max(m, n)} routes`, 'Took one route for each line of the longer side.', 'Every plant and every shop has to be tied into the plan.'),
      ],
    };
  },
  check: (q) => `${grab(q, /from (\d+) plants/) + grab(q, /to (\d+) shops/) - 1} routes`,
});

// ---------------------------------------------------------------- c2: north-west corner

const cornerCost = figureTemplate({
  id: 'T14.cost-of-the-north-west-plan',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build: again(20, (rng) => {
    const p = drawFreight(rng, 3, 3);
    if (!p) return null;
    const nw = northWest(p);
    const lc = leastCost(p);
    if (nw.degenerate) return null;
    const z = costOf(p, nw.loads);
    const goods = pickLoad(rng);
    const diagonal = sum(p.supply.map((s, i) => s * at(at(p.cost, i), i)));
    return {
      text: `${intro(pickFirm(rng), goods, p)}\n\nA first plan is made by the north-west corner rule. What does it cost, in rupees?`,
      tables: [freightTable(p)],
      hints: ['Start at the top left. Give each route as much as its row and column allow.', 'When a plant is empty go down, when a shop is full go to the right.'],
      working: [
        { title: 'Loads × cost', text: mult(p, nw.loads) },
        { title: 'Total', text: rupees(z) },
      ],
      explanation: `The plan costs ${rupees(z)}. The rule never looks at the costs, so a better plan can often be found.`,
      answer: z,
      errors: [
        err(costOf(p, lc.loads), 'Used the cheapest routes first.', 'That is the least cost method. The north-west corner rule goes by position only.', true),
        err(dream(p), 'Served each shop from its cheapest plant.', 'The rule does not look at costs, and one plant may not have enough.'),
        err(diagonal, 'Sent the supply of each plant down the diagonal.', 'A shop takes no more than it needs. The rest goes to the next one.'),
        err(push(p), 'Sent everything from each plant to its cheapest shop.', 'The rule does not look at costs.'),
      ],
    };
  }),
  check: (q) => costOf(readFreight(q), northWest(readFreight(q)).loads),
});

const cornerLoad = figureTemplate({
  id: 'T14.load-by-the-north-west-corner',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build: again(20, (rng) => {
    const [m, n] = size(rng);
    const p = drawFreight(rng, m, n);
    if (!p) return null;
    const nw = northWest(p);
    if (nw.degenerate) return null;
    const cell = rng.pick(nw.order.slice(1, -1));
    const [r, c] = cell;
    const x = load(nw.loads, cell);
    const goods = pickLoad(rng);
    const [s, d] = [at(p.supply, r), at(p.demand, c)];
    const given = sum(nw.order.filter((o) => o[0] === r && o[1] < c).map((o) => load(nw.loads, o)));
    const had = sum(nw.order.filter((o) => o[1] === c && o[0] < r).map((o) => load(nw.loads, o)));
    return {
      text: `${intro(pickFirm(rng), goods, p)}\n\nHow many ${goods} does the north-west corner rule put on route ${routeText(cell)}?`,
      tables: [freightTable(p)],
      hints: ['Fill the table from the top left, one route after the other.'],
      working: [
        { title: 'Order of the routes', text: nw.order.map((o) => `${routeText(o)} ${count(load(nw.loads, o))}`).join(', ') },
        { title: `At ${routeText(cell)}`, text: `Plant ${at(ROWS, r)} has ${count(s)} − ${count(given)} = ${count(s - given)} left. Shop ${at(COLS, c)} still needs ${count(d)} − ${count(had)} = ${count(d - had)}.` },
      ],
      explanation: `The lower of the two figures goes on the route: ${count(x)}.`,
      answer: x,
      errors: [
        err(Math.min(s, d), 'Forgot the loads that were placed before.', 'Take off what the plant has sent and what the shop has got already.', true),
        err(Math.max(s - given, d - had), 'Took the higher of the two figures left.', 'The load must keep both the row and the column.'),
        err(s, 'Put the whole supply on the route.', 'Part of it has gone to another shop, or the shop needs less.'),
        err(d, 'Put the whole demand on the route.', 'Part of it has come from another plant, or the plant has less.'),
        err(Math.abs(s - d), 'Took the difference of supply and demand.', 'The load is the lower of what is left on both sides.'),
      ],
    };
  }),
  check: (q) => load(northWest(readFreight(q)).loads, readRoute(q.prompt.text.split('on route')[1])),
});

// ---------------------------------------------------------------- c3: least cost

const secondRoute = computedTextTemplate({
  id: 'T14.second-route-by-least-cost',
  conceptId: 'c3',
  difficulty: 'easy',
  build: again(20, (rng) => {
    const p = drawFreight(rng, 3, 3);
    if (!p) return null;
    const lc = leastCost(p);
    if (lc.tie || lc.degenerate) return null;
    const [first, second] = [at(lc.order, 0), at(lc.order, 1)];
    const k = (x: Cell) => at(at(p.cost, x[0]), x[1]);
    const all = p.cost.flatMap((r, i) => r.map((_, j): Cell => [i, j])).sort((a, b) => k(a) - k(b));
    const shut = all.filter((x) => k(x) < k(second) && x !== all[0]);
    // The second cheapest route is closed in most seeds, so that the learner has to strike a line out.
    if (shut.length === 0 && rng.bool(0.8)) return null;
    const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];
    const others = all.filter((x) => !same(x, first) && !same(x, second) && !shut.some((y) => same(x, y)));
    const [r, c] = first;
    const rowDone = at(p.supply, r) < at(p.demand, c);
    const done = rowDone ? `plant ${at(ROWS, r)} is empty` : `shop ${at(COLS, c)} is full`;
    const closed = (x: Cell) => (rowDone ? x[0] === r : x[1] === c);
    const goods = pickLoad(rng);
    const wrong = [...shut.map((x) => err(routeText(x), 'Took a route whose row or column is closed.', `After the first load ${done}, so this route is out.`)), err(routeText(first), 'Gave the first route.', 'The question asks for the second.'), ...others.map((x) => (closed(x) ? err(routeText(x), 'Took a route whose row or column is closed.', `After the first load ${done}, so this route is out.`) : err(routeText(x), 'Passed over a cheaper route that is open.', `${routeText(second)} costs ${rupees(k(second))}, and this one ${rupees(k(x))}.`)))];
    return {
      text: `${intro(pickFirm(rng), goods, p)}\n\nThe least cost method is used for a first plan. Which route gets the second load?`,
      tables: [freightTable(p)],
      hints: ['Which route is loaded first, and how much does it take?', 'Which row or column is closed after that?'],
      working: [
        { title: 'First load', text: `${routeText(first)} at ${rupees(k(first))} takes ${count(load(lc.loads, first))}. After that ${done}.` },
        { title: 'Second load', text: `Cheapest open route: ${routeText(second)} at ${rupees(k(second))}` },
      ],
      explanation: `${routeText(second)} is the cheapest route that is still open.`,
      correct: routeText(second),
      errors: wrong.slice(0, 3).map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
    };
  }),
  check: (q) => routeText(at(leastCost(readFreight(q)).order, 1)),
});

const leastCostPlan = figureTemplate({
  id: 'T14.cost-of-the-least-cost-plan',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build: again(30, (rng) => {
    const [m, n] = size(rng);
    const p = drawFreight(rng, m, n);
    if (!p) return null;
    const lc = leastCost(p);
    if (lc.tie || lc.degenerate) return null;
    const z = costOf(p, lc.loads);
    const goods = pickLoad(rng);
    const best = lowest(p) ?? 0;
    return {
      text: `${intro(pickFirm(rng), goods, p)}\n\nA first plan is made by the least cost method, and it is not improved. What does it cost, in rupees?`,
      tables: [freightTable(p)],
      hints: ['Load the cheapest route of the whole table first, as far as it goes.', 'Strike out the row or column that is finished, and look for the next cheapest.'],
      working: [
        { title: 'Order of the routes', text: lc.order.map((o) => `${routeText(o)} ${count(load(lc.loads, o))}`).join(', ') },
        { title: 'Loads × cost', text: mult(p, lc.loads) },
        { title: 'Total', text: rupees(z) },
      ],
      explanation: `The plan costs ${rupees(z)}. The last routes have to take what is left, even if they are dear.`,
      answer: z,
      errors: [
        err(dream(p), 'Served each shop from its cheapest plant, whatever that plant has.', 'Once a plant is empty, the shop has to be served from elsewhere.', true),
        err(costOf(p, northWest(p).loads), 'Used the north-west corner rule.', 'The least cost method starts at the cheapest route, not at the top left.'),
        ...(best !== z ? [err(best, 'Gave the cost of the best plan.', 'The question asks for the first plan, before any improvement.')] : []),
        err(push(p), 'Sent everything from each plant to its cheapest shop.', 'A shop takes no more than it needs.'),
      ],
    };
  }),
  check: (q) => costOf(readFreight(q), leastCost(readFreight(q)).loads),
});

// ---------------------------------------------------------------- c4: Vogel

const lineName = (side: 'row' | 'col', i: number) => (side === 'row' ? `plant ${at(ROWS, i)}` : `shop ${at(COLS, i)}`);
const lineCosts = (p: Freight, side: 'row' | 'col', i: number) => (side === 'row' ? [...at(p.cost, i)] : p.cost.map((r) => at(r, i)));
const penalty = figureTemplate({
  id: 'T14.penalty-of-a-line',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [m, n] = size(rng);
    const p = drawFreight(rng, m, n, { low: 4, high: 40 });
    if (!p) return null;
    const side = rng.pick(['row', 'col'] as const);
    const i = rng.int(0, (side === 'row' ? m : n) - 1);
    const ks = lineCosts(p, side, i).sort((a, b) => a - b);
    const [a, b] = [at(ks, 0), at(ks, 1)];
    const top = at(ks, ks.length - 1);
    if (b - a < 2 || new Set(ks).size < ks.length) return null;
    const goods = pickLoad(rng);
    return {
      text: `${intro(pickFirm(rng), goods, p)}\n\nVogel’s method is used. What is the penalty of ${lineName(side, i)} at the start, in rupees?`,
      tables: [freightTable(p)],
      hints: ['What would it cost at least, if the cheapest route of this line could not be used?'],
      working: [{ title: 'Two lowest costs', text: `${b} − ${a} = ${b - a}` }],
      explanation: `The penalty is the difference between the two lowest costs of the line, ${rupees(b - a)}. So much more is paid for each ${ONE[goods]} if the cheapest route is missed.`,
      answer: b - a,
      errors: [
        err(top - a, 'Took the highest cost less the lowest.', 'If the cheapest route is missed, the next cheapest is used, not the dearest.', true),
        err(a, 'Gave the lowest cost.', 'The penalty is a difference.'),
        err(top - b, 'Took the difference of the two highest costs.', 'The two lowest costs count.'),
        err(b, 'Gave the second lowest cost.', 'The lowest cost still has to come off.'),
      ],
    };
  },
  check(q) {
    const m = /penalty of (plant|shop) ([A-DP-S])/.exec(q.prompt.text);
    const side = m?.[1] === 'plant' ? 'row' : 'col';
    const ks = lineCosts(readFreight(q), side, (side === 'row' ? ROWS : COLS).indexOf(m?.[2] ?? '')).sort((a, b) => a - b);
    return at(ks, 1) - at(ks, 0);
  },
});

const vogelFirst = computedTextTemplate({
  id: 'T14.first-load-by-vogel',
  conceptId: 'c4',
  difficulty: 'medium',
  build: again(30, (rng) => {
    const [m, n] = size(rng);
    const p = drawFreight(rng, m, n);
    if (!p) return null;
    const v = vogel(p);
    if (v.tie) return null;
    const step = at(v.steps, 0);
    const pick = step.pick;
    if (!pick) return null;
    const say = ([r, c]: Cell) => `${count(Math.min(at(p.supply, r), at(p.demand, c)))} on route ${routeText([r, c])}`;
    const k = ([r, c]: Cell) => at(at(p.cost, r), c);
    const cells = p.cost.flatMap((r, i) => r.map((_, j): Cell => [i, j]));
    const cheap = at([...cells].sort((a, b) => k(a) - k(b)), 0);
    const inLine = (side: 'row' | 'col', i: number) => cells.filter((x) => (side === 'row' ? x[0] : x[1]) === i).sort((a, b) => k(a) - k(b));
    const lines = [...step.rows.map((x) => ({ side: 'row' as const, ...x })), ...step.cols.map((x) => ({ side: 'col' as const, ...x }))].sort((a, b) => a.penalty - b.penalty);
    const dear = at(inLine(pick.side, pick.line), inLine(pick.side, pick.line).length - 1);
    const soft = at(inLine(at(lines, 0).side, at(lines, 0).line), 0);
    const second = at(inLine(pick.side, pick.line), 1);
    const own = say(step.cell);
    const goods = pickLoad(rng);
    const slips = [
      err(say(cheap), 'Took the cheapest route of the whole table.', 'That is the least cost method. Vogel’s method first asks where missing the cheapest route hurts most.'),
      err(say(second), 'Took the second cheapest route of the right line.', 'The penalty is paid if the cheapest route is missed, so the cheapest one is loaded.'),
      err(say([0, 0]), 'Started at the top left.', 'That is the north-west corner rule.'),
      err(say(soft), 'Went by the lowest penalty.', 'The line with the highest penalty comes first.'),
      err(say(dear), 'Took the dearest route of the right line.', 'The cheapest route of the line is loaded.'),
    ].filter((e, i, all) => e.value !== own && all.findIndex((x) => x.value === e.value) === i);
    return {
      text: `${intro(pickFirm(rng), goods, p)}\n\nVogel’s method is used for a first plan. What is the first load?`,
      tables: [freightTable(p)],
      hints: ['Work out the penalty of each row and each column.', 'Find the highest one, and then the cheapest route in that line.'],
      working: [
        { title: 'Penalties of the plants', text: step.rows.map((x) => `${at(ROWS, x.line)} ${x.penalty}`).join(', ') },
        { title: 'Penalties of the shops', text: step.cols.map((x) => `${at(COLS, x.line)} ${x.penalty}`).join(', ') },
        { title: 'Highest', text: `${lineName(pick.side, pick.line)} with ${pick.penalty}. Its cheapest route is ${routeText(step.cell)} at ${rupees(k(step.cell))}.` },
      ],
      explanation: `The first load is ${own}: the lower of supply and demand on the cheapest route of ${lineName(pick.side, pick.line)}.`,
      correct: own,
      errors: slips.slice(0, 3).map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
    };
  }),
  check(q) {
    const p = readFreight(q);
    const [r, c] = at(vogel(p).steps, 0).cell;
    return `${count(Math.min(at(p.supply, r), at(p.demand, c)))} on route ${routeText([r, c])}`;
  },
});

const vogelPlan = figureTemplate({
  id: 'T14.cost-of-the-vogel-plan',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build: again(40, (rng) => {
    const [m, n] = size(rng);
    const p = drawFreight(rng, m, n);
    if (!p) return null;
    const v = vogel(p);
    if (v.tie || v.degenerate) return null;
    const z = costOf(p, v.loads);
    const goods = pickLoad(rng);
    const lc = costOf(p, leastCost(p).loads);
    return {
      text: `${intro(pickFirm(rng), goods, p)}\n\nA first plan is made by Vogel’s method. What does it cost, in rupees?`,
      tables: [freightTable(p)],
      conventions: ['Penalties are worked out again after each load, from the rows and columns that are still open.'],
      hints: ['Penalty = difference between the two lowest open costs of a line.', 'Load the cheapest open route of the line with the highest penalty.'],
      working: [
        ...v.steps.map((s, i) => ({ title: `Load ${i + 1}`, text: `${s.pick ? `highest penalty: ${lineName(s.pick.side, s.pick.line)} with ${s.pick.penalty}; ` : 'only one line is open; '}${routeText(s.cell)} gets ${count(load(v.loads, s.cell))}` })),
        { title: 'Loads × cost', text: `${mult(p, v.loads)}: ${rupees(z)}` },
      ],
      explanation: `The plan costs ${rupees(z)}.`,
      answer: z,
      errors: [
        ...(lc !== z ? [err(lc, 'Loaded the cheapest route of the whole table each time.', 'That is the least cost method. Vogel’s method goes by the penalties.', true)] : []),
        err(costOf(p, northWest(p).loads), 'Used the north-west corner rule.', 'Vogel’s method looks at the costs and their differences.', lc === z ? true : undefined),
        err(dream(p), 'Served each shop from its cheapest plant.', 'A plant cannot send more than it has.'),
        err(push(p), 'Sent everything from each plant to its cheapest shop.', 'A shop takes no more than it needs.'),
      ],
    };
  }),
  check: (q) => costOf(readFreight(q), vogel(readFreight(q)).loads),
});

// ---------------------------------------------------------------- c5: the test of a plan

const RULE = 'For each used route, cost = row figure u + column figure v. The figure of plant A is u = 0.';
/** A first plan that is complete, from one of the simple methods. */
const drawPlan = (rng: Rng, m = 3, n = 3): { p: Freight; loads: Loads } | null => {
  const p = drawFreight(rng, m, n);
  if (!p) return null;
  const s = rng.bool() ? leastCost(p) : northWest(p);
  return s.degenerate || !potentials(p, s.loads) ? null : { p, loads: s.loads };
};

const lineFigure = computedTextTemplate({
  id: 'T14.row-or-column-figure',
  conceptId: 'c5',
  difficulty: 'medium',
  build: again(30, (rng) => {
    const d = drawPlan(rng);
    if (!d) return null;
    const { p, loads } = d;
    const { u, v } = potentials(p, loads) as { u: number[]; v: number[] };
    // Ask for a line that is reached over at least one other plant.
    const first = used(loads).filter((x) => x[0] === 0).map((x) => x[1]);
    const cols = v.map((_, c) => c).filter((c) => !first.includes(c));
    const side = cols.length > 0 && rng.bool() ? 'col' : 'row';
    const i = side === 'col' ? rng.pick(cols) : rng.int(1, 2);
    const [ans, name] = side === 'col' ? [at(v, i), `v of shop ${at(COLS, i)}`] : [at(u, i), `u of plant ${at(ROWS, i)}`];
    const own = used(loads).filter((x) => (side === 'col' ? x[1] : x[0]) === i);
    const [r, c] = at(own, 0);
    const k = at(at(p.cost, r), c);
    const other = side === 'col' ? at(u, r) : at(v, c);
    const goods = pickLoad(rng);
    if (ans === 0) return null;
    return {
      text: `${intro(pickFirm(rng), goods, p)} The second table shows a plan.\n\nTo test the plan, a figure is found for each row and column. What is ${name}?`,
      tables: [freightTable(p), planTable(loads)],
      conventions: [RULE],
      hints: ['Start with the used routes of plant A. They give the column figures at once.', 'Go on to the next row over a column that is known.'],
      working: [
        { title: 'Used routes', text: used(loads).map((x) => `${routeText(x)}: ${at(at(p.cost, x[0]), x[1])}`).join(', ') },
        { title: 'Row figures', text: u.map((x, j) => `${at(ROWS, j)} ${signed(x)}`).join(', ') },
        { title: 'Column figures', text: v.map((x, j) => `${at(COLS, j)} ${signed(x)}`).join(', ') },
      ],
      explanation: `On route ${routeText([r, c])} the cost is ${k} and the other figure ${signed(other)}, so ${name} is ${k} − ${other < 0 ? `(${signed(other)})` : signed(other)} = ${signed(ans)}.`,
      correct: signed(ans),
      errors: [
        err(signed(k + other), 'Added the other figure in place of taking it off.', 'u + v must come to the cost of the route.', true),
        err(signed(k), 'Took the cost of the route itself.', 'That holds only where the other figure is nil.'),
        err(signed(-ans), 'Took the difference the wrong way round.', 'The figure is the cost less the other figure.'),
        err(signed(Math.min(...lineCosts(p, side, i)) - at(lineCosts(p, side, i).sort((a, b) => a - b), 1)), 'Used the difference of the two lowest costs.', 'That is the penalty of Vogel’s method.'),
        err(signed(k - 2 * other), 'Took the other figure off twice.', 'It comes off once.'),
      ],
    };
  }),
  check(q) {
    const m = potentials(readFreight(q), readPlan(q));
    const [, side, name] = /What is (u|v) of \w+ ([A-DP-S])/.exec(q.prompt.text) as RegExpExecArray;
    return m ? signed(side === 'u' ? at(m.u, ROWS.indexOf(name as string)) : at(m.v, COLS.indexOf(name as string))) : '';
  },
});

const emptyRoute = computedTextTemplate({
  id: 'T14.worth-of-an-empty-route',
  conceptId: 'c5',
  difficulty: 'medium',
  build: again(30, (rng) => {
    const d = drawPlan(rng);
    if (!d) return null;
    const { p, loads } = d;
    const { u, v } = potentials(p, loads) as { u: number[]; v: number[] };
    const ds = chances(p, loads) as Loads;
    const cells = ds.flatMap((r, i) => r.flatMap((x, j): Cell[] => (x === null || x === 0 ? [] : [[i, j]])));
    const minus = cells.filter((x) => load(ds, x) < 0);
    if (cells.length === 0) return null;
    const cell = minus.length > 0 && rng.bool(0.6) ? rng.pick(minus) : rng.pick(cells);
    const [r, c] = cell;
    const x = load(ds, cell);
    const k = at(at(p.cost, r), c);
    const goods = pickLoad(rng);
    const one = ONE[goods] as string;
    const say = (n: number) => (n < 0 ? `It would save ${rupees(-n)} a ${one}` : `It would cost ${rupees(n)} a ${one} more`);
    const total = at(u, r) + at(v, c);
    return {
      text: `${intro(pickFirm(rng), goods, p)} The second table shows a plan. Its row figures are ${u.map((y, j) => `${at(ROWS, j)} ${signed(y)}`).join(', ')} and its column figures ${v.map((y, j) => `${at(COLS, j)} ${signed(y)}`).join(', ')}.\n\nRoute ${routeText(cell)} is empty. What would it do to the cost of the plan to use it?`,
      tables: [freightTable(p), planTable(loads)],
      conventions: ['For each used route, cost = row figure + column figure.'],
      hints: ['What do the two figures of this route add up to?', 'Compare the sum with the cost of the route.'],
      working: [
        { title: 'Figures of the route', text: `${signed(at(u, r))} ${at(v, c) < 0 ? '−' : '+'} ${Math.abs(at(v, c))} = ${signed(total)}` },
        { title: 'Cost less figures', text: `${k} − ${total < 0 ? `(${signed(total)})` : total} = ${signed(x)}` },
      ],
      explanation: `The present plan serves this pair at ${signed(total)} for each ${one}, and the route itself costs ${k}. ${x < 0 ? 'So using it saves money.' : 'So it is better left empty.'}`,
      correct: say(x),
      errors: [
        err(say(-x), 'Took the difference the wrong way round.', `The cost of ${k} is ${x < 0 ? 'lower' : 'higher'} than the ${signed(total)} of the present plan.`, true),
        err(say(k), 'Looked at the cost of the route only.', 'Loads elsewhere fall and rise too, as rows and columns must stay in balance.'),
        ...(total !== 0 ? [err(say(total < 0 ? total : -total), 'Gave the sum of the two figures.', 'The cost of the route has to be set against it.')] : []),
        err(say(k - at(u, r)), 'Took off the row figure only.', 'Both figures of the route count.'),
        err(say(k - at(v, c)), 'Took off the column figure only.', 'Both figures of the route count.'),
      ].filter((e) => !/₹ 0 /.test(e.value)),
    };
  }),
  check(q) {
    const cell = readRoute(/Route (\S+) is empty/.exec(q.prompt.text)?.[1]);
    const x = load(chances(readFreight(q), readPlan(q)) as Loads, cell);
    const one = Object.values(ONE).find((o) => q.options.some((y) => y.text.includes(` a ${o}`)));
    return x < 0 ? `It would save ${rupees(-x)} a ${one}` : `It would cost ${rupees(x)} a ${one} more`;
  },
});

const verdictOf = (p: Freight, loads: Loads): string => {
  const w = worstChance(p, loads);
  if (w) return `It can be improved by using route ${routeText(w.cell)}`;
  return (chances(p, loads) as Loads).flat().some((x) => x === 0) ? 'It is the cheapest, but another plan costs the same' : 'It is the cheapest, and no other plan costs the same';
};
const testPlan = computedTextTemplate({
  id: 'T14.test-of-a-plan',
  conceptId: 'c5',
  difficulty: 'complex',
  build: again(60, (rng) => {
    const want = rng.pick(['one', 'many', 'many', 'many', 'better', 'better'] as const);
    const p = drawFreight(rng, 3, 3, { high: 18 });
    if (!p) return null;
    const s = rng.bool() ? leastCost(p) : vogel(p);
    if (s.degenerate) return null;
    const plans = optimise(p, s.loads);
    const loads = want === 'better' ? s.loads : at(plans, plans.length - 1);
    if (loads.flat().some((x) => x === 0)) return null;
    const ds = chances(p, loads);
    if (!ds) return null;
    const values = ds.flat().filter((x): x is number => x !== null);
    const nil = values.filter((x) => x === 0).length;
    const below = values.filter((x) => x < 0).length;
    if (want === 'better' ? below !== 1 || nil > 0 : below > 0 || (want === 'many' ? nil !== 1 : nil !== 0)) return null;
    const right = verdictOf(p, loads);
    const cells = ds.flatMap((r, i) => r.flatMap((x, j): Cell[] => (x === null ? [] : [[i, j]])));
    const up = cells.filter((x) => load(ds, x) > 0);
    const k = ([r, c]: Cell) => at(at(p.cost, r), c);
    const cheap = [...up].sort((a, b) => k(a) - k(b));
    const goods = pickLoad(rng);
    const m = potentials(p, loads) as { u: number[]; v: number[] };
    const route = (x: Cell, mistake: string) => err(`It can be improved by using route ${routeText(x)}`, mistake, `Its cost less both figures is ${signed(load(ds, x))}, so each unit on it would add to the cost.`);
    const all = `Cost less both figures: ${cells.map((x) => `${routeText(x)} ${signed(load(ds, x))}`).join(', ')}.`;
    const only = 'It is the cheapest, and no other plan costs the same';
    const equal = 'It is the cheapest, but another plan costs the same';
    const errors = [
      ...(right !== only ? [err(only, want === 'many' ? 'Overlooked a figure of nil.' : 'Overlooked a figure below nil.', all, true)] : []),
      ...(right !== equal ? [err(equal, want === 'one' ? 'Saw a figure of nil where there is none.' : 'Overlooked a figure below nil.', all, right === only ? true : undefined)] : []),
      ...cheap.slice(0, 2).map((x, i) => route(x, i === 0 ? 'Went by the low cost of an empty route.' : 'Took a figure above nil for a chance to save.')),
    ];
    return {
      text: `${intro(pickFirm(rng), goods, p)} The second table shows a plan. Test it. What do you find?`,
      tables: [freightTable(p), planTable(loads)],
      conventions: [RULE],
      hints: ['Find the row and column figures from the used routes.', 'Then work out cost − u − v for each empty route.'],
      working: [
        { title: 'Row figures', text: m.u.map((x, j) => `${at(ROWS, j)} ${signed(x)}`).join(', ') },
        { title: 'Column figures', text: m.v.map((x, j) => `${at(COLS, j)} ${signed(x)}`).join(', ') },
        { title: 'Empty routes', text: all },
      ],
      explanation: want === 'better' ? `${all} One figure is below nil, so the plan can be improved there.` : want === 'many' ? `${all} None is below nil, so no plan is cheaper. The nil shows a route that could be used at the same total cost.` : `${all} All are above nil, so every other plan costs more.`,
      correct: right,
      errors: errors.slice(0, 3),
    };
  }),
  check: (q) => verdictOf(readFreight(q), readPlan(q)),
});

// ---------------------------------------------------------------- c6: loops

const drawLoop = (rng: Rng) => {
  const d = drawPlan(rng, 3, rng.int(3, 4));
  if (!d) return null;
  const w = worstChance(d.p, d.loads);
  if (!w || w.tie) return null;
  const s = shift(d.loads, w.cell);
  if (!s) return null;
  const minus = s.path.filter((_, i) => i % 2 === 1).map((x) => load(d.loads, x));
  if (minus.filter((x) => x === s.moved).length > 1) return null;
  return { ...d, w, s, minus };
};
const pathText = (path: readonly Cell[]) => [...path, at(path, 0)].map(routeText).join(' → ');
const moved = figureTemplate({
  id: 'T14.load-moved-round-a-loop',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build: again(30, (rng) => {
    const d = drawLoop(rng);
    if (!d) return null;
    const { p, loads, w, s, minus } = d;
    const plus = s.path.filter((_, i) => i > 0 && i % 2 === 0).map((x) => load(loads, x));
    const all = used(loads).map((x) => load(loads, x));
    const least = Math.min(...all);
    const goods = pickLoad(rng);
    const [r, c] = w.cell;
    return {
      text: `${intro(pickFirm(rng), goods, p)} The second table shows a plan.\n\nThe test shows that route ${routeText(w.cell)} should be used. How many ${goods} can be moved onto it at most?`,
      tables: [freightTable(p), planTable(loads)],
      hints: [`Draw a closed path from ${routeText(w.cell)} with all other corners on used routes.`, 'Mark the corners + and − in turn. Which loads fall?'],
      working: [
        { title: 'Path', text: pathText(s.path) },
        { title: 'Loads that fall', text: s.path.filter((_, i) => i % 2 === 1).map((x) => `${routeText(x)} ${count(load(loads, x))}`).join(', ') },
        { title: 'The lowest of them', text: count(s.moved) },
      ],
      explanation: `${count(s.moved)}. With more, one of the loads that fall would go below nil.`,
      answer: s.moved,
      errors: [
        err(Math.min(at(p.supply, r), at(p.demand, c)), 'Took the lower of supply and demand.', 'The plant has sent its goods elsewhere already. They must be taken from other routes.', true),
        ...(least !== s.moved ? [err(least, 'Took the lowest load of the whole plan.', 'Only the loads that fall set the limit.')] : []),
        err(Math.max(...minus), 'Took the highest of the loads that fall.', 'The other one would go below nil.'),
        ...plus.map((x) => err(x, 'Took a load that rises.', 'A load that rises sets no limit.')),
        err(sum(minus), 'Added up the loads that fall.', 'The same quantity moves at every corner.'),
        ...all.map((x) => err(x, 'Took a load that is not a falling corner of the path.', 'Only the corners marked − count.')),
      ],
    };
  }),
  check: (q) => (shift(readPlan(q), readRoute(/route (\S+) should be used/.exec(q.prompt.text)?.[1])) as { moved: number }).moved,
});

const saving = figureTemplate({
  id: 'T14.saving-of-one-improvement',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: again(30, (rng) => {
    const d = drawLoop(rng);
    if (!d) return null;
    const { p, loads, w, s, minus } = d;
    const goods = pickLoad(rng);
    const gain = -w.value * s.moved;
    const next = costOf(p, s.loads);
    if (w.value > -2 || gain < 40) return null;
    const k = at(at(p.cost, w.cell[0]), w.cell[1]);
    const free = Math.min(at(p.supply, w.cell[0]), at(p.demand, w.cell[1]));
    return {
      text: `${intro(pickFirm(rng), goods, p)} The second table shows a plan.\n\nThe plan is improved once, by using the empty route that saves most for each ${ONE[goods]}. How much is saved in all, in rupees?`,
      tables: [freightTable(p), planTable(loads)],
      conventions: [RULE],
      hints: ['Which empty route has the lowest figure of cost − u − v?', `How many ${goods} can be moved round its loop?`],
      working: [
        { title: 'Best empty route', text: `${routeText(w.cell)}: cost − u − v = ${signed(w.value)}` },
        { title: 'Loop', text: `${pathText(s.path)}; ${count(s.moved)} ${goods} can be moved` },
        { title: 'Saving', text: `${-w.value} × ${count(s.moved)} = ${rupees(gain)}` },
      ],
      explanation: `The cost falls by ${rupees(gain)}, from ${rupees(costOf(p, loads))} to ${rupees(next)}.`,
      answer: gain,
      errors: [
        err(-w.value * free, 'Moved the lower of supply and demand.', 'Only as much can be moved as the falling loads of the loop allow.', true),
        err(-w.value * Math.max(...minus), 'Moved the highest of the loads that fall.', 'The other one would go below nil.'),
        err(k * s.moved, 'Multiplied by the cost of the route.', 'What counts is the saving for each unit, after all changes round the loop.'),
        err(-w.value * sum(minus), 'Added up the loads that fall.', 'The same quantity moves at every corner.'),
        err(-w.value, 'Gave the saving of one unit.', `${count(s.moved)} units are moved.`),
      ],
    };
  }),
  check(q) {
    const [p, loads] = [readFreight(q), readPlan(q)];
    const w = worstChance(p, loads);
    return w ? costOf(p, loads) - costOf(p, (shift(loads, w.cell) as { loads: Loads }).loads) : NaN;
  },
});

/** The change in cost when one unit goes round the closed path of an empty route. */
const roundTheLoop = (p: Freight, path: readonly Cell[]) => sum(path.map(([r, c], i) => (i % 2 === 0 ? 1 : -1) * at(at(p.cost, r), c)));
const changeText = (x: number) => (x === 0 ? 'The total cost stays the same' : `The total cost ${x < 0 ? 'falls' : 'rises'} by ${rupees(Math.abs(x))}`);
const stone = computedTextTemplate({
  id: 'T14.one-unit-round-a-loop',
  conceptId: 'c6',
  difficulty: 'medium',
  build: again(30, (rng) => {
    const d = drawPlan(rng, 3, rng.int(3, 4));
    if (!d) return null;
    const { p, loads } = d;
    const cells = loads.flatMap((r, i) => r.flatMap((x, j): Cell[] => (x === null ? [[i, j]] : [])));
    const cell = rng.pick(cells);
    const path = loop(loads, cell);
    if (!path) return null;
    const ks = path.map(([r, c]) => at(at(p.cost, r), c));
    const x = roundTheLoop(p, path);
    if (x === 0) return null;
    const goods = pickLoad(rng);
    const last = at(ks, ks.length - 1);
    return {
      text: `${intro(pickFirm(rng), goods, p)} The second table shows a plan.\n\nThe plan is tested by the stepping stone method: one ${ONE[goods]} is sent over the empty route ${routeText(cell)}, and other loads change by one so that all totals are kept. What happens to the total cost?`,
      tables: [freightTable(p), planTable(loads)],
      hints: [`Find the closed path from ${routeText(cell)} that turns only at used routes.`, 'Add the cost at the first corner, take it off at the second, and so on.'],
      working: [
        { title: 'Closed path', text: path.map((y, i) => `${routeText(y)} (${i % 2 === 0 ? '+' : '−'})`).join(', ') },
        { title: 'Change in cost', text: `${ks.map((k, i) => `${i === 0 ? '' : i % 2 === 0 ? ' + ' : ' − '}${k}`).join('')} = ${signed(x)}` },
      ],
      explanation: `${changeText(x)} for each ${ONE[goods]}. ${x < 0 ? 'So this route should be used.' : 'So this route is better left empty.'} The row and column figures give the same result.`,
      correct: changeText(x),
      errors: [
        err(changeText(-x), 'Mixed up the signs of the corners.', 'The load on the empty route rises, so its cost is added. The next corner falls.', true),
        err(changeText(at(ks, 0)), 'Looked at the cost of the new route only.', 'Loads at the other corners change too, as every total must be kept.'),
        err(changeText(x + last), 'Left out the last corner of the path.', 'Without it, a row or column would not keep its total.'),
        err(changeText(at(ks, 0) - at(ks, 1)), 'Stopped after two corners.', 'The path has to be closed, so that all totals are kept.'),
        err(changeText(sum(ks)), 'Added up all corners.', 'At every second corner a load falls, and its cost is saved.'),
      ],
    };
  }),
  check(q) {
    const path = loop(readPlan(q), readRoute(/the empty route (\S+),/.exec(q.prompt.text)?.[1]));
    return path ? changeText(roundTheLoop(readFreight(q), path)) : '';
  },
});

const nilLoad = computedTextTemplate({
  id: 'T14.route-for-the-nil-load',
  conceptId: 'c6',
  difficulty: 'complex',
  build: again(200, (rng) => {
    const p = drawFreight(rng, 3, rng.int(3, 4));
    if (!p) return null;
    const s = rng.bool(0.7) ? leastCost(p) : northWest(p);
    if (!s.degenerate || s.tie) return null;
    const t = tieUp(p, s.loads);
    if (t.tie || t.put.length !== 1) return null;
    const right = at(t.put, 0);
    const k = ([r, c]: Cell) => at(at(p.cost, r), c);
    const empty = s.loads.flatMap((r, i) => r.flatMap((x, j): Cell[] => (x === null ? [[i, j]] : []))).filter((x) => x.join() !== right.join()).sort((a, b) => k(a) - k(b));
    const closed = empty.filter((x) => loop(s.loads, x));
    const open = empty.filter((x) => !loop(s.loads, x));
    // In most questions the cheapest empty route makes a loop, so that the learner has to look.
    if (closed.length === 0 || open.length === 0 || (k(at(closed, 0)) >= k(right) && rng.bool(0.85))) return null;
    const goods = pickLoad(rng);
    const pathOf = (x: Cell) => pathText(loop(s.loads, x) as Cell[]);
    const need = p.supply.length + p.demand.length - 1;
    const slips = [
      ...closed.slice(0, 2).map((x) => err(routeText(x), `Took a route that makes a loop${k(x) < k(right) ? ', as it costs less' : ''}.`, `${pathOf(x)} is closed. Then the row and column figures still cannot all be found.`)),
      ...open.slice(0, 2).map((x) => err(routeText(x), 'Passed over a cheaper route that makes no loop.', `${routeText(right)} costs ${rupees(k(right))}, and this one ${rupees(k(x))}.`)),
    ];
    if (slips.length < 3) return null;
    return {
      text: `${intro(pickFirm(rng), goods, p)} The second table shows a first plan. It uses only ${need - 1} routes, and the test needs ${need}. So a nil load is put on an empty route. On which one?`,
      tables: [freightTable(p), planTable(s.loads)],
      conventions: ['The nil load goes on the cheapest empty route that makes no loop with the used routes.'],
      hints: ['Try the empty routes in the order of their costs.', 'Can you go from the route over used ones and back to it, turning at each corner?'],
      working: [
        { title: 'Routes that make a loop', text: closed.map((x) => `${routeText(x)} at ${rupees(k(x))}`).join(', ') },
        { title: 'Routes that make none', text: [right, ...open].map((x) => `${routeText(x)} at ${rupees(k(x))}`).join(', ') },
      ],
      explanation: `${routeText(right)}, the cheapest empty route that makes no loop. With the nil load there, every row and column is tied to the others, and the plan can be tested. Its cost does not change.`,
      correct: routeText(right),
      errors: slips.slice(0, 3).map((e, i) => (i === 0 ? { ...e, key: true as const } : e)),
    };
  }),
  check: (q) => routeText(at(tieUp(readFreight(q), readPlan(q)).put, 0)),
});

// ---------------------------------------------------------------- c7: dummies and barred routes

const dummy = computedTextTemplate({
  id: 'T14.dummy-that-is-needed',
  conceptId: 'c7',
  difficulty: 'easy',
  build(rng) {
    const gap = rng.step(10, 60, 5) * (rng.bool() ? 1 : -1);
    const p = drawFreight(rng, 3, 3, { gap });
    if (!p) return null;
    const [s, d] = [sum(p.supply), sum(p.demand)];
    const goods = pickLoad(rng);
    const say = (side: 'shop' | 'plant', n: number) => `A dummy ${side} with ${count(n)} ${goods}`;
    const size = Math.abs(gap);
    const right = gap > 0 ? say('shop', size) : say('plant', size);
    return {
      text: `${intro(pickFirm(rng), goods, p)}\n\nWhat has to be added before the first plan is made?`,
      tables: [freightTable(p)],
      hints: ['Add up supply and demand.', 'Which side is short?'],
      working: [
        { title: 'Totals', text: `Supply ${count(s)}, demand ${count(d)}` },
        { title: 'Difference', text: `${count(Math.max(s, d))} − ${count(Math.min(s, d))} = ${count(size)}` },
      ],
      explanation: gap > 0 ? `The plants have ${count(size)} ${goods} more than the shops want. A dummy shop takes them, at no cost. In truth they stay at the plants.` : `The shops want ${count(size)} ${goods} more than there are. A dummy plant supplies them, at no cost. In truth these orders are not met.`,
      correct: right,
      errors: [
        err(gap > 0 ? say('plant', size) : say('shop', size), 'Added to the wrong side.', gap > 0 ? 'Supply is higher, so a shop is missing.' : 'Demand is higher, so a plant is missing.', true),
        err(gap > 0 ? say('shop', s) : say('plant', d), 'Gave the dummy the whole total.', 'It only has to close the difference.'),
        err(gap > 0 ? say('plant', d) : say('shop', s), 'Mixed up the sides, and used a total.', 'The dummy closes the difference on the side that is short.'),
      ],
    };
  },
  check(q) {
    const p = readFreight(q);
    const gap = sum(p.supply) - sum(p.demand);
    const goods = /sends (\w+) from/.exec(q.prompt.text)?.[1];
    return `A dummy ${gap > 0 ? 'shop' : 'plant'} with ${count(Math.abs(gap))} ${goods}`;
  },
});

const DUMMY = 'Goods that stay at a plant, or orders that are not met, cost nothing.';
const planLines = (p: Freight, loads: Loads, real: Freight) =>
  used(loads).filter((x) => load(loads, x) > 0).map(([r, c]) => (r >= real.supply.length ? `not delivered to ${at(COLS, c)}: ${count(load(loads, [r, c]))}` : c >= real.demand.length ? `left at ${at(ROWS, r)}: ${count(load(loads, [r, c]))}` : `${routeText([r, c])} ${count(load(loads, [r, c]))} × ${at(at(p.cost, r), c)}`)).join('; ');
const unbalanced = figureTemplate({
  id: 'T14.lowest-cost-with-a-dummy',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build: again(30, (rng) => {
    const p = drawFreight(rng, 3, 3, { gap: rng.step(10, 60, 5) * (rng.bool() ? 1 : -1) });
    if (!p) return null;
    const q = level(p);
    const starts = [vogel(q), leastCost(q), northWest(q)];
    const start = starts.find((s) => !s.degenerate);
    if (!start) return null;
    const plans = optimise(q, start.loads);
    const best = at(plans, plans.length - 1);
    const z = costOf(q, best);
    // The least cost method, with the nil costs of the dummy loaded first.
    const greedy = costOf(q, at(starts, 1).loads);
    const nw = costOf(q, at(starts, 2).loads);
    const goods = pickLoad(rng);
    const more = sum(p.supply) > sum(p.demand);
    return {
      text: `${intro(pickFirm(rng), goods, p)}\n\nWhat is the lowest cost at which ${more ? 'all shops can be served' : 'everything the plants have can be delivered'}, in rupees?`,
      tables: [freightTable(p)],
      conventions: [DUMMY],
      hints: [`Add a dummy ${more ? 'shop' : 'plant'} with costs of nil.`, 'Make a first plan, test it, and improve it if a figure is below nil.'],
      working: [
        { title: 'Dummy', text: `${count(Math.abs(sum(p.supply) - sum(p.demand)))} ${goods} for a dummy ${more ? 'shop' : 'plant'}` },
        { title: 'Best plan', text: planLines(q, best, p) },
        { title: 'Total', text: rupees(z) },
      ],
      explanation: `The best plan costs ${rupees(z)}. In its test no empty route has a figure below nil.`,
      answer: z,
      errors: [
        ...(greedy !== z ? [err(greedy, 'Stopped at the plan of the least cost method.', 'The dummy routes cost nothing, but filling them first may push the real loads onto dear routes.', true)] : []),
        err(more ? dream(p) : push(p), more ? 'Served each shop from its cheapest plant.' : 'Sent everything from each plant to its cheapest shop.', more ? 'A plant cannot send more than it has.' : 'A shop takes no more than it needs.', greedy === z ? true : undefined),
        err(nw, 'Stopped at the plan of the north-west corner rule.', 'This plan does not look at costs, and its test shows figures below nil.'),
        err(more ? push(p) : dream(p), more ? 'Sent out everything the plants have.' : 'Served all shops in full.', more ? 'The shops do not need it all.' : 'There is not enough for that.'),
      ],
    };
  }),
  check: (q) => lowest(level(readFreight(q))) ?? NaN,
});

const barredRoute = figureTemplate({
  id: 'T14.lowest-cost-with-a-barred-route',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build: again(40, (rng) => {
    const p = drawFreight(rng, 3, 3);
    if (!p) return null;
    const s = vogel(p);
    if (s.degenerate) return null;
    const plans = optimise(p, s.loads);
    const free = at(plans, plans.length - 1);
    const real = used(free).filter((x) => load(free, x) > 0);
    const barred = rng.pick(real);
    const shutCost = p.cost.map((r, i) => r.map((k, j) => (i === barred[0] && j === barred[1] ? BAR : k)));
    const q = { ...p, cost: shutCost };
    const start = [vogel(q), leastCost(q), northWest(q)].find((x) => !x.degenerate);
    if (!start) return null;
    const bests = optimise(q, start.loads);
    const best = at(bests, bests.length - 1);
    const z = costOf(q, best);
    if (z >= BAR) return null;
    // First plans that are dearer than the best one. Their number varies, so that the size of the answer tells nothing.
    const above = rng.shuffle([...new Set([leastCost(q), vogel(q), northWest(q)].map((x) => costOf(q, x.loads)))].filter((x) => x < BAR && x > z));
    const few = rng.pick([0, 1, 1, 1, 1, 2, 2, 2, 2, 2]);
    if (above.length < few) return null;
    const goods = pickLoad(rng);
    const open: Freight = { ...p, cost: shutCost };
    return {
      text: `${intro(pickFirm(rng), goods, p)} A bridge is closed, so route ${routeText(barred)} cannot be used.\n\nWhat is the lowest cost of serving all shops, in rupees?`,
      tables: [freightTable(p, { barred })],
      hints: ['Give the barred route a cost so high that no plan would use it.', 'Make a first plan, test it, and improve it if a figure is below nil.'],
      working: [
        { title: 'Best plan', text: planLines(p, best, p) },
        { title: 'Total', text: rupees(z) },
      ],
      explanation: `The best plan without route ${routeText(barred)} costs ${rupees(z)}.`,
      answer: z,
      errors: [
        err(costOf(p, free), 'Used the route that is closed.', 'This is the lowest cost with all routes open.', true),
        ...above.slice(0, few).map((x) => err(x, 'Stopped at a first plan that can still be improved.', 'Its test shows a figure below nil on an empty route.')),
        err(dream(open), 'Served each shop from its cheapest plant.', 'A plant cannot send more than it has.'),
        err(push(open), 'Sent everything from each plant to its cheapest shop.', 'A shop takes no more than it needs.'),
      ],
    };
  }),
  check: (q) => lowest(readFreight(q)) ?? NaN,
});

// ---------------------------------------------------------------- c8: profit

const unitProfit = figureTemplate({
  id: 'T14.profit-of-a-route',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const goods = pickLoad(rng);
    const make = [rng.int(40, 80), rng.int(40, 80), rng.int(40, 80)];
    const price = [rng.int(120, 180), rng.int(120, 180), rng.int(120, 180)];
    const freight = make.map(() => price.map(() => rng.int(6, 30)));
    const [r, c] = [rng.int(0, 2), rng.int(0, 2)];
    const [m, pr, f] = [at(make, r), at(price, c), at(at(freight, r), c)];
    return {
      text: `${pickFirm(rng)} makes ${goods} at plants A, B and C and sells them in shops P, Q and R. The table shows the freight for a ${ONE[goods]} on each route, the cost of making it at each plant, and the price in each shop, all in rupees. For the plan with the highest profit, a table of profits is needed. What figure belongs on route ${routeText([r, c])}?`,
      tables: [table(['From', 'P', 'Q', 'R', 'Cost of making'], [...make.map((k, i) => [at(ROWS, i), ...at(freight, i).map(String), String(k)]), ['Price', ...price.map(String), '—']])],
      hints: ['What does a unit bring in this shop, and what has been spent on it when it gets there?'],
      working: [{ title: 'Price less both costs', text: `${pr} − ${m} − ${f} = ${pr - m - f}` }],
      explanation: `Each ${ONE[goods]} sold over this route leaves ${rupees(pr - m - f)}.`,
      answer: pr - m - f,
      errors: [
        err(pr - m, 'Left out the freight.', 'The unit has to be carried to the shop.', true),
        ...rng.shuffle([
          err(pr - f, 'Left out the cost of making it.', 'Plants work at different costs, so this belongs in the table.'),
          err(m + f, 'Added up the costs only.', 'For the highest profit, the price in the shop counts too.'),
          err(pr - m + f, 'Added the freight.', 'It is a cost.'),
          err(at(price, (c + 1) % 3) - m - f, 'Took the price of another shop.', `Shop ${at(COLS, c)} pays ${rupees(pr)}.`),
          err(pr - at(make, (r + 1) % 3) - f, 'Took the cost of another plant.', `Plant ${at(ROWS, r)} makes it for ${rupees(m)}.`),
        ]),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const [r, c] = readRoute(/on route (\S+)\?/.exec(q.prompt.text)?.[1]);
    return Number(rows[3]?.[c + 1]) - Number(rows[r]?.[4]) - Number(rows[r]?.[c + 1]);
  },
});

const turnedRound = figureTemplate({
  id: 'T14.profit-table-turned-round',
  conceptId: 'c8',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const p = drawFreight(rng, 3, 3, { low: 10, high: 60 });
    if (!p) return null;
    const cells = p.cost.flatMap((r, i) => r.map((k, j) => ({ k, cell: [i, j] as Cell })));
    const top = Math.max(...cells.map((x) => x.k));
    const low = Math.min(...cells.map((x) => x.k));
    const x = rng.pick(cells.filter((y) => y.k < top));
    const [r, c] = x.cell;
    const inRow = Math.max(...at(p.cost, r));
    const inCol = Math.max(...p.cost.map((y) => at(y, c)));
    if (x.k === low || inRow === top) return null;
    const goods = pickLoad(rng);
    return {
      text: `${pickFirm(rng)} sends ${goods} from plants A, B and C to shops ${shops(p)}. The table shows the profit on a ${ONE[goods]} for each route in rupees. The plan with the highest profit is wanted, but the method at hand looks for the lowest total. The table is turned round with its highest figure. What then stands on route ${routeText(x.cell)}?`,
      tables: [freightTable(p, { inside: 'profit' })],
      hints: ['Which figure is the highest of the whole table?', 'How much less does this route earn?'],
      working: [
        { title: 'Highest profit in the table', text: String(top) },
        { title: 'Profit missed', text: `${top} − ${x.k} = ${top - x.k}` },
      ],
      explanation: `${top - x.k}. Each figure now shows what a unit misses against the best route of all. The plan with the lowest total of these has the highest profit.`,
      answer: top - x.k,
      errors: [
        err(inRow - x.k, 'Used the highest figure of the row.', 'The question uses the highest figure of the whole table for every route.', true),
        err(inCol - x.k, 'Used the highest figure of the column.', 'The question uses the highest figure of the whole table for every route.'),
        err(x.k - low, 'Took off the lowest figure.', 'Then the best route would still have the highest figure.'),
        err(x.k, 'Left the profit as it was.', 'A method for the lowest total would then look for the lowest profit.'),
        err(top + x.k, 'Added the highest figure.', 'The best route must come out with the lowest figure.'),
      ],
    };
  },
  check(q) {
    const p = readFreight(q);
    const [r, c] = readRoute(/stands on route (\S+)\?/.exec(q.prompt.text)?.[1]);
    return Math.max(...p.cost.flat()) - at(at(p.cost, r), c);
  },
});

const mirror = (p: Freight): Freight => {
  const top = Math.max(...p.cost.flat());
  return { ...p, cost: p.cost.map((r) => r.map((k) => top - k)) };
};
const highestProfit = figureTemplate({
  id: 'T14.highest-profit',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build: again(30, (rng) => {
    const p = drawFreight(rng, 3, 3, { low: 5, high: 40 });
    if (!p) return null;
    const q = mirror(p);
    const starts = [vogel(q), leastCost(q), northWest(q)];
    const start = starts.find((s) => !s.degenerate);
    const worst = lowest(p);
    if (!start || worst === null) return null;
    const plans = optimise(q, start.loads);
    const best = at(plans, plans.length - 1);
    const z = costOf(p, best);
    const greedy = costOf(p, at(starts, 1).loads);
    const top = Math.max(...p.cost.flat());
    const reach = sum(p.demand.map((d, c) => d * Math.max(...p.cost.map((r) => at(r, c)))));
    const goods = pickLoad(rng);
    return {
      text: `${pickFirm(rng)} sends ${goods} from plants A, B and C to shops ${shops(p)}. The table shows the profit on a ${ONE[goods]} for each route in rupees. What is the highest profit that a plan can bring, in rupees?`,
      tables: [freightTable(p, { inside: 'profit' })],
      hints: ['Take every figure from the highest one of the table, and solve for the lowest total.', 'Value the plan with the profits, not with the turned figures.'],
      working: [
        { title: 'Turned round', text: `Each figure is ${top} less the profit` },
        { title: 'Best plan', text: mult(p, best.map((r) => r.map((x) => (x === 0 ? null : x)))) },
        { title: 'Profit', text: rupees(z) },
      ],
      explanation: `The best plan brings ${rupees(z)}.`,
      answer: z,
      errors: [
        ...(greedy !== z ? [err(greedy, 'Loaded the route with the highest profit first and did not test the plan.', 'An empty route could still raise the profit.', true)] : []),
        err(worst, 'Solved for the lowest total of the profits.', 'The table has to be turned round first.', greedy === z ? true : undefined),
        err(reach, 'Served each shop from the plant with the highest profit.', 'A plant cannot send more than it has.'),
        err(costOf(q, best), 'Added up the turned figures.', 'They show what is missed. The plan has to be valued with the profits.'),
        err(costOf(p, at(starts, 2).loads), 'Used the north-west corner rule.', 'It does not look at the profits.'),
      ],
    };
  }),
  check(q) {
    const p = readFreight(q);
    const top = Math.max(...p.cost.flat());
    return top * sum(p.supply) - (lowest(mirror(p)) ?? NaN);
  },
});

export const figureTemplates: Template[] = [
  routesNeeded, cornerCost, cornerLoad, secondRoute, leastCostPlan, penalty, vogelFirst, vogelPlan, lineFigure, emptyRoute, testPlan,
  moved, saving, stone, nilLoad, dummy, unbalanced, barredRoute, unitProfit, turnedRound, highestProfit,
].map((t) => twoMarks(t));
