/**
 * N04 figure templates: the model, first plans with a rule for ties, their distance from the best plan, the test with
 * row and column figures, rounds of improvement, and how the answer moves when a cost, an order or a wish changes.
 */
import { bestPlan, detour, improveAll, leastCostByRule, onlyBest, roomToRise, vogelByRule } from '@/engine/operations/freightCases';
import { chances, costOf, leastCost, loop, northWest, potentials, shift, used, worstChance, type Cell, type Freight, type Loads } from '@/engine/operations/transport';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { PERCENT, RUPEES, computedTextTemplate, err, figureTemplate, grab, readNumber } from '../C/costing.shared';
import {
  CLOSED, COLS, ROWS, TIES_LEAST, TIES_VOGEL, WORST_FIRST, again, allCells, at, cap, costLine, count, drawProblem, emptyCells, figuresLine, freightTable, intro, kAt,
  loadAt, orderLine, pathLine, pickWorld, planTable, readFigures, readFreight, readPlan, readRoute, routeText, rupees, sameCell, sg, sum, table, twoMarks,
} from './N04.shared';

const U0 = 'On every used route, freight = row figure u + column figure v. The figure of A is u = 0.';
/** Every place served by its cheapest source, whatever that source can supply. */
const dream = (p: Freight) => sum(p.demand.map((d, c) => d * Math.min(...p.cost.map((r) => at(r, c)))));
const key3 = <V>(es: ReturnType<typeof err<V>>[]) => es.slice(0, 3).map((e, i) => (i === 0 ? { ...e, key: true as const } : { ...e }));
const uniqueBy = <V>(es: ReturnType<typeof err<V>>[], not: V) => es.filter((e, i) => e.value !== not && es.findIndex((x) => x.value === e.value) === i);
/** A best plan that is the only one, with loads that are not all alike. */
const drawBest = (rng: Rng, m = 3, n = 3): { p: Freight; loads: Loads; cost: number } | null => {
  const p = drawProblem(rng, m, n);
  const b = p && bestPlan(p);
  return p && b && onlyBest(p, b.loads) ? { p, ...b } : null;
};

// ---------------------------------------------------------------- c1: the model

const modelSize = computedTextTemplate({
  id: 'N04.size-of-the-model',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const w = pickWorld(rng);
    const [m, n] = [rng.int(3, 7), rng.int(3, 9)];
    if (m === n) return null;
    const say = (a: number, b: number) => `${a} variables and ${b} limits`;
    return {
      text: `${w.firm} sends ${w.goods} from ${m} ${w.froms} to ${n} ${w.tos}. Total supply equals total demand. The problem is written as a linear programme, with one limit for each ${w.from} and one for each ${w.to}. How large is the model, if x ≥ 0 is not counted as a limit?`,
      hints: ['What is decided for each route?', 'Which totals have to be kept?'],
      working: [
        { title: 'Variables: one load for each route', text: `${m} × ${n} = ${m * n}` },
        { title: 'Limits: one for each row and column', text: `${m} + ${n} = ${m + n}` },
      ],
      explanation: `The model has ${m * n} variables and ${m + n} limits. All limits are equations, as supply equals demand.`,
      correct: say(m * n, m + n),
      errors: [
        err(say(m + n, m * n), 'Changed variables and limits over.', 'A variable is the load on a route. A limit is the total of a row or column.', true),
        err(say(m + n - 1, m + n), 'Counted the routes that a first plan uses.', 'The model has to leave every route open. Only the answer uses a few of them.'),
        err(say(m * n, m * n), 'Gave each route a limit of its own.', 'The limits belong to the rows and columns of the table.'),
        err(say((m - 1) * (n - 1), m + n), 'Counted the routes that stay empty.', 'Empty routes are variables too. Their value is nil.'),
      ],
    };
  },
  check(q) {
    const m = /from (\d+) .+? to (\d+) /.exec(q.prompt.text);
    const [a, b] = [Number(m?.[1]), Number(m?.[2])];
    return `${a * b} variables and ${a + b} limits`;
  },
});

const sumOfLine = (cells: readonly Cell[], ks?: readonly number[]) => cells.map((c, i) => `${ks ? at(ks, i) : ''}x${routeText(c).replace('–', '')}`).join(' + ');
const limitLine = computedTextTemplate({
  id: 'N04.limit-of-the-model',
  conceptId: 'c1',
  difficulty: 'easy',
  build: again(20, (rng) => {
    const w = pickWorld(rng);
    const p = drawProblem(rng, 3, rng.int(3, 4), { low: 2, high: 9 });
    if (!p) return null;
    const row = rng.bool();
    const i = rng.int(0, (row ? p.supply.length : p.demand.length) - 1);
    const cellsOf = (byRow: boolean, k: number) => allCells(p).filter((c) => (byRow ? c[0] : c[1]) === k);
    const own = cellsOf(row, i);
    const total = row ? at(p.supply, i) : at(p.demand, i);
    const crossed = cellsOf(!row, Math.min(i, (row ? p.demand.length : p.supply.length) - 1));
    const others = (row ? p.supply : p.demand).filter((_, k) => k !== i);
    const other = rng.pick(others);
    const back = row ? at(p.demand, Math.min(i, p.demand.length - 1)) : at(p.supply, Math.min(i, 2));
    if (other === total || back === total) return null;
    const right = `${sumOfLine(own)} = ${count(total)}`;
    return {
      text: `${intro(w, p)}\n\nIn the linear programme, xAP stands for the load from A to P, and so on. Which line says that ${row ? `${w.from} ${at(ROWS, i)} sends out all it has` : `${w.to} ${at(COLS, i)} gets just what it needs`}?`,
      tables: [freightTable(p)],
      hints: ['Which loads belong to this line of the table?', 'Do the costs play a part in a total of goods?'],
      working: [{ title: row ? `Loads in row ${at(ROWS, i)}` : `Loads in column ${at(COLS, i)}`, text: right }],
      explanation: `The loads of this ${row ? 'row' : 'column'} add up to ${count(total)}. The freight rates stand only in the aim: minimise the sum of freight × load.`,
      correct: right,
      errors: [
        err(`${sumOfLine(own, own.map((c) => kAt(p, c)))} = ${count(total)}`, 'Put the freight into the limit.', 'Freight × load gives rupees. This limit counts goods.', true),
        err(`${sumOfLine(crossed)} = ${count(total)}`, 'Added up the wrong direction of the table.', row ? 'What a source sends out stands in its row.' : 'What a place receives stands in its column.'),
        err(`${sumOfLine(own)} = ${count(other)}`, 'Took the total of another line.', `This line has the total ${count(total)}.`),
        err(`${sumOfLine(crossed)} = ${count(back)}`, 'Wrote the limit of a line that was not asked for.', row ? 'The question is about a source, so about a row.' : 'The question is about a place of delivery, so about a column.'),
      ],
    };
  }),
  check(q) {
    const p = readFreight(q);
    const a = / ([A-D]) sends out all/.exec(q.prompt.text)?.[1];
    const b = / ([P-S]) gets just/.exec(q.prompt.text)?.[1];
    const names = a ? COLS.slice(0, p.demand.length).map((c) => `x${a}${c}`) : ROWS.slice(0, p.supply.length).map((r) => `x${r}${b}`);
    return `${names.join(' + ')} = ${count(a ? at(p.supply, ROWS.indexOf(a)) : at(p.demand, COLS.indexOf(b ?? '')))}`;
  },
});

const blotted = figureTemplate({
  id: 'N04.freight-that-cannot-be-read',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build: again(30, (rng) => {
    const w = pickWorld(rng);
    const p = drawProblem(rng, 3, 3, { low: 5, high: 40 });
    if (!p) return null;
    const nw = northWest(p);
    if (nw.degenerate) return null;
    const cell = rng.pick(nw.order.slice(1));
    const x = loadAt(nw.loads, cell);
    const [r, c] = cell;
    const k = kAt(p, cell);
    const z = costOf(p, nw.loads);
    const rest = z - k * x;
    const t = freightTable(p);
    return {
      text: `${intro(w, p)} One rate cannot be read any more. It is known that a plan by the north-west corner rule costs ${rupees(z)} in all.\n\nWhat is the freight on route ${routeText(cell)} for one ${w.one}?`,
      tables: [{ ...t, rows: t.rows.map((row, i) => row.map((v, j) => (i === r && j === c + 1 ? '?' : v))) }],
      hints: ['Make the plan first. This rule does not need the costs.', 'What do the other routes of the plan cost together?'],
      working: [
        { title: 'Plan', text: orderLine(nw.order, nw.loads) },
        { title: 'Cost of the other routes', text: `${nw.order.filter((o) => !sameCell(o, cell)).map((o) => `${count(loadAt(nw.loads, o))} × ${kAt(p, o)}`).join(' + ')} = ${rupees(rest)}` },
        { title: `Left for ${routeText(cell)}`, text: `(${count(z)} − ${count(rest)}) ÷ ${count(x)} = ${rupees(k)}` },
      ],
      explanation: `${count(x)} ${w.goods} go over this route, and they cost ${rupees(k * x)}. That is ${rupees(k)} each.`,
      answer: k,
      errors: [
        err((k * x) / at(p.demand, c), 'Divided by the whole demand of the column.', `Only ${count(x)} ${w.goods} of it come over this route.`, x !== at(p.demand, c) ? true : undefined),
        err((k * x) / at(p.supply, r), 'Divided by the whole supply of the row.', `Only ${count(x)} ${w.goods} of it go over this route.`, x === at(p.demand, c) ? true : undefined),
        err(z / sum(p.supply), 'Took the average cost of the whole plan.', 'The routes have different rates.'),
        err(rest / (sum(p.supply) - x), 'Took the average of the other routes.', 'The rate has to make up the total that is given.'),
        err(Math.min(...at(p.cost, r).filter((_, j) => j !== c)), 'Took the lowest rate of the row.', 'The rate follows from the total cost of the plan.'),
        err(Math.max(...p.cost.filter((_, i) => i !== r).map((row) => at(row, c))), 'Took another rate of the column.', 'The rate follows from the total cost of the plan.'),
      ],
    };
  }),
  check(q) {
    const p = readFreight(q);
    const cell = readRoute(/freight on route (\S+) for/.exec(q.prompt.text)?.[1]);
    const nw = northWest(p);
    const rest = sum(nw.order.filter((o) => !sameCell(o, cell)).map((o) => loadAt(nw.loads, o) * kAt(p, o)));
    return (grab(q, /costs ₹ ([\d,]+) in all/) - rest) / loadAt(nw.loads, cell);
  },
});

// ---------------------------------------------------------------- c2: first plans and ties

const onRoute = (n: number, c: Cell) => `${count(n)} on route ${routeText(c)}`;
const roomOf = (p: Freight, [r, c]: Cell) => Math.min(at(p.supply, r), at(p.demand, c));
const tieLoad = computedTextTemplate({
  id: 'N04.first-load-when-costs-tie',
  conceptId: 'c2',
  difficulty: 'easy',
  build: again(80, (rng) => {
    const w = pickWorld(rng);
    const p = drawProblem(rng, 3, rng.int(3, 4), { low: 4, high: 15 });
    if (!p) return null;
    const low = Math.min(...p.cost.flat());
    const ties = allCells(p).filter((c) => kAt(p, c) === low);
    const s = leastCostByRule(p);
    if (ties.length !== 2 || roomOf(p, at(ties, 0)) === roomOf(p, at(ties, 1))) return null;
    const cell = at(s.order, 0);
    const loser = at(ties.filter((c) => !sameCell(c, cell)), 0);
    if (at(p.supply, cell[0]) === at(p.demand, cell[1])) return null;
    const right = onRoute(roomOf(p, cell), cell);
    const big = Math.max(at(p.supply, cell[0]), at(p.demand, cell[1]));
    return {
      text: `${intro(w, p)}\n\nA first plan is made by the least cost method. What is the first load?`,
      tables: [freightTable(p)],
      conventions: [TIES_LEAST],
      hints: ['Two routes share the lowest rate.', 'How much can each of them take?'],
      working: ties.map((c) => ({ title: `${routeText(c)} at ${rupees(low)}`, text: `lower of ${count(at(p.supply, c[0]))} and ${count(at(p.demand, c[1]))}: ${count(roomOf(p, c))}` })),
      explanation: `Both routes cost ${rupees(low)}. ${routeText(cell)} can take ${count(roomOf(p, cell))}, the other only ${count(roomOf(p, loser))}. So the larger load goes first.`,
      correct: right,
      errors: uniqueBy([
        err(onRoute(roomOf(p, loser), loser), 'Took the other route with the same rate.', 'The rule for ties prefers the larger load.', true),
        err(onRoute(big, cell), 'Loaded the higher of supply and demand.', 'A load is never more than the source has or the place needs.'),
        err(onRoute(roomOf(p, [0, 0]), [0, 0]), 'Began at the top left.', 'That is the north-west corner rule.'),
        err(onRoute(Math.max(at(p.supply, loser[0]), at(p.demand, loser[1])), loser), 'Took the other route, and the higher of supply and demand.', 'The rule compares what each route can really take.'),
      ], right),
    };
  }),
  check: (q) => { const p = readFreight(q); const c = at(leastCostByRule(p).order, 0); return onRoute(roomOf(p, c), c); },
});

const lineName = (side: 'row' | 'col', i: number) => (side === 'row' ? `row ${at(ROWS, i)}` : `column ${at(COLS, i)}`);
type Step = ReturnType<typeof vogelByRule>['steps'][number];
const penaltyLine = (s: Step) => `${s.rows.map((x) => `${at(ROWS, x.line)} ${x.penalty}`).join(', ')}; ${s.cols.map((x) => `${at(COLS, x.line)} ${x.penalty}`).join(', ')}`;
const vogelTie = computedTextTemplate({
  id: 'N04.first-load-when-penalties-tie',
  conceptId: 'c2',
  difficulty: 'medium',
  build: again(120, (rng) => {
    const w = pickWorld(rng);
    const p = drawProblem(rng, 3, rng.int(3, 4), { low: 4, high: 18 });
    if (!p) return null;
    const v = vogelByRule(p);
    const s = at(v.steps, 0);
    if (!s.pick || v.order.length < 3) return null;
    const lines = [...s.rows.map((x) => ({ side: 'row' as const, ...x })), ...s.cols.map((x) => ({ side: 'col' as const, ...x }))];
    const top = lines.filter((x) => x.penalty === s.pick?.penalty);
    if (top.length !== 2) return null;
    const cheapestOf = (l: (typeof lines)[number]) => allCells(p).filter((c) => (l.side === 'row' ? c[0] : c[1]) === l.line).sort((a, b) => kAt(p, a) - kAt(p, b));
    const cells = top.map((l) => at(cheapestOf(l), 0));
    const cell = s.cell;
    const loser = cells.find((c) => !sameCell(c, cell));
    if (!loser || kAt(p, loser) === kAt(p, cell)) return null;
    const right = onRoute(roomOf(p, cell), cell);
    const table0 = at([...allCells(p)].sort((a, b) => kAt(p, a) - kAt(p, b)), 0);
    const second = at(cheapestOf(at(top, cells.indexOf(cell) >= 0 ? cells.indexOf(cell) : 0)), 1);
    const errors = uniqueBy([
      err(onRoute(roomOf(p, loser), loser), 'Took the other line with the same penalty.', `Its cheapest route costs ${rupees(kAt(p, loser))}, that of ${lineName(s.pick.side, s.pick.line)} only ${rupees(kAt(p, cell))}.`),
      err(onRoute(roomOf(p, table0), table0), 'Took the cheapest route of the whole table.', 'That is the least cost method. Here the penalties come first.'),
      err(onRoute(roomOf(p, second), second), 'Loaded the second cheapest route of the line.', 'A penalty is what is lost if the cheapest route is missed. So the cheapest one is loaded.'),
      err(onRoute(roomOf(p, [0, 0]), [0, 0]), 'Began at the top left.', 'That is the north-west corner rule.'),
    ], right);
    if (errors.length < 3) return null;
    return {
      text: `${intro(w, p)}\n\nA first plan is made by Vogel’s method. What is the first load?`,
      tables: [freightTable(p)],
      conventions: [TIES_VOGEL],
      hints: ['Work out the penalty of every row and column. The highest one comes twice.', 'Compare the cheapest routes of the two lines.'],
      working: [
        { title: 'Penalties', text: penaltyLine(s) },
        { title: 'Highest', text: `${s.pick.penalty}, for ${top.map((l) => lineName(l.side, l.line)).join(' and ')}` },
        { title: 'Rule for ties', text: `${routeText(cell)} costs ${rupees(kAt(p, cell))}, ${routeText(loser)} ${rupees(kAt(p, loser))}` },
      ],
      explanation: `Two lines have the penalty ${s.pick.penalty}. The one with the cheaper route goes first, so ${right}.`,
      correct: right,
      errors: key3(errors),
    };
  }),
  check: (q) => { const p = readFreight(q); const c = at(vogelByRule(p).order, 0); return onRoute(roomOf(p, c), c); },
});

const partPlan = (v: ReturnType<typeof vogelByRule>, k: number): Loads => v.loads.map((r, i) => r.map((x, j) => (v.order.slice(0, k).some((c) => c[0] === i && c[1] === j) ? x : null)));
const nextVogel = computedTextTemplate({
  id: 'N04.next-load-by-vogel',
  conceptId: 'c2',
  difficulty: 'medium',
  build: again(120, (rng) => {
    const w = pickWorld(rng);
    const p = drawProblem(rng, 3, 4, { low: 4, high: 20 });
    if (!p) return null;
    const v = vogelByRule(p);
    const k = 2;
    const s = v.steps[k];
    if (v.open || v.degenerate || !s?.pick) return null;
    const done = partPlan(v, k);
    const [left, need] = [p.supply.map((x, i) => x - sum(at(done, i).map((y) => y ?? 0))), p.demand.map((x, j) => x - sum(done.map((r) => at(r, j) ?? 0)))];
    const open = allCells(p).filter(([r, c]) => at(left, r) > 0 && at(need, c) > 0);
    const room = ([r, c]: Cell) => Math.min(at(left, r), at(need, c));
    const right = onRoute(room(s.cell), s.cell);
    const cheap = at([...open].sort((a, b) => kAt(p, a) - kAt(p, b)), 0);
    // The line that looked best at the start, among those still open.
    const first = at(v.steps, 0);
    const old = [...first.rows.map((x) => ({ row: true, ...x })), ...first.cols.map((x) => ({ row: false, ...x }))].filter((l) => at(l.row ? left : need, l.line) > 0).sort((a, b) => b.penalty - a.penalty);
    const stale = at(open.filter((c) => (at(old, 0).row ? c[0] : c[1]) === at(old, 0).line).sort((a, b) => kAt(p, a) - kAt(p, b)), 0);
    const pick = s.pick;
    const inLine = open.filter((c) => (pick.side === 'row' ? c[0] : c[1]) === pick.line).sort((a, b) => kAt(p, a) - kAt(p, b));
    const errors = uniqueBy([
      err(onRoute(room(stale), stale), 'Went on with the penalties of the start.', 'Two lines have changed since then. The penalties have to be worked out again from the open routes.'),
      err(onRoute(room(cheap), cheap), 'Took the cheapest open route of the table.', 'That is the least cost method.'),
      err(onRoute(roomOf(p, s.cell), s.cell), 'Forgot the loads that are placed already.', 'The source has less left, or the place needs less, than at the start.'),
      err(onRoute(room(at(inLine, 1)), at(inLine, 1)), 'Loaded the second cheapest route of the line.', 'The cheapest open route of the line gets the load.'),
    ], right);
    if (errors.length < 3) return null;
    const small = s.pick;
    return {
      text: `${intro(w, p)}\n\nA first plan is made by Vogel’s method. The second table shows the first two loads. What is the third load?`,
      tables: [freightTable(p), planTable(done, { caption: 'Loads so far' })],
      conventions: [CLOSED, TIES_VOGEL],
      hints: ['Which rows and columns are finished?', 'Work out the penalties of the lines that are left, only from the open routes.'],
      working: [
        { title: 'Still open', text: `${left.flatMap((x, i) => (x > 0 ? [`${at(ROWS, i)} has ${count(x)}`] : [])).join(', ')}; ${need.flatMap((x, i) => (x > 0 ? [`${at(COLS, i)} needs ${count(x)}`] : [])).join(', ')}` },
        { title: 'New penalties', text: penaltyLine(s) },
        { title: 'Highest', text: `${small.penalty}, for ${lineName(small.side, small.line)}; its cheapest open route is ${routeText(s.cell)}` },
      ],
      explanation: `The third load is ${right}.`,
      correct: right,
      errors: key3(errors),
    };
  }),
  check: (q) => { const v = vogelByRule(readFreight(q)); return onRoute(loadAt(v.loads, at(v.order, 2)), at(v.order, 2)); },
});

// ---------------------------------------------------------------- c3: how far from the best

const gapPercent = figureTemplate({
  id: 'N04.first-plan-above-the-best',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const w = pickWorld(rng);
    const z = rng.step(1200, 4800, 40);
    const lc = z + rng.step(40, 400, 20);
    const nw = lc + rng.step(100, 900, 20);
    const [name, x] = rng.bool() ? ['least cost', lc] as const : ['north-west corner', nw] as const;
    const other = x === lc ? nw : lc;
    return {
      text: `For the same week, a planner of ${w.firm} finds a first plan by the north-west corner rule at ${rupees(nw)} and one by the least cost method at ${rupees(lc)}. After all improvements, the freight is ${rupees(z)}. By how many per cent of the best plan is the first plan of the **${name}** ${x === lc ? 'method' : 'rule'} too dear?`,
      conventions: ['Give the percentage to two decimal places.'],
      hints: ['Which plan is the measure here?'],
      working: [
        { title: 'Too dear by', text: `${count(x)} − ${count(z)} = ${rupees(x - z)}` },
        { title: 'Per cent of the best plan', text: `${count(x - z)} ÷ ${count(z)} × 100 = ${PERCENT.text(((x - z) / z) * 100)}` },
      ],
      explanation: `The first plan costs ${rupees(x - z)} more than needed. Measured by the best plan, that is ${PERCENT.text(((x - z) / z) * 100)}.`,
      answer: ((x - z) / z) * 100,
      errors: [
        err(((x - z) / x) * 100, 'Measured by the first plan.', 'The question asks for per cent of the best plan.', true),
        err(((other - z) / z) * 100, 'Used the other first plan.', `The question is about the ${name} plan.`),
        err(((nw - lc) / z) * 100, 'Compared the two first plans.', 'The distance from the best plan was asked for.'),
        err(((nw - lc) / lc) * 100, 'Compared the two first plans.', 'The distance from the best plan was asked for.'),
        err(((other - z) / other) * 100, 'Used the other first plan, and measured by it.', `The question is about the ${name} plan, measured by the best plan.`),
      ],
    };
  },
  check(q) {
    const [nw, lc, z] = [grab(q, /corner rule at ₹ ([\d,]+)/), grab(q, /cost method at ₹ ([\d,]+)/), grab(q, /the freight is ₹ ([\d,]+)/)];
    return (((q.prompt.text.includes('**least cost**') ? lc : nw) - z) / z) * 100;
  },
});

const gapToBest = figureTemplate({
  id: 'N04.price-of-stopping-early',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build: again(120, (rng) => {
    const w = pickWorld(rng);
    const p = drawProblem(rng, 3, 3);
    if (!p) return null;
    const s = leastCostByRule(p);
    if (s.open || s.degenerate) return null;
    const plans = improveAll(p, s.loads);
    if (!plans || plans.length !== 2) return null;
    const step = worstChance(p, s.loads);
    const move = step && shift(s.loads, step.cell);
    if (!step || !move || step.tie) return null;
    const [first, best] = [costOf(p, s.loads), costOf(p, at(plans, 1))];
    const gap = first - best;
    if (gap < 20) return null;
    const falls = move.path.filter((_, i) => i % 2 === 1).map((c) => loadAt(s.loads, c));
    const low = Math.min(...move.path.slice(1).map((c) => loadAt(s.loads, c)));
    const [nw, vo] = [costOf(p, northWest(p).loads), costOf(p, vogelByRule(p).loads)];
    return {
      text: `${intro(w, p)}\n\nA clerk makes the plan by the least cost method and sends the goods without a test. How much could the firm save each week with the best plan?`,
      tables: [freightTable(p)],
      conventions: [TIES_LEAST],
      hints: ['Make the plan of the clerk first.', 'Test it with row and column figures. One empty route will save money.'],
      working: [
        { title: 'Plan of the clerk', text: `${orderLine(s.order, s.loads)}: ${rupees(first)}` },
        { title: 'Test', text: `${routeText(step.cell)}: freight − u − v = ${sg(step.value)}` },
        { title: 'Loop', text: `${pathLine(move.path)}; ${count(move.moved)} ${w.goods} can be moved` },
        { title: 'Best plan', text: `${costLine(p, at(plans, 1))} = ${rupees(best)}` },
      ],
      explanation: `The clerk pays ${rupees(first)}, the best plan costs ${rupees(best)}. The missing test costs ${rupees(gap)} a week.`,
      answer: gap,
      errors: [
        rng.bool(0.7)
          ? err(-step.value * low, 'Moved the lowest load of all corners.', 'A load at a corner with a plus grows, so it sets no limit.', true)
          : err(-step.value * Math.max(...falls), 'Moved the larger of the loads that fall.', 'The smaller one would go below nil.', true),
        err(-step.value * 5, 'Moved goods in one step of 5 only.', `The loop can move ${count(move.moved)} ${w.goods}.`),
        ...rng.shuffle([
          err(-step.value * roomOf(p, step.cell), 'Moved the lower of supply and demand.', 'Only the loads that fall on the loop set the limit.'),
          err(first - dream(p), 'Compared with a table in which every place is served by its cheapest source.', 'The cheapest sources do not have enough for that.'),
          err(kAt(p, step.cell) * move.moved, 'Multiplied by the freight of the new route.', 'What counts is the change over the whole loop.'),
          err(nw - best, 'Compared the north-west plan with the best one.', 'The clerk used the least cost method.'),
          err(Math.abs(first - vo), 'Compared two first plans.', 'Vogel’s plan is not the measure. The best plan is.'),
          err(-step.value * sum(falls), 'Added up the loads that fall.', 'The same quantity moves at every corner.'),
        ]),
      ],
    };
  }),
  check: (q) => { const p = readFreight(q); return costOf(p, leastCostByRule(p).loads) - (bestPlan(p)?.cost ?? NaN); },
});

const METHODS = { nw: 'North-west corner rule', lc: 'Least cost method', vo: 'Vogel’s method' } as const;
const whichFirst = computedTextTemplate({
  id: 'N04.cheapest-first-plan',
  conceptId: 'c3',
  difficulty: 'complex',
  // Vogel's plan is often the best start, but not always.
  build: (seeded) => { const want = seeded.pick(['vo', 'vo', 'lc', 'lc', 'nw'] as const); return again(3000, (rng) => {
    const w = pickWorld(rng);
    const p = drawProblem(rng, 3, 3, { low: 3, high: want === 'nw' ? 12 : 18 });
    if (!p) return null;
    const [lc, vo, nw] = [leastCostByRule(p), vogelByRule(p), northWest(p)];
    if (lc.open || vo.open) return null;
    const z = { nw: costOf(p, nw.loads), lc: costOf(p, lc.loads), vo: costOf(p, vo.loads) };
    if (new Set(Object.values(z)).size < 3 || z[want] !== Math.min(z.nw, z.lc, z.vo)) return null;
    const say = (k: keyof typeof z) => `${METHODS[k]}, at ${rupees(z[k])}`;
    const others = (['vo', 'lc', 'nw'] as const).filter((k) => k !== want);
    const worse = (k: keyof typeof z, key?: true) => err(say(k), k === 'vo' ? 'Took it for granted that Vogel’s method gives the cheapest start.' : k === 'lc' ? 'Took it for granted that the cheapest routes give the cheapest plan.' : 'Looked at one plan only.', `Here it costs ${rupees(z[k])}, but the ${METHODS[want].replace('North', 'north').replace('Least', 'least')} gives ${rupees(z[want])}.`.replace('the Vogel', 'Vogel'), key);
    return {
      text: `${intro(w, p)}\n\nThree first plans are made: by the north-west corner rule, by the least cost method and by Vogel’s method. None is improved. Which one is the cheapest?`,
      tables: [freightTable(p)],
      conventions: [`Least cost method: ${TIES_LEAST.charAt(0).toLowerCase()}${TIES_LEAST.slice(1)}`, `Vogel’s method: ${TIES_VOGEL.charAt(0).toLowerCase()}${TIES_VOGEL.slice(1)}`],
      hints: ['Do not guess. The order of the methods can differ from table to table.'],
      working: [
        { title: 'North-west corner', text: `${orderLine(nw.order, nw.loads)}: ${rupees(z.nw)}` },
        { title: 'Least cost', text: `${orderLine(lc.order, lc.loads)}: ${rupees(z.lc)}` },
        { title: 'Vogel', text: `${orderLine(vo.order, vo.loads)}: ${rupees(z.vo)}` },
      ],
      explanation: `${say(want)}. ${want === 'vo' ? 'That is the usual result, but it is not a law.' : 'Vogel’s method often gives the best start, but not in every table.'}`,
      correct: say(want),
      errors: [
        worse(at(others, 0), true),
        worse(at(others, 1)),
        err('None of them, as all first plans cost the same', 'Took first plans for equal.', 'Only the best plan at the end costs the same, whatever the start.'),
      ],
    };
  })(seeded); },
  check(q) {
    const p = readFreight(q);
    const all = [['nw', costOf(p, northWest(p).loads)], ['lc', costOf(p, leastCostByRule(p).loads)], ['vo', costOf(p, vogelByRule(p).loads)]] as const;
    const low = at([...all].sort((a, b) => a[1] - b[1]), 0);
    return `${METHODS[low[0]]}, at ${rupees(low[1])}`;
  },
});

// ---------------------------------------------------------------- c4: row and column figures

const winningRate = figureTemplate({
  id: 'N04.rate-that-wins-a-route',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const w = pickWorld(rng);
    const [i, j] = [rng.int(1, 2), rng.int(0, 2)];
    const u = rng.int(2, 9) * (rng.bool(0.6) ? -1 : 1);
    const v = rng.int(14, 32);
    const k = u + v + rng.int(2, 8);
    const c: Cell = [i, j];
    return {
      text: `The best plan of ${w.firm} leaves route ${routeText(c)} empty. In its test, the row figure of ${w.from} ${at(ROWS, i)} is u = ${sg(u)} and the column figure of ${w.to} ${at(COLS, j)} is v = ${v}. The carrier on this route asks ${rupees(k)} for one ${w.one}. To what rate must the carrier come down, so that using the route costs the firm just as much as the present plan?`,
      hints: ['What does the present plan pay, by a detour, for goods between these two places?'],
      working: [{ title: 'Row figure + column figure', text: `${sg(u)} + ${v} = ${rupees(u + v)}` }],
      explanation: `The present plan serves this pair at ${rupees(u + v)} for one ${w.one}. At that rate the route is as good as the plan. Below it, the route saves money.`,
      answer: u + v,
      errors: [
        err(v, 'Took the column figure only.', 'Both figures of the route count.', true),
        err(Math.abs(u) + v === u + v ? v - u : v - u, 'Got the sign of the row figure wrong.', `The figures are added as they stand: ${sg(u)} + ${v}.`),
        err(k - (u + v), 'Gave the amount by which the rate must fall.', `The rate itself must fall to ${rupees(u + v)}.`),
        err(k - v, 'Took only the column figure off the rate.', 'The question asks for the rate, and that is u + v.'),
        err(k - Math.abs(u), 'Took the row figure off the rate.', 'The question asks for the rate, and that is u + v.'),
        err(k + u + v, 'Added the present rate.', 'The rate asked by the carrier plays no part in what the plan pays now.'),
      ],
    };
  },
  check(q) {
    const m = /u = (−?\d+) .+? v = (\d+)/.exec(q.prompt.text);
    return Number((m?.[1] ?? '').replace('−', '-')) + Number(m?.[2]);
  },
});

const otherStart = computedTextTemplate({
  id: 'N04.figures-from-another-start',
  conceptId: 'c4',
  difficulty: 'medium',
  build: again(40, (rng) => {
    const w = pickWorld(rng);
    const d = drawBest(rng);
    if (!d) return null;
    const m = potentials(d.p, d.loads);
    if (!m) return null;
    const busy = [1, 2].filter((i) => at(m.u, i) !== 0);
    if (busy.length === 0) return null;
    const i = rng.pick(busy);
    const by = at(m.u, i);
    const col = rng.bool(0.6);
    const j = col ? rng.int(0, 2) : rng.pick([0, 1, 2].filter((x) => x !== i));
    const [old, now] = col ? [at(m.v, j), at(m.v, j) + by] : [at(m.u, j), at(m.u, j) - by];
    const name = col ? `column figure v of ${w.to} ${at(COLS, j)}` : `row figure u of ${w.from} ${at(ROWS, j)}`;
    const f = figuresLine(m);
    const wrongWay = col ? old - by : old + by;
    if (now === 0 && old === 0) return null;
    return {
      text: `A plan of ${w.firm} is tested with row and column figures. Meena sets the row figure of A at nil and gets\nrows: ${f.rows}\ncolumns: ${f.cols}\n\nBharat sets the row figure of **${at(ROWS, i)}** at nil, for the same plan. What does Bharat get for the ${name}?`,
      conventions: ['On every used route, freight = row figure + column figure.'],
      hints: ['By how much does the row figure of the new start change?', 'If all row figures move one way, how must the column figures move, so that the sums stay the same?'],
      working: [
        { title: `Row figure of ${at(ROWS, i)}`, text: `from ${sg(by)} to 0, a change of ${sg(-by)}` },
        { title: 'All lines', text: `every row figure changes by ${sg(-by)}, every column figure by ${sg(by)}` },
        { title: 'New figure', text: `${sg(old)} ${(col ? by : -by) < 0 ? '−' : '+'} ${Math.abs(by)} = ${sg(now)}` },
      ],
      explanation: `${sg(now)}. The sums u + v stay the same, so both find the same result in the test of every empty route.`,
      correct: sg(now),
      errors: uniqueBy([
        err(sg(old), 'Left the figure as it was.', 'The sums can stay the same only if all figures move.', true),
        err(sg(wrongWay), 'Moved the figure the wrong way.', col ? 'Rows and columns move in opposite directions, so that each sum stays.' : 'All row figures move by the same amount, in the same direction as that of the new start.'),
        err(sg(-old), 'Turned the sign round.', 'The figures shift. They do not change their sign.'),
        err(sg(by), 'Gave the old figure of the new start.', 'This is the size of the shift, not the new figure.'),
        err(sg(-by), 'Gave the shift itself.', 'It has to be added to the old figure.'),
        err(sg(now + by), 'Shifted the figure twice.', 'One shift is enough.'),
      ], sg(now)),
    };
  }),
  check(q) {
    const u = readFigures(/rows: (.+)/.exec(q.prompt.text)?.[1]);
    const v = readFigures(/columns: (.+)/.exec(q.prompt.text)?.[1]);
    const by = at(u, ROWS.indexOf(/figure of \*\*([A-D])\*\*/.exec(q.prompt.text)?.[1] ?? ''));
    const m = /Bharat get for the (row|column) figure [uv] of \S+ ([A-DP-S])\?/.exec(q.prompt.text);
    return m?.[1] === 'row' ? sg(at(u, ROWS.indexOf(m[2] ?? '')) - by) : sg(at(v, COLS.indexOf(m?.[2] ?? '')) + by);
  },
});

const costFromFigures = figureTemplate({
  id: 'N04.cost-from-row-and-column-figures',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build: again(30, (rng) => {
    const w = pickWorld(rng);
    const d = drawBest(rng, 3, rng.int(3, 4));
    if (!d) return null;
    const { p, loads, cost: z } = d;
    const m = potentials(p, loads);
    if (!m) return null;
    const [rows, cols] = [sum(p.supply.map((s, i) => s * at(m.u, i))), sum(p.demand.map((x, j) => x * at(m.v, j)))];
    const lines: [string, number, number][] = [...m.u.map((x, i): [string, number, number] => [`${cap(w.from)} ${at(ROWS, i)} (supply)`, x, at(p.supply, i)]), ...m.v.map((x, j): [string, number, number] => [`${cap(w.to)} ${at(COLS, j)} (demand)`, x, at(p.demand, j)])];
    const plain = sum(lines.map(([, x, g]) => Math.abs(x) * g));
    if (rows === 0) return null;
    const part = (a: readonly number[], b: readonly number[]) => a.map((x, i) => `${count(at(b, i))} × ${x < 0 ? `(${sg(x)})` : x}`).join(' + ');
    return {
      text: `${w.firm} has found its best plan. The table shows the row and column figures of the test, and the supply and demand of the week. The plan itself is lost. What does it cost?`,
      tables: [table(['Line', 'Figure', cap(w.goods)], lines.map(([n, x, g]) => [n, sg(x), count(g)]), 'Figures of the last test')],
      conventions: ['On every used route, freight = row figure + column figure.'],
      hints: ['Each load costs its row figure and its column figure.', 'So each figure is counted once for every unit in its row or column.'],
      working: [
        { title: 'Rows', text: `${part(m.u, p.supply)} = ${sg(rows)}`.replace(/−(\d{4,})$/, (_, x: string) => `−${count(Number(x))}`) },
        { title: 'Columns', text: `${part(m.v, p.demand)} = ${count(cols)}` },
        { title: 'Together', text: rupees(z) },
      ],
      explanation: `${rupees(z)}. The total of supply × row figure and demand × column figure is always the cost of the plan that the figures belong to. This is the dual of the problem.`,
      answer: z,
      errors: [
        err(cols, 'Left out the rows.', 'Every load costs its row figure too.', true),
        err(plain, 'Overlooked the minus signs.', 'A row figure below nil takes something off.'),
        err(cols - rows, 'Took the rows off.', 'Both parts are added, with their signs.'),
        err(sum(lines.map(([, x]) => x)) * (sum(p.supply) / 3), 'Multiplied the sum of the figures by an average load.', 'Each figure belongs to the goods of its own line.'),
        err(sum(p.demand.map((x) => x * (sum(m.v) / m.v.length))), 'Took the average of the column figures.', 'Each figure belongs to the goods of its own line.'),
      ],
    };
  }),
  check: (q) => sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(at(r, 1).replace('−', '-')) * readNumber(r[2]))),
});

// ---------------------------------------------------------------- c5: loops and rounds

const carry = (routes: number, nil: number) => `${routes} routes carry goods, and ${nil === 0 ? 'no nil load is' : nil === 1 ? '1 nil load is' : `${nil} nil loads are`} needed`;
/** The only table of this question is the plan. */
const readLoads = (q: Parameters<typeof readPlan>[0]): Loads => readPlan({ prompt: { ...q.prompt, tables: [...(q.prompt.tables ?? []), ...(q.prompt.tables ?? [])] } });
const equalFall = computedTextTemplate({
  id: 'N04.two-loads-fall-to-nil',
  conceptId: 'c5',
  difficulty: 'medium',
  build: (seeded) => { const want = seeded.pick([1, 2] as const); return again(800, (rng) => {
    const w = pickWorld(rng);
    const p = drawProblem(rng, 3, rng.int(3, 4), { least: 10, most: 50 });
    if (!p) return null;
    const s = rng.bool() ? leastCost(p) : northWest(p);
    if (s.degenerate) return null;
    const cell = rng.pick(emptyCells(s.loads));
    const move = shift(s.loads, cell);
    if (!move || move.moved === 0) return null;
    const falls = move.path.filter((_, i) => i % 2 === 1);
    const gone = falls.filter((c) => loadAt(s.loads, c) === move.moved).length;
    if (gone !== want) return null;
    const need = p.supply.length + p.demand.length - 1;
    const now = need + 1 - gone;
    const right = carry(now, need - now);
    return {
      text: `${w.firm} sends ${w.goods} from the ${w.froms} A, B and C to the ${w.tos} ${listShort(p)}. The table shows a plan. Route ${routeText(cell)} is to be used, with as many ${w.goods} as possible. After the move, how many routes carry goods, and how many nil loads does the next test need?`,
      tables: [planTable(s.loads)],
      hints: ['Draw the loop, and look at the loads that fall.', `The test needs ${p.supply.length} + ${p.demand.length} − 1 used routes.`],
      working: [
        { title: 'Loop', text: pathLine(move.path) },
        { title: 'Loads that fall', text: `${falls.map((c) => `${routeText(c)} ${count(loadAt(s.loads, c))}`).join(', ')}; ${count(move.moved)} can be moved` },
        { title: 'Routes with goods', text: `${need} + 1 − ${gone} = ${now}; the test needs ${need}` },
      ],
      explanation: gone === 1 ? `One route falls to nil and leaves the plan, one comes in. So ${need} routes stay in use, and the test can be made at once.` : `Two loads fall to nil together, but only one route comes in. One of the two emptied routes keeps a nil load and counts as used.`,
      correct: right,
      errors: uniqueBy([
        ...(gone === 1 ? [err(carry(need + 1, 0), 'Added the new route and forgot the one that is emptied.', 'The lowest load that falls goes down to nil.', true)] : [err(carry(need, 0), 'Thought that one route always leaves for one that comes.', `Two loads of ${count(move.moved)} fall to nil here.`, true)]),
        err(carry(need - 1, 1), 'Found two loads that fall to nil.', `Only one load on the loop is as low as ${count(move.moved)}.`),
        err(carry(need + 1, 0), 'Forgot the routes that are emptied.', 'The lowest load that falls goes down to nil.'),
        err(carry(need - 2, 2), 'Counted one emptied route too many.', `Of the loads that fall, ${gone === 1 ? 'one reaches' : 'two reach'} nil, and a new route comes in.`),
      ], right),
    };
  })(seeded); },
  check(q) {
    const x = readLoads(q);
    const move = shift(x, readRoute(/Route (\S+) is to be used/.exec(q.prompt.text)?.[1]));
    const now = (move?.loads ?? []).flat().filter((v) => v !== null && v > 0).length;
    return carry(now, x.length + at(x, 0).length - 1 - now);
  },
});
function listShort(p: Freight): string {
  return p.demand.length === 3 ? 'P, Q and R' : 'P, Q, R and S';
}

const twoRounds = figureTemplate({
  id: 'N04.lowest-cost-after-two-rounds',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build: again(200, (rng) => {
    const w = pickWorld(rng);
    const p = drawProblem(rng, 3, 3);
    if (!p) return null;
    const s = northWest(p);
    if (s.degenerate) return null;
    const plans = improveAll(p, s.loads);
    if (!plans || plans.length !== 3 || plans.some((x) => x.flat().includes(0))) return null;
    const [w1, w2] = [worstChance(p, s.loads), worstChance(p, at(plans, 1))];
    if (!w1 || !w2 || w1.tie || w2.tie) return null;
    const [m1, m2] = [shift(s.loads, w1.cell), shift(at(plans, 1), w2.cell)];
    if (!m1 || !m2) return null;
    const z = plans.map((x) => costOf(p, x));
    const [z0, z1, z2] = [at(z, 0), at(z, 1), at(z, 2)];
    const falls = (x: Loads, m: { path: Cell[] }) => m.path.filter((_, i) => i % 2 === 1).map((c) => loadAt(x, c));
    const round = (x: Loads, one: { cell: Cell; value: number }, m: { path: Cell[]; moved: number }) => `${routeText(one.cell)} ${sg(one.value)}; ${pathLine(m.path)}; move ${count(m.moved)}: ${rupees(costOf(p, x))} − ${count(-one.value * m.moved)}`;
    return {
      text: `${intro(w, p)} The second table shows a first plan, made by the north-west corner rule.\n\nImprove it until no empty route saves money. What is the lowest cost of the week?`,
      tables: [freightTable(p), planTable(s.loads)],
      conventions: [U0, WORST_FIRST],
      hints: ['Find the row and column figures and test the four empty routes.', 'After the first improvement, find all figures again. The second test shows another chance.'],
      working: [
        { title: 'First plan', text: `${costLine(p, s.loads)} = ${rupees(z0)}` },
        { title: 'First round', text: `${round(s.loads, w1, m1)} = ${rupees(z1)}` },
        { title: 'Second round', text: `${round(at(plans, 1), w2, m2)} = ${rupees(z2)}` },
        { title: 'Third test', text: 'no empty route is below nil' },
      ],
      explanation: `The lowest cost is ${rupees(z2)}: ${costLine(p, at(plans, 2))}.`,
      answer: z2,
      errors: [
        err(z1, 'Stopped after the first improvement.', 'The figures have to be found again. The second test shows another route that saves money.', true),
        err(z0, 'Gave the cost of the first plan.', 'Its test shows a route that saves money.'),
        err(z1 + w2.value * Math.max(...falls(at(plans, 1), m2)), 'Moved the larger of the loads that fall in the second round.', 'The smaller one would go below nil.'),
        err(z0 + w1.value * Math.max(...falls(s.loads, m1)) + w2.value * m2.moved, 'Moved the larger of the loads that fall in the first round.', 'The smaller one would go below nil.'),
        err(dream(p), 'Served every place from its cheapest source.', 'A source cannot send more than it has.'),
        err(costOf(p, leastCostByRule(p).loads), 'Made a new plan by the least cost method and stopped there.', 'Only the test shows that a plan is the best.'),
      ],
    };
  }),
  check: (q) => bestPlan(readFreight(q))?.cost ?? NaN,
});

// ---------------------------------------------------------------- c6: when figures change

const bestText = (w: { firm: string }) => `The second table shows the best plan of ${w.firm}. No other plan is as cheap.`;
const roomOfRate = figureTemplate({
  id: 'N04.how-far-a-rate-can-rise',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: again(200, (rng) => {
    const w = pickWorld(rng);
    const d = drawBest(rng);
    if (!d) return null;
    const { p, loads } = d;
    const test = chances(p, loads) as Loads;
    const cell = rng.pick(used(loads));
    const room = roomToRise(p, loads, cell);
    if (!Number.isFinite(room) || room < 2) return null;
    const empties = emptyCells(loads).map((c) => ({ c, x: loadAt(test, c), path: loop(loads, c) ?? [] }));
    const hit = empties.filter((e) => e.path.some((y, i) => i % 2 === 1 && sameCell(y, cell)));
    const miss = empties.filter((e) => !hit.includes(e));
    const setter = hit.find((e) => e.x === room);
    if (!setter || miss.length === 0) return null;
    const next = Math.min(...p.cost.map((r) => at(r, cell[1])).filter((_, i) => i !== cell[0])) - kAt(p, cell);
    return {
      text: `${intro(w, p)} ${bestText(w)}\n\nThe carrier on route ${routeText(cell)} wants to raise the rate. By how much a ${w.one} can it rise at most, so that the present plan is still a cheapest one?`,
      tables: [freightTable(p), planTable(loads)],
      conventions: ['All other rates stay as they are.'],
      hints: ['For each empty route: freight − u − v shows how much it is too dear now.', `Which loops take ${w.goods} off route ${routeText(cell)}?`],
      working: [
        { title: 'Test of the empty routes', text: empties.map((e) => `${routeText(e.c)} ${sg(e.x)}`).join(', ') },
        { title: `Loops on which ${routeText(cell)} falls`, text: hit.map((e) => `${routeText(e.c)}: ${pathLine(e.path)}`).join('; ') },
        { title: 'Lowest figure among them', text: rupees(room) },
      ],
      explanation: `Each rupee more on ${routeText(cell)} makes the detour over ${routeText(setter.c)} one rupee more attractive. After ${rupees(room)} it costs the same as the present plan. With any more, the plan changes.`,
      answer: room,
      errors: [
        ...miss.map((e, i) => err(e.x, 'Used an empty route whose loop does not take goods off this route.', `On the loop of ${routeText(e.c)}, the load on ${routeText(cell)} does not fall, so a higher rate does not help it.`, i === 0 ? true : undefined)),
        ...hit.filter((e) => e.x !== room).map((e) => err(e.x, 'Took a route that becomes attractive only later.', `Over ${routeText(setter.c)} the plan changes earlier, after ${rupees(room)}.`)),
        ...(next > 0 ? [err(next, 'Compared with the next cheapest rate of the column.', 'Another source can send more only if loads change elsewhere too. The whole loop counts.')] : []),
        err(kAt(p, cell), 'Took the present rate for the possible rise.', 'The limit comes from the detours, not from the rate itself.'),
        err(room + kAt(p, cell), 'Gave the new rate.', 'The question asks for the rise.'),
        err(sum(hit.map((e) => e.x)), 'Added up the figures.', 'The first detour that pays changes the plan.'),
      ],
    };
  }),
  check: (q) => roomToRise(readFreight(q), readPlan(q), readRoute(/on route (\S+) wants/.exec(q.prompt.text)?.[1])),
});

/** Supply of a source and demand of a place rise together. */
const grown = (p: Freight, [r, c]: Cell, n: number): Freight => ({ ...p, supply: p.supply.map((x, i) => (i === r ? x + n : x)), demand: p.demand.map((x, j) => (j === c ? x + n : x)) });
const extraOrder = figureTemplate({
  id: 'N04.cost-of-an-extra-order',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: again(200, (rng) => {
    const w = pickWorld(rng);
    const d = drawBest(rng);
    if (!d) return null;
    const { p, loads, cost: z } = d;
    const m = potentials(p, loads);
    if (!m) return null;
    const cell = rng.pick(emptyCells(loads));
    const [r, c] = cell;
    const n = rng.pick([5, 10, 15]);
    const per = detour(p, loads, cell);
    const next = bestPlan(grown(p, cell, n));
    if (!next || next.cost !== z + per * n || per < 2) return null;
    const f = figuresLine(m);
    const k = kAt(p, cell);
    return {
      text: `${intro(w, p)} The second table shows the best plan. Its row figures are ${f.rows} and its column figures ${f.cols}.\n\n${cap(w.to)} ${at(COLS, c)} orders ${n} ${w.goods} more, and only ${w.from} ${at(ROWS, r)} can supply them. All plans may be made anew. What does the extra order add to the lowest cost of the week?`,
      tables: [freightTable(p), planTable(loads)],
      conventions: ['On every used route, freight = row figure + column figure.', `The order is small enough, so that the same routes stay in use.`],
      hints: [`Route ${routeText(cell)} is empty in the best plan. Must the extra ${w.goods} go over it?`, 'What do the row and column figure of this pair tell?'],
      working: [
        { title: 'Straight over the empty route', text: `${rupees(k)} for one ${w.one}` },
        { title: 'Over the routes of the plan', text: `${sg(at(m.u, r))} + ${sg(at(m.v, c))} = ${rupees(per)} for one ${w.one}` },
        { title: 'Extra order', text: `${n} × ${per} = ${rupees(n * per)}` },
      ],
      explanation: `The ${w.goods} need not go straight from ${at(ROWS, r)} to ${at(COLS, c)}. ${at(ROWS, r)} sends more to a place that it serves now, and other loads shift. That adds ${rupees(per)} for one ${w.one}, in place of ${rupees(k)}: ${rupees(n * per)} in all.`,
      answer: n * per,
      errors: [
        err(n * k, 'Sent the order straight over the empty route.', `By shifting other loads, the firm pays only ${rupees(per)} for one ${w.one}.`, true),
        err(n * at(m.v, c), 'Took the column figure only.', 'The goods also leave a row. Its figure counts too.'),
        err(n * (k - per), 'Took the result of the test.', 'This is what the direct route would cost more than the plan.'),
        err(n * Math.min(...p.cost.map((x) => at(x, c))), `Took the lowest rate to ${at(COLS, c)}.`, `Only ${w.from} ${at(ROWS, r)} has goods to spare.`),
        err((z / sum(p.supply)) * n, 'Took the average cost of the week.', 'An extra order costs what the plan changes by, not the average.'),
        err(n * Math.min(...at(p.cost, r)), `Took the lowest rate from ${at(ROWS, r)}.`, 'The goods sent to a cheaper place set others free, and these have to travel too.'),
      ],
    };
  }),
  check(q) {
    const p = readFreight(q);
    const m = / ([P-S]) orders (\d+) .+? only \S+ ([A-D]) can supply/.exec(q.prompt.text);
    const cell: Cell = [ROWS.indexOf(m?.[3] ?? ''), COLS.indexOf(m?.[1] ?? '')];
    return (bestPlan(grown(p, cell, Number(m?.[2])))?.cost ?? NaN) - (bestPlan(p)?.cost ?? NaN);
  },
});

/** The lowest cost if at least `n` go over `cell`: these are sent first, and the rest is planned afresh. */
const forced = (p: Freight, cell: Cell, n: number): number => n * kAt(p, cell) + (bestPlan(grown(p, cell, -n))?.cost ?? NaN);
const off = (n: number) => (n < 0 ? `(${sg(n)})` : sg(n));
const priceOfWish = figureTemplate({
  id: 'N04.price-of-a-wish',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: again(200, (rng) => {
    const w = pickWorld(rng);
    const d = drawBest(rng);
    if (!d) return null;
    const { p, loads, cost: z } = d;
    const m = potentials(p, loads);
    const cell = rng.pick(emptyCells(loads));
    const move = shift(loads, cell);
    const x = loadAt(chances(p, loads) as Loads, cell);
    if (!m || !move || move.moved <= 5 || x < 2) return null;
    const n = rng.step(5, move.moved - 5, 5);
    if (n < 10 || forced(p, cell, n) !== z + n * x) return null;
    const [r, c] = cell;
    const k = kAt(p, cell);
    const now = at(used(loads).filter((y) => y[1] === c).sort((a, b) => loadAt(loads, b) - loadAt(loads, a)), 0);
    return {
      text: `${intro(w, p)} ${bestText(w)}\n\n${cap(w.to)} ${at(COLS, c)} insists on getting ${n} of its ${w.goods} from ${w.from} ${at(ROWS, r)}. The rest is planned as well as possible. By how much does the lowest cost of the week rise?`,
      tables: [freightTable(p), planTable(loads)],
      hints: [`Find freight − u − v for route ${routeText(cell)}.`, 'The totals of rows and columns stay the same, so other loads change too.'],
      working: [
        { title: 'Figures of the route', text: `u of ${at(ROWS, r)} = ${sg(at(m.u, r))}, v of ${at(COLS, c)} = ${sg(at(m.v, c))} (with u of A = 0)` },
        { title: 'For one ' + w.one, text: `${k} − ${off(at(m.u, r))} − ${off(at(m.v, c))} = ${rupees(x)}` },
        { title: 'In all', text: `${n} × ${x} = ${rupees(n * x)}` },
        { title: 'Check of the loop', text: `${pathLine(move.path)}; up to ${count(move.moved)} can be moved` },
      ],
      explanation: `Each ${w.one} on this route makes the plan ${rupees(x)} dearer, after all shifts round the loop. The wish costs ${rupees(n * x)}. The firm can weigh this against the goodwill of the customer.`,
      answer: n * x,
      errors: [
        err(n * k, 'Charged the full freight of the new route.', 'Other loads fall at the same time, and their freight is saved.', true),
        ...(k > kAt(p, now) ? [err(n * (k - kAt(p, now)), `Compared with the present route to ${at(COLS, c)} only.`, 'The other source now has goods left, which must go elsewhere. The whole loop counts.')] : []),
        err(move.moved * x, 'Moved as much as the loop allows.', `The wish is for ${n} ${w.goods}, and more would only cost more.`),
        err(n * at(m.v, c), 'Took the column figure.', 'The cost of the wish is freight − u − v.'),
        err(n * (at(m.u, r) + at(m.v, c)), 'Took u + v.', 'This is what the plan pays now for such a pair. The rise is the freight less this sum.'),
        err(at(p.demand, c) * x, 'Moved the whole demand.', `Only ${n} ${w.goods} have to come from ${at(ROWS, r)}.`),
      ],
    };
  }),
  check(q) {
    const p = readFreight(q);
    const m = / ([P-S]) insists on getting (\d+) of its .+? from \S+ ([A-D])\./.exec(q.prompt.text);
    const cell: Cell = [ROWS.indexOf(m?.[3] ?? ''), COLS.indexOf(m?.[1] ?? '')];
    return forced(p, cell, Number(m?.[2])) - (bestPlan(p)?.cost ?? NaN);
  },
});

export const figureTemplates: Template[] = [
  modelSize, limitLine, tieLoad, gapPercent, winningRate, blotted, vogelTie, nextVogel, otherStart, costFromFigures, equalFall,
  gapToBest, whichFirst, twoRounds, roomOfRate, extraOrder, priceOfWish,
].map((t) => twoMarks(t));
