import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A66.pack';
import { templates } from '@/generators/A/A66';
import { packSuite } from './C01.suite';

describe('A66 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the issues of the lesson hold by hand', () => {
    expect(P.right).toEqual({ exRights: 130, perShareHeld: 10, perFreshShare: 40 });
    expect([P.call, P.need]).toEqual([40_000, 200_000]);
    expect(P.drawn).toEqual([['crr', 50_000], ['sp', 80_000], ['gr', 70_000]]);
    expect(300_000 - 40_000 - 70_000).toBe(190_000);
    expect(P.sweat).toMatchObject({ value: 300_000, cash: 100_000, expense: 80_000, capital: 50_000, premium: 250_000 });
  });

  it('the questions of the pack hold by hand', () => {
    expect((5 * 220 + 2 * 150) / 7).toBe(200);
    expect([1 / 2, 2 / 3, 3 / 4].map((x) => Math.round(90_000 * x * 10))).toEqual([450_000, 600_000, 675_000]);
    expect(2000 * 100 - 60_000 - 90_000).toBe(50_000);
    expect(1_700_000 + ((50_000 * 7) / 5 / 7) * 25).toBe(1_950_000);
  });
});
