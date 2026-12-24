import { describe, expect, it } from 'vitest';
import * as P from '@/content/A/A83.pack';
import { templates } from '@/generators/A/A83';
import { packSuite } from './C01.suite';

describe('A83 topic pack', () => {
  packSuite(P.pack, templates, 15);

  it('the example holds by hand', () => {
    expect(P.keep).toEqual([1_000_000, 1_060_000, 1_150_000]);
    expect(P.profit).toEqual([400_000, 340_000, 250_000]);
    // After a dividend of 3,00,000 the money left buys 956 pumps.
    expect(Math.floor((P.S.sales - P.S.dividend) / P.S.today)).toBe(956);
  });

  it('the questions of the pack hold by hand', () => {
    expect(2_200_000 - 600_000 - 900_000 + 300_000).toBe(1_000_000);
    expect(750_000 - 630_000 - (750_000 - 300 * 2300)).toBe(60_000);
    expect(642_000 - 18_000 - 560_000).toBe(64_000);
  });
});
