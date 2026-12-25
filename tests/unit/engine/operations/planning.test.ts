import { describe, expect, it } from 'vitest';
import { gaps, loadOf, progressOf, zChart } from '@/engine/operations/planning';

describe('production control', () => {
  it('adds set-ups and running time', () => {
    expect(loadOf([{ units: 100, minutes: 3, setup: 30 }, { units: 40, minutes: 5, setup: 20 }])).toBe(550);
    expect(loadOf([])).toBe(0);
  });

  it('measures progress in units, days and the rate that is still needed', () => {
    // 600 units in 20 days are 30 a day. After 8 days 240 are due; 180 are ready.
    expect(progressOf(600, 20, 8, 180)).toEqual({ due: 240, behind: 60, daysBehind: 2, rate: 35 });
    const p = progressOf(600, 20, 8, 240);
    expect([p.behind, p.rate]).toEqual([0, 30]);
    expect(progressOf(600, 20, 8, 270).daysBehind).toBe(-1);
  });

  it('a Z chart closes: at the end of the year the last two lines meet', () => {
    const last = [10, 12, 11, 9, 8, 10, 12, 14, 13, 11, 10, 12];
    const now = [12, 12, 13, 9, 7, 11, 13, 14, 15, 12, 10, 13];
    const z = zChart(last, now);
    expect(z[0]).toEqual({ month: 12, cumulative: 12, moving: 134 });
    expect(z[11]!.cumulative).toBe(z[11]!.moving);
    // Each moving total is the sum of twelve months in a row.
    z.forEach((r, i) => expect(r.moving).toBe([...last, ...now].slice(i + 1, i + 13).reduce((a, b) => a + b, 0)));
  });

  it('adds up the gaps', () => {
    expect(gaps([100, 100, 100], [90, 95, 120])).toEqual([-10, -15, 5]);
  });
});
