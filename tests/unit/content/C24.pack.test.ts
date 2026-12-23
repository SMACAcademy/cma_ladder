import { describe, expect, it } from 'vitest';
import { EARNED, HOURS, POINT, PUMPS, UNITS, pack } from '@/content/C/C24.pack';
import { templates } from '@/generators/C/C24';
import { packSuite } from './C01.suite';

describe('C24 topic pack', () => {
  packSuite(pack, templates, 15);

  it('no other mix of the worked example earns more', () => {
    // Contributions 300, 500, 800; hours 2, 4, 5. Try every mix in steps of 25 pumps.
    expect(UNITS).toEqual([1000, 375, 500]);
    expect(EARNED).toBe(300_000 + 187_500 + 400_000);
    let top = 0;
    for (let a = 0; a <= 1000; a += 25) for (let b = 0; b <= 800; b += 25) for (let c = 0; c <= 500; c += 25) if (2 * a + 4 * b + 5 * c <= HOURS) top = Math.max(top, 300 * a + 500 * b + 800 * c);
    expect(top).toBe(EARNED);
    expect(PUMPS.reduce((s, p) => s + p.hours * p.demand, 0)).toBe(7700);
  });

  it('the other figures of the lesson hold', () => {
    expect(POINT).toBe(7500);
    expect(40_000 + 7500 * 30).toBe(100_000 + 7500 * 22);
    expect(1200 * 867).toBe(1_040_400);
    expect(1400 * 805).toBe(1_127_000);
    expect(1_127_000 - 1_040_400 - (200 * 600 + 20_000)).toBe(-53_400);
    expect(5 * 80_000 - (300_000 - 40_000)).toBe(140_000);
  });
});
