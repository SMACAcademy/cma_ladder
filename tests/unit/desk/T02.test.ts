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

  it('three forecasts: both averages lie below the trend and below the sales, as the reason in (d) says', () => {
    sweep(unit(1), (s) => {
      const v = values(s);
      expect(Math.max(v.simple!, v.weighted!)).toBeLessThan(v.trend!);
      for (const r of s.answer[4]!.tables![0]!.rows.slice(0, 2)) expect(r[2]).toMatch(/^\+/);
    });
  });

  it('centred averages: four relatives add to 400% only after the adjustment, and stand on the right quarters', () => {
    sweep(unit(5), (s) => {
      const y = s.prompt.tables![0]!.rows.flatMap((r) => r.slice(1).map((x) => Number(x.replace(/,/g, ''))));
      const [work, last] = s.answer.flatMap((p) => p.tables ?? []);
      work!.rows.forEach((r, t) => {
        if (t < 2 || t > 9) return expect(r.slice(2)).toEqual(['–', '–', '–', '–']);
        // Half of the same quarter on either side, and the three in between.
        expect(Number(r[4]!.replace(/,/g, ''))).toBe((y[t - 2]! / 2 + y[t - 1]! + y[t]! + y[t + 1]! + y[t + 2]! / 2) / 4);
      });
      const adjusted = last!.rows[3]!.slice(1, 5).map((x) => Number(x.replace(/[*%]/g, '')));
      expect(adjusted.reduce((a, b) => a + b, 0)).toBe(400);
      expect(last!.rows[2]![5]).not.toBe('400%');
    });
  });

  it('regression: the deviations from the line cancel out, and the forecast lies beyond the figures used', () => {
    sweep(unit(6), (s) => {
      const v = values(s);
      const pairs = s.prompt.tables![0]!.rows.map((r) => [Number(r[1]), Number(r[2])] as const);
      const off = pairs.map(([x, y]) => y - v.a! - v.b! * x);
      expect(off.reduce((a, b) => a + b, 0)).toBeCloseTo(0, 6);
      expect(off.reduce((a, b, i) => a + b * pairs[i]![0], 0)).toBeCloseTo(0, 6);
      expect(Number(/X will be (\d+)/.exec(s.prompt.text)![1])).toBeGreaterThan(Math.max(...pairs.map(([x]) => x)));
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

  it('centred averages', () => {
    const s = deskSheet(unit(5), 1);
    expect(cells(s)).toEqual(['832 | 808 | 456 | 616', '872 | 864 | 480 | 656', '928 | 896 | 480 | 680']);
    expect(s.prompt.text).toMatch(/gives 775 units for Q1 of 2026 and 800 units for Q3/);
    // (2,712 + 2,752) ÷ 8 and (2,960 + 2,984) ÷ 8. Q1: 124 and 125; Q2: 121 and 121; Q3: 67 and 66; Q4: 89 and 89; sum 401.
    expect(values(s)).toEqual({ first: 683, last: 743, high: 124, low: 66, nextHigh: 961, nextLow: 528 });
  });

  it('regression', () => {
    const s = deskSheet(unit(6), 1);
    expect(cells(s)).toEqual(['8 | 83', '10 | 91', '11 | 101', '9 | 90', '7 | 75']);
    // Averages 9 and 88: products of the deviations 5 + 3 + 26 + 0 + 26 = 60, squares 10. 88 − 54. 34 + 72.
    expect(values(s)).toEqual({ sxy: 4020, sxx: 415, b: 6, a: 34, y: 106 });
  });

  it('two methods', () => {
    const s = deskSheet(unit(3), 1);
    expect(cells(s).join()).toBe('579,606,594,561,540,522,519');
    expect(s.prompt.text).toMatch(/constant of 0\.4.* for June was 601 units/s);
    // Averages 593, 587, 565, 541: off by 32, 47, 43, 22. Smoothing 601, 585, 567, 549: off by 40, 45, 45, 30. 1,581 ÷ 3.
    expect(values(s)).toEqual({ ma: 541, sm: 549, madA: 36, madB: 40, next: 527 });
  });
});
