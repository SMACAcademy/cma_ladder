import { describe, expect, it } from 'vitest';
import { inputFor, lineCapacity, machinesNeeded, shortages, steppedBreakEven } from '@/engine/operations/capacity';

describe('capacity', () => {
  it('a line is as fast as its slowest stage', () => {
    expect(lineCapacity([{ rate: 20, machines: 3 }, { rate: 25, machines: 2 }, { rate: 70, machines: 1 }])).toEqual({ capacity: 50, at: 1, each: [60, 50, 70] });
  });

  it('input for a wanted output passes back through the yields', () => {
    const x = inputFor(720, [0.8, 0.9]);
    expect(x).toBeCloseTo(1000, 9);
    expect(x * 0.8 * 0.9).toBeCloseTo(720, 9);
  });

  it('machines: work and set-ups over the hours left after the cushion', () => {
    // 2,000 × 0.5 + 20 × 4 = 1,080 and 3,000 × 0.2 + 10 × 6 = 660; 1,740 over 2,000 × 0.8.
    const m = machinesNeeded([{ demand: 2000, hours: 0.5, batch: 100, setUp: 4 }, { demand: 3000, hours: 0.2, batch: 300, setUp: 6 }], 2000, 0.2);
    expect(m.hours).toBeCloseTo(1740, 9);
    expect(m.exact).toBeCloseTo(1.0875, 9);
    expect(m.machines).toBe(2);
    expect(machinesNeeded([{ demand: 3200, hours: 0.5 }], 2000, 0.2).machines).toBe(1);
  });

  it('stepped break-even agrees with a walk through every output', () => {
    const [c, ranges] = [40, [{ upTo: 300, fixed: 10_000 }, { upTo: 600, fixed: 18_000 }, { upTo: 900, fixed: 40_000 }]] as const;
    expect(steppedBreakEven(c, ranges)).toEqual([250, 450, null]);
    const fixed = (q: number) => ranges.find((r) => q <= r.upTo)!.fixed;
    const turns = Array.from({ length: 900 }, (_, i) => i + 1).filter((q) => q * c >= fixed(q) && (q - 1) * c < fixed(q - 1 || 1));
    expect(turns).toEqual([250, 450]);
  });

  it('shortages count only what is above capacity', () => {
    expect(shortages([100, 120, 140], [110, 110, 160])).toEqual([0, 10, 0]);
  });
});
