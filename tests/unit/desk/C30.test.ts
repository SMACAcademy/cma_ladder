import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P12/C30';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

deskSuite(units, { theory: ['C30.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('statements hold together', () => {
  it('overhead charged by activity is all the overhead, and P falls while R rises', () => sweep(unit(1), (s) => {
    const v = (l: RegExp, c: number) => line(s, /^Overhead charged/, l, c);
    const pools = s.prompt.tables![1]!.rows.map((r) => Number(r[1]!.replace(/[₹, ]/g, '')));
    expect([1, 2, 3].reduce((a, c) => a + v(/^Total/, c), 0)).toBe(pools.reduce((a, b) => a + b, 0));
    for (const c of [1, 2, 3]) expect(v(/^Machining/, c) + v(/^Setting/, c) + v(/^Buying/, c)).toBe(v(/^Total/, c));
    // Units × change in cost per unit adds to nothing: the overhead has only moved.
    const change = [1, 2, 3].map((c) => line(s, /^Change/, /^Rise/, c));
    expect(change.reduce((a, x, i) => a + x * v(/^Units/, i + 1), 0)).toBe(0);
    expect(change[0]!).toBeLessThan(0);
    expect(change[2]!).toBeGreaterThan(0);
    const hours = s.prompt.tables![1]!.rows[0]!.slice(3).map((x) => Number(x.replace(/,/g, '')));
    expect(hours[0]! * 2).toBeGreaterThan(hours.reduce((a, b) => a + b, 0));
  }));

  it('runs: units × overhead per unit gives back all the overhead', () => sweep(unit(2), (s) => {
    const num = (x: string) => Number(x.replace(/[₹, ]/g, ''));
    const [made, prime] = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(num));
    const spent = s.prompt.tables![1]!.rows.reduce((a, r) => a + num(r[1]!), 0);
    const charged = [1, 2, 3].reduce((a, c) => a + made![c - 1]! * (line(s, /^Cost per unit/, /^Cost per unit/, c) - prime![c - 1]!), 0);
    expect(charged).toBe(spent);
  }));

  it('services: both statements end in the same total profit, and the first service earns less by activity', () => sweep(unit(3), (s) => {
    const total = (k: RegExp) => line(s, k, /^Profit/, 3);
    expect(total(/hours billed$/)).toBe(total(/activity based$/));
    expect(line(s, /activity based$/, /^Profit/, 1)).toBeLessThan(line(s, /hours billed$/, /^Profit/, 1));
    for (const c of [1, 2, 3]) expect(line(s, /hours billed$/, /^Fees/, c) - line(s, /hours billed$/, /^Less: Pay/, c) - line(s, /hours billed$/, /^Less: Support/, c)).toBe(line(s, /hours billed$/, /^Profit/, c));
  }));

  it('theory: every firm and both forms of part (b) come up', () => {
    const [firms, forms] = [new Set<string>(), new Set<string>()];
    sweep(unit(4), (s) => {
      firms.add(s.prompt.text.split(' makes ')[0]!);
      forms.add(/exact cost/.test(s.prompt.text) ? 'reply' : 'one rate');
      expect([...s.answer[0]!.tables![0]!.rows.map((r) => r[1])].sort()).toEqual(['Batch', 'Facility', 'Product', 'Unit']);
    });
    expect([firms.size, forms.size]).toEqual([5, 2]);
  });
});

describe('worked by hand from the printed figures', () => {
  it('three products', () => {
    const s = deskSheet(unit(1), 12);
    expect(cells(s)).toEqual(['10,000 | 4,000 | 1,000', '₹ 70 | ₹ 110 | ₹ 175', '₹ 45 | ₹ 85 | ₹ 45', '4 | 2 | 2', '₹ 4,50,000 | Machine hours | 40,000 | 8,000 | 2,000', '₹ 1,74,000 | Set-ups | 10 | 4 | 15', '₹ 76,000 | Purchase orders | 20 | 24 | 32']);
    // 7,00,000 over 50,000 hours = 14; R 220 + 28 = 248.
    // Rates 9, 6,000 and 1,000. R: 18,000 + 90,000 + 32,000 = 1,40,000, or 140 a unit: 360.
    // P: 3,60,000 + 60,000 + 20,000 = 4,40,000, or 44: 159. Q: 72,000 + 24,000 + 24,000 = 1,20,000, or 30: 225.
    expect(values(s)).toEqual({ rate: 14, oldR: 248, chargedR: 140_000, newR: 360, newP: 159, newQ: 225 });
  });
  it('runs', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['1,200 | 1,250 | 1,450', '₹ 125 | ₹ 174 | ₹ 151', '2 | 1 | 4', '₹ 93,500 | Shared among the next three', '₹ 88,300 | Production runs', '₹ 33,100 | Requisitions', '₹ 12,800 | Production runs', '₹ 15,600 | Lots sent out']);
    expect(s.prompt.text).toMatch(/runs of 50 units.*lots of 10 units.*2 : 5 : 4/s);
    // Upkeep 93,500 / 11 = 8,500: 17,000, 42,500, 34,000. Runs 24 + 25 + 29 = 78; requisitions 48 + 25 + 116 = 189; lots 390.
    // 1,05,300 / 78 = 1,350; 75,600 / 189 = 400; 46,800 / 78 = 600; 15,600 / 390 = 40, or 4 a unit.
    // A run of P: 1,350 + 800 + 600 = 2,750, or 55 a unit; Q 2,350, or 47; R 3,550, or 71.
    expect(values(s)).toEqual({ pool: 105_300, perRun: 1350, perReq: 400, p: 184, q: 225, r: 226 });
  });
  it('services', () => {
    const s = deskSheet(unit(3), 12);
    expect(cells(s)).toEqual(['1,200 | 1,800', '₹ 5,28,000 | Number of clients | 70 | 50', '₹ 6,90,000 | Documents handled | 360 | 240', '₹ 3,96,000 | Computer hours | 1,200 | 1,000']);
    expect(s.prompt.text).toMatch(/both at ₹ 1,400 an hour.*are paid ₹ 500/s);
    // 16,14,000 / 3,000 = 538; 1,200 x (900 - 538) = 4,34,400.
    // 70/120 of 5,28,000 = 3,08,000; 360/600 of 6,90,000 = 4,14,000; 12/22 of 3,96,000 = 2,16,000: 9,38,000 in all.
    // 10,80,000 - 9,38,000 = 1,42,000; 16,20,000 - 6,76,000 = 9,44,000.
    expect(values(s)).toEqual({ rate: 538, old: 434_400, drawn: 938_000, newOne: 142_000, newTwo: 944_000 });
  });
});
