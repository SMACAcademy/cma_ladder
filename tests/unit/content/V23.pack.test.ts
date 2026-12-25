import { describe, expect, it } from 'vitest';
import { COST, FALL, RISE, UNITS, WORTH, pack } from '@/content/V/V23.pack';
import { templates } from '@/generators/V/V23';
import { packSuite } from './C01.suite';
import { clashes } from './N01.kit';

describe('V23 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the two investors of the worked example, instalment by instalment', () => {
    const run = (navs: readonly number[]) => navs.map((x) => 6000 / x);
    expect(run(FALL)).toEqual([120, 150, 200, 150]);
    expect(run(RISE)).toEqual([200, 150, 120, 100]);
    expect(UNITS).toEqual({ fall: 620, rise: 570 });
    expect(COST).toBe(38.71);
    expect(WORTH).toEqual({ fall: [24_800, 19_200], rise: [34_200, 48_000] });
    expect((300_000 * 0.9) / 100).toBe(2700);
    expect(25_000 / 20).toBe(1250);
  });

  it('checks and hand-written sums', () => {
    expect([200 * 16 * 1.15, 5 * 640 * 1.15].map((x) => Math.round(x))).toEqual([3680, 3680]);
    expect(27_000 / (9000 / 45 + 9000 / 30 + 9000 / 36)).toBe(36);
    expect(250 * (45 + 30 + 36)).toBe(27_750);
    expect(4800 / 12).toBe(400);
    expect(4800 / 480).toBe(10);
  });

  it('the drawing has no clashes', () => {
    for (const b of pack.lesson) if (b.type === 'diagram') expect(clashes(b.svg)).toEqual([]);
  });
});
