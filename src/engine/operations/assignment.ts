/**
 * The assignment problem: one job for each worker, at the lowest total. The Hungarian method step by step, and a
 * list of every possible plan as its proof. A pair that is barred has the cost null and stays null in every table.
 */
export type Costs = readonly (readonly (number | null)[])[];
export type Table = (number | null)[][];
/** plan[r] is the job of worker r. */
export type Plan = number[];
export interface Lines {
  rows: number[];
  cols: number[];
}

const get = <T,>(xs: readonly T[], i: number): T => {
  if (i < 0 || i >= xs.length) throw new Error(`No item ${i} in a list of ${xs.length}`);
  return xs[i] as T;
};
const least = (xs: readonly (number | null)[]): number => Math.min(...xs.filter((x): x is number => x !== null));
const column = (t: Costs, c: number) => t.map((r) => get(r, c));

/** The lowest figure of each row, and the table after it is taken off. */
export function reduceRows(t: Costs): { table: Table; off: number[] } {
  const off = t.map(least);
  return { off, table: t.map((r, i) => r.map((x) => (x === null ? null : x - get(off, i)))) };
}
export function reduceCols(t: Costs): { table: Table; off: number[] } {
  const off = get(t, 0).map((_, c) => least(column(t, c)));
  return { off, table: t.map((r) => r.map((x, c) => (x === null ? null : x - get(off, c)))) };
}

/** As many zeros as possible, no two in one line: match[r] is a column or −1. */
export function matchZeros(t: Costs): number[] {
  const owner = get(t, 0).map(() => -1);
  const place = (r: number, seen: Set<number>): boolean =>
    get(t, r).some((x, c) => {
      if (x !== 0 || seen.has(c)) return false;
      seen.add(c);
      if (get(owner, c) >= 0 && !place(get(owner, c), seen)) return false;
      owner[c] = r;
      return true;
    });
  t.forEach((_, r) => place(r, new Set()));
  return t.map((_, r) => owner.indexOf(r));
}

/** The fewest lines through rows and columns that cover all zeros. */
export function cover(t: Costs): Lines {
  const match = matchZeros(t);
  const rows = new Set(match.flatMap((c, r) => (c < 0 ? [r] : [])));
  const cols = new Set<number>();
  for (let grown = true; grown; ) {
    grown = false;
    for (const r of [...rows]) {
      get(t, r).forEach((x, c) => {
        if (x !== 0 || cols.has(c)) return;
        cols.add(c);
        rows.add(match.indexOf(c));
        grown = true;
      });
    }
  }
  return { rows: t.map((_, r) => r).filter((r) => !rows.has(r)), cols: [...cols].sort((a, b) => a - b) };
}

/** The lowest figure without a line comes off all figures without a line and is added where two lines cross. */
export function improve(t: Costs, { rows, cols }: Lines): { table: Table; by: number } {
  const by = least(t.flatMap((r, i) => r.filter((_, c) => !rows.includes(i) && !cols.includes(c))));
  return {
    by,
    table: t.map((r, i) => r.map((x, c) => (x === null ? null : rows.includes(i) && cols.includes(c) ? x + by : !rows.includes(i) && !cols.includes(c) ? x - by : x))),
  };
}

export interface Solution {
  rows: { table: Table; off: number[] };
  cols: { table: Table; off: number[] };
  /** The tables that were covered, the last of which needs as many lines as it has rows. */
  covered: { table: Table; lines: Lines }[];
  plan: Plan;
}
export function hungarian(t: Costs): Solution {
  const rows = reduceRows(t);
  const cols = reduceCols(rows.table);
  const covered: Solution['covered'] = [];
  for (let table = cols.table, k = 0; k < 50; k++) {
    const lines = cover(table);
    covered.push({ table, lines });
    if (lines.rows.length + lines.cols.length === t.length) return { rows, cols, covered, plan: matchZeros(table) };
    table = improve(table, lines).table;
  }
  throw new Error('No full plan: too many barred pairs');
}

/** Lines with costs of nil are added until the table is square. */
export function square(t: Costs): Table {
  const n = Math.max(t.length, get(t, 0).length);
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (r < t.length && c < get(t, 0).length ? get(get(t, r), c) : 0)));
}
export const totalOf = (t: Costs, plan: Plan): number => plan.reduce((s, c, r) => s + (get(get(t, r), c) ?? Infinity), 0);

export function allPlans(n: number): Plan[] {
  if (n === 0) return [[]];
  return allPlans(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]));
}
/** The closed rounds of a plan of next towns: A–C, B–D, C–A, D–B falls into [0, 2] and [1, 3]. */
export function roundsOf(plan: Plan): number[][] {
  const seen = new Set<number>();
  return plan.flatMap((_, start) => {
    const round: number[] = [];
    for (let x = start; !seen.has(x); x = get(plan, x)) {
      seen.add(x);
      round.push(x);
    }
    return round.length > 0 ? [round] : [];
  });
}
/** Every order in which a round trip can go from town 0 through all others, with its length. The way home is included. */
export function allRounds(t: Costs): { order: number[]; total: number }[] {
  return allPlans(t.length - 1).map((p) => {
    const order = [0, ...p.map((x) => x + 1)];
    return { order, total: order.reduce((s, x, i) => s + (get(get(t, x), get(order, (i + 1) % order.length)) ?? Infinity), 0) };
  });
}
/** Every plan is tried: the lowest total and all plans that reach it. */
export function best(t: Costs): { total: number; plans: Plan[] } {
  const all = allPlans(t.length).map((plan) => ({ plan, total: totalOf(t, plan) }));
  const total = Math.min(...all.map((x) => x.total));
  return { total, plans: all.filter((x) => x.total === total).map((x) => x.plan) };
}
