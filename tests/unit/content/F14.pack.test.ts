import { describe, expect, it } from 'vitest';
import { FLOWS, YEAR, pack } from '@/content/F/F14.pack';
import { templates } from '@/generators/F/F14';
import { packSuite } from './C01.suite';

describe('F14 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the example adds up to the figures printed', () => {
    expect(FLOWS).toEqual({ before: 640_000, operating: 435_000, investing: -210_000, financing: -150_000 });
    expect(YEAR.open + FLOWS.operating + FLOWS.investing + FLOWS.financing).toBe(120_000);
    expect(JSON.stringify(pack.lesson)).toContain('45,000 + 75,000');
    expect(JSON.stringify(pack.lesson)).toContain('4,35,000 − (2,80,000 − 65,000) = ₹ 2,20,000');
  });

  it('says what becomes of foreign currency, which the standard keeps out of the three groups', () => {
    const text = JSON.stringify(pack.lesson);
    expect(text).toContain('**Foreign currency.**');
    expect(text).toMatch(/line of its own, after the three groups/);
    expect(10_000 * (87 - 85)).toBe(20_000);
  });
});
