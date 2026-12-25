import { describe, expect, it } from 'vitest';
import { allOrders, criticalRatio, hasTie, johnson, leastElapsed, orderBy, reducible, runOne, runShop, slackOf, twoFromThree, type DueJob, type ShopJob } from '@/engine/operations/sequencing';
import { makeRng } from '@/generators/rng';

const job = (id: string, ...times: number[]): ShopJob => ({ id, times });
/** Worked by hand: order C, A, D, B. */
const TWO = [job('A', 4, 7), job('B', 6, 2), job('C', 3, 5), job('D', 8, 6)];

describe('two machines', () => {
  it('gives the order, the times and the idle hours worked by hand', () => {
    expect(johnson(TWO)).toEqual(['C', 'A', 'D', 'B']);
    const r = runShop(TWO, johnson(TWO));
    // C 0–3, 3–8; A 3–7, 8–15; D 7–15, 15–21; B 15–21, 21–23
    expect(r.rows.map((x) => [x.id, x.in[0], x.out[0], x.in[1], x.out[1]])).toEqual([['C', 0, 3, 3, 8], ['A', 3, 7, 8, 15], ['D', 7, 15, 15, 21], ['B', 15, 21, 21, 23]]);
    expect([r.elapsed, ...r.idle]).toEqual([23, 2, 3]);
  });
  it('is never beaten by any other order', () => {
    const rng = makeRng('johnson');
    for (let i = 0; i < 300; i++) {
      const jobs = Array.from({ length: rng.int(2, 6) }, (_, k) => job('ABCDEF'.charAt(k), rng.int(1, 12), rng.int(1, 12)));
      expect(runShop(jobs, johnson(jobs)).elapsed).toBe(leastElapsed(jobs).elapsed);
    }
  });
  it('sees a tie', () => {
    expect(hasTie(TWO)).toBe(false);
    expect(hasTie([job('A', 3, 5), job('B', 3, 9)])).toBe(true);
    expect(hasTie([job('A', 4, 4), job('B', 3, 9)])).toBe(true);
    // Two equal times on different machines do not clash.
    expect(hasTie([job('A', 3, 5), job('B', 7, 3)])).toBe(false);
  });
});

describe('three machines', () => {
  it('reduces to two when a condition holds, and is then never beaten', () => {
    const rng = makeRng('three');
    let used = 0;
    for (let i = 0; i < 2000 && used < 200; i++) {
      const jobs = Array.from({ length: rng.int(3, 5) }, (_, k) => job('ABCDE'.charAt(k), rng.int(2, 12), rng.int(1, 6), rng.int(2, 12)));
      const { first, third } = reducible(jobs);
      if (!first && !third) continue;
      used += 1;
      expect(runShop(jobs, johnson(twoFromThree(jobs))).elapsed).toBe(leastElapsed(jobs).elapsed);
    }
    expect(used).toBe(200);
  });
  it('tells which condition holds', () => {
    expect(reducible([job('A', 6, 4, 3), job('B', 5, 5, 9)])).toEqual({ first: true, third: false });
    expect(reducible([job('A', 4, 5, 6), job('B', 9, 2, 5)])).toEqual({ first: false, third: true });
  });
});

describe('one machine', () => {
  const JOBS: DueJob[] = [{ id: 'A', time: 6, due: 9 }, { id: 'B', time: 2, due: 12 }, { id: 'C', time: 5, due: 6 }];
  it('gives finishing times and delays', () => {
    const r = runOne(JOBS, ['A', 'B', 'C']);
    expect(r.rows.map((x) => [x.finish, x.late])).toEqual([[6, 0], [8, 0], [13, 7]]);
    expect([r.flow, r.late, r.lateJobs, r.elapsed]).toEqual([27, 7, 1, 13]);
    expect(orderBy(JOBS, (j) => j.due)).toEqual(['C', 'A', 'B']);
    expect(orderBy(JOBS, slackOf)).toEqual(['C', 'A', 'B']);
    expect(JOBS.map(criticalRatio)).toEqual([1.5, 6, 1.2]);
  });
  it('the shortest job first gives the least sum of finishing times', () => {
    expect(Math.min(...allOrders(['A', 'B', 'C']).map((o) => runOne(JOBS, o).flow))).toBe(runOne(JOBS, orderBy(JOBS, (j) => j.time)).flow);
    expect(allOrders([1, 2, 3, 4])).toHaveLength(24);
  });
  it('refuses an order that leaves a job out', () => {
    expect(() => runShop(TWO, ['A', 'B', 'C', 'C'])).toThrow(RangeError);
  });
});
