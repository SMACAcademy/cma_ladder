import { describe, expect, it } from 'vitest';
import { FITTER_PAY, HOURS, NEXT_TOWNS, POINTS, RATE, ROUNDS, SOLVED, TOTAL, pack } from '@/content/T/T15.pack';
import { best } from '@/engine/operations/assignment';
import { templates } from '@/generators/T/T15';
import { packSuite } from './C01.suite';

describe('T15 topic pack', () => {
  packSuite(pack, templates, 15);

  it('Girija Tools: points and pay, by hand', () => {
    expect(POINTS).toEqual({ packer: 40 + 60 + 30 + 20, fitter: 160 + 60 + 60 + 30, toolmaker: 200 + 40 + 120 + 30 });
    expect(RATE).toBe(50);
    expect(FITTER_PAY).toBe(23_000);
  });

  it('the four fitters: every table of the lesson, by hand', () => {
    expect(SOLVED.rows.off).toEqual([4, 4, 5, 4]);
    expect(SOLVED.rows.table[0]).toEqual([11, 0, 3, 6]);
    expect(SOLVED.cols.off).toEqual([2, 0, 0, 0]);
    expect(SOLVED.covered).toHaveLength(2);
    expect(SOLVED.covered[0]).toEqual({ table: [[9, 0, 3, 6], [7, 0, 11, 6], [7, 8, 5, 0], [0, 11, 0, 8]], lines: { rows: [2, 3], cols: [1] } });
    expect(SOLVED.covered[1]!.table).toEqual([[6, 0, 0, 3], [4, 0, 8, 3], [7, 11, 5, 0], [0, 14, 0, 8]]);
    expect(SOLVED.plan).toEqual([2, 1, 3, 0]);
    expect(TOTAL).toBe(22);
    expect(best(HOURS)).toEqual({ total: 22, plans: [[2, 1, 3, 0]] });
  });

  it('the van: next towns fall into two rounds, and the six round trips by hand', () => {
    expect(NEXT_TOWNS).toEqual({ total: 15 + 10 + 10 + 10, plans: [[2, 3, 0, 1]] });
    expect(ROUNDS.map((x) => [x.order.join(''), x.total])).toEqual([
      ['0132', 20 + 10 + 15 + 10], ['0312', 20 + 10 + 30 + 10], ['0213', 15 + 30 + 10 + 25], ['0321', 20 + 15 + 30 + 35], ['0231', 15 + 40 + 10 + 35], ['0123', 20 + 30 + 40 + 25],
    ]);
  });
});
