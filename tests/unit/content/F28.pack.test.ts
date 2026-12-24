import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { FIGURES as F, pack, paidOut } from '@/content/F/F28.pack';
import { templates } from '@/generators/F/F28';
import { packSuite } from './C01.suite';

describe('F28 topic pack', () => {
  packSuite(pack, templates, 15);

  it('is a theory topic, and the hotel’s figures hold', () => {
    expect(pack.topic.theory).toBe(true);
    // 12 − 5.4 − 2.8 = 3.8 on 20.
    expect([F.total, Number(toDecimals(F.equityReturn, 9))]).toEqual([100, 19]);
    expect(F.after90).toEqual([[60, 20, 10], [60, 15, 0], [50, 0, 0]]);
    for (let v = 0; v <= 120; v += 5) expect(paidOut(v).reduce((s, x) => s + x, 0)).toBe(v);
  });
});
