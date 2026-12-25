import { describe, expect, it } from 'vitest';
import { allRounds, best, roundsOf } from '@/engine/operations/assignment';
import { bar, byBranches, crewPairs, legsOf, smallest, waitFor } from '@/engine/operations/roundTrips';
import { makeRng } from '@/generators/rng';

describe('round trips by branches', () => {
  it('agrees with a list of all round trips, and says how each branch ended', () => {
    const rng = makeRng('rounds');
    let splits = 0;
    for (let k = 0; k < 400; k++) {
      const n = rng.int(3, 6);
      const t = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_x, j) => (i === j ? null : rng.int(3, 30))));
      const { branches, round, total } = byBranches(t);
      expect(total).toBe(Math.min(...allRounds(t).map((x) => x.total)));
      expect(new Set(round).size).toBe(n);
      expect(legsOf(round).reduce((s, [a, b]) => s + t[a]![b]!, 0)).toBe(total);
      // The first branch is the plain assignment, which is never longer than the round trip.
      expect(branches[0]!.total).toBe(best(t).total);
      expect(branches[0]!.total).toBeLessThanOrEqual(total);
      for (const b of branches) {
        if (b.end === 'dropped') expect(b.total).toBeGreaterThanOrEqual(total);
        if (b.end === 'split') { splits++; expect(b.rounds.length).toBeGreaterThan(1); }
        for (const [a, c] of b.barred) expect(b.plan[a]).not.toBe(c);
      }
    }
    expect(splits).toBeGreaterThan(150);
  });

  it('works a small table as by hand', () => {
    // A–B and C–D are near each other: the assignment falls into two rounds of 2 + 2 and 3 + 3.
    const t = [[null, 2, 9, 9], [2, null, 8, 9], [9, 9, null, 3], [7, 9, 3, null]];
    const { branches, round, total } = byBranches(t);
    expect(branches[0]).toMatchObject({ total: 10, end: 'split', rounds: [[0, 1], [2, 3]] });
    expect([round, total]).toEqual([[0, 1, 2, 3], 20]);
    expect(smallest([[0, 1, 2], [3, 4]])).toEqual([3, 4]);
    expect(roundsOf(best(bar(t, [[0, 1]])).plans[0]!).length).toBeGreaterThan(0);
  });
});

describe('crews', () => {
  it('waits over midnight, and a day longer without enough rest', () => {
    expect(waitFor(22 * 60, 6 * 60, 300)).toBe(480);
    expect(waitFor(8 * 60, 10 * 60, 300)).toBe(26 * 60);
    expect(waitFor(8 * 60, 13 * 60, 300)).toBe(300);
  });
  it('takes the better home for each pair', () => {
    const p = crewPairs([{ leaves: 360, lands: 480 }], [{ leaves: 840, lands: 960 }], 240);
    expect(p).toEqual({ inY: [[360]], inX: [[840]], least: [[360]] });
  });
});
