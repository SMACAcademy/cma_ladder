import { describe, expect, it } from 'vitest';
import { CHANGED, CUTS, DEMO, MEAN, SADDLE, pack } from '@/content/N/N07.pack';
import { templates } from '@/generators/N/N07';
import { packSuite } from './C01.suite';

describe('N07 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the figures of the lesson hold', () => {
    // The 4 of the TV campaign against the free kit: nobody gains by leaving it alone.
    expect(SADDLE).toEqual([{ row: 1, col: 1 }]);
    expect(DEMO.map((r) => r[1])).toEqual([-3, 4, 1]);
    expect(DEMO[1]).toEqual([6, 4, 7]);
    // Every line but the TV campaign and the free kit goes, whatever the order.
    expect(CUTS.map((c) => `${c.line} ${c.index}`).sort()).toEqual(['column 0', 'column 2', 'row 0', 'row 2']);
    // With the 3, every cell has a way out for one side.
    for (const [i, row] of CHANGED.entries()) for (const [j, v] of row.entries()) expect(row.some((x) => x < v) || CHANGED.some((x) => x[j]! > v), `${i},${j}`).toBe(true);
    const [a, b, c] = MEAN as [number[], number[], number[]];
    expect([(a[0]! + b[0]!) / 2, (a[1]! + b[1]!) / 2]).toEqual([5.5, 4.5]);
    expect(c.every((v, k) => v < (a[k]! + b[k]!) / 2)).toBe(true);
    expect(c[0]! > b[0]! && c[1]! > a[1]!).toBe(true);
  });
});
