import { describe, expect, it } from 'vitest';
import { BLANKETS, JULY, LINE, NEXT, RELATIVES, TOTALS, TRIAL, YEAR, pack } from '@/content/T/T02.pack';
import { templates } from '@/generators/T/T02';
import { packSuite } from './C01.suite';

describe('T02 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the lesson hold', () => {
    expect(JULY).toEqual({ simple: 600, weighted: 604, smoothed: 578 });
    // April to June: 600, 580, 620 against 526.7, 553.3, 580 and against 560, 600, 580.
    expect(TRIAL.last.errors).toEqual([40, -20, 40]);
    expect(TRIAL.three.mad).toBeCloseTo((220 / 3 + 80 / 3 + 40) / 3, 9);
    expect(TOTALS).toEqual([760, 800, 840]);
    expect([LINE.a, LINE.b, YEAR]).toEqual([800, 40, 880]);
    expect([0, 1, 2, 3].map((q) => (BLANKETS[0]![q]! + BLANKETS[1]![q]! + BLANKETS[2]![q]!) / 3)).toEqual([160, 240, 220, 180]);
    expect(RELATIVES).toEqual([0.8, 1.2, 1.1, 0.9]);
    expect(NEXT).toEqual([176, 264, 242, 198]);
  });
});
