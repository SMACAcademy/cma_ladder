import { describe, expect, it } from 'vitest';
import { FLOOR, fundRisk, held, pack, safest } from '@/content/V/V29.pack';
import { templates } from '@/generators/V/V29';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V29 topic pack', () => {
  packSuite(pack, templates, 20);

  it('the baskets and the two shares agree with a hand working', () => {
    expect(900 / 5 + 225 * 0.8).toBe(360);
    expect(fundRisk(5)).toBeCloseTo(Math.sqrt(360), 9);
    expect(fundRisk(10)).toBeCloseTo(17.1, 1);
    expect(fundRisk(30)).toBeCloseTo(15.7, 1);
    expect(FLOOR).toBe(15);
    expect(fundRisk(22)).toBeLessThanOrEqual(16);
    expect(fundRisk(21)).toBeGreaterThan(16);
    expect(safest(-1)).toEqual({ w: 0.625, risk: 0 });
    expect(safest(0).w).toBeCloseTo(400 / 544, 9);
    expect(safest(0.2).w).toBeCloseTo(352 / 448, 9);
    expect(held(0.6).w).toBeCloseTo(1, 9);
    expect(held(0.6).risk).toBeCloseTo(12, 6);
    expect(safest(0.7).w).toBeCloseTo(1.115, 3);
    expect(Math.sqrt(36 + 100 + 84)).toBeCloseTo(14.8, 1);
  });

  it('cards and hand-written figures hold', () => {
    expect(1.3 * 15 - 0.3 * 8).toBeCloseTo(17.1, 9);
    expect(Math.sqrt(280)).toBeCloseTo(16.7, 1);
    const own = 60 / (1 / 8 - 1 / 20);
    expect(own).toBeCloseTo(800, 6);
    expect([325 - own / 8, 265 - own / 20].map(Math.round)).toEqual([225, 225]);
    expect((325 * 8) / 20).toBe(130);
    expect([0.6 * 8 + 0.4 * 13, 0.4 * 8 + 0.6 * 13, Math.abs(0.4 * 10 - 0.6 * 15)]).toEqual([10, 11, 5]);
    const all = (k: number) => 2 * k + (k * (k - 1)) / 2;
    expect([all(30), all(31), all(50)]).toEqual([495, 527, 1325]);
    expect((250 * 249) / 2).toBe(31_125);
    // Scenes: a tenth in a share with a correlation of −0.5, and 10% in a risky share.
    expect(Math.sqrt(16.2 ** 2 + 9 - 16.2 * 3)).toBeCloseTo(14.9, 1);
    expect(Math.sqrt(14.4 ** 2 + 16 + 2 * 14.4 * 4 * 0.2)).toBeCloseTo(15.7, 1);
    expect(Math.sqrt((1 + 199 * 0.3) / 200 / ((1 + 19 * 0.3) / 20))).toBeCloseTo(0.952, 3);
    expect((60 * 59) / 2).toBe(1770);
  });

  it('nothing in the drawing touches', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
