import { describe, expect, it } from 'vitest';
import { LEAST, LOST, MOST, afterDuty, pack } from '@/content/C/C39.pack';
import { templates } from '@/generators/C/C39';
import { packSuite } from './C01.suite';

describe('C39 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the first example hold', () => {
    expect(LOST).toBe(340);
    expect(MOST).toBe(1010);
    // Part idle: 400 frames at 600 and 600 frames at 940. Special frame: 700, and three hours that earn 340 in two.
    expect(LEAST).toEqual({ idle: 600, part: (400 * 600 + 600 * 940) / 1000, full: 940, special: 1210 });
  });

  it('the figures of the second example hold, worked company by company', () => {
    // 100 more on 2,000 frames: home keeps 75%, and the company abroad loses the price and the duty less 35%.
    for (const d of [0, 10, 20]) expect(afterDuty(d)).toBeCloseTo(200_000 * 0.75 - 200_000 * (1 + d / 100) * 0.65, 6);
    expect([0, 10, 20].map(afterDuty)).toEqual([20_000, 7000, -6000]);
    expect(1150 - 40 - 30).toBe(1080);
  });
});
