import { describe, expect, it } from 'vitest';
import { planningOperating } from '@/engine/strategic/planningOperating';

describe('planningOperating', () => {
  // 1,000 racks: 5 kg at 60 planned; 5.4 kg at 68 would have been fair; 5,500 kg at 66 were used.
  const x = planningOperating({ quantity: 5000, price: 60 }, { quantity: 5400, price: 68 }, { quantity: 5500, price: 66 });
  it('agrees with a case worked by hand', () => {
    expect(x.price).toEqual({ planning: -44_000, operating: 11_000, total: -33_000 });
    expect(x.usage).toEqual({ planning: -24_000, operating: -6000, total: -30_000 });
    expect(x.cost.total).toBe(5000 * 60 - 5500 * 66);
  });
  it('gives the other custom, with the same total', () => {
    expect(x.atRevised).toEqual({ planningPrice: -43_200, operatingUsage: -6800 });
    expect(x.usage.planning + x.price.operating + x.atRevised.planningPrice + x.atRevised.operatingUsage).toBe(x.cost.total);
    // Revised standard cost less actual cost is the operating variance by that custom.
    expect(x.price.operating + x.atRevised.operatingUsage).toBe(5400 * 68 - 5500 * 66);
  });
  it('refuses figures that make no sense', () => {
    expect(() => planningOperating({ quantity: -1, price: 1 }, { quantity: 1, price: 1 }, { quantity: 1, price: 1 })).toThrow(RangeError);
  });
});
