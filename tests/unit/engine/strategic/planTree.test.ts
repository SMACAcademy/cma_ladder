import { describe, expect, it } from 'vitest';
import { bestBlind, costInOrder, knowing, reports, withReport, worthOfKnowing, worthOfReport } from '@/engine/strategic/planTree';

describe('trees with two decisions', () => {
  const pay = [[100, -60], [0, 0]];
  const p = [0.5, 0.5];
  const says = [[0.8, 0.2], [0.2, 0.8]];
  it('knows what news is worth', () => {
    expect(bestBlind(pay, p)).toBe(20);
    expect(knowing(pay, p)).toBe(50);
    expect(worthOfKnowing(pay, p)).toBe(30);
    // Good report: 0.5 × 0.8 × 100 − 0.5 × 0.2 × 60 = 34; bad report: do nothing.
    expect(withReport(pay, p, says)).toBeCloseTo(34, 9);
    expect(worthOfReport(pay, p, says)).toBeCloseTo(14, 9);
    expect(reports(pay, p, says).map((r) => r.best)).toEqual([0, 1]);
    expect(reports(pay, p, says)[0]!.after[0]).toBeCloseTo(0.8, 9);
  });
  it('a report that says the same in all states is worth nothing', () => {
    expect(worthOfReport(pay, p, [[0.6, 0.6], [0.4, 0.4]])).toBeCloseTo(0, 9);
  });
  it('the order of tests', () => {
    expect(costInOrder([{ cost: 10, pass: 0.5 }, { cost: 40, pass: 0.9 }])).toBe(30);
    expect(costInOrder([{ cost: 40, pass: 0.9 }, { cost: 10, pass: 0.5 }])).toBe(49);
  });
});
