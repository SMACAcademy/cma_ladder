/**
 * Transportation at Final level, on top of `transport.ts`: first plans with a stated rule for ties, the best plan
 * from any start, how far a cost can move before the plan changes, and tables with overtime or several months.
 */
import {
  chances, costOf, leastCost, loop, optimise, potentials, tieUp, used,
  type Cell, type Freight, type Loads, type VogelStep,
} from './transport';

const get = <V>(xs: readonly V[], i: number): V => xs[i] as V;
const costAt = (p: Freight, [r, c]: Cell) => get(get(p.cost, r), c);
/** A route that no plan may use: a cost no plan can bear. */
export const M = 10_000;

export interface RuledStart {
  loads: Loads;
  order: Cell[];
  steps: VogelStep[];
  /** The rule had to settle a tie somewhere. */
  settled: boolean;
  /** A tie was left that the rule does not settle. */
  open: boolean;
  /** Fewer than m + n − 1 routes are in use. */
  degenerate: boolean;
}

/** Among equally good routes: the cheapest, and of those the one that can take most. */
function settle(cells: Cell[], p: Freight, room: (x: Cell) => number): { cell: Cell; open: boolean } {
  const low = Math.min(...cells.map((x) => costAt(p, x)));
  const cheap = cells.filter((x) => costAt(p, x) === low);
  const most = Math.max(...cheap.map(room));
  const best = cheap.filter((x) => room(x) === most);
  return { cell: get(best, 0), open: new Set(best.map((x) => x.join())).size > 1 };
}

function run(p: Freight, vogel: boolean): RuledStart {
  const loads: Loads = p.supply.map(() => p.demand.map(() => null));
  const [s, d] = [[...p.supply], [...p.demand]];
  let rows = s.map((_, i) => i);
  let cols = d.map((_, i) => i);
  const [order, steps]: [Cell[], VogelStep[]] = [[], []];
  let [settled, open] = [false, false];
  const room = ([r, c]: Cell) => Math.min(get(s, r), get(d, c));
  const gap = (costs: number[]) => { const x = [...costs].sort((a, b) => a - b); return get(x, 1) - get(x, 0); };
  while (rows.length > 0 && cols.length > 0) {
    const cells = rows.flatMap((r) => cols.map((c): Cell => [r, c]));
    let pool = cells;
    const oneLine = rows.length === 1 || cols.length === 1;
    if (vogel && !oneLine) {
      const rs = rows.map((line) => ({ line, penalty: gap(cols.map((c) => costAt(p, [line, c]))) }));
      const cs = cols.map((line) => ({ line, penalty: gap(rows.map((r) => costAt(p, [r, line]))) }));
      const all = [...rs.map((x) => ({ side: 'row' as const, ...x })), ...cs.map((x) => ({ side: 'col' as const, ...x }))];
      const top = Math.max(...all.map((x) => x.penalty));
      const lines = all.filter((x) => x.penalty === top);
      // From each line with the highest penalty, only its own cheapest routes.
      pool = lines.flatMap((l) => {
        const own = cells.filter(([r, c]) => (l.side === 'row' ? r : c) === l.line);
        const low = Math.min(...own.map((x) => costAt(p, x)));
        return own.filter((x) => costAt(p, x) === low);
      });
      if (new Set(pool.map((x) => x.join())).size > 1) settled = true;
      const { cell, open: left } = settle(pool, p, room);
      if (left) open = true;
      const pick = get(lines.filter((l) => (l.side === 'row' ? cell[0] : cell[1]) === l.line), 0);
      steps.push({ rows: rs, cols: cs, pick, cell });
      pool = [cell];
    }
    const picked = settle(pool, p, room);
    if (!oneLine && !vogel) {
      const low = costAt(p, picked.cell);
      if (pool.filter((x) => costAt(p, x) === low).length > 1) settled = true;
      if (picked.open) open = true;
    }
    if (oneLine) steps.push({ rows: [], cols: [], pick: null, cell: picked.cell });
    const [r, c] = picked.cell;
    const load = room(picked.cell);
    (loads[r] as (number | null)[])[c] = load;
    s[r] = get(s, r) - load;
    d[c] = get(d, c) - load;
    order.push([r, c]);
    if (s[r] === 0) rows = rows.filter((i) => i !== r);
    if (d[c] === 0) cols = cols.filter((j) => j !== c);
  }
  return { loads, order, steps, settled, open, degenerate: used(loads).length < p.supply.length + p.demand.length - 1 };
}
/** Vogel's method. Equal penalties: the line with the cheapest route; then the route that can take most. */
export const vogelByRule = (p: Freight): RuledStart => run(p, true);
/** The least cost method. Equal costs: the route that can take most. */
export const leastCostByRule = (p: Freight): RuledStart => run(p, false);

/** Every plan on the way from a start to the best one; a start with too few routes gets its nil loads first. */
export function improveAll(p: Freight, start: Loads): Loads[] | null {
  try {
    return optimise(p, tieUp(p, start).loads);
  } catch {
    return null;
  }
}
/** A best plan and its cost, from the least cost start. */
export function bestPlan(p: Freight): { loads: Loads; cost: number } | null {
  const plans = improveAll(p, leastCost(p).loads);
  if (!plans) return null;
  const loads = get(plans, plans.length - 1);
  return { loads, cost: costOf(p, loads) };
}
/** The plan has m + n − 1 real loads, and every empty route would add to the cost: no other plan is as cheap. */
export function onlyBest(p: Freight, loads: Loads): boolean {
  const cells = used(loads);
  if (cells.length !== p.supply.length + p.demand.length - 1 || cells.some(([r, c]) => get(get(loads, r), c) === 0)) return false;
  return (chances(p, loads) ?? [[-1]]).flat().every((x) => x === null || x > 0);
}
/** By how much the cost of a used route can rise before another plan becomes cheaper; Infinity when no plan can avoid it. */
export function roomToRise(p: Freight, loads: Loads, cell: Cell): number {
  const test = chances(p, loads);
  if (!test) return NaN;
  const limits = test.flatMap((row, r) => row.flatMap((x, c) => {
    if (x === null) return [];
    const path = loop(loads, [r, c]) ?? [];
    return path.some((y, i) => i % 2 === 1 && y[0] === cell[0] && y[1] === cell[1]) ? [x] : [];
  }));
  return Math.min(...limits);
}
/** What one more unit from this source to this place costs inside the plan: row figure + column figure. */
export function detour(p: Freight, loads: Loads, [r, c]: Cell): number {
  const m = potentials(p, loads);
  return m ? get(m.u, r) + get(m.v, c) : NaN;
}

export interface Period {
  /** Goods wanted in this period. */
  want: number;
  /** Goods that can be made in normal time, and the cost of one. */
  normal: number;
  cost: number;
  /** Goods that can be made in overtime (0 for none), and the cost of one. */
  extra: number;
  extraCost: number;
}
export interface Line {
  period: number;
  overtime: boolean;
}
/** Making in one period for use in the same or a later one: a table with a line for each period and each kind of time. Making for an earlier period is barred. */
export function overPeriods(periods: readonly Period[], hold: number): { p: Freight; lines: Line[] } {
  const lines = periods.flatMap((x, i): Line[] => [{ period: i, overtime: false }, ...(x.extra > 0 ? [{ period: i, overtime: true }] : [])]);
  return {
    lines,
    p: {
      cost: lines.map(({ period, overtime }) => periods.map((_, j) => (j < period ? M : (overtime ? get(periods, period).extraCost : get(periods, period).cost) + hold * (j - period)))),
      supply: lines.map(({ period, overtime }) => (overtime ? get(periods, period).extra : get(periods, period).normal)),
      demand: periods.map((x) => x.want),
    },
  };
}
