import { describe, expect, it } from 'vitest';
import { allowableFromReturn, beforeTax, valueParts } from '@/engine/strategic/targetCost';

describe('target cost', () => {
  it('takes the return on the investment off the price', () => {
    // 8,00,000 x 20% = 1,60,000 over 4,000 units = 40 a unit.
    expect(allowableFromReturn({ price: 500, units: 4000, investment: 8_00_000, returnPct: 20 })).toBe(460);
    expect(beforeTax(75, 25)).toBe(100);
  });

  it('shares a target cost by what each part does for the buyer', () => {
    const r = valueParts([60, 40], [[50, 50, 0], [0, 25, 75]], [200, 100, 100], 360);
    // Importance 30, 30 + 10, 30; cost shares 50, 25, 25; targets 108, 144, 108.
    expect(r.map((x) => x.importance)).toEqual([30, 40, 30]);
    expect(r.map((x) => x.costShare)).toEqual([50, 25, 25]);
    expect(r.map((x) => x.index)).toEqual([0.6, 1.6, 1.2]);
    expect(r.map((x) => x.target)).toEqual([108, 144, 108]);
    expect(r.map((x) => x.cut)).toEqual([92, -44, -8]);
    expect(() => valueParts([60, 30], [[100], [100]], [5], 4)).toThrow();
    expect(() => valueParts([100], [[90]], [5], 4)).toThrow();
  });
});
