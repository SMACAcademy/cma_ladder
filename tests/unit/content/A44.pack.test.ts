import { describe, expect, it } from 'vitest';
import { AFTER, GAINING, LINE, LOAN, S37, pack } from '@/content/A/A44.pack';
import { templates } from '@/generators/A/A44';
import { packSuite } from './C01.suite';

describe('A44 topic pack', () => {
  packSuite(pack, templates, 14);

  it('the worked examples agree with a hand working', () => {
    expect(GAINING).toEqual([1, 0, 2]);
    // 3,00,000 + 25,000 + 10,000 − 12,000; 2,00,000 + 15,000 + 6,000 + 36,000; 1,50,000 + 10,000 + 4,000 − 24,000.
    expect(AFTER).toEqual([3_23_000, 2_57_000, 1_40_000]);
    expect(LOAN.map((p) => p.paid)).toEqual([66_000, 62_000, 58_000, 54_000]);
    expect(LINE.change).toEqual([-23_000, 60_000]);
    expect(S37).toEqual({ interest: 6000, profit: 10_000 });
  });
});
