import { describe, expect, it } from 'vitest';
import { ACTUAL, BUDGET, CONTRIBUTION, KILO, PACE, PRICE_VARIANCE, USAGE, VOLUME, pack } from '@/content/K/K29.pack';
import { templates } from '@/generators/K/K29';
import { packSuite } from './C01.suite';

describe('K29 topic pack', () => {
  packSuite(pack, templates, 15);

  it('both reports of the worked example lead from the budgeted to the actual contribution', () => {
    expect([CONTRIBUTION, KILO]).toEqual([240, 180]);
    expect(BUDGET).toBe(480_000);
    expect(ACTUAL).toBe(1900 * 500 - 4000 * 63 - 1960 * 80 - 1900 * 60);
    expect([VOLUME, PRICE_VARIANCE, USAGE.usual, USAGE.relevant, PACE]).toEqual([-24_000, -12_000, -12_000, -36_000, -4800]);
    expect(BUDGET + VOLUME + PRICE_VARIANCE + USAGE.usual + PACE).toBe(ACTUAL);
    expect(BUDGET + PRICE_VARIANCE + USAGE.relevant + PACE).toBe(ACTUAL);
  });

  it('the figures of cards and questions are right', () => {
    expect([90 + 300 / 2, 90 * 1.5, 60 + 240 / 2]).toEqual([240, 135, 180]);
    expect([200 * 20, 30 * 240]).toEqual([4000, 7200]);
    expect([80 * 100, 80 * (100 + 600 / 5)]).toEqual([8000, 17_600]);
    expect([60 * 1100 - 20_000, 86 * 5000 - (80 * 5000 + 24_000)]).toEqual([46_000, 6000]);
    const text = JSON.stringify(pack);
    for (const s of ['₹ 36,000 adverse', '₹ 4,27,200', '4,80,000', '24,000 adverse']) expect(text).toContain(s);
  });
});
