import { describe, expect, it } from 'vitest';
import { KILN, kilnCost, kilnDepreciation, pack, provision, unwinding } from '@/content/A/A60.pack';
import { templates } from '@/generators/A/A60';
import { packSuite } from './C01.suite';

describe('A60 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the kiln of the example', () => {
    expect(provision).toBe(154_400);
    expect(kilnCost).toBe(3_800_000 + 160_000 + 40_000 + 154_400);
    expect(kilnDepreciation).toBe(250_000 + 315_440);
    expect(unwinding).toBe(15_440);
    expect(KILN.gst).toBe(3_800_000 * 0.18);
    // The factor for 10 years at 10%.
    expect(1 / 1.1 ** 10).toBeCloseTo(KILN.factor, 3);
  });

  it('the lift with a new motor', () => {
    expect(2_000_000 * 0.4 - 300_000 * 0.4 + 500_000).toBe(1_180_000);
  });
});
