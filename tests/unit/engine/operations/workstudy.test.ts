import { describe, expect, it } from 'vitest';
import { machinesPerWorker, normalTime, readingsNeeded, sampleError, samplesNeeded, samplingStandard, spread, standardOfShift, standardTime, studyOf } from '@/engine/operations/workstudy';

describe('work measurement', () => {
  it('normal and standard time, with the allowance on either basis', () => {
    expect(normalTime(50, 120)).toBe(60);
    expect(standardTime(60, 15)).toBeCloseTo(69, 9);
    // 10% of an 8-hour shift: 432 minutes of work at 1 minute make 432 units in 480 minutes.
    expect(standardOfShift(1, 10)).toBeCloseTo(480 / 432, 9);
  });

  it('a study drops null readings and spreads a rare element', () => {
    const s = studyOf([{ readings: [10, 12, null, 14], rating: 110 }, { readings: [40], rating: 90, every: 10 }]);
    expect(s.rows.map((r) => r.average)).toEqual([12, 40]);
    expect(s.normal).toBeCloseTo(13.2 + 3.6, 9);
  });

  it('readings: the short formula agrees with the one that uses sums and sums of squares', () => {
    const xs = [22, 25, 28, 24, 26];
    const { mean, sd } = spread(xs);
    const [n, sum, squares] = [xs.length, xs.reduce((a, b) => a + b, 0), xs.reduce((a, b) => a + b * b, 0)];
    expect(readingsNeeded(mean, sd, 2, 5)).toBe(Math.ceil(((40 * Math.sqrt(n * squares - sum * sum)) / sum) ** 2));
  });

  it('observations of a sample are just enough: one fewer misses the error', () => {
    for (const [p, e] of [[20, 4], [25, 5], [30, 4], [37, 3]] as const) {
      const n = samplesNeeded(p, e, 2);
      expect(sampleError(p, n, 2)).toBeLessThanOrEqual(e + 1e-9);
      expect(sampleError(p, n - 1, 2)).toBeGreaterThan(e);
    }
    expect(samplesNeeded(20, 4, 2)).toBe(400);
  });

  it('standard time from a sample: hand and machine time apart', () => {
    // 80% of 6,000 minutes for 4,000 units: 1.2 minutes, 0.8 by hand. 0.8 × 1.1 × 1.15 + 0.4.
    const s = samplingStandard({ minutes: 6000, observations: 1500, idle: 300, units: 4000, byHand: 2 / 3, rating: 110, allowance: 15 });
    expect(s.perUnit).toBeCloseTo(1.2, 9);
    expect(s.standard).toBeCloseTo(0.8 * 1.1 * 1.15 + 0.4, 9);
  });

  it('machines for one worker agree with a walk through the round', () => {
    for (const [load, walk, run] of [[2, 1, 10], [3, 1, 13], [2, 1, 11], [4, 1, 5]] as const) {
      const n = machinesPerWorker(load, walk, run);
      const waits = (k: number) => k * (load + walk) > load + run;
      expect(waits(n)).toBe(false);
      expect(waits(n + 1)).toBe(true);
    }
  });
});
