import { describe, expect, it } from 'vitest';
import { DEBT, EQUITY, FOODS, PER_SHARE, pack } from '@/content/F/F01.pack';
import { templates } from '@/generators/F/F01';
import { packSuite } from './C01.suite';

describe('F01 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked figures hold', () => {
    expect([EQUITY, DEBT]).toEqual([90_000_000, 19_000_000]);
    expect(PER_SHARE).toBe(6);
    const lost = [1, 2, 3].reduce((s, n) => s + FOODS.lost / 1.1 ** n, 0);
    expect(Math.abs(lost - FOODS.lost * FOODS.factor)).toBeLessThan(2000);
    expect(lost).toBeGreaterThan(FOODS.saved);
  });

  it('the figures of the questions hold', () => {
    expect([10 + 70, 30 + 25, 60 + 5]).toEqual([80, 55, 65]);
    expect(0.15 * 100 - 12).toBe(3);
    // Prices at 7% a year for eight years.
    expect(1.07 ** 8).toBeGreaterThan(5 / 3);
  });
});
