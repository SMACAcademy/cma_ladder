import { describe, expect, it } from 'vitest';
import { carrying, closing, keptCharge, lossOnSale, newCharge, nextCharge, oldCharge, pack } from '@/content/A/A33.pack';
import { templates } from '@/generators/A/A33';
import { packSuite } from './C01.suite';

describe('A33 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the worked examples', () => {
    expect([oldCharge, lossOnSale, keptCharge, nextCharge]).toEqual([6000, 6000, 48_000, 9000]);
    expect(closing).toBe(3_00_000 + 90_000 - 48_000 - 6000 - 6000 - 48_000 - 9000);
    expect([carrying, newCharge]).toEqual([3_20_000, 80_000]);
    // The annuity card: cost 66,200 for three years at 10%, charge 26,620.
    expect((((66_200 * 1.1 - 26_620) * 1.1 - 26_620) * 1.1 - 26_620)).toBeCloseTo(0, 6);
  });

  it('says which life or rate an answer uses, and which rule for a new method', () => {
    const text = pack.lesson.map((b) => ('md' in b ? b.md : '')).join('\n');
    expect(text).toContain('Schedule II');
    expect(text).toContain('name AS 10 and work from now on');
  });
});
