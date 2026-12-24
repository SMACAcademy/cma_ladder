import { describe, expect, it } from 'vitest';
import { LAST, NOW, PAINT, PAINT_MINUTES, STOOLS, Z, pack } from '@/content/T/T10.pack';
import { templates } from '@/generators/T/T10';
import { packSuite } from './C01.suite';

describe('T10 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the stools and the paint shop work out by hand', () => {
    expect(STOOLS).toEqual({ due: 240, behind: 60, daysBehind: 2, rate: 35 });
    expect(210 * 6 + 60 + (150 * 8 + 40) + (60 * 5 + 20)).toBe(PAINT_MINUTES);
    expect([PAINT_MINUTES / 60, (100 * PAINT_MINUTES) / 60 / PAINT.hours]).toEqual([48, 120]);
    // 48 hours of work against 40 of capacity: eight are too many, as the lesson has to say.
    const example = pack.lesson.flatMap((b) => (b.type === 'example' ? [b.md] : [])).join('\n');
    expect(example).toContain('The 8 hours too many');
    expect(pack.cards.some((c) => JSON.stringify(c).includes('48 ÷ 40 hours = 120%'))).toBe(true);
  });

  it('the Z chart closes in December', () => {
    expect(LAST.reduce((a, b) => a + b, 0)).toBe(132);
    expect([Z[0]!.moving, Z[11]!.cumulative, Z[11]!.moving]).toEqual([134, 141, 141]);
    expect([Math.min(...NOW), Math.max(...NOW)]).toEqual([7, 15]);
  });

  it('the figures of the hand-written questions hold', () => {
    expect(Math.ceil((600 - 400) / (20 - 14))).toBe(34);
    expect(4800 + 420 - 450).toBe(4770);
    expect([52 - 3, 52 - 3 - 40, (52 / 40) * 100]).toEqual([49, 9, 130]);
  });
});
