import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T02';
import { cells, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T02.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('answers hold together over many seeds', () => {
  it('three forecasts: the line is nearest, as the text of the answer says', () => {
    sweep(unit(1), (s) => {
      const errors = s.answer[4]!.tables![0]!.rows.map((r) => Math.abs(Number(r[2]!.replace('−', '-'))));
      expect(errors[2]).toBeLessThan(Math.min(errors[0]!, errors[1]!));
      const nearer = errors[1]! < errors[0]!;
      expect(s.answer.at(-1)!.text.includes('nearer than the simple one,')).toBe(nearer);
    });
  });

  it('seasons: the four quarters add up to the year, and the strong season moves', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const rows = s.answer.flatMap((a) => a.tables ?? []).find((t) => t.caption === 'Forecast for 2026')!.rows;
      const of = (r: string[]) => Number(r[3]!.replace(/[*,]/g, ''));
      expect(rows.slice(0, 4).reduce((a, r) => a + of(r), 0)).toBe(of(rows[4]!));
      seen.add(s.checkpoints[2]!.label);
    });
    expect(seen.size).toBeGreaterThan(2);
  });

  it('two methods: each wins at some seeds', () => {
    let smoothing = 0;
    sweep(unit(3), (s) => {
      if (values(s).madB! < values(s).madA!) smoothing++;
    });
    expect(smoothing).toBeGreaterThan(30);
    expect(smoothing).toBeLessThan(170);
  });
});

describe('worked by hand from the printed figures', () => {
  it('three forecasts', () => {
    const s = deskSheet(unit(1), 1);
    expect(cells(s).join()).toBe('762,758,784,842,828,868,898');
    // 4,220 ÷ 5. 538.8 + 260.4 + 82.8. 5,740 ÷ 7. (−2,286 − 1,516 − 784 + 828 + 1,736 + 2,694) ÷ 28. 820 + 96. 925 − 916.
    expect(values(s)).toEqual({ simple: 844, weighted: 882, level: 820, slope: 24, trend: 916, miss: 9 });
  });

  it('trend and seasons', () => {
    const s = deskSheet(unit(2), 1);
    expect(cells(s)).toEqual(['580 | 660 | 848 | 1,020 | 3,108', '587 | 667 | 875 | 1,027 | 3,156', '608 | 688 | 900 | 1,048 | 3,244', '625 | 705 | 897 | 1,065 | 3,292']);
    // Outer pair: 3 × 184 = 552, inner pair 88, 640 ÷ 20. 3,200 + 160. 4,160 and 2,400 of 12,800 ÷ 4. 840 × 1.3 and × 0.75.
    expect(values(s)).toEqual({ slope: 32, year: 3360, high: 130, low: 75, nextHigh: 1092, nextLow: 630 });
  });

  it('two methods', () => {
    const s = deskSheet(unit(3), 1);
    expect(cells(s).join()).toBe('579,606,594,561,540,522,519');
    expect(s.prompt.text).toMatch(/constant of 0\.4.* for June was 601 units/s);
    // Averages 593, 587, 565, 541: off by 32, 47, 43, 22. Smoothing 601, 585, 567, 549: off by 40, 45, 45, 30. 1,581 ÷ 3.
    expect(values(s)).toEqual({ ma: 541, sm: 549, madA: 36, madB: 40, next: 527 });
  });
});
