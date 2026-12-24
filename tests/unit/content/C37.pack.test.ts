import { describe, expect, it } from 'vitest';
import { LOSS, OLD, SHUT_DOWN, SLUMP, WAYS, YEAR_OF_NEW, gain, pack, yearOfOld } from '@/content/C/C37.pack';
import { templates } from '@/generators/C/C37';
import { packSuite } from './C01.suite';

describe('C37 topic pack', () => {
  packSuite(pack, templates, 15);

  it('the figures of the oven hold', () => {
    expect(YEAR_OF_NEW).toBe(50_000 + 50_000 + 85_000);
    expect(OLD.map(yearOfOld)).toEqual([175_000, 200_000]);
  });

  it('the figures of the three ways hold', () => {
    const at = (b: number) => WAYS.map((w) => gain(w, b));
    expect(at(2000)).toEqual([40_000, 22_000, -26_000]);
    expect(at(4000)).toEqual([80_000, 86_000, 62_000]);
    expect(at(8000)).toEqual([160_000, 214_000, 238_000]);
    expect(at(3500)[0]).toBe(at(3500)[1]);
    expect(at(6000)[1]).toBe(at(6000)[2]);
    expect(at(5000).slice(0, 2)).toEqual([100_000, 118_000]);
    expect(at(3000).slice(0, 2)).toEqual([60_000, 54_000]);
  });

  it('the shut-down point of the slump counts the cost of closing', () => {
    // (55,000 − 60,000 ÷ 4) ÷ 30. At that output both choices cost the same.
    expect(SHUT_DOWN).toBeCloseTo(40_000 / 30, 6);
    expect(SLUMP.months * (SLUMP.fixed - SHUT_DOWN * SLUMP.each)).toBeCloseTo(LOSS.closed, 6);
    expect(JSON.stringify(pack.lesson)).toContain('about 1,333 units');
  });

  it('the figures of the slump and of the steps hold', () => {
    expect(LOSS).toEqual({ open: 180_000, closed: 200_000 });
    const month = SLUMP.fixed - SLUMP.goes - SLUMP.units * SLUMP.each;
    expect(SLUMP.once / month).toBe(6);
    expect((100_000 + 0.15 * 800_000) / 0.4).toBeCloseTo(550_000, 6);
  });
});
