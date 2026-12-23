import { describe, expect, it } from 'vitest';
import { apportion, directDistribution, reciprocalDistribution, reciprocalTotals, repeatedDistribution, stepDistribution, type ServiceDept } from '@/engine/costing/overheads';

const PRODUCTION = { P: 50_000, Q: 30_000 };
const S: ServiceDept = { name: 'S', cost: 18_000, gives: { P: 50, Q: 30, T: 20 } };
const T: ServiceDept = { name: 'T', cost: 6_000, gives: { P: 40, Q: 50, S: 10 } };
const sum = (x: Record<string, number>) => Object.values(x).reduce((a, b) => a + b, 0);

describe('sharing overheads', () => {
  it('apportions on a basis', () => {
    expect(apportion(9000, { a: 200, b: 100 })).toEqual({ a: 6000, b: 3000 });
    expect(() => apportion(10, { a: 0 })).toThrow(RangeError);
  });

  it('direct method leaves out service given to the other service department', () => {
    // S: 18,000 in 5:3 = 11,250 and 6,750. T: 6,000 in 4:5 = 2,666.67 and 3,333.33.
    const out = directDistribution(PRODUCTION, [S, T]);
    expect(out.P).toBeCloseTo(50_000 + 11_250 + 2666.67, 1);
    expect(sum(out)).toBeCloseTo(104_000, 6);
  });

  it('step method closes the departments in order', () => {
    // S first: 9,000, 5,400 and 3,600 to T. T then has 9,600, shared 4:5 = 4,266.67 and 5,333.33.
    const out = stepDistribution(PRODUCTION, [S, T]);
    expect(out.shared).toEqual({ S: 18_000, T: 9600 });
    expect(out.production.Q).toBeCloseTo(30_000 + 5400 + 5333.33, 1);
    expect(sum(out.production)).toBeCloseTo(104_000, 6);
  });

  it('simultaneous equations satisfy both statements of the problem', () => {
    const [s, t] = reciprocalTotals(S, T);
    expect(s).toBeCloseTo(18_000 + 0.1 * t, 6);
    expect(t).toBeCloseTo(6000 + 0.2 * s, 6);
    expect(sum(reciprocalDistribution(PRODUCTION, S, T))).toBeCloseTo(104_000, 6);
  });

  it('repeated distribution comes to the same answer, within the rounding', () => {
    const exact = reciprocalDistribution(PRODUCTION, S, T);
    const { rounds, production } = repeatedDistribution(PRODUCTION, S, T, 10);
    expect(rounds.map((r) => [r.from, r.amount])).toEqual([['S', 18_000], ['T', 9600], ['S', 960], ['T', 192], ['S', 19], ['T', 4]]);
    expect(sum(production)).toBe(104_000);
    for (const k of ['P', 'Q']) expect(Math.abs((production[k] ?? 0) - (exact[k] ?? 0))).toBeLessThan(4);
  });
});
