/**
 * N05 figure templates: dummies that cost something, places that go short, barred routes, profit with idle capacity,
 * nil loads, several best plans, making with overtime, and making for later months.
 */
import { improveAll, onlyBest, overPeriods, type Period } from '@/engine/operations/freightCases';
import { chances, leastCost, northWest, potentials, shift, tieUp, used, type Freight, type Loads } from '@/engine/operations/transport';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, computedTextTemplate, err, figureTemplate, grab, readNumber } from '../C/costing.shared';
import {
  COLS, ROWS, again, allCells, at, cap, costLine, count, drawProblem, emptyCells, freightTable, intro, kAt, loadAt, pathLine, pickWorld, planTable, readFreight, readPlan, readRoute, routeText,
  rupees, sameCell, sg, sum, table, twoMarks, type World,
} from './N04.shared';
import { M, bestProfit, caseTable, colsOf, fill, hasty, highest, inTurn, loadsLine, pickMaker, readCase, rowsOf, solve, swapCell, worth } from './N05.shared';

type E<V> = ReturnType<typeof err<V>>;
const uniqueBy = <V>(es: E<V>[], not: V) => es.filter((e, i) => e.value !== not && es.findIndex((x) => x.value === e.value) === i);
const minus = (n: number) => (n < 0 ? `(${sg(n)})` : sg(n));

// ---------------------------------------------------------------- c1: more supply than demand

const spareText = (xs: readonly number[]) => xs.map((x, i) => `${at(ROWS, i)} ${x}`).join(', ');
const dummyFigures = computedTextTemplate({
  id: 'N05.figures-of-the-dummy-column',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const w = pickWorld(rng);
    const [store, days] = [rng.int(2, 5), rng.int(2, 3)];
    const wash = rng.int(3, 9);
    const kinds = rng.shuffle(['store', 'free', 'tidy'] as const);
    const cost = { store: store * days, free: 0, tidy: wash };
    const say = {
      store: (r: string) => `At ${r}, each spare ${w.one} lies in a hired store for ${days} days, at ${rupees(store)} a day.`,
      free: (r: string) => `At ${r}, capacity that is not needed costs nothing extra.`,
      tidy: (r: string) => `At ${r}, each spare ${w.one} is taken away by a dealer, who charges ${rupees(wash)} for it.`,
    };
    const figures = kinds.map((k) => cost[k]);
    const right = spareText(figures);
    const freight = kinds.map(() => rng.int(8, 20));
    return {
      text: `${w.firm} has more supply than demand in all this week. The table of its ${w.froms} A, B and C gets a dummy column for the spare ${w.goods}.\n- ${kinds.map((k, i) => say[k](at(ROWS, i))).join('\n- ')}\n\nThe lowest freight on a real route is ${rupees(at(freight, 0))} from A, ${rupees(at(freight, 1))} from B and ${rupees(at(freight, 2))} from C. Which figures belong in the dummy column?`,
      hints: [`What does a spare ${w.one} really cost at each place?`],
      working: kinds.map((k, i) => ({ title: at(ROWS, i), text: k === 'store' ? `${store} × ${days} = ${cost.store}` : k === 'free' ? 'no cost: 0' : `charge of the dealer: ${wash}` })),
      explanation: `A dummy cell holds what one spare ${w.one} costs: ${right}. Zero is right only where nothing has to be paid.`,
      correct: right,
      errors: uniqueBy([
        err(spareText([0, 0, 0]), 'Put zero everywhere.', 'Zero is right only if spare goods cost nothing. Here they do at two places.', true),
        err(spareText(kinds.map((k) => (k === 'store' ? store : cost[k]))), 'Counted one day of storage only.', `The goods lie for ${days} days.`),
        err(spareText(freight), 'Took the lowest freight of each row.', `Spare ${w.goods} do not travel.`),
        err(spareText(figures.map((x, i) => x + at(freight, i))), 'Added the lowest freight.', `Spare ${w.goods} do not travel.`),
      ], right),
    };
  },
  check(q) {
    const line = (r: string) => new RegExp(`- At ${r}, (.+)`).exec(q.prompt.text)?.[1] ?? '';
    return spareText(ROWS.slice(0, 3).map((r) => {
      const t = line(r);
      const days = /for (\d) days, at ₹ (\d+)/.exec(t);
      return days ? Number(days[1]) * Number(days[2]) : Number(/charges ₹ (\d+)/.exec(t)?.[1] ?? 0);
    }));
  },
});

// ---------------------------------------------------------------- c2: more demand than supply

const penaltyLine = (short: readonly number[], w: World) => short.map((k, j) => `${rupees(k)} at ${w.to} ${at(COLS, j)}`).join(', ').replace(/, ([^,]+)$/, ' and $1');
const readPenalties = (text: string) => COLS.slice(0, 3).map((c) => Number(new RegExp(`₹ (\\d+) at \\S+ ${c}\\b`).exec(text)?.[1]));
function drawShort(rng: Rng, naive?: 'right' | 'wrong') {
  const w = pickWorld(rng);
  const p = drawProblem(rng, 3, 3, { low: 5, high: 26, gap: -rng.step(10, 30, 5) });
  if (!p) return null;
  const short = [0, 1, 2].map(() => rng.int(6, 24));
  if (new Set(short).size < 3) return null;
  const q = fill(p, { short });
  const b = solve(q);
  if (!b || !onlyBest(q, b.loads)) return null;
  const row = at(b.loads, 3);
  const places = [0, 1, 2].filter((j) => (at(row, j) ?? 0) > 0);
  const lowest = short.indexOf(Math.min(...short));
  if (places.length !== 1 || (naive && (places[0] === lowest) !== (naive === 'right'))) return null;
  return { w, p, short, q, ...b, place: at(places, 0), naive: lowest, gap: sum(p.demand) - sum(p.supply) };
}
const shortIntro = (d: NonNullable<ReturnType<typeof drawShort>>) =>
  `${intro(d.w, d.p)}\n\nThe ${d.w.froms} cannot fill all orders. For each ${d.w.one} not delivered, the firm pays a penalty: ${penaltyLine(d.short, d.w)}.`;
/** The lowest cost if one place alone bears the whole gap. */
const ifShort = (d: { p: Freight; short: readonly number[] }, j: number) => {
  const b = solve(fill(d.p, { short: d.short.map((k, i) => (i === j ? k : M)) }));
  return b ? b.cost : null;
};
const whoIsShort = computedTextTemplate({
  id: 'N05.who-goes-short',
  conceptId: 'c2',
  difficulty: 'complex',
  // Picked before the search: in one case of three the lowest penalty points to the right place.
  build: (seeded) => { const kind = seeded.int(0, 2) === 0 ? 'right' : 'wrong'; return again(500, (rng) => {
    const d = drawShort(rng, kind);
    if (!d) return null;
    const { w, gap } = d;
    const say = (j: number) => `${cap(w.to)} ${at(COLS, j)}, by ${count(gap)} ${w.goods}`;
    const others = [0, 1, 2].filter((j) => j !== d.place).map((j) => ({ j, cost: ifShort(d, j) ?? 0 })).sort((a, c) => a.cost - c.cost);
    if (others.some((o) => o.cost <= d.cost)) return null;
    // The slip that comes first to mind: the lowest penalty, or else the place that is dearest to reach.
    const near = (j: number) => Math.min(...d.p.cost.map((r) => at(r, j)));
    const lure = kind === 'wrong' ? d.naive : at([...others].sort((a, c) => near(c.j) - near(a.j)), 0).j;
    return {
      text: `${shortIntro(d)}\n\nFreight and penalties together are to be as low as possible. Who goes short?`,
      tables: [freightTable(d.p)],
      hints: ['Add a dummy row. What do its cells hold?', 'A place with a low penalty may be cheap to serve, and then leaving it out saves little.'],
      working: [
        { title: 'Dummy row', text: `supply ${count(gap)}, costs ${d.short.join(', ')}` },
        { title: 'Best plan', text: `${loadsLine(d.loads, rowsOf(3), COLS)}: ${rupees(d.cost)}` },
        ...others.map((o) => ({ title: `If ${at(COLS, o.j)} alone went short`, text: `at best ${rupees(o.cost)}` })),
      ],
      explanation: `${say(d.place)}. ${kind === 'wrong' ? `The penalty there is ${rupees(at(d.short, d.place))}, not the lowest. But leaving this place out saves so much freight that the total is lowest.` : `The penalty there is the lowest, ${rupees(at(d.short, d.place))}. At the other places more freight might be saved, but not enough to make up for the higher penalty.`}`,
      correct: say(d.place),
      errors: [
        ...others.map((o) => err(say(o.j), o.j !== lure ? 'Chose without costing the plan.' : kind === 'wrong' ? 'Looked at the penalties alone.' : 'Looked at the freight alone.', `Freight and penalties would come to ${rupees(o.cost)}, not ${rupees(d.cost)}.`, o.j === lure ? true : undefined)),
        err(`All three, by an equal share of ${count(gap)}`, 'Shared the gap out.', 'Equal shares may be fair, but the plan would cost more.'),
      ],
    };
  })(seeded); },
  check(q) {
    const p = readFreight(q);
    const b = solve(fill(p, { short: readPenalties(q.prompt.text) }));
    const j = (b?.loads[3] ?? []).findIndex((x) => (x ?? 0) > 0);
    const to = /penalty: ₹ \d+ at (\S+) P/.exec(q.prompt.text)?.[1] ?? '';
    const goods = /sends (\S+) from/.exec(q.prompt.text)?.[1];
    return `${cap(to)} ${at(COLS, j)}, by ${count(sum(p.demand) - sum(p.supply))} ${goods}`;
  },
});
const costWhenShort = figureTemplate({
  id: 'N05.lowest-cost-with-penalties',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build: again(400, (rng) => {
    const d = drawShort(rng);
    if (!d) return null;
    const free = solve(fill(d.p));
    const alt = d.place === d.naive ? null : ifShort(d, d.naive);
    if (!free || free.cost === d.cost) return null;
    const fine = d.gap * at(d.short, d.place);
    const low = Math.min(...d.short);
    return {
      text: `${shortIntro(d)}\n\nWhat is the lowest total of freight and penalties for the week?`,
      tables: [freightTable(d.p)],
      hints: ['Add a dummy row with the missing quantity. Its cells hold the penalties.', 'Solve the table with four rows, and check it with row and column figures.'],
      working: [
        { title: 'Dummy row', text: `${count(sum(d.p.demand))} − ${count(sum(d.p.supply))} = ${count(d.gap)}, costs ${d.short.join(', ')}` },
        { title: 'Best plan', text: loadsLine(d.loads, rowsOf(3), COLS) },
        { title: 'Freight', text: `${worth(d.loads.slice(0, 3), d.p.cost)} = ${rupees(d.cost - fine)}` },
        { title: 'Penalty', text: `${count(d.gap)} × ${at(d.short, d.place)} = ${rupees(fine)}` },
      ],
      explanation: `The lowest total is ${rupees(d.cost)}. ${cap(d.w.to)} ${at(COLS, d.place)} gets ${count(d.gap)} ${d.w.goods} too few.`,
      answer: d.cost,
      errors: [
        rng.bool()
          ? err(d.cost - fine, 'Left out the penalty.', `For ${count(d.gap)} ${d.w.goods} the firm pays ${rupees(at(d.short, d.place))} each.`, true)
          : err(free.cost, 'Put zero into the dummy row.', 'A missing delivery costs a penalty here. Zero would pretend that it is free.', true),
        ...(alt ? [err(alt, 'Let the place with the lowest penalty go short.', 'The freight that is saved counts too.')] : []),
        err(free.cost, 'Put zero into the dummy row.', 'A missing delivery costs a penalty here. Zero would pretend that it is free.'),
        err(d.cost - fine, 'Left out the penalty.', `For ${count(d.gap)} ${d.w.goods} the firm pays ${rupees(at(d.short, d.place))} each.`),
        err(free.cost + d.gap * low, 'Solved with zeros, and added the lowest penalty at the end.', 'The penalties belong in the table from the start. They help to decide who goes short.'),
        err(hasty(d.q), 'Loaded the cheapest open route each time and did no test.', 'A first plan is not always the best.'),
        err(d.cost + d.gap * sum(d.short), 'Paid the penalty at all places.', 'Only the place that goes short is paid.'),
      ],
    };
  }),
  check: (q) => solve(fill(readFreight(q), { short: readPenalties(q.prompt.text) }))?.cost ?? NaN,
});

// ---------------------------------------------------------------- c3: barred and agreed routes

const priority = figureTemplate({
  id: 'N05.customer-who-must-be-served',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build: again(500, (rng) => {
    const w = pickWorld(rng);
    const gap = rng.step(10, 25, 5);
    const p = drawProblem(rng, 3, 3, { low: 5, high: 24, gap: -gap });
    if (!p) return null;
    const free = solve(fill(p));
    if (!free) return null;
    const shorts = [0, 1, 2].filter((j) => (at(at(free.loads, 3), j) ?? 0) > 0);
    if (shorts.length !== 1) return null;
    const j = at(shorts, 0);
    const b = solve(fill(p, { short: p.demand.map((_, i) => (i === j ? M : 0)) }));
    if (!b || b.cost <= free.cost) return null;
    const need = [0, 1, 2].filter((i) => (at(at(b.loads, 3), i) ?? 0) > 0);
    const low = Math.min(...p.cost.map((r) => at(r, j)));
    return {
      text: `${intro(w, p)}\n\nThe ${w.froms} cannot fill all orders. Goods that are not delivered cost nothing extra. But a contract says that **${w.to} ${at(COLS, j)}** must get all it has ordered. What is the lowest freight of the week, if all supply is sent out?`,
      tables: [freightTable(p)],
      hints: [`Add a dummy row. Which of its cells may not be used?`, `Bar the cell of ${at(COLS, j)} in the dummy row, and solve.`],
      working: [
        { title: 'Dummy row', text: `supply ${count(gap)}; ${COLS.slice(0, 3).map((c, i) => `${c} ${i === j ? 'barred' : '0'}`).join(', ')}` },
        { title: 'Best plan', text: loadsLine(b.loads, rowsOf(3), COLS) },
        { title: 'Freight', text: `${worth(b.loads.slice(0, 3), p.cost)} = ${rupees(b.cost)}` },
      ],
      explanation: `${rupees(b.cost)}. Now ${need.map((i) => at(COLS, i)).join(' and ')} ${need.length > 1 ? 'go' : 'goes'} short. Without the contract the freight would be ${rupees(free.cost)}, with ${at(COLS, j)} going short. The promise costs ${rupees(b.cost - free.cost)}.`,
      answer: b.cost,
      errors: [
        err(free.cost, 'Left the contract out.', `In that plan ${at(COLS, j)} goes short by ${count(gap)} ${w.goods}.`, true),
        err(free.cost + gap * low, `Kept the plan and sent the missing goods to ${at(COLS, j)} as well.`, 'There are no more goods. Another place has to give them up.'),
        err(inTurn(p, ([, a]) => a === j), `Served ${at(COLS, j)} first from the cheapest sources, then loaded the cheapest open route each time, and did no test.`, 'A first plan is not always the best.'),
        err(b.cost + gap * low, 'Counted the missing goods too.', 'The load of the dummy row does not travel.'),
        err(b.cost + (b.cost - free.cost), 'Added the price of the promise twice.', 'The plan already holds it.'),
        err(sum(p.demand.map((x, i) => x * Math.min(...p.cost.map((r) => at(r, i))))), 'Took the lowest rate of each column for its whole demand.', 'A source cannot send more than it has.'),
      ],
    };
  }),
  check(q) {
    const j = COLS.indexOf(/\*\*\S+ ([P-S])\*\* must get/.exec(q.prompt.text)?.[1] ?? '');
    const p = readFreight(q);
    return solve(fill(p, { short: p.demand.map((_, i) => (i === j ? M : 0)) }))?.cost ?? NaN;
  },
});

const banPrice = figureTemplate({
  id: 'N05.price-of-a-closed-route',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build: again(500, (rng) => {
    const w = pickWorld(rng);
    const p = drawProblem(rng, 3, 3, { low: 5, high: 24 });
    const now = p && solve(p);
    if (!p || !now || !onlyBest(p, now.loads)) return null;
    const cell = rng.pick(used(now.loads));
    const [r, c] = cell;
    const x = loadAt(now.loads, cell);
    const b = solve(swapCell(p, r, c, M));
    if (!b || b.cost - now.cost < 30) return null;
    const rise = b.cost - now.cost;
    const test = chances(p, now.loads) as Loads;
    const least = Math.min(...emptyCells(now.loads).map((e) => loadAt(test, e)));
    const others = p.cost.map((row) => at(row, c)).filter((_, i) => i !== r);
    const near = Math.min(...others);
    const inRow = Math.min(...at(p.cost, r).filter((_, j) => j !== c));
    return {
      text: `${intro(w, p)} The second table shows the best plan. It costs ${rupees(now.cost)}.\n\nThe bridge on route ${routeText(cell)} has to be repaired. For a whole week this route is closed. All goods can still be sent another way. By how much does the lowest freight of the week rise?`,
      tables: [freightTable(p), planTable(now.loads)],
      hints: ['The closed route may not be used. Which cost keeps it out of every plan?', 'Solve the table again. Other loads will change too.'],
      working: [
        { title: 'Closed route', text: `${routeText(cell)} gets the cost M, far higher than all others` },
        { title: 'New best plan', text: `${loadsLine(b.loads, ROWS, COLS)}` },
        { title: 'Its freight', text: `${costLine(p, b.loads)} = ${rupees(b.cost)}` },
        { title: 'Rise', text: `${count(b.cost)} − ${count(now.cost)} = ${rupees(rise)}` },
      ],
      explanation: `The freight rises by ${rupees(rise)}. That is what the route is worth to the firm in this week, and the most it should pay, on top of the usual freight, to get over the river in some other way.`,
      answer: rise,
      errors: [
        ...(near > kAt(p, cell) ? [err(x * (near - kAt(p, cell)), 'Moved the load to the next cheapest source of this place only.', 'That source has no goods to spare. Its other loads have to move too.', true)] : [err(x * least, 'Multiplied the load by the lowest index of the table.', 'The detour round this route may be another one, and it may not carry the whole load.', true)]),
        err(x * least, 'Multiplied the load by the lowest index of the table.', 'The detour round this route may be another one, and it may not carry the whole load.'),
        ...(inRow > kAt(p, cell) ? [err(x * (inRow - kAt(p, cell)), 'Sent the load to the next cheapest place of this source only.', 'That place needs no more goods. Other loads have to move too.')] : []),
        err(x * kAt(p, cell), 'Took the freight of the closed route.', 'The goods still have to travel, on dearer ways.'),
        err(x * near, 'Took the full freight of another route.', 'The freight of the closed route is saved. Only the difference counts.'),
        err(rise + x * kAt(p, cell), 'Forgot that the old freight is saved.', 'Compare the two total costs.'),
      ],
    };
  }),
  check(q) {
    const p = readFreight(q);
    const [r, c] = readRoute(/on route (\S+) has to be/.exec(q.prompt.text)?.[1]);
    return (solve(swapCell(p, r, c, M))?.cost ?? NaN) - (solve(p)?.cost ?? NaN);
  },
});

// ---------------------------------------------------------------- c4: highest profit

/** Profit on one unit, with one or two routes that lose. */
const drawProfit = (rng: Rng, gap: number): { p: Freight; w: World } | null => {
  const p = drawProblem(rng, 3, 3, { low: 4, high: 40, gap });
  if (!p) return null;
  const cost = p.cost.map((r) => [...r]);
  for (const [r, c] of rng.shuffle(allCells(p)).slice(0, rng.int(1, 2))) (cost[r] as number[])[c] = -rng.int(2, 9);
  return { p: { ...p, cost }, w: pickWorld(rng) };
};
const profitTable = (p: Freight) => caseTable('Profit on one unit (₹), supply and demand', 'From', ROWS, COLS, p);
const dummyProfit = figureTemplate({
  id: 'N05.dummy-in-a-profit-table',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const d = drawProfit(rng, rng.step(10, 40, 5));
    if (!d) return null;
    const { p, w } = d;
    const i = rng.int(0, 2);
    const idle = rng.pick([0, 0, 2, 3, 4, 5]);
    const top = highest(p.cost);
    const own = Math.max(...at(p.cost, i));
    const right = top + idle;
    return {
      text: `${w.firm} earns the profits below on one ${w.one}. Supply is higher than demand, so the table gets a dummy column. ${idle === 0 ? 'A unit that is not sold brings nothing and costs nothing.' : `Each unit that is not sold costs ${rupees(idle)} for storage.`}\n\nTo find the highest profit, all figures are turned into relative losses: each one is taken from the highest profit of the table. Which figure stands in row ${at(ROWS, i)} of the dummy column after that?`,
      tables: [profitTable(p)],
      hints: ['First fill the dummy column with its profits. Then turn all columns.'],
      working: [
        { title: 'Profit in the dummy column', text: idle === 0 ? '0' : `−${idle}` },
        { title: 'Highest profit of the table', text: rupees(top) },
        { title: 'Relative loss', text: `${top} − ${idle === 0 ? '0' : `(−${idle})`} = ${right}` },
      ],
      explanation: `${rupees(right)}. A unit that is not sold misses the highest profit of ${rupees(top)}${idle === 0 ? '' : ` and costs ${rupees(idle)} on top`}. The dummy is turned like every other column.`,
      answer: right,
      errors: uniqueBy([
        ...(idle > 0 ? [err(idle, 'Left the dummy column as it was.', `An unsold unit brings −${idle}. What counts is how far this lies below the highest profit.`, true), err(top, 'Left out the storage.', `An unsold unit loses ${rupees(idle)}, so it lies ${rupees(top + idle)} below the best route.`), err(top - idle, 'Got the sign of the storage wrong.', 'Taking off −' + String(idle) + ' adds ' + String(idle) + '.')]
          : [err(own, `Took the highest profit of row ${at(ROWS, i)}.`, 'The highest profit of the whole table is the measure for every row.', true)]),
        err(own + idle, `Took the highest profit of row ${at(ROWS, i)}.`, 'The highest profit of the whole table is the measure for every row.'),
        err(top - Math.min(...at(p.cost, i)), 'Turned the lowest profit of the row.', 'The dummy column has a figure of its own.'),
        err(top - own, 'Turned the highest profit of the row.', 'The dummy column has a figure of its own.'),
        err(top - Math.min(...p.cost.flat()), 'Took the lowest profit of the table off.', 'A unit that is not sold does not earn the lowest profit. It is not sold at all.'),
      ], right),
    };
  },
  check: (q) => highest(readCase(q).cost) + Number(/costs ₹ (\d+) for storage/.exec(q.prompt.text)?.[1] ?? 0),
});
const profitIdle = figureTemplate({
  id: 'N05.best-profit-with-idle-capacity',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build: again(300, (rng) => {
    const gap = rng.step(15, 40, 5);
    const d = drawProfit(rng, gap);
    if (!d) return null;
    const { p, w } = d;
    const q = fill(p);
    const b = bestProfit(q);
    if (!b || b.profit < 500) return null;
    const quick = hasty(p, true);
    if (quick === b.profit) return null;
    const top = highest(p.cost);
    const loss = sum(b.loads.flatMap((r, i) => r.map((x, j) => (x ?? 0) * (top - at(at(q.cost, i), j)))));
    return {
      text: `${w.firm} sends ${w.goods} from the ${w.froms} A, B and C to the ${w.tos} P, Q and R. The table shows the profit on one ${w.one} for each route, and the supply and demand of a week. A minus sign is a loss. All orders have to be filled. Goods that are not needed are not made, and that costs nothing.\n\nWhat is the highest profit of the week?`,
      tables: [profitTable(p)],
      hints: ['Add a dummy column with the profit 0. Then take every figure from the highest profit.', 'Solve for the lowest relative loss, and work out the profit with the first table.'],
      working: [
        { title: 'Dummy column', text: `${count(gap)} ${w.goods} at a profit of 0` },
        { title: 'Best plan', text: loadsLine(b.loads, ROWS, colsOf(3)) },
        { title: 'Profit', text: `${worth(b.loads, q.cost)} = ${rupees(b.profit)}` },
      ],
      explanation: `The highest profit is ${rupees(b.profit)}. Loading the most profitable route each time gives only ${rupees(quick)}.`,
      answer: b.profit,
      errors: [
        err(quick, 'Loaded the most profitable open route each time and did no test.', 'The first loads force later ones onto poor routes.', true),
        err(loss, 'Gave the total of the relative losses.', 'The relative losses only help to find the plan. The profit comes from the first table.'),
        err(sum(p.demand.map((x, j) => x * Math.max(...p.cost.map((r) => at(r, j))))), 'Took the best source of each place for its whole demand.', 'A source cannot send more than it has.'),
        err(top * sum(p.demand) - loss, 'Counted the relative loss of the dummy column against the goods sold.', 'Take the loads of the plan and the profits of the first table.'),
        err(b.profit - gap * Math.min(...p.cost.flat().filter((x) => x > 0)), 'Took something off for idle capacity.', 'Goods that are not made cost nothing here.'),
      ],
    };
  }),
  check: (q) => bestProfit(fill(readCase(q)))?.profit ?? NaN,
});

const FUNDS = ['Fund X', 'Fund Y', 'Fund Z'];
const LAKH = 100_000;
/** Money of two years (rows) in three funds (columns); what a fund does not get is a dummy row, idle money a dummy column. */
const moneyPlan = (rate: number[][], have: number[], limit: number[]) => bestProfit(fill({ cost: rate, supply: have, demand: limit }));
const money = figureTemplate({
  id: 'N05.best-use-of-money',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build: again(300, (rng) => {
    const firm = rng.pick(['Triveni Trust', 'Anjani Savings Club', 'Ambalika Traders', 'Samruddhi Mutual Aid']);
    const have = [rng.int(3, 8), rng.int(3, 8)];
    const limit = [rng.int(2, 7), rng.int(2, 7), rng.int(2, 7)];
    const rate = [[0, 1, 2].map(() => rng.int(18, 48)), [0, 1, 2].map(() => rng.int(8, 26))];
    if (sum(limit) <= sum(have) + 1) return null;
    const p: Freight = { cost: rate, supply: have, demand: limit };
    const b = moneyPlan(rate, have, limit);
    const quick = hasty(p, true);
    if (!b || b.profit - quick < 5) return null;
    // Year by year: the first year takes the best funds, the second what is left.
    const left = [...limit];
    const turn = sum(rate.map((r, i) => { let m = at(have, i); return sum([0, 1, 2].sort((a, c) => at(r, c) - at(r, a)).map((j) => { const v = Math.min(m, at(left, j)); m -= v; left[j] = at(left, j) - v; return v * at(r, j); })); }));
    const mean = sum(rate.flat()) / 6;
    const unit = LAKH / 100;
    return {
      text: `${firm} can invest money at the start of two years. It stays invested until the end of the plan. The table shows the total return by then, in per cent of the money invested, and the highest amount that each fund takes over both years together. Money is in ₹ lakh.\n\nAll money is to be invested. What is the highest total return?`,
      tables: [caseTable('Return in per cent; money in ₹ lakh', 'Invested in', ['Year 1', 'Year 2'], FUNDS, p, 'Available', 'Limit of the fund')],
      conventions: ['The options are in rupees. ₹ 1 lakh = ₹ 1,00,000.'],
      hints: ['The years are the sources, the funds the places. Which line does the dummy take?', 'It is a problem of the highest total. Do not just take the highest per cent first.'],
      working: [
        { title: 'Dummy row', text: `limits ${sum(limit)} lakh − money ${sum(have)} lakh = ${sum(limit) - sum(have)} lakh that the funds do not get` },
        { title: 'Best plan', text: b.loads.slice(0, 2).flatMap((r, i) => r.flatMap((x, j) => (x ? [`Year ${i + 1} in ${at(FUNDS, j)}: ${x} lakh`] : []))).join('; ') },
        { title: 'Return', text: `${b.loads.slice(0, 2).flatMap((r, i) => r.flatMap((x, j) => (x ? [`${x} lakh × ${at(at(rate, i), j)}%`] : []))).join(' + ')} = ${rupees(b.profit * unit)}` },
      ],
      explanation: `The highest return is ${rupees(b.profit * unit)}. The highest per cent first gives only ${rupees(quick * unit)}, as it takes a fund away from the year that needs it more.`,
      answer: b.profit * unit,
      errors: [
        err(quick * unit, 'Took the highest per cent first.', 'What counts is how much each year loses if it misses a fund.', true),
        err(turn * unit, 'Gave the first year its best funds and the second year the rest.', 'The second year may lose more by this than the first one gains.'),
        err(sum(rate.map((r, i) => at(have, i) * Math.max(...r))) * unit, 'Put all money of each year into its best fund.', 'A fund takes no more than its limit.'),
        err(sum(have) * mean * unit, 'Used the average per cent.', 'Each amount earns the rate of its year and its fund.'),
        err(sum(rate.map((r, i) => at(have, i) * Math.min(...r))) * unit, 'Turned the table and forgot to go back.', 'Work out the return with the first table.'),
      ],
    };
  }),
  check: (q) => { const p = readCase(q); return (moneyPlan(p.cost.map((r) => [...r]), [...p.supply], [...p.demand])?.profit ?? NaN) * (LAKH / 100); },
});

// ---------------------------------------------------------------- c5: too few routes

const nilText = (n: number) => (n === 0 ? 'None' : n === 1 ? '1 nil load' : `${n} nil loads`);
const nilNeeded = computedTextTemplate({
  id: 'N05.nil-loads-a-plan-needs',
  conceptId: 'c5',
  difficulty: 'medium',
  // Picked before the search, so that all three answers come up alike.
  build: (seeded) => { const want = seeded.int(0, 2); return again(2000, (rng) => {
    const w = pickWorld(rng);
    const m = rng.int(3, 4);
    const p = drawProblem(rng, m, 4, { least: 10, most: 40 });
    if (!p) return null;
    const s = northWest({ ...p, supply: rng.shuffle([...p.supply]) });
    const have = used(s.loads).length;
    const need = m + 4 - 1;
    if (need - have !== want) return null;
    const cols = rng.shuffle([0, 1, 2, 3]);
    const loads = s.loads.map((r) => cols.map((c) => at(r, c)));
    const real = loads.reduce((n, r) => n + r.slice(0, 3).filter((x) => x !== null).length, 0);
    return {
      text: `${w.firm} has more ${w.goods} than its three ${w.tos} need. The table shows its plan, with a dummy column for the ${w.goods} that stay behind. How many nil loads have to be added before the plan can be tested with row and column figures?`,
      tables: [table(['From', 'P', 'Q', 'R', 'Dummy'], loads.map((r, i) => [at(ROWS, i), ...r.map((x) => (x === null ? '—' : count(x)))]), 'Plan')],
      hints: ['Does a load in the dummy column count as used?', 'The dummy is one of the columns.'],
      working: [
        { title: 'Needed', text: `${m} + 4 − 1 = ${need}` },
        { title: 'In use, with the dummy', text: String(have) },
        { title: 'Missing', text: `${need} − ${have} = ${want}` },
      ],
      explanation: want === 0 ? 'The dummy counts as a column, and its loads count as used. Nothing is missing.' : `The dummy counts as a column, and its loads count as used. ${want === 1 ? 'One route is' : 'Two routes are'} missing, so the plan is degenerate.`,
      correct: nilText(want),
      errors: uniqueBy([
        err(nilText(m + 3 - 1 - real), 'Left the dummy column out.', 'The dummy is a column like the others, and its loads are used cells.', m + 2 - real !== want && m + 2 - real >= 0 ? true : undefined),
        err(nilText(m + 4 - have), 'Asked for as many routes as rows and columns.', `One less is enough: ${need}.`, !(m + 2 - real !== want && m + 2 - real >= 0) ? true : undefined),
        err(nilText(need - real), 'Did not count the loads of the dummy column.', 'Goods that stay behind are a load of the plan.'),
        err(nilText(0), 'Took the plan for complete, as it keeps all totals.', `The totals say nothing about the test. It needs ${need} used cells.`),
        err(nilText(m * 4 - have), 'Put a nil load into every empty cell.', `The test needs ${need} used cells, not all of them.`),
        err(nilText(m), 'Gave each row a nil load.', `Nil loads only make up the number of used cells to ${need}.`),
      ].filter((e) => !e.value.startsWith('-')), nilText(want)),
    };
  })(seeded); },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return nilText(rows.length + 3 - rows.flatMap((r) => r.slice(1)).filter((c) => c !== '—').length);
  },
});
const testWithNil = computedTextTemplate({
  id: 'N05.test-with-a-nil-load',
  conceptId: 'c5',
  difficulty: 'medium',
  build: again(400, (rng) => {
    const w = pickWorld(rng);
    const p = drawProblem(rng, 3, 3, { least: 15, most: 60, low: 4, high: 24 });
    if (!p) return null;
    const s = leastCost(p);
    if (used(s.loads).length !== 4) return null;
    const { loads, put } = tieUp(p, s.loads);
    const m = potentials(p, loads);
    const nil = at(put, 0);
    if (!m) return null;
    // Only routes whose test needs the nil load.
    const cells = emptyCells(loads).filter((e) => (shift(loads, e)?.path ?? []).some((y) => sameCell(y, nil)));
    if (cells.length === 0) return null;
    const cell = rng.pick(cells);
    const [r, c] = cell;
    const [u, v, k] = [at(m.u, r), at(m.v, c), kAt(p, cell)];
    const x = k - u - v;
    if (u === 0 || x === 0) return null;
    return {
      text: `${intro(w, p)} The second table shows a plan. It had one route too few, so ${routeText(nil)} has a nil load.\n\nIn the test, what does route ${routeText(cell)} show for freight − u − v?`,
      tables: [freightTable(p), planTable(loads)],
      conventions: ['The row figure of A is nil. A route with a nil load counts as used.'],
      hints: [`On ${routeText(nil)}, u + v must equal the freight, as on every used route.`],
      working: [
        { title: 'Row figures', text: m.u.map((y, i) => `${at(ROWS, i)} ${sg(y)}`).join(', ') },
        { title: 'Column figures', text: m.v.map((y, i) => `${at(COLS, i)} ${sg(y)}`).join(', ') },
        { title: routeText(cell), text: `${k} − ${minus(u)} − ${minus(v)} = ${sg(x)}` },
      ],
      explanation: `Without the nil load on ${routeText(nil)}, some figures could not be found. With it the route shows ${sg(x)}${x < 0 ? ', so the plan can still be improved' : ''}.`,
      correct: sg(x),
      errors: uniqueBy([
        err(sg(k + u - v), 'Got the sign of the row figure wrong.', `The row figure of ${at(ROWS, r)} is ${sg(u)}. It is taken off.`, true),
        err(sg(u + v), 'Stopped at u + v.', 'The sum still has to be taken from the freight.'),
        err(sg(-x), 'Took the freight from u + v.', 'The index is freight − u − v. Below nil means a saving.'),
        err(sg(k - v), 'Left out the row figure.', 'Both figures are taken off.'),
        err(sg(k - u), 'Left out the column figure.', 'Both figures are taken off.'),
      ], sg(x)),
    };
  }),
  check(q) {
    const cell = readRoute(/does route (\S+) show/.exec(q.prompt.text)?.[1]);
    return sg(loadAt(chances(readFreight(q), readPlan(q)) as Loads, cell));
  },
});

// ---------------------------------------------------------------- c6: several best plans

/** A best plan with just one empty route at nil, and the second plan that uses it. */
function drawTwin(rng: Rng, tries = 500) {
  for (let i = 0; i < tries; i++) {
    const p = drawProblem(rng, 3, 3, { low: 4, high: 16 });
    const plans = p && improveAll(p, leastCost(p).loads);
    if (!p || !plans) continue;
    const loads = at(plans, plans.length - 1);
    const test = chances(p, loads);
    if (!test || used(loads).length !== 5 || loads.flat().includes(0)) continue;
    const nil = emptyCells(loads).filter((e) => loadAt(test, e) === 0);
    if (nil.length !== 1) continue;
    const cell = at(nil, 0);
    const move = shift(loads, cell);
    if (!move || move.moved < 15 || used(move.loads).length !== 5 || move.loads.flat().includes(0)) continue;
    return { p, loads, cell, move };
  }
  return null;
}
const secondPlan = figureTemplate({
  id: 'N05.load-in-the-second-best-plan',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const w = pickWorld(rng);
    const d = drawTwin(rng);
    if (!d) return null;
    const { p, loads, cell, move } = d;
    const options = move.path.slice(1).filter((c) => loadAt(move.loads, c) > 0);
    const target = rng.pick(options);
    const i = move.path.findIndex((c) => sameCell(c, target));
    const up = i % 2 === 0;
    const [old, now, q] = [loadAt(loads, target), loadAt(move.loads, target), move.moved];
    const falls = move.path.filter((_, k) => k % 2 === 1).map((c) => loadAt(loads, c));
    const big = Math.max(...falls);
    return {
      text: `${intro(w, p)} The second table shows a best plan. Its test gives nil for route ${routeText(cell)}, and more than nil for the other empty routes. So there is a second best plan. It uses ${routeText(cell)}, with as many ${w.goods} as the loop allows.\n\nHow many ${w.goods} go over route ${routeText(target)} in this second plan?`,
      tables: [freightTable(p), planTable(loads)],
      hints: [`Draw the loop of ${routeText(cell)}. The costs are not needed.`],
      working: [
        { title: 'Loop', text: pathLine(move.path) },
        { title: 'Quantity moved', text: `lowest of ${falls.map(count).join(' and ')}: ${count(q)}` },
        { title: routeText(target), text: `${count(old)} ${up ? '+' : '−'} ${count(q)} = ${count(now)}` },
      ],
      explanation: `${count(now)}. The second plan costs just as much, as each unit moved round this loop changes the cost by nil.`,
      answer: now,
      errors: [
        err(up ? old - q : old + q, 'Moved the load the wrong way.', `On the loop, ${routeText(target)} has the sign ${up ? '+' : '−'}.`, old - q > 0 || !up ? true : undefined),
        err(old, 'Left the load as it was.', `${routeText(target)} is a corner of the loop, so its load changes.`, up && old - q <= 0 ? true : undefined),
        err(q, 'Gave the quantity that is moved.', 'It has to be added to the old load or taken off.'),
        err(up ? old + big : Math.abs(old - big), 'Moved the larger of the loads that fall.', 'The smaller one would go below nil.'),
        err(old + 2 * q, 'Moved the quantity twice.', 'Each corner changes once.'),
        err((old + now) / 2, 'Took the middle of the two plans.', 'That would be a mix of both plans.'),
      ],
    };
  },
  check(q) {
    const x = readPlan(q);
    const move = shift(x, readRoute(/nil for route (\S+),/.exec(q.prompt.text)?.[1]));
    return loadAt(move?.loads ?? [], readRoute(/go over route (\S+) in this second/.exec(q.prompt.text)?.[1]));
  },
});
const mix = figureTemplate({
  id: 'N05.mix-of-two-best-plans',
  conceptId: 'c6',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const w = pickWorld(rng);
    const d = drawTwin(rng);
    if (!d) return null;
    const { loads, cell, move } = d;
    const n = rng.step(5, move.moved - 5, 5);
    const target = rng.pick(move.path.slice(1));
    const up = move.path.findIndex((c) => sameCell(c, target)) % 2 === 0;
    const [one, two] = [loadAt(loads, target), loadAt(move.loads, target)];
    const now = up ? one + n : one - n;
    const rest = move.moved - n;
    if (n === rest) return null;
    return {
      text: `${w.firm} has found two plans with the same lowest cost. The table shows only the routes in which they differ. The new carrier on route ${routeText(cell)} can take just ${count(n)} ${w.goods}. The firm wants a plan with ${count(n)} on this route, at the same lowest cost.\n\nHow many ${w.goods} go over route ${routeText(target)} then?`,
      tables: [table(['Route', 'First plan', 'Second plan'], move.path.map((c) => [routeText(c), count(loadAt(loads, c)), count(loadAt(move.loads, c))]), `Loads (${w.goods})`)],
      hints: ['Between the two plans, every load changes by the same quantity.', `Start from the first plan and move ${count(n)}.`],
      working: [
        { title: 'Change between the plans', text: `each load changes by ${count(move.moved)}, and ${routeText(target)} ${up ? 'rises' : 'falls'}` },
        { title: `With ${count(n)} on ${routeText(cell)}`, text: `${count(one)} ${up ? '+' : '−'} ${count(n)} = ${count(now)}` },
      ],
      explanation: `${count(now)}. Any mix of two best plans is a best plan too, as long as the totals of rows and columns are kept.`,
      answer: now,
      errors: [
        rng.bool() ? err(up ? two + n : Math.abs(two - n), 'Started from the second plan.', `The second plan already has ${count(move.moved)} on ${routeText(cell)}.`, true) : err(up ? one - n : one + n, 'Moved the load the wrong way.', `From the first plan to the second, ${routeText(target)} ${up ? 'rises' : 'falls'}.`, true),
        err(two, 'Took the second plan as it is.', `It sends ${count(move.moved)} over ${routeText(cell)}, more than the carrier takes.`),
        err(one, 'Took the first plan as it is.', `It sends nothing over ${routeText(cell)}.`),
        err((one + two) / 2, 'Took the middle of the two plans.', `The middle would put ${count(move.moved / 2)} on ${routeText(cell)}.`),
        err(up ? one + rest : one - rest, 'Moved the rest and not the quantity itself.', `${count(n)} have to move, not ${count(rest)}.`),
      ],
    };
  },
  check(q) {
    const t = readRoute(/go over route (\S+) then/.exec(q.prompt.text)?.[1]);
    const n = grab(q, /plan with ([\d,]+) on this route/);
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const row = rows.find((r) => r[0] === routeText(t)) ?? [];
    const all = readNumber(rows[0]?.[2]);
    return readNumber(row[1]) + ((readNumber(row[2]) - readNumber(row[1])) * n) / all;
  },
});

// ---------------------------------------------------------------- c7: making, freight and overtime

const hoursTable = (normal: readonly number[], extra: readonly number[]) => table(['Plant', 'Normal time', 'Overtime'], normal.map((x, i) => [at(ROWS, i), count(x), count(at(extra, i))]), 'Units that can be made in a month');
const overtimeDummy = figureTemplate({
  id: 'N05.dummy-with-overtime',
  conceptId: 'c7',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const g = pickMaker(rng);
    const normal = [0, 1, 2].map(() => rng.step(200, 600, 20));
    const extra = [0, 1, 2].map(() => rng.step(40, 160, 20));
    const [n, e] = [sum(normal), sum(extra)];
    const demand = n + rng.step(20, e - 20, 20);
    const gap = n + e - demand;
    return {
      text: `${g.firm} makes ${g.goods} in three plants. The depots want ${count(demand)} ${g.goods} this month. The table for the cheapest plan gets a row for the normal time and a row for the overtime of each plant.\n\nHow large is the demand of the dummy column?`,
      tables: [hoursTable(normal, extra)],
      hints: ['Every row with goods counts as supply, the overtime rows too.'],
      working: [
        { title: 'Supply of all six rows', text: `${count(n)} + ${count(e)} = ${count(n + e)}` },
        { title: 'Less demand', text: `${count(n + e)} − ${count(demand)} = ${count(gap)}` },
      ],
      explanation: `The dummy takes ${count(gap)}. This is output that is never made. The solution tells in which plants, and it need not be overtime only.`,
      answer: gap,
      errors: [
        err(demand - n, 'Left the overtime rows out.', 'This is how much overtime is needed at least. The dummy takes what is not needed.', true),
        err(e, 'Took all overtime.', 'Some overtime is needed, as normal time does not cover the demand.'),
        err(n + e, 'Gave the whole supply.', 'The depots take most of it. The dummy takes the rest.'),
        err(gap + at(extra, 0), 'Counted the overtime of plant A twice.', 'Each row counts once.'),
        err(Math.abs(gap - at(extra, 2)), 'Left out the overtime of plant C.', 'All six rows count.'),
      ],
    };
  },
  check: (q) => sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => readNumber(r[1]) + readNumber(r[2]))) - grab(q, /want ([\d,]+)/),
});
const overtimeCell = figureTemplate({
  id: 'N05.cost-in-an-overtime-row',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const g = pickMaker(rng);
    const [stuff, wage, other] = [rng.step(80, 180, 5), rng.step(40, 90, 10), rng.step(10, 40, 5)];
    const pct = rng.pick([25, 50, 100]);
    const freight = rng.int(12, 38);
    const more = (wage * pct) / 100;
    if (!Number.isInteger(more) || more === freight) return null;
    const make = stuff + wage + other;
    return {
      text: `Plant B of ${g.firm} makes a ${g.one} with material of ${rupees(stuff)}, wages of ${rupees(wage)} and other variable cost of ${rupees(other)}. In overtime, wages are ${pct}% higher. The freight from plant B to depot Q is ${rupees(freight)}. Fixed cost does not change.\n\nWhich cost for one ${g.one} belongs into the cell “plant B, overtime – depot Q”?`,
      hints: ['What does this choice cost the firm for one more unit, from the material to the depot?'],
      working: [
        { title: 'Wages in overtime', text: `${wage} + ${pct}% = ${rupees(wage + more)}` },
        { title: 'Making in overtime', text: `${stuff} + ${wage + more} + ${other} = ${rupees(make + more)}` },
        { title: 'With freight', text: `${make + more} + ${freight} = ${rupees(make + more + freight)}` },
      ],
      explanation: `${rupees(make + more + freight)}. If making costs differ between the rows, freight alone cannot find the cheapest plan.`,
      answer: make + more + freight,
      errors: [
        err(make + freight, 'Used the wages of normal time.', `Overtime costs ${rupees(more)} more for one ${g.one}.`, true),
        err(make + more, 'Left out the freight.', 'The cell stands for making and sending.'),
        err(((stuff + wage + other) * (100 + pct)) / 100 + freight, 'Raised all making costs.', 'Only the wages are higher in overtime.'),
        err(more + freight, 'Counted only the extra wages and the freight.', 'The other rows hold full making costs, so this one must hold them too.'),
        err(((make + freight) * (100 + pct)) / 100, 'Raised the freight too.', 'Only the wages are higher in overtime.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const g = (re: RegExp) => Number((re.exec(t)?.[1] ?? 'NaN').replace(/,/g, ''));
    return g(/material of ₹ ([\d,]+)/) + (g(/wages of ₹ ([\d,]+)/) * (100 + g(/wages are (\d+)%/))) / 100 + g(/variable cost of ₹ ([\d,]+)/) + g(/depot Q is ₹ ([\d,]+)/);
  },
});
const OT_ROWS = ['A normal', 'A overtime', 'B normal', 'B overtime'];
const planOvertime = figureTemplate({
  id: 'N05.lowest-cost-with-overtime',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build: again(400, (rng) => {
    const g = pickMaker(rng);
    const make = [rng.int(60, 90), rng.int(60, 90)];
    const more = [rng.int(6, 20), rng.int(6, 20)];
    const freight = [0, 1].map(() => [0, 1, 2].map(() => rng.int(4, 24)));
    const normal = [rng.step(60, 140, 10), rng.step(60, 140, 10)];
    const extra = [rng.step(20, 50, 10), rng.step(20, 50, 10)];
    const total = sum(normal) + rng.step(10, sum(extra) - 10, 10);
    const [d1, d2] = [rng.step(40, 110, 10), rng.step(40, 110, 10)];
    const d3 = total - d1 - d2;
    if (d3 < 40 || d3 > 120) return null;
    const p: Freight = {
      cost: [0, 0, 1, 1].map((i, k) => at(freight, i).map((f) => f + at(make, i) + (k % 2 === 1 ? at(more, i) : 0))),
      supply: [at(normal, 0), at(extra, 0), at(normal, 1), at(extra, 1)],
      demand: [d1, d2, d3],
    };
    const q = fill(p);
    const b = solve(q);
    if (!b) return null;
    const ot = sum([1, 3].map((i) => at(more, (i - 1) / 2) * sum(at(b.loads, i).slice(0, 3).map((x) => x ?? 0))));
    if (ot === 0) return null;
    const spare = sum(b.loads.map((r, i) => (r[3] ?? 0) * (i % 2 === 1 ? at(more, (i - 1) / 2) : 0)));
    return {
      text: `${g.firm} makes ${g.goods} in the plants A and B, in normal time and in overtime, for the depots P, Q and R. The table shows the cost of making and sending one ${g.one}, and the units of a month. Units that are not made cost nothing.\n\nWhat is the lowest cost of filling all orders?`,
      tables: [caseTable('Making and freight for one unit (₹)', 'Made in', OT_ROWS, COLS, p, 'Can make')],
      hints: ['Treat the overtime of a plant as a source of its own.', 'The rows can make more than is wanted. Add a dummy column with zeros.'],
      working: [
        { title: 'Dummy column', text: `${count(sum(p.supply))} − ${count(total)} = ${count(sum(p.supply) - total)}` },
        { title: 'Best plan', text: loadsLine(b.loads, OT_ROWS, colsOf(3)) },
        { title: 'Cost', text: `${worth(b.loads, q.cost)} = ${rupees(b.cost)}` },
      ],
      explanation: `The lowest cost is ${rupees(b.cost)}. Every plan needs at least ${count(total - sum(normal))} ${g.goods} from overtime.`,
      answer: b.cost,
      errors: [
        err(b.cost - ot, 'Charged the overtime at the normal cost.', 'The rows for overtime have higher costs.', true),
        err(hasty(p), 'Loaded the cheapest open cell each time and did no test.', 'A first plan is not always the best.'),
        err(inTurn(p, ([a]) => a % 2 === 0), 'Loaded the cheapest cells of normal time first, then those of overtime, and did no test.', 'Overtime in one plant can be cheaper than a long way from the other. Only the test shows the best plan.'),
        err(b.cost + spare, 'Paid for overtime that is not worked.', 'Units in the dummy column are not made.'),
        err(b.cost + sum([1, 3].map((i) => at(more, (i - 1) / 2) * at(p.supply, i))), 'Added the extra cost of all overtime again.', 'The cells of the overtime rows already hold it.'),
        err(sum(p.demand.map((x, j) => x * Math.min(...p.cost.map((r) => at(r, j))))), 'Took the lowest cost of each column for its whole demand.', 'A source cannot make more than it can.'),
      ],
    };
  }),
  check: (q) => solve(fill(readCase(q)))?.cost ?? NaN,
});

// ---------------------------------------------------------------- c8: planning over several months

const MONTHS = ['April', 'May', 'June', 'July'];
const earlyCost = figureTemplate({
  id: 'N05.cost-of-making-early',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const g = pickMaker(rng);
    const cost = MONTHS.map((_, i) => 150 + i * rng.int(4, 14) + rng.int(0, 20));
    const [hold, more] = [rng.int(3, 9), rng.step(12, 40, 4)];
    const i = rng.int(0, 1);
    const j = rng.int(i + 2, 3);
    const over = rng.bool();
    const own = at(cost, i) + (over ? more : 0);
    const right = own + hold * (j - i);
    return {
      text: `${g.firm} plans its output of ${g.goods} from April to July. Making one ${g.one} costs ${MONTHS.map((m, k) => `${rupees(at(cost, k))} in ${m}`).join(', ')}. In overtime it costs ${rupees(more)} more. A ${g.one} that is not sold in the month in which it is made costs ${rupees(hold)} for storage for each month until it is sold.\n\nWhich cost stands in the cell “made in ${at(MONTHS, i)} ${over ? 'in overtime' : 'in normal time'}, sold in ${at(MONTHS, j)}”?`,
      hints: ['When is it made, and how many months does it wait?'],
      working: [
        { title: 'Making', text: over ? `${at(cost, i)} + ${more} = ${rupees(own)}` : rupees(own) },
        { title: 'Storage', text: `${j - i} × ${hold} = ${rupees(hold * (j - i))}` },
        { title: 'Together', text: rupees(right) },
      ],
      explanation: `${rupees(right)}. The row gives the month of making and its cost. The way from row to column takes time, and storage is the freight of this way.`,
      answer: right,
      errors: [
        rng.bool() ? err(own + hold * (j - i + 1), 'Counted the month of making too.', `From ${at(MONTHS, i)} to ${at(MONTHS, j)} the goods wait ${j - i} months.`, true) : err(own + hold, 'Charged storage for one month only.', `The goods wait ${j - i} months.`, true),
        err(own, 'Left out the storage.', `The goods wait ${j - i} months.`),
        err(at(cost, j) + (over ? more : 0) + hold * (j - i), `Used the cost of making in ${at(MONTHS, j)}.`, 'The month of making decides the cost.'),
        err(over ? right - more : right + more, over ? 'Left out the extra cost of overtime.' : 'Charged the extra cost of overtime.', over ? 'The row is for overtime.' : 'The row is for normal time.'),
        err(own + hold * (j - i + 1), 'Counted the month of making too.', `From ${at(MONTHS, i)} to ${at(MONTHS, j)} the goods wait ${j - i} months.`),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const m = /made in (\S+) in (normal time|overtime), sold in (\S+)”/.exec(t);
    const n = (re: RegExp) => Number(re.exec(t)?.[1]);
    const wait = MONTHS.indexOf(m?.[3] ?? '') - MONTHS.indexOf(m?.[1] ?? '');
    return n(new RegExp(`₹ (\\d+) in ${m?.[1]}`)) + (m?.[2] === 'overtime' ? n(/costs ₹ (\d+) more/) : 0) + wait * n(/costs ₹ (\d+) for storage/);
  },
});
const monthRows = (ps: readonly Period[]) => ps.map((x, i) => [at(MONTHS, i), count(x.want), count(x.normal), String(x.cost)]);
const readMonths = (q: Parameters<typeof readFreight>[0]): Period[] => (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ want: readNumber(r[1]), normal: readNumber(r[2]), cost: readNumber(r[3]), extra: 0, extraCost: 0 }));
const stockPlan = figureTemplate({
  id: 'N05.lowest-cost-over-three-months',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build: again(500, (rng) => {
    const g = pickMaker(rng);
    const base = rng.int(60, 90);
    const ps: Period[] = [0, 1, 2].map((i) => ({ want: rng.step(40, 160, 10), normal: rng.step(80, 130, 10), cost: base + (i === 0 ? 0 : rng.int(-4, 14)), extra: 0, extraCost: 0 }));
    const hold = rng.int(2, 6);
    const { p } = overPeriods(ps, hold);
    if (sum(p.supply) <= sum(p.demand)) return null;
    const b = solve(fill(p));
    // With a second best plan, the sum for storage would not be certain.
    if (!b || !onlyBest(fill(p), b.loads)) return null;
    const late = b.loads.flatMap((r, i) => r.slice(0, 3).map((x, j) => ({ x: x ?? 0, wait: j - i }))).filter((l) => l.x > 0 && l.wait > 0);
    const store = sum(late.map((l) => l.x * l.wait * hold));
    if (store === 0) return null;
    // As late as possible: each month makes what it can for itself, and only the shortage is made earlier.
    const spare = ps.map((x) => x.normal);
    let lazy = 0;
    for (let j = 2; j >= 0; j--) { let need = at(ps, j).want; for (let i = j; i >= 0 && need > 0; i--) { const v = Math.min(need, at(spare, i)); spare[i] = at(spare, i) - v; need -= v; lazy += v * (at(ps, i).cost + hold * (j - i)); } }
    const once = sum(late.map((l) => l.x * hold));
    const late1 = lazy > b.cost && rng.int(0, 3) > 0;
    const free = sum(ps.map((x, j) => x.want * Math.min(...p.cost.map((r) => at(r, j)))));
    const waits = [1, 2].map((k) => ({ k, x: sum(late.filter((l) => l.wait === k).map((l) => l.x)) })).filter((l) => l.x > 0).map((l) => `${count(l.x)} ${g.goods} wait for ${l.k === 1 ? 'one month' : 'two months'}`).join(', and ');
    return {
      text: `${g.firm} plans its output of ${g.goods} for three months. The table shows the orders, the most that can be made, and the cost of making one ${g.one}. A ${g.one} made for a later month costs ${rupees(hold)} for storage for each month that it waits. No order may be late, and there is no stock at the start or at the end. Capacity that is not used costs nothing.\n\nWhat is the lowest cost of making and storage?`,
      tables: [table(['Month', 'Orders', 'Can make', 'Cost of one (₹)'], monthRows(ps), 'Plan for three months')],
      hints: ['The months of making are the sources, the months of sale the places. Which cells are barred?', 'Compare making early and storing with making later at another cost.'],
      working: [
        { title: 'Cost table', text: p.cost.map((r, i) => `${at(MONTHS, i)}: ${r.map((k) => (k >= M ? 'barred' : k)).join(', ')}`).join('; ') },
        { title: 'Best plan', text: b.loads.flatMap((r, i) => r.slice(0, 3).flatMap((x, j) => (x ? [`made in ${at(MONTHS, i)} for ${at(MONTHS, j)} ${count(x)}`] : []))).join(', ') },
        { title: 'Cost', text: `${worth(b.loads, p.cost.map((r) => [...r, 0]))} = ${rupees(b.cost)}` },
      ],
      explanation: `The lowest cost is ${rupees(b.cost)}. It holds ${rupees(store)} for storage: ${waits}.`,
      answer: b.cost,
      errors: [
        ...(late1 ? [err(lazy, 'Made every order as late as possible.', 'If making gets dearer later, early making with storage can be cheaper.', true)] : [err(b.cost - store, 'Left out the storage.', `Some ${g.goods} are made before the month in which they are sold.`, true)]),
        ...rng.shuffle([
        ...(late1 ? [err(b.cost - store, 'Left out the storage.', `Some ${g.goods} are made before the month in which they are sold.`)] : []),
        err(free, 'Gave each month its cheapest way for all its orders.', 'Each month of making has a limit.'),
        ...(late1 ? [] : [err(lazy, 'Made every order as late as possible.', 'If making gets dearer later, early making with storage can be cheaper.')]),
        err(b.cost - store + once, 'Charged storage for one month only.', 'Storage is paid for each month that the goods wait.'),
        err(sum(ps.map((x) => x.want * x.cost)), 'Charged each month’s orders at the cost of that month.', 'In one month or more, the plant cannot make all orders of the month.'),
        err(b.cost + store, 'Charged storage twice.', 'The cost table already holds it.'),
        err(b.cost + hold * sum(ps.map((x) => x.want)), 'Charged storage on all goods.', 'Goods that are sold in the month of making do not wait.'),
        ]),
      ],
    };
  }),
  check: (q) => solve(fill(overPeriods(readMonths(q), Number(/costs ₹ (\d+) for storage/.exec(q.prompt.text)?.[1])).p))?.cost ?? NaN,
});
export const figureTemplates: Template[] = [
  dummyFigures, overtimeDummy, overtimeCell, earlyCost, mix, dummyProfit, nilNeeded, testWithNil, secondPlan,
  whoIsShort, costWhenShort, priority, banPrice, profitIdle, money, planOvertime, stockPlan,
].map((t) => twoMarks(t));
