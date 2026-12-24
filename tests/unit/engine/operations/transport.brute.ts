/** The lowest cost of a balanced transport problem by trying every whole split, column after column. For tests only. */
export function cheapest(cost: readonly (readonly number[])[], supply: readonly number[], demand: readonly number[], unit = 1): number {
  const s0 = supply.map((x) => x / unit);
  let states = new Map<string, number>([[s0.join(), 0]]);
  demand.forEach((d, c) => {
    const next = new Map<string, number>();
    for (const [key, z] of states) {
      const left = key.split(',').map(Number);
      const give = (r: number, rest: number, now: number[], sum: number) => {
        if (r === left.length - 1) {
          if (rest > left[r]!) return;
          const out = [...now, left[r]! - rest].join();
          const total = sum + rest * unit * cost[r]![c]!;
          if (total < (next.get(out) ?? Infinity)) next.set(out, total);
          return;
        }
        for (let q = 0; q <= Math.min(rest, left[r]!); q++) give(r + 1, rest - q, [...now, left[r]! - q], sum + q * unit * cost[r]![c]!);
      };
      give(0, d / unit, [], z);
    }
    states = next;
  });
  return Math.min(...states.values());
}
