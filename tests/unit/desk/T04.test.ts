import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P09/T04';
import { cells, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['T04.d5'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (x: string) => Number(x.replace(/[*,]/g, ''));

describe('answers hold together over many seeds', () => {
  it('rating: the order of the two best sites turns with the weights', () => {
    const best = new Set<string>();
    sweep(unit(1), (s) => {
      const v = values(s);
      const [first, second] = [s.checkpoints[3]!.label.at(-1)!, s.checkpoints[4]!.label.at(-1)!];
      expect(v[`site${first}`]!).toBe(Math.max(v.siteP!, v.siteQ!, v.siteR!));
      expect(v[`site${second}`]!).toBeLessThan(v[`site${first}`]!);
      expect(v.newSecond!).toBeGreaterThan(v.newFirst!);
      best.add(first);
    });
    expect(best.size).toBe(3);
  });

  it('warehouse: either plot can be the better one', () => {
    let one = 0;
    sweep(unit(2), (s) => {
      const better = values(s).one! < values(s).two!;
      if (better) one++;
      expect(s.answer[3]!.text).toContain(`Plot ${better ? 1 : 2} causes`);
    });
    expect(one).toBeGreaterThan(50);
    expect(one).toBeLessThan(150);
  });

  it('volume: the best site is the middle one or the last one', () => {
    let middle = 0;
    sweep(unit(3), (s) => {
      const u = Number(/sell ([\d,]+) units/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      expect(u).toBeGreaterThan(values(s).low!);
      if (u < values(s).high!) middle++;
    });
    expect(middle).toBeGreaterThan(50);
    expect(middle).toBeLessThan(150);
  });

  it('two exchanges: plan 1 is worse and plan 2 better than today, and each starts from the present layout', () => {
    sweep(unit(6), (s) => {
      const v = values(s);
      expect(v.first!).toBeGreaterThan(v.now!);
      expect(v.second!).toBeLessThan(v.now!);
      const rooms = (t: { rows: string[][] }) => t.rows.flatMap((r) => r.slice(1));
      const today = rooms(s.prompt.tables![0]!);
      for (const plan of s.answer[0]!.tables!) expect(rooms(plan).filter((x, i) => x !== today[i])).toHaveLength(2);
    });
  });

  it('layout: the list of twelve orders holds the best one, once, and also the present one', () => {
    sweep(unit(4), (s) => {
      const rows = s.answer[1]!.tables![0]!.rows;
      expect(new Set(rows.map((r) => r[0]!.replace(/\*/g, ''))).size).toBe(12);
      expect(Math.min(...rows.map((r) => num(r[1]!)))).toBe(values(s).best);
      expect(rows.filter((r) => num(r[1]!) === values(s).best)).toHaveLength(1);
      const today = /left to right: (.+?)\. It/.exec(s.prompt.text)![1]!.split(', ');
      const row = rows.find((r) => [today.join(', '), [...today].reverse().join(', ')].includes(r[0]!));
      expect(num(row![1]!)).toBe(values(s).now);
    });
  });
});

describe('worked by hand from the printed figures', () => {
  it('rating', () => {
    const s = deskSheet(unit(1), 1);
    expect(cells(s)).toEqual(['30% | 90 | 60 | 40', '15% | 50 | 60 | 90', '20% | 50 | 40 | 60', '10% | 60 | 40 | 90', '25% | 70 | 80 | 70']);
    // P: 27 + 7.5 + 10 + 6 + 17.5. Q: 18 + 9 + 8 + 4 + 20. R: 12 + 13.5 + 12 + 9 + 17.5. Then P − 9 + 5 and R − 4 + 6.
    expect(values(s)).toEqual({ siteP: 68, siteQ: 59, siteR: 64, newFirst: 64, newSecond: 66 });
  });

  it('warehouse', () => {
    const s = deskSheet(unit(2), 1);
    expect(cells(s)).toEqual(['115 | 110 | 100', '65 | 55 | 250', '50 | 85 | 200', '100 | 95 | 200']);
    expect(s.prompt.text).toMatch(/plot 1 at \(74, 85\) and plot 2 at \(58, 63\).*costs ₹ 4 for/s);
    // 57,750 and 60,750 over 750. 6,600 + 9,750 + 4,800 + 7,200. 10,400 + 3,750 + 6,000 + 14,800. 6,600 × 48.
    expect(values(s)).toEqual({ x: 77, y: 81, one: 28350, two: 34950, fewer: 6600, save: 316800 });
  });

  it('layout', () => {
    const s = deskSheet(unit(4), 1);
    expect(s.prompt.text).toMatch(/right: Mixing, Pressing, Weighing, Filling\. It is 20 m.*costs ₹ 50 for each 1,000 m, and there are 250.*move costs ₹ 1,45,000/s);
    expect(cells(s)).toEqual(['60', '40', '80', '80', '160']);
    // In steps: 120 + 40 + 80 + 80 + 480 = 800. Best Weighing, Filling, Mixing, Pressing: 120 + 120 + 80 + 80 + 160 = 560. × 20 m.
    expect(values(s)).toEqual({ now: 16000, best: 11200, save: 60000, months: 29 });
  });

  it('two exchanges', () => {
    const s = deskSheet(unit(6), 1);
    expect(cells(s)).toEqual(['Store | Sewing | Packing', 'Pressing | Washing | Cutting', '65', '40', '5', '5', '15', '5', '75', '40']);
    expect(s.prompt.text).toMatch(/Plan 1 lets \*\*Store and Cutting.*Plan 2 lets \*\*Cutting and Washing.*costs ₹ 5, and the works runs on 250/s);
    // 195 + 40 + 10 + 5 + 30 + 5 + 150 + 120. Plan 1: 195 + 80 + 5 + 10 + 30 + 5 + 150 + 120. Plan 2: 130 + 40 + 10 + 5 + 30 + 5 + 75 + 120.
    expect(values(s)).toEqual({ now: 555, first: 595, second: 415, rise: 40, fall: 140, save: 175000 });
  });

  it('volume', () => {
    const s = deskSheet(unit(3), 1);
    const [a, b, c] = [0, 1, 2].map((k) => {
      const col = s.prompt.tables![0]!.rows.map((r) => Number(r[k + 1]!.replace(/[^\d]/g, '')));
      return [col[0]! + col[1]! + col[2]!, col[3]! + col[4]! + col[5]!] as const;
    }).sort((x, y) => x[0] - y[0]) as [readonly [number, number], readonly [number, number], readonly [number, number]];
    const v = values(s);
    // At each limit, two sites cost the same and the third costs more.
    expect(a[0] + a[1] * v.low!).toBe(b[0] + b[1] * v.low!);
    expect(b[0] + b[1] * v.high!).toBe(c[0] + c[1] * v.high!);
    expect(c[0] + c[1] * v.low!).toBeGreaterThan(b[0] + b[1] * v.low!);
    expect(a[0] + a[1] * v.high!).toBeGreaterThan(b[0] + b[1] * v.high!);
  });
});
