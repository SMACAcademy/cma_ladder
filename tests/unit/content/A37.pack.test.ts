import { describe, expect, it } from 'vitest';
import { DUE, RESULT, pack } from '@/content/A/A37.pack';
import { templates } from '@/generators/A/A37';
import { packSuite } from './C01.suite';

describe('A37 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the worked example agrees with a hand working', () => {
    // 1,60,000 + 10,000 − (1,20,000 + 4,000 + 1,000 + 3,000) − (5,000 + 2,000 + 8,000).
    expect(RESULT.profit).toBe(27_000);
    expect(RESULT.shares).toEqual([16_200, 10_800]);
    // From the side of Vikram: 1,60,000 − 5,000 − 2,000 − 8,000 − 50,000 − 10,800.
    expect(DUE).toBe(84_200);
  });
});
