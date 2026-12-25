import { describe, expect, it } from 'vitest';
import { indexOf, pieceTime, productivity, riseNeeded, sources, totalIndex, valueOf } from '@/engine/operations/productivity';

describe('productivity', () => {
  it('ratio and index', () => {
    expect(productivity(600, 300)).toBe(2);
    expect(() => productivity(5, 0)).toThrow(RangeError);
    expect(indexOf({ output: 660, hours: 300 }, { output: 500, hours: 250 })).toBeCloseTo(110, 12);
    expect(indexOf({ output: 400, hours: 250 }, { output: 500, hours: 250 })).toBeCloseTo(80, 12);
  });

  it('all inputs at base prices: only quantities count', () => {
    expect(valueOf([2, 3], [10, 5])).toBe(35);
    expect(() => valueOf([1], [1, 2])).toThrow(RangeError);
    const base = { outputs: [100, 50], inputs: [40, 200] };
    const prices = { outputs: [20, 40], inputs: [50, 5] };
    // Output 4,000 to 4,800, inputs 3,000 to 3,200.
    expect(totalIndex({ outputs: [120, 60], inputs: [44, 200] }, base, prices)).toBeCloseTo((100 * (4800 / 3200)) / (4000 / 3000), 10);
    expect(totalIndex(base, base, prices)).toBeCloseTo(100, 10);
  });

  it('sources of more output add up to the change', () => {
    const s = sources({ output: 720, hours: 300 }, { output: 500, hours: 250 });
    expect(s).toEqual({ fromHours: 100, fromProductivity: 120 });
  });

  it('rise that keeps the labour cost of a unit within a limit', () => {
    expect(riseNeeded(0.2, 0)).toBeCloseTo(0.2, 12);
    const r = riseNeeded(0.2, 0.05);
    expect((100 * 1.2) / (10 * (1 + r))).toBeCloseTo(10 * 1.05, 10);
  });

  it('time of a piece: a worker at 80% needs a quarter more time, not a fifth', () => {
    expect(pieceTime(22, 8)).toBe(30);
    expect(pieceTime(22, 8, { hand: 0.8 })).toBeCloseTo(32, 12);
    expect(pieceTime(22, 8, { machine: 1.1 })).toBeCloseTo(28, 12);
  });
});
