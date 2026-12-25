import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T05';
import { cells, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T05.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (x: string) => Number(x.replace(/[*,]/g, ''));

describe('answers hold together over many seeds', () => {
  it('plans: the opening stock is the smallest that works, and either plan can win', () => {
    let level = 0;
    sweep(unit(1), (s) => {
      const stocks = s.answer[1]!.tables![0]!.rows.slice(0, 4).map((r) => num(r[4]!));
      expect(Math.min(...stocks)).toBe(0);
      expect(stocks[3]).toBe(values(s).open);
      if (values(s).costA! < values(s).costB!) level++;
    });
    expect(level).toBeGreaterThan(40);
    expect(level).toBeLessThan(160);
  });

  it('months: both plans deliver the same number of units, and either can win', () => {
    let even = 0;
    sweep(unit(2), (s) => {
      const [a, b] = [s.answer[1]!.tables![0]!.rows.at(-1)!, s.answer[3]!.tables![0]!.rows.at(-1)!];
      expect(num(a[1]!)).toBe(num(a[2]!));
      expect(num(b[1]!) + num(b[3]!)).toBe(num(b[2]!));
      if (values(s).costA! < values(s).costB!) even++;
    });
    expect(even).toBeGreaterThan(40);
    expect(even).toBeLessThan(160);
  });

  it('crew: hours balance, and either plan can win', () => {
    let moving = 0;
    sweep(unit(3), (s) => {
      const t = s.answer[3]!.tables![0]!.rows.at(-1)!.map(num);
      const crew = Number(/employs (\d+) workers/.exec(s.prompt.text)![1]) * Number(/gives (\d+) hours/.exec(s.prompt.text)![1]) * 4;
      expect(t[1]!).toBe(crew + t[2]! - t[3]!);
      if (values(s).costA! < values(s).costB!) moving++;
    });
    expect(moving).toBeGreaterThan(40);
    expect(moving).toBeLessThan(160);
  });
});

describe('worked by hand from the printed figures', () => {
  it('plans', () => {
    const s = deskSheet(unit(1), 1);
    expect(cells(s)).toEqual(['1,700', '2,000', '1,500', '1,300']);
    expect(s.prompt.text).toMatch(/made 900 units a quarter.*costs ₹ 6 for each unit of the rise.*₹ 14 for each unit of the cut.*stock costs ₹ 15 a quarter/s);
    // 6,500 ÷ 4. −75, −450, −325, 0. 375 + 0 + 125 + 450. 725 × 6 + 950 × 15. 1,100 × 6 + 700 × 14.
    expect(values(s)).toEqual({ even: 1625, open: 450, held: 950, costA: 18600, costB: 16400, gap: 2200 });
  });

  it('months', () => {
    const s = deskSheet(unit(2), 1);
    expect(cells(s)).toEqual(['18 | 1,170', '26 | 1,690', '26 | 1,950', '22 | 2,090']);
    expect(s.prompt.text).toMatch(/unit costs ₹ 17 a month.*unit costs ₹ 42 more/s);
    // 6,900 ÷ 92. 180 + 440 + 440 + 0. × 17. 6,900 − 92 × 65 = 920. × 42.
    expect(values(s)).toEqual({ even: 75, held: 1060, costA: 18020, bought: 920, costB: 38640, gap: 20620 });
  });

  it('crew', () => {
    const s = deskSheet(unit(3), 1);
    expect(cells(s)).toEqual(['1,480', '1,520', '1,000', '1,320']);
    expect(s.prompt.text).toMatch(/employs 32 workers.*takes 4 hours.*gives 160 hours a month at ₹ 90.*costs ₹ 19,000 and laying one off ₹ 16,000/s);
    // 40 units each: 37, 38, 25, 33. 14 hired, 13 laid off. 133 × 14,400 + 4,74,000. Overtime (5 + 6 + 1) × 160. 128 × 14,400 + 1,920 × 180. Idle 7 × 160.
    expect(values(s)).toEqual({ months: 133, moves: 474000, costA: 2389200, over: 1920, costB: 2188800, idle: 1120 });
  });
});
