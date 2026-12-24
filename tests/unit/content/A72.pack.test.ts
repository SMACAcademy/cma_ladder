import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A72.pack';
import { templates } from '@/generators/A/A72';
import { packSuite } from './C01.suite';

describe('A72 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the three underwriters hold by hand', () => {
    expect(26_000 + 16_000 + 19_600 + 10_000).toBe(P.RECEIVED);
    expect(P.full.map((l) => l.before)).toEqual([19_000, 11_000, -1600]);
    expect(P.full.map((l) => l.contract)).toEqual([18_000, 10_400, 0]);
    expect(18_000 + 10_400).toBe(100_000 - P.RECEIVED);
    expect(P.fees).toEqual([30_000, 18_000, 12_000]);
    expect(18_000 * 15 - 30_000).toBe(240_000);
  });

  it('the firm shares hold by hand on both bases', () => {
    // Own credit: pool 76,000 − 46,000 = 30,000. Shared: 40,000.
    expect(P.firmOwn.map((l) => l.total)).toEqual([60_000 - 16_000 - 8000 - 18_000 + 8000, 40_000 - 20_000 - 2000 - 12_000 + 2000]);
    expect(P.firmAll.map((l) => l.total)).toEqual([60_000 - 16_000 - 24_000 + 8000, 40_000 - 20_000 - 16_000 + 2000]);
    expect(P.firmOwn.map((l) => l.total)).toEqual([26_000, 8000]);
    expect(P.firmAll.map((l) => l.total)).toEqual([28_000, 6000]);
  });
});
