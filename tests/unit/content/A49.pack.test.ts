import { describe, expect, it } from 'vitest';
import { CASH, GOODWILL, ISSUE, KEPT, NET, PROFIT, pack } from '@/content/A/A49.pack';
import { templates } from '@/generators/A/A49';
import { packSuite } from './C01.suite';

describe('A49 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the worked example agrees with a hand working', () => {
    expect(NET).toBe(3_04_000);
    expect(GOODWILL).toBe(36_000);
    // 90 + 340 - 330 - 40 - 6.
    expect(PROFIT).toBe(54_000);
    expect(ISSUE).toEqual({ number: 20_000, capital: 2_00_000, premium: 40_000 });
    // 160 + 12 + 32.4 - 144; 90 + 8 + 21.6 - 96; together the bank balance.
    expect(CASH.map(Math.round)).toEqual([60_400, 23_600]);
    expect(60_400 + 23_600).toBe(30_000 + 1_00_000 - 40_000 - 6000);
    expect(KEPT).toEqual({ equity: [1_50_000, 1_00_000], rest: [30_000, 0] });
  });
});
