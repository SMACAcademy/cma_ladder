import { describe, expect, it } from 'vitest';
import { choicesWithin, evaChange, shareByUse } from '@/engine/operations/valuecentres';

describe('evaChange', () => {
  it('splits a change by hand', () => {
    // EVA before: 30 - 10% of 200 = 10. After: 42 - 12% of 250 = 12.
    const c = evaChange({ nopat: 30, capital: 200, rate: 10 }, { nopat: 42, capital: 250, rate: 12 });
    expect(c).toEqual({ profit: 12, capital: -5, rate: -5, total: 2 });
  });
  it('has effects that always add up to the total', () => {
    for (let i = 1; i <= 50; i++) {
      const c = evaChange({ nopat: 100 + i, capital: 500 + 7 * i, rate: 8 + (i % 5) }, { nopat: 130 - i, capital: 480 + 11 * i, rate: 9 + (i % 4) });
      expect(c.profit + c.capital + c.rate).toBeCloseTo(c.total, 9);
    }
  });
  it('is nil when nothing changes', () => {
    const y = { nopat: 5, capital: 40, rate: 10 };
    expect(evaChange(y, y).total).toBe(0);
  });
});

describe('shareByUse', () => {
  it('splits by use and gives back the whole', () => {
    expect(shareByUse(90, [2, 1, 0])).toEqual([60, 30, 0]);
  });
  it('refuses uses that make no sense', () => {
    expect(() => shareByUse(90, [0, 0])).toThrow(RangeError);
    expect(() => shareByUse(90, [2, -1])).toThrow(RangeError);
    expect(() => shareByUse(90, [2, NaN])).toThrow(RangeError);
  });
});

describe('choicesWithin', () => {
  const plans = [
    { name: 'A', capital: 60, nopat: 10 }, // at 10%: 4
    { name: 'B', capital: 50, nopat: 8 }, // 3
    { name: 'C', capital: 50, nopat: 7.5 }, // 2.5
    { name: 'D', capital: 40, nopat: 3 }, // -1
  ];
  it('finds that two plans together beat the best single one', () => {
    const [best] = choicesWithin(100, plans, 10);
    expect(best).toEqual({ names: ['B', 'C'], capital: 100, nopat: 15.5, value: 5.5 });
  });
  it('never goes beyond the budget, and leaves money unused where a plan would destroy value', () => {
    const sets = choicesWithin(100, plans, 10);
    expect(sets.every((s) => s.capital <= 100)).toBe(true);
    expect(sets.map((s) => s.names.join(''))).toEqual(['BC', 'A', 'B', 'AD', 'C', 'BD', 'CD', 'D']);
  });
  it('gives nothing when no plan is affordable', () => {
    expect(choicesWithin(30, plans, 10)).toEqual([]);
  });
});
