import { describe, expect, it } from 'vitest';
import { BY_UNIT, CONTRIBUTION, DEAR_FAN, DEMAND, EXTRA, FANS, HOURS, LEASE, LEASE_MONTHS, MISSING, NOW, PARTS, PUMPS, RISE, pack } from '@/content/K/K10.pack';
import { templates } from '@/generators/K/K10';
import { packSuite } from './C01.suite';

/** Least extra cost by trying every number of tanks and fans; pumps fill the rest. */
function least(extra: readonly [number, number, number]): number {
  let best = Infinity;
  for (let t = 0; t <= DEMAND; t++) for (let f = 0; f <= DEMAND; f++) {
    const p = Math.max(0, MISSING - 3 * t - 2 * f);
    if (p <= DEMAND) best = Math.min(best, t * extra[0] + f * extra[1] + p * extra[2]);
  }
  return best;
}

describe('K10 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the coolers agree with a hand working', () => {
    expect([NOW, MISSING, FANS, PUMPS]).toEqual([400, 1500, 650, 200]);
    expect([EXTRA, BY_UNIT, RISE]).toEqual([24_500, 29_000, 200_500]);
    expect(EXTRA).toBe(least([90, 30, 25]));
    // Hours made in-house fit the machines.
    const made = [DEMAND, DEMAND - FANS, DEMAND - PUMPS];
    expect(PARTS.reduce((s, p, i) => s + p.hours * (made[i] as number), 0)).toBe(HOURS);
    expect(CONTRIBUTION * 250 - EXTRA).toBe(RISE);
    expect([4 * EXTRA, LEASE_MONTHS * LEASE, 5 * EXTRA]).toEqual([98_000, 120_000, 122_500]);
  });

  it('the first check: with a dearer fan the plan changes', () => {
    expect(DEAR_FAN).toBe(41_750);
    expect(least([90, 60, 25])).toBe(41_750);
  });

  it('the hand-written pair of parts costs least with 75 of each', () => {
    let best = Infinity;
    for (let x = 0; x <= 300; x++) for (let y = 0; y <= 300; y++) if (x + 3 * y >= 300 && 3 * x + y >= 300) best = Math.min(best, 8 * (x + y));
    expect(best).toBe(1200);
  });

  it('prints the figures it works out', () => {
    const text = JSON.stringify(pack.lesson);
    for (const x of ['**₹ 24,500**', '**₹ 2,00,500**', '₹ 29,000', '₹ 98,000', '₹ 1,20,000', '₹ 22,000']) expect(text).toContain(x);
  });
});
