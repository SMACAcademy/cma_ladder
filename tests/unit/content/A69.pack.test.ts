import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A69.pack';
import { fewestShares } from '@/generators/A/A69.shared';
import { templates } from '@/generators/A/A69';
import { packSuite } from './C01.suite';

describe('A69 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the two cases of the least new issue hold by hand', () => {
    expect([P.FIRST, P.RESERVE]).toEqual([18_000, 320_000]);
    expect([P.SECOND, P.BORNE]).toEqual([21_000, 3000]);
    expect(293_000 - 3000 + 210_000).toBe(P.REDEEM);
  });

  it('one share fewer is never enough', () => {
    const base = { redeem: 600_000, premium: 60_000, face: 10 };
    for (const profits of [200_000, 333_000, 451_500])
      for (const securitiesPremium of [0, 7000, 80_000])
        for (const usable of [0, 2, 5]) {
          const ok = (n: number) => profits - Math.max(0, base.premium - securitiesPremium - n * usable) + n * 10 >= base.redeem;
          const n = fewestShares({ ...base, profits, securitiesPremium, usable });
          expect([ok(n), ok(n - 1)]).toEqual([true, false]);
        }
  });
});
