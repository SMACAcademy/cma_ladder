import { describe, expect, it } from 'vitest';
import { ADDED, EDGE, LARGE, LARGE_SHARES, SOLVED, STALLS, THREE, UPPER, UPPER_SOLVED, pack } from '@/content/N/N08.pack';
import { templates } from '@/generators/N/N08';
import { packSuite } from './C01.suite';
import { brings, prove, turn } from './N08.kit';

const near = (xs: number[], ys: number[]) => xs.forEach((x, i) => expect(x).toBeCloseTo(ys[i]!, 9));

describe('N08 topic pack', () => {
  packSuite(pack, templates, 19);

  it('the figures of the lesson hold', () => {
    const p = prove(STALLS);
    near([p.value, ...p.rows, ...p.cols], [6.2, 0.3, 0.7, 0.4, 0.6]);
    near([...SOLVED.rows, ...SOLVED.cols, SOLVED.value].map((f) => f.toNumber()), [0.3, 0.7, 0.4, 0.6, 6.2]);
    near(brings(THREE, [0.3, 0.7]), [6.2, 6.2, 6.4]);
    expect(prove(THREE).value).toBeCloseTo(6.2, 9);
    expect(EDGE?.used).toEqual([0, 1]);
    // Amrit sells orange on 90% of the days: mango brings 8.3. With lemon on 90%, sugarcane brings 7.7.
    expect(0.1 * 2 + 0.9 * 9).toBeCloseTo(8.3, 9);
    expect(0.9 * 8 + 0.1 * 5).toBeCloseTo(7.7, 9);
    // The fourth juice of the second check, 6 and 6, brings the value down to 6.
    expect(Math.min(...brings([[2, 9, 5, 6], [8, 5, 7, 6]], [0.3, 0.7]))).toBeCloseTo(6, 9);
  });

  it('three rows and two columns: the upper edge', () => {
    const p = prove(UPPER);
    near([p.value, ...p.cols], [4.6, 0.6, 0.4]);
    expect(p.rows[1]).toBe(0);
    near(brings(turn(UPPER), [0.6, 0.4]), [4.6, 4.4, 4.6]);
    expect(UPPER_SOLVED?.value.toNumber()).toBeCloseTo(4.6, 9);
  });

  it('three by three: the shares hold against every answer, on both sides, and fit the programme', () => {
    const shares = LARGE_SHARES.map((s) => s / 100);
    near(brings(LARGE, shares), [1, 1, 1]);
    near(brings(turn(LARGE), shares), [1, 1, 1]);
    const raised = LARGE.map((r) => r.map((v) => v + ADDED));
    expect(raised).toEqual([[4, 1, 5], [3, 4, 1], [1, 5, 3]]);
    near(brings(raised, [2 / 15, 2 / 15, 1 / 15]), [1, 1, 1]);
  });
});
