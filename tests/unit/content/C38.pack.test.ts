import { describe, expect, it } from 'vitest';
import { CYCLE, FRAME, PRICES, pack, profits } from '@/content/C/C38.pack';
import { templates } from '@/generators/C/C38';
import { packSuite } from './C01.suite';

describe('C38 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the company earns the same at every transfer price of the example', () => {
    // Outside sales of frames 60,00,000 and cycles 1,20,00,000, less all costs of the company.
    const company = 6_000_000 + 12_000_000 - 10_000 * 600 - 4000 * 1500 - 2_000_000 - 1_200_000;
    expect(company).toBe(2_800_000);
    expect(PRICES.map(profits)).toEqual([[400_000, 2_400_000], [1_200_000, 1_600_000], [1_680_000, 1_120_000], [2_000_000, 800_000]]);
    for (const t of PRICES) expect(profits(t)[0] + profits(t)[1]).toBe(company);
    expect(FRAME.variable + FRAME.fixed / FRAME.made).toBe(800);
    expect(800 * 1.15).toBeCloseTo(920);
  });

  it('the other figures of the lesson hold', () => {
    expect(2300 - CYCLE.variable - 1000).toBe(-200);
    expect(2300 - CYCLE.variable - FRAME.variable).toBe(200);
    expect(0.4 * FRAME.fixed + 0.1 * 3_000_000).toBe(1_100_000);
    expect((0.18 * 5_000_000) / 10_000).toBe(90);
  });
});
