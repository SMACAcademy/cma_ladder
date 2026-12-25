import { describe, expect, it } from 'vitest';
import { AFTER, LENT, MONEY, NEW_SHARES, pack } from '@/content/F/F06.pack';
import { templates } from '@/generators/F/F06';
import { packSuite } from './C01.suite';

describe('F06 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the rights issue and the green shoe option hold', () => {
    expect(AFTER).toBe(300);
    expect([LENT, NEW_SHARES, MONEY]).toEqual([6, 42, 126]);
  });

  it('the figures of the lesson and the questions hold', () => {
    expect((80 / 960) * 100).toBeCloseTo(8.33, 2);
    expect(((1.06 * 93) / 90 - 1) * 100).toBeCloseTo(9.53, 2);
    expect(1080 / 1.09).toBeCloseTo(991, 0);
    expect(80 * 6.418 + 422).toBeCloseTo(935, 0);
    expect((92 * 250) / 100).toBe(230);
    expect((1.085 / 1.05 - 1) * 100).toBeCloseTo(3.33, 2);
    expect((25 * 110 + 30 * 105 + 45 * 100) / 100).toBeCloseTo(104, 9);
  });
});
