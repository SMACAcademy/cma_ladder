import { describe, expect, it } from 'vitest';
import { controlLimits, investigation } from '@/engine/strategic/investigation';

describe('investigation of a variance', () => {
  it('agrees with the pay-off table when a look always finds the fault', () => {
    const x = investigation({ chance: 0.2, look: 4000, repair: 6000, loss: 46_000 });
    expect(x.looking).toBeCloseTo(0.8 * 4000 + 0.2 * 10_000, 9);
    expect(x.leaving).toBeCloseTo(9200, 9);
    expect(x.gain).toBeCloseTo(4000, 9);
    expect(x.breakEven).toBeCloseTo(0.1, 12);
  });
  it('adds up the three outcomes when a look may miss the fault', () => {
    const x = investigation({ chance: 0.2, found: 0.8, look: 4000, repair: 6000, loss: 46_000 });
    expect(x.looking).toBeCloseTo(0.8 * 4000 + 0.2 * 0.8 * 10_000 + 0.2 * 0.2 * 50_000, 9);
    expect(x.breakEven).toBeCloseTo(0.125, 12);
    // At the break-even chance the two actions cost the same.
    expect(investigation({ chance: x.breakEven, found: 0.8, look: 4000, repair: 6000, loss: 46_000 }).gain).toBeCloseTo(0, 9);
  });
  it('never pays when the repair costs as much as the fault', () => {
    expect(investigation({ chance: 1, look: 1, repair: 500, loss: 500 }).breakEven).toBe(Infinity);
    expect(() => investigation({ chance: 1.2, look: 1, repair: 1, loss: 1 })).toThrow(RangeError);
    expect(() => investigation({ chance: 0.2, look: -1, repair: 1, loss: 1 })).toThrow(RangeError);
  });
});

describe('control limits', () => {
  it('lie k deviations from the mean, and closer for a sample', () => {
    expect(controlLimits(50, 2, 3)).toEqual({ lower: 44, upper: 56 });
    expect(controlLimits(50, 2, 3, 4)).toEqual({ lower: 47, upper: 53 });
    expect(() => controlLimits(50, 2, 3, 0)).toThrow(RangeError);
  });
});
