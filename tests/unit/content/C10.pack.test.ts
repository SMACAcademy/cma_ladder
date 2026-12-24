import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import { GAIN_RESULT, LOSS, LOSS_RESULT, PART, PART_UNITS, PART_VALUE, pack } from '@/content/C/C10.pack';
import { templates } from '@/generators/C/C10';
import { packSuite } from './C01.suite';

describe('C10 topic pack', () => {
  packSuite(pack, templates, 12);

  it('every question carries the 2 marks of an Intermediate question', () => {
    const checks = pack.lesson.flatMap((b) => (b.type === 'check' ? [b.question] : []));
    expect([...pack.handwritten, ...checks].every((q) => q.marks === 2)).toBe(true);
    expect(templates.every((t) => t.marks === 2)).toBe(true);
  });

  it('the first worked example agrees with a hand working', () => {
    // 4,000 x 45 + 66,000 + 50,000 = 2,96,000; less 400 x 20 = 8,000; over 3,600 = 80.
    expect(LOSS.input * LOSS.price + LOSS.wages + LOSS.overheads).toBe(296_000);
    expect(LOSS_RESULT).toMatchObject({ normalScrap: 8000, unitCost: 80, abnormalLoss: 100, abnormalValue: 8000, abnormalNet: 6000, outputValue: 280_000 });
    expect(GAIN_RESULT).toMatchObject({ unitCost: 80, abnormalGain: 50, abnormalValue: 4000, abnormalNet: 3000 });
  });

  it('the second worked example agrees with a hand working', () => {
    expect(PART_UNITS.total).toEqual({ material: 5000, conversion: 4700 });
    expect(PART_VALUE).toMatchObject({ rates: { material: 30, conversion: 20 }, completed: 220_000, closing: 24_000 });
    expect(PART_VALUE.completed + PART_VALUE.closing).toBe(PART.material + PART.conversion);
  });

  it('the check on scrap with no value states the right rate', () => {
    expect(toDecimals(296_000 / 3600, 2)).toBe('82.22');
    expect(JSON.stringify(pack.lesson)).toContain('82.22');
  });
});
