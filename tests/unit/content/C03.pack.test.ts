import { describe, expect, it } from 'vitest';
import { CANDLE_RESULT, pack } from '@/content/C/C03.pack';
import { templates } from '@/generators/C/C03';
import { packSuite } from './C01.suite';

describe('C03 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the candle figures are the ones quoted in the lesson', () => {
    // 60,000 ÷ 3,000 + 25; 60,000 ÷ 5,000 + 25; 8,000 ÷ 2,000; 29,000 - 20,000.
    expect(CANDLE_RESULT).toEqual({ unitAtLow: 45, unitAtHigh: 37, powerRate: 4, powerFixed: 9000 });
  });
});
