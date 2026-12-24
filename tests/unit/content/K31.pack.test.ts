import { describe, expect, it } from 'vitest';
import { AFTER, BEFORE, DEARER, GOAL, JUNE, JUNE_RUPEES, PLANNED, QUICKER, UNITS_NEEDED, WAGE_AT_100, pack } from '@/content/K/K31.pack';
import { templates } from '@/generators/K/K31';
import { packSuite } from './C01.suite';

describe('K31 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked month: ratios and rupees agree', () => {
    expect(JUNE).toEqual({ usage: 80, calendar: 96, capacity: 95, efficiency: 105, activity: 95.76 });
    expect(0.96 * 0.95 * 1.05).toBeCloseTo(0.9576, 10);
    expect([JUNE_RUPEES.calendar, JUNE_RUPEES.capacity, JUNE_RUPEES.efficiency, JUNE_RUPEES.volume, JUNE_RUPEES.expenditure]).toEqual([-32_000, -38_400, 36_480, -33_920, 0]);
    expect(800_000 * (0.9576 - 1)).toBeCloseTo(-33_920, 6);
  });

  it('the two shops', () => {
    expect([BEFORE, AFTER]).toEqual([102.5, 93.875]);
    expect([6600 / 6000, 1600 / 2000, 3360 / 3000, 4150 / 5000]).toEqual([1.1, 0.8, 1.12, 0.83]);
  });

  it('the plan and its measures', () => {
    expect([GOAL, PLANNED, DEARER, UNITS_NEEDED, WAGE_AT_100, QUICKER]).toEqual([0.18 * 5_000_000, 20_000 * 80 - 1_000_000, 19_000 * 100 - 1_000_000, 1_900_000 / 80, 40.5, 690_000]);
    const text = JSON.stringify(pack);
    for (const s of ['₹ 6,00,000', '₹ 3,00,000', '₹ 9,00,000', '23,750', '₹ 6,90,000', '33,920 adverse', '93.88%']) expect(text).toContain(s);
  });

  it('the figures of cards and questions are right', () => {
    expect([19_000 * 4.5, 20_000 * 4.5, 1000 * 4.5]).toEqual([85_500, 90_000, 4500]);
    expect(Math.round((90_000 * 20) / 19)).toBe(94_737);
    expect(3600 / 0.9 / 0.8).toBeCloseTo(5000, 9);
    expect([1500 * 40 + 500 * 15 - 50_000, 2000 * 40 - 50_000, 1500 * 40 - 50_000, 10_000 * 40 - 300_000]).toEqual([17_500, 30_000, 10_000, 100_000]);
    expect(0.9 * 1.1).toBeCloseTo(0.99, 10);
    expect([4950 / 4500, 4950 / 5000]).toEqual([1.1, 0.99]);
  });
});
