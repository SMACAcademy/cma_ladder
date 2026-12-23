import { describe, expect, it } from 'vitest';
import { REVISED, TOTALS, V, pack } from '@/content/C/C26.pack';
import { templates } from '@/generators/C/C26';
import { packSuite } from './C01.suite';

describe('C26 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked example agrees with a hand working', () => {
    expect(REVISED).toEqual([270, 180]);
    // Paid 240 x 124 + 240 x 68; at standard 240 x 190; worked 225 x 190; standard gang 45 x 1,000; output 43 x 1,000.
    expect(TOTALS).toEqual([46_080, 45_600, 42_750, 45_000, 43_000]);
    expect([V.cost, V.price, V.idle, V.usage, V.mix, V.yield].map((x) => Math.round(x))).toEqual([-3080, -480, -2850, 250, 2250, -2000]);
    // From the output: 45 hours should give 2,250 sq m; 100 fewer at 1,000 / 50.
    expect((2150 - 45 * 50) * 20).toBe(-2000);
    // The combined report: 1,200 of material and 3,080 of labour.
    expect(JSON.stringify(pack.lesson)).toContain('4,280 adverse');
  });
});
