import { describe, expect, it } from 'vitest';
import { BEFORE, EXPECTED, REAL, UMBRELLA, pack } from '@/content/K/K02.pack';
import { templates } from '@/generators/K/K02';
import { packSuite } from './C01.suite';

describe('K02 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the umbrella', () => {
    expect([BEFORE, EXPECTED, REAL]).toEqual([300 + 100, 300 - 8 + 80, 4]);
    expect(BEFORE - UMBRELLA.now).toBe(35);
    expect([4 * 62_500, 62_500 * 90, 54_500 * 100]).toEqual([250_000, 5_625_000, 5_450_000]);
    const text = JSON.stringify(pack);
    for (const s of ['₹ 372', '₹ 372 − ₹ 365 = ₹ 7', '₹ 7 − ₹ 3 = **₹ 4**', '₹ 2,50,000', '₹ 1,75,000']) expect(text).toContain(s);
  });

  it('the figures of cards and questions', () => {
    expect([50_000 + 90_000, 80_000 + 70_000, (50 * 110) / 125, 10 / 50]).toEqual([140_000, 150_000, 44, 0.2]);
    expect(626_000 / 11_400).toBeCloseTo(54.91, 2);
    expect(26_000 / 10_000).toBe(2.6);
    expect([150_000 + 400_000, 300_000 + 220_000, 450_000 + 120_000]).toEqual([550_000, 520_000, 570_000]);
    expect(2 - 1 / 5 + 3).toBeCloseTo(4.8, 12);
  });
});
