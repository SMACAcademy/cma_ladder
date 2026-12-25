/**
 * The lowest cost of a transport problem as a flow, for tests only: goods go one path at a time, each time by the
 * cheapest path that is left. It uses no first plan, no row and column figures and no loops of the engine.
 * With unequal totals it sends as much as possible. A cost of `bar` or more is a route that does not exist.
 */
export function flow(cost: readonly (readonly number[])[], supply: readonly number[], demand: readonly number[], bar = 9_000): { cost: number; sent: number; loads: number[][] } {
  const [m, n] = [supply.length, demand.length];
  const x = cost.map((r) => r.map(() => 0));
  const [s, d] = [[...supply], [...demand]];
  let [total, sent] = [0, 0];
  for (;;) {
    // Bellman–Ford over sources 0 … m−1 and places m … m+n−1.
    const dist = [...s.map((v) => (v > 0 ? 0 : Infinity)), ...d.map(() => Infinity)];
    const from = dist.map(() => -1);
    for (let changed = true; changed; ) {
      changed = false;
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
        const k = cost[i]![j]!;
        if (k < bar && dist[i]! + k < dist[m + j]!) { dist[m + j] = dist[i]! + k; from[m + j] = i; changed = true; }
        if (x[i]![j]! > 0 && dist[m + j]! - k < dist[i]!) { dist[i] = dist[m + j]! - k; from[i] = m + j; changed = true; }
      }
    }
    const ends = d.flatMap((v, j) => (v > 0 && dist[m + j]! < Infinity ? [j] : []));
    if (ends.length === 0) return { cost: total, sent, loads: x };
    const end = ends.reduce((a, b) => (dist[m + b]! < dist[m + a]! ? b : a));
    const path = [m + end];
    while (from[path[0]!]! >= 0) path.unshift(from[path[0]!]!);
    let q = Math.min(s[path[0]!]!, d[end]!);
    for (let k = 1; k < path.length - 1; k += 2) q = Math.min(q, x[path[k + 1]!]![path[k]! - m]!);
    for (let k = 0; k < path.length - 1; k++) {
      const [a, b] = [path[k]!, path[k + 1]!];
      if (a < m) x[a]![b - m]! += q; else x[b]![a - m]! -= q;
    }
    s[path[0]!]! -= q; d[end]! -= q;
    total += q * dist[m + end]!; sent += q;
  }
}
export const flowCost = (cost: readonly (readonly number[])[], supply: readonly number[], demand: readonly number[]): number => flow(cost, supply, demand).cost;
