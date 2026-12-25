import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V18';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V18.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const col = (s: DeskSheet, i: number) => s.prompt.tables![0]!.rows.map((r) => Number(r[i]!.replace(/,/g, '')));

describe('worked by hand from the printed figures', () => {
  it('ten days: rises less falls give the whole move, and the trade ends in a gain or a loss', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const p = col(s, 1);
      expect(c.rises! - c.falls!).toBe(p[9]! - p[0]!);
      expect(c.rsi! > 50).toBe(p[9]! > p[0]! && c.rsi !== 50);
      const rows = s.answer[0]!.tables![0]!.rows;
      expect(rows.map((r) => r[4])).toEqual(rows.map((r) => (Number(r[0]) >= c.day! ? 'above' : 'below')));
      rows.forEach((r) => {
        const d = Number(r[0]);
        expect(Number(r[2])).toBeCloseTo((p[d - 1]! + p[d - 2]! + p[d - 3]!) / 3, 2);
      });
      seen.add(s.answer[6]!.text.includes('win by') ? 'gain' : 'loss');
      seen.add(s.answer[4]!.text.includes('does not confirm') ? 'against' : 'with');
    });
    expect([...seen].sort()).toEqual(['against', 'gain', 'loss', 'with']);
  });

  it('ten days: the low named in (a) comes before the crossing, ties and later lows included', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const p = col(s, 1);
      const day = values(s).day!;
      const text = s.answer[1]!.text;
      const [, low, days] = /lowest close up to then was ₹ ([\d,]+), on days? ([\d, and]+)\. When/.exec(text)!;
      const before = p.slice(0, day - 1);
      const least = Math.min(...before);
      expect(Number(low)).toBe(least);
      expect(days!.match(/\d+/g)!.map(Number)).toEqual(before.flatMap((x, i) => (x === least ? [i + 1] : [])));
      expect(p[day - 1]!).toBeGreaterThan(least);
      expect(Number(/stands ₹ ([\d,]+) higher/.exec(text)![1])).toBe(p[day - 1]! - least);
      const later = Math.min(...p.slice(day));
      expect(text.includes('misled')).toBe(later < least);
      if (later < least) expect(text).toContain(`on day ${p.lastIndexOf(later) + 1}, the share closes at ₹ ${later}, below`);
      seen.add(days!.includes('and') ? 'tie' : 'one').add(later < least ? 'misled' : 'held');
    }, 1000);
    expect([...seen].sort()).toEqual(['held', 'misled', 'one', 'tie']);
  });

  it('the rule for sale: it may win, lose or lag behind holding', () => {
    const seen = new Set<string>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const [b, x] = [col(s, 1), col(s, 2)];
      const lot = Number(/with (\d+) shares each/.exec(s.prompt.text)![1]);
      expect(c.gross).toBe(lot * x.reduce((t, v, i) => t + v - b[i]!, 0));
      const lost = s.answer[1]!.text.includes('a loss of');
      expect(lost).toBe(c.costs! > c.gross!);
      const edge = Number(/= ([\d.]+)% of the value/.exec(s.answer[2]!.text)![1]);
      expect(edge > Number(/costs ([\d.]+)%/.exec(s.prompt.text)![1])).toBe(!lost);
      seen.add(lost ? 'loss' : s.answer[3]!.text.includes('The rule did better') ? 'better' : 'behind');
    });
    expect([...seen].sort()).toEqual(['behind', 'better', 'loss']);
  });

  it('nine points: the middle one stands out, the break is real, and tops and bottoms both occur', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const p = col(s, 2);
      const top = p[5]! > c.neck!;
      for (const i of [3, 7]) expect(top ? p[5]! - p[i]! : p[i]! - p[5]!).toBeGreaterThan(10);
      expect(top ? p[8]! < Math.min(p[4]!, p[6]!) : p[8]! > Math.max(p[4]!, p[6]!)).toBe(true);
      expect(Math.abs(c.target! - c.neck!)).toBe(c.height);
      const trend = top ? 1 : -1;
      expect([(p[3]! - p[1]!) * trend, (p[5]! - p[3]!) * trend, (p[2]! - p[0]!) * trend, (p[4]! - p[2]!) * trend].every((d) => d > 0)).toBe(true);
      seen.add(top ? 'top' : 'bottom');
      seen.add(s.answer[2]!.text.includes('may fail') ? 'thin' : 'heavy');
    });
    expect(seen.size).toBe(4);
  });

  it('remarks: right and wrong ones are mixed', () => {
    const verdicts = new Set<string>();
    sweep(unit(4), (s) => s.answer.slice(0, 4).forEach((a) => verdicts.add(/\) ([^.]+)\.\*\*/.exec(a.text)![1]!)));
    expect(verdicts.size).toBeGreaterThanOrEqual(5);
  });
});
