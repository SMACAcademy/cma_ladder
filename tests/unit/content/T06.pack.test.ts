import { describe, expect, it } from 'vitest';
import { BASES, CASTORS, CASTOR_NEED, CHAIRS, FINAL, NEEDS, WAY, pack } from '@/content/T/T06.pack';
import { templates } from '@/generators/T/T06';
import { packSuite } from './C01.suite';

const all = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe('T06 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson hold', () => {
    expect([NEEDS.chair!.net, NEEDS.base!.gross, NEEDS.base!.net, NEEDS.castor!.gross, NEEDS.castor!.net]).toEqual([180, 180, 140, 700, 550]);
    expect(NEEDS.armrest!.net).toBe(360);
    // Ordered too much if the stock is taken off only at the end.
    expect(200 * 5 - 150 - NEEDS.castor!.net).toBe((20 + 40) * 5);
    expect(all(CHAIRS)).toBe(NEEDS.chair!.net);
    expect(FINAL.releases).toEqual([0, 0, 60, 0, 80, 0, 40, 0]);
    expect(BASES.releases).toEqual([20, 0, 80, 0, 40, 0, 0, 0]);
    expect(BASES.stock).toEqual([40, 40, 0, 0, 0, 0, 0, 0]);
    expect(CASTOR_NEED).toEqual([100, 0, 400, 0, 200, 0, 0, 0]);
    expect(CASTORS.net).toEqual([0, 0, 350, 0, 150, 0, 0, 0]);
    expect(CASTORS.receipts).toEqual([0, 0, 400, 0, 200, 0, 0, 0]);
    expect(CASTORS.releases).toEqual([0, 400, 0, 200, 0, 0, 0, 0]);
    expect(CASTORS.stock).toEqual([50, 50, 50, 50, 50, 50, 50, 50]);
    expect([FINAL.late, BASES.late, CASTORS.late]).toEqual([0, 0, 0]);
    // 1 + 2 + 4 over the gas spring; 1 + 3 over the armrests.
    expect(WAY).toBe(7);
  });
});
