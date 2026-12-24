import { describe, expect, it } from 'vitest';
import { PAIR, TRADER, pack } from '@/content/A/A40.pack';
import { templates } from '@/generators/A/A40';
import { packSuite } from './C01.suite';

describe('A40 topic pack', () => {
  packSuite(pack, templates, 12);

  it('the worked examples agree with a hand working', () => {
    // 1,99,000 − 4,000 − 4,000 − 3,000 − 4,000 = 1,84,000; + 66,000 − 20,000 − 1,25,000.
    expect([TRADER.opening, TRADER.draft, TRADER.closing, TRADER.drawings, TRADER.profit]).toEqual([1_25_000, 1_99_000, 1_84_000, 66_000, 1_05_000]);
    expect([TRADER.total, 72_000 + 57_000 + 36_000 + 76_000 + 15_000]).toEqual([2_56_000, 2_56_000]);
    expect([PAIR.profit, PAIR.rest, PAIR.endA, PAIR.endB]).toEqual([1_30_000, 1_00_000, 1_67_000, 1_33_000]);
  });
});
