import { describe, expect, it } from 'vitest';
import { CLOSING, PAST_NET, YEAR, pack } from '@/content/A/A42.pack';
import { templates } from '@/generators/A/A42';
import { packSuite } from './C01.suite';

describe('A42 topic pack', () => {
  it('the lesson says who bears a guarantee given by the firm', () => {
    expect(JSON.stringify(pack.lesson)).toMatch(/If \*\*the firm\*\* gave it, all the other partners bear the difference/);
  });

  packSuite(pack, templates, 14);

  it('the worked examples agree with a hand working', () => {
    // 2,05,300 − 3,000 + 3,900 + 1,800 − 32,000 − 20,000 − 36,000 = 1,20,000.
    expect(YEAR.divisible).toBe(1_20_000);
    expect(YEAR.shares).toEqual([72_000, 48_000]);
    // 14,000 + 32,000 + 72,000 − 72,000 − 3,900 and −6,000 + 20,000 + 36,000 + 48,000 − 48,000 − 1,800.
    expect(CLOSING).toEqual([42_100, 48_200]);
    expect(PAST_NET).toEqual([9600, 3600, -13_200]);
  });
});
