import { describe, expect, it } from 'vitest';
import { CAUSES, GAP, IDLE, KETTLE, MAKING, PARTS, pack } from '@/content/K/K01.pack';
import { templates } from '@/generators/K/K01';
import { packSuite } from './C01.suite';

describe('K01 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the kettle and its rival', () => {
    const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
    expect([add(KETTLE.own), add(KETTLE.rival)]).toEqual([800, 720]);
    expect([PARTS, MAKING, IDLE, GAP]).toEqual([330 - 320, 240 - 170, 120 - 80, 80]);
    expect(CAUSES.map((c) => c.gap)).toEqual([10, -10, 40, 30, -5, -10, 25]);
    const text = JSON.stringify(pack);
    for (const s of ['₹ 330 against ₹ 320', '₹ 240 against ₹ 170', 'costs ₹ 70 more', 'So ₹ 40 of the gap', 'The other ₹ 30 go']) expect(text).toContain(s);
    expect((30 - 10 - 6) * 50_000).toBe(700_000);
  });

  it('the figures of cards and questions', () => {
    expect([90 - (90 * 60) / 80, 48 - (48 * 60) / 80]).toEqual([22.5, 12]);
    expect([0.2 * 900, 0.24 * 700, 500 * 0.9]).toEqual([180, 168, 450]);
    expect([50 + 4 + 3, 900 * 50, 5000 * 600, 4000 * 750]).toEqual([57, 45_000, 3_000_000, 3_000_000]);
    // The oiled top: ₹ 8,00,000 more only for a reader who leaves out its extra cost of ₹ 200.
    expect(4000 * (600 + 350) - 5000 * 600).toBe(800_000);
    expect(4000 * (600 + 350 - 200)).toBe(5000 * 600);
    expect(JSON.stringify(pack)).toContain('Offer it, as the total contribution rises by ₹ 8,00,000');
  });
});
