import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C24';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { cells, line, sweep, values } from './C22.kit';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');

describe('answers hold together over many seeds', () => {
  it('the mix uses every hour, and no other mix with the promise kept earns more', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const row = (l: string) => s.prompt.tables![0]!.rows.find((r) => r[0] === l)!.slice(1).map((c) => Number(c.replace(/[₹,\s]/g, '')));
      const [p, m, w, h, d] = ['Selling price per unit', 'Direct material per unit', 'Direct wages per unit', 'Machine hours per unit', 'Most that can be sold (units)'].map(row) as [number[], number[], number[], number[], number[]];
      const c = p.map((x, i) => x - m[i]! - w[i]!);
      const hours = Number(/only ([\d,]+) machine/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const promise = /([\d,]+) units of ([ABC]) are/.exec(s.prompt.text)!;
      const z = 'ABC'.indexOf(promise[2]!);
      const base = Number(promise[1]!.replace(/,/g, ''));
      let top = 0;
      for (const o of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
        let left = hours - base * h[z]!;
        let earned = base * c[z]!;
        for (const i of o) { const u = Math.min(d[i]! - (i === z ? base : 0), left / h[i]!); left -= u * h[i]!; earned += u * c[i]!; }
        top = Math.max(top, earned);
      }
      expect(values(s).earned).toBeCloseTo(top, 6);
      expect(line(s, /^Use of/, /^Total/, 2)).toBe(hours);
      expect(s.checkpoints.find((c) => c.id === 'gain')?.label).toMatch(/Do not accept/.test(all(s)) ? /^Loss if/ : /^Gain if/);
      seen.add(/Do not accept/.test(all(s)));
    });
    expect(seen.size).toBe(2);
  });

  it('make or buy: the table adds up, and both kinds of advice come up', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const f = (l: RegExp) => line(s, /^Net cost/, l);
      expect(f(/^Price/) - f(/^Less/) + f(/^Add/)).toBe(f(/^Net cost/));
      const m = (l: RegExp) => line(s, /^Making/, l);
      expect(m(/^Direct material/) + m(/^Direct wages/) + m(/^Variable/) + m(/^Supervisor/)).toBe(m(/^Cost that/));
      expect(/\*\*Buy the part/.test(all(s))).toBe((v.net as number) < (v.stop as number));
      seen.add((v.net as number) < (v.stop as number));
    });
    expect(seen.size).toBe(2);
  });

  it('export order: at the lowest price the profit does not move, and both decisions come up', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const v = values(s);
      const [low, order, offer] = [/Lowest price: ₹ ([\d,.]+)\.$/m.exec(all(s))![1]!, /unit for ([\d,]+) units/.exec(s.prompt.text)![1]!, /offers ₹ ([\d,]+)/.exec(s.prompt.text)![1]!].map((x) => Number(x.replace(/,/g, ''))) as [number, number, number];
      expect(Math.abs((offer - low) * order - ((v.after as number) - (v.profit as number)))).toBeLessThan(0.006 * order);
      expect(/\*\*Accept the order/.test(all(s))).toBe((v.after as number) > (v.profit as number));
      seen.add((v.after as number) > (v.profit as number));
    });
    expect(seen.size).toBe(2);
  });

  it('closing: the columns add up, and both kinds of advice come up', () => {
    const seen = new Set<boolean>();
    sweep(unit(4), (s) => {
      const f = (l: RegExp, c: number) => line(s, /^Working on/, l, c);
      for (const c of [1, 2]) expect(f(/^Rent/, c) + f(/^Salaries/, c) + f(/^Fixed power/, c) + f(/^Guards/, c) + f(/^Closing/, c)).toBe(f(/^Total/, c));
      expect(f(/^Total/, 1) - f(/^Contribution/, 1)).toBe(f(/^Loss/, 1));
      const run = f(/^Loss/, 1) < f(/^Loss/, 2);
      expect(/\*\*Work on/.test(all(s))).toBe(run);
      expect(s.checkpoints.find((c) => c.id === 'better')?.label).toMatch(run ? /firm works on$/ : /firm closes$/);
      seen.add(run);
    });
    expect(seen.size).toBe(2);
  });
});

describe('worked by hand from the printed figures', () => {
  it('mix', () => {
    const s = deskSheet(unit(1), 11);
    expect(cells(s)).toEqual(['₹ 182 | ₹ 315 | ₹ 277', '₹ 55 | ₹ 110 | ₹ 149', '₹ 52 | ₹ 85 | ₹ 40', '5 | 6 | 4', '1,200 | 700 | 600']);
    expect(s.prompt.text).toMatch(/only 5,140 machine hours .* 200 units of A .*/);
    expect(s.conventions[0]).toContain('₹ 44,000');
    // 5,140 hours at C's ₹ 22 would earn 1,13,080. The 1,000 hours on A earn 7 less and the 1,740 on B earn 2 less: 1,02,600.
    expect(values(s)).toEqual({ need: 6000 + 4200 + 2400, second: 290, earned: 113_080 - 7000 - 3480, profit: 58_600, gain: 1800 });
  });

  it('make or buy', () => {
    const s = deskSheet(unit(2), 11);
    expect(cells(s)).toEqual(['₹ 72 a unit', '₹ 39 a unit', '₹ 24 a unit', '₹ 20,000 a year', '₹ 1,90,000 a year']);
    expect(s.prompt.text).toContain('10,000 pumps');
    expect(s.prompt.text).toContain('₹ 154 each');
    expect(s.prompt.text).toContain('12,000 units a year of a new product with a contribution of ₹ 17 a unit, after hiring a tool at ₹ 4,000');
    // A pump costs 135 + 2 = 137 to make; the space earns 20 a pump, so 157 is the limit and 154 is 3 better.
    expect(values(s)).toEqual({ stop: 1_370_000, buy: 1_540_000, earns: 200_000, net: 1_340_000, most: 157 });
  });

  it('export order', () => {
    const s = deskSheet(unit(3), 11);
    expect(cells(s).map((c) => /₹ ([\d,]+)/.exec(c)![1])).toEqual(['263', '132', '45', '29', '5', '5,59,000', '11', '11', '6']);
    expect(s.prompt.text).toMatch(/make 18,000 units a year and sells 16,500 in India.* offers ₹ 255 a unit for 2,400 units/);
    // With the order 15,600 units stay in India at 52 each: 8,11,200 + 2,400 × 33 − 5,59,000 = 3,31,400.
    expect(values(s)).toEqual({ profit: 858_000 - 559_000, gain: 79_200, lost: 900, given: 46_800, after: 331_400 });
  });

  it('closing for a season', () => {
    const s = deskSheet(unit(4), 11);
    expect(cells(s).map((c) => /₹ ([\d,]+)/.exec(c)![1])).toEqual(['75', '23,000', '38,200', '5,000', '5,000', '28,000']);
    expect(s.prompt.text).toMatch(/season of 4 months.* only 1,800 units a month, at a reduced price of ₹ 99/);
    // A month: 43,200 − 66,200 = 23,000 lost. Closed: 28,000 a month and 7,000 spread = 35,000. Difference 12,000 = 500 units at 24.
    expect(values(s)).toEqual({ earned: 172_800, loss: 92_000, shut: 140_000, better: 48_000, point: 1300 });
  });
});
