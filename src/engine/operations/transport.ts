/**
 * The transportation problem: three ways to a first plan, the test by row and column figures (MODI), and
 * improvement round a loop. A plan holds a load for each used route and null for each empty one.
 */
export interface Freight {
  /** Cost of a unit from each source (row) to each place (column). */
  cost: readonly (readonly number[])[];
  supply: readonly number[];
  demand: readonly number[];
}
export type Loads = (number | null)[][];
export type Cell = readonly [row: number, col: number];

const get = <V>(xs: readonly V[], i: number): V => xs[i] as V;
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const costAt = (p: Freight, [r, c]: Cell) => get(get(p.cost, r), c);
const blank = (p: Freight): Loads => p.supply.map(() => p.demand.map(() => null));

/** Fill cells one after the other in the order `next` gives, each with as much as its row and column allow. */
function fill(p: Freight, next: (rows: number[], cols: number[]) => Cell): { loads: Loads; order: Cell[]; even: boolean } {
  const loads = blank(p);
  const [s, d] = [[...p.supply], [...p.demand]];
  let rows = s.map((_, i) => i);
  let cols = d.map((_, i) => i);
  const order: Cell[] = [];
  let even = false;
  while (rows.length > 0 && cols.length > 0) {
    const [r, c] = next(rows, cols);
    const load = Math.min(get(s, r), get(d, c));
    (loads[r] as (number | null)[])[c] = load;
    s[r] = get(s, r) - load;
    d[c] = get(d, c) - load;
    order.push([r, c]);
    const [rowDone, colDone] = [s[r] === 0, d[c] === 0];
    if (rowDone && colDone && rows.length + cols.length > 2) even = true;
    if (rowDone) rows = rows.filter((i) => i !== r);
    if (colDone) cols = cols.filter((j) => j !== c);
  }
  return { loads, order, even };
}

export interface Start {
  loads: Loads;
  /** The routes in the order in which they were loaded. */
  order: Cell[];
  /** Two choices were equally good somewhere, so another plan could have come out. */
  tie: boolean;
  /** A row and a column ran out together, so fewer than m + n − 1 routes are used. */
  degenerate: boolean;
}
export function northWest(p: Freight): Start {
  const f = fill(p, (rows, cols) => [get(rows, 0), get(cols, 0)]);
  return { loads: f.loads, order: f.order, tie: false, degenerate: f.even };
}
export function leastCost(p: Freight): Start {
  let tie = false;
  const f = fill(p, (rows, cols) => {
    const open = rows.flatMap((r) => cols.map((c): Cell => [r, c]));
    const low = Math.min(...open.map((x) => costAt(p, x)));
    const best = open.filter((x) => costAt(p, x) === low);
    if (best.length > 1) tie = true;
    return get(best, 0);
  });
  return { loads: f.loads, order: f.order, tie, degenerate: f.even };
}

export interface VogelStep {
  rows: { line: number; penalty: number }[];
  cols: { line: number; penalty: number }[];
  /** The line with the highest penalty; null once a single row or column is left and the rest is settled. */
  pick: { side: 'row' | 'col'; line: number; penalty: number } | null;
  cell: Cell;
}
/** Vogel's method. The difference is taken between the two lowest costs of a line that are still open. */
export function vogel(p: Freight): Start & { steps: VogelStep[] } {
  let tie = false;
  const steps: VogelStep[] = [];
  const gap = (costs: number[]) => {
    const s = [...costs].sort((a, b) => a - b);
    return get(s, 1) - get(s, 0);
  };
  const f = fill(p, (rows, cols) => {
    const open = rows.flatMap((r) => cols.map((c): Cell => [r, c]));
    if (rows.length === 1 || cols.length === 1) {
      const cell = get([...open].sort((a, b) => costAt(p, a) - costAt(p, b)), 0);
      steps.push({ rows: [], cols: [], pick: null, cell });
      return cell;
    }
    const rs = rows.map((line) => ({ line, penalty: gap(cols.map((c) => costAt(p, [line, c]))) }));
    const cs = cols.map((line) => ({ line, penalty: gap(rows.map((r) => costAt(p, [r, line]))) }));
    const all = [...rs.map((x) => ({ side: 'row' as const, ...x })), ...cs.map((x) => ({ side: 'col' as const, ...x }))];
    const top = Math.max(...all.map((x) => x.penalty));
    const best = all.filter((x) => x.penalty === top);
    const pick = get(best, 0);
    const line = open.filter(([r, c]) => (pick.side === 'row' ? r : c) === pick.line);
    const low = Math.min(...line.map((x) => costAt(p, x)));
    const cells = line.filter((x) => costAt(p, x) === low);
    if (best.length > 1 || cells.length > 1) tie = true;
    steps.push({ rows: rs, cols: cs, pick, cell: get(cells, 0) });
    return get(cells, 0);
  });
  return { loads: f.loads, order: f.order, tie, degenerate: f.even, steps };
}

export const used = (loads: Loads): Cell[] => loads.flatMap((row, r) => row.flatMap((x, c): Cell[] => (x === null ? [] : [[r, c]])));
export const costOf = (p: Freight, loads: Loads): number => sum(used(loads).map((x) => costAt(p, x) * (get(get(loads, x[0]), x[1]) as number)));
export const balanced = (p: Freight): boolean => sum(p.supply) === sum(p.demand);

/** Row and column figures with u₁ = 0 and u + v = cost on every used route; null when the used routes do not tie all lines together. */
export function potentials(p: Freight, loads: Loads): { u: number[]; v: number[] } | null {
  const u: (number | null)[] = p.supply.map((_, i) => (i === 0 ? 0 : null));
  const v: (number | null)[] = p.demand.map(() => null);
  const cells = used(loads);
  for (let k = 0; k < cells.length + 1; k++) {
    for (const [r, c] of cells) {
      const [a, b] = [get(u, r), get(v, c)];
      if (a !== null && b === null) v[c] = costAt(p, [r, c]) - a;
      if (a === null && b !== null) u[r] = costAt(p, [r, c]) - b;
    }
  }
  return u.some((x) => x === null) || v.some((x) => x === null) ? null : { u: u as number[], v: v as number[] };
}
/** cost − (u + v) for every empty route; null for used ones. Below nil means that the route would save money. */
export function chances(p: Freight, loads: Loads): Loads | null {
  const m = potentials(p, loads);
  if (!m) return null;
  return loads.map((row, r) => row.map((x, c) => (x === null ? costAt(p, [r, c]) - get(m.u, r) - get(m.v, c) : null)));
}

/** The closed path from an empty route over used ones: loads rise at the 1st, 3rd, … corner and fall at the others. */
export function loop(loads: Loads, from: Cell): Cell[] | null {
  const cells = used(loads);
  const walk = (path: Cell[], alongRow: boolean): Cell[] | null => {
    const last = get(path, path.length - 1);
    if (path.length >= 4 && !alongRow && last[1] === from[1]) return path;
    for (const x of cells) {
      if (path.some((y) => y[0] === x[0] && y[1] === x[1])) continue;
      if (alongRow ? x[0] !== last[0] : x[1] !== last[1]) continue;
      const done = walk([...path, x], !alongRow);
      if (done) return done;
    }
    return null;
  };
  return walk([from], true);
}
/**
 * A plan with too few routes is tied together: a nil load goes on the cheapest empty route that makes no loop with
 * the used ones, again until m + n − 1 routes are in use. `tie`: two such routes were equally cheap.
 */
export function tieUp(p: Freight, loads: Loads): { loads: Loads; put: Cell[]; tie: boolean } {
  const next = loads.map((row) => [...row]);
  const put: Cell[] = [];
  let tie = false;
  while (used(next).length < p.supply.length + p.demand.length - 1) {
    const free = next.flatMap((row, r) => row.flatMap((x, c): Cell[] => (x === null && loop(next, [r, c]) === null ? [[r, c]] : [])));
    const low = Math.min(...free.map((x) => costAt(p, x)));
    const best = free.filter((x) => costAt(p, x) === low);
    if (best.length > 1) tie = true;
    const [r, c] = get(best, 0);
    get(next, r)[c] = 0;
    put.push([r, c]);
  }
  return { loads: next, put, tie };
}
/** Move as much as possible round the loop. */
export function shift(loads: Loads, from: Cell): { loads: Loads; path: Cell[]; moved: number } | null {
  const path = loop(loads, from);
  if (!path) return null;
  const moved = Math.min(...path.filter((_, i) => i % 2 === 1).map(([r, c]) => get(get(loads, r), c) as number));
  const next = loads.map((row) => [...row]);
  let emptied = false;
  path.forEach(([r, c], i) => {
    const row = get(next, r);
    const now = (row[c] ?? 0) + (i % 2 === 0 ? moved : -moved);
    // Only one route leaves the plan, so that m + n − 1 routes stay in use.
    if (now === 0 && !emptied && i % 2 === 1) {
      row[c] = null;
      emptied = true;
    } else row[c] = now;
  });
  return { loads: next, path, moved };
}
/** The empty route that saves most for each unit, or null when the plan is the best. */
export function worstChance(p: Freight, loads: Loads): { cell: Cell; value: number; tie: boolean } | null {
  const ds = chances(p, loads);
  if (!ds) return null;
  const all = ds.flatMap((row, r) => row.flatMap((x, c) => (x !== null && x < 0 ? [{ cell: [r, c] as Cell, value: x }] : [])));
  if (all.length === 0) return null;
  const low = Math.min(...all.map((x) => x.value));
  return { ...(all.find((x) => x.value === low) as { cell: Cell; value: number }), tie: all.filter((x) => x.value === low).length > 1 };
}
/** Improve a plan until no empty route would save money. Every plan on the way is kept. */
export function optimise(p: Freight, start: Loads): Loads[] {
  const out = [start];
  for (let k = 0; k < 50; k++) {
    const now = get(out, out.length - 1);
    if (!potentials(p, now)) throw new Error('transport: the used routes do not tie all lines together');
    const w = worstChance(p, now);
    if (!w) return out;
    out.push((shift(now, w.cell) as { loads: Loads }).loads);
  }
  throw new Error('transport: no end after 50 rounds');
}
/** Add a dummy row or column, at no cost, where supply and demand differ. */
export function level(p: Freight): Freight {
  const gap = sum(p.supply) - sum(p.demand);
  if (gap > 0) return { cost: p.cost.map((r) => [...r, 0]), supply: p.supply, demand: [...p.demand, gap] };
  if (gap < 0) return { cost: [...p.cost, p.demand.map(() => 0)], supply: [...p.supply, -gap], demand: p.demand };
  return p;
}
