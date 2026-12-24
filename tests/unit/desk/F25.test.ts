import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F25';
import { deskSheet } from '@/desk/desk';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: ReturnType<typeof deskSheet>) => s.answer.map((a) => a.text).join('\n');

describe('worked by hand from the printed figures', () => {
  it('a bulk offer on 8,000 pumps: lots of 400 against lots of 800', () => {
    // Keeping one: 200 × 10% + 5 = 25, and 195 × 10% + 5 = 24.50 at the lower price.
    const [now, offer] = [20 * 250 + 200 * 25, 10 * 250 + 400 * 24.5 + 18_000];
    expect(values(deskSheet(unit(1), 7))).toEqual({ lot: Math.sqrt((2 * 8000 * 250) / 25), now, offer, off: 8000 * 5, diff: 40_000 - (offer - now) });
  });
  it('six materials worth 1,20,90,000 a year', () => {
    // A: timer switches 48 lakh and lubricant 42 lakh. B: 25.5 lakh. C: 5.4 lakh. Held for 1, 2 and 4 months.
    const s1 = 9_000_000 / 12 + 2_550_000 / 6 + 540_000 / 3;
    expect(values(deskSheet(unit(2), 7))).toEqual({ total: 12_090_000, a: 9_000_000, s0: 12_090_000 / 4, s1, saved: (12_090_000 / 4 - s1) * 0.18 });
  });
  it('just in time for purchases of 6.6 crore', () => {
    const freed = 13_750_000 - 1_650_000;
    expect(values(deskSheet(unit(3), 7))).toEqual({ freed, saved: freed * 0.16, extra: 660_000 + 140_000, diff: 1_936_000 - 800_000 - 2 * 140_000 });
  });
});

describe('the printed answers hold over many seeds', () => {
  it('bulk offer: the present lot is the cheapest at the old price, columns add up, and both decisions occur', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const v = values(s);
      const f = (l: RegExp, c: number) => line(s, /^Yearly costs that change/, l, c);
      expect(f(/^Ordering/, 1)).toBe(f(/^Keeping/, 1));
      expect(f(/^Ordering/, 1) + f(/^Keeping/, 1)).toBe(v.now);
      expect(f(/^Ordering/, 2) + f(/^Keeping/, 2) + f(/^Rent/, 2)).toBe(v.offer);
      const take = /should \*\*accept\*\*/.test(all(s));
      expect(take).toBe(v.off! > v.offer! - v.now!);
      seen.add(take);
    });
    expect(seen.size).toBe(2);
  });
  it('classes: the six values are in falling order, and the shares of the classes add to the whole', () => {
    sweep(unit(2), (s) => {
      const rows = s.answer[0]!.tables![0]!.rows as string[][];
      const v = rows.slice(0, 6).map((r) => Number(r[2]!.replace(/,/g, '')));
      expect([...v].sort((a, b) => b - a)).toEqual(v);
      expect(v.reduce((a, b) => a + b, 0)).toBe(values(s).total);
      expect(v[0]! + v[1]!).toBe(values(s).a);
      expect(values(s).s1).toBeLessThan(values(s).s0!);
    });
  });
  it('just in time: the decision follows from the figures, one more stop than the plan bears would make a loss, and both occur', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const v = values(s);
      const each = Number(/stop would cost ₹ ([\d,]+)/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const stops = Number(/plant (\d+) times/.exec(s.prompt.text)![1]);
      const net = v.saved! - v.extra! - stops * each;
      expect(Math.abs(net)).toBe(v.diff);
      expect(/should go ahead/.test(all(s))).toBe(net > 0);
      const most = /plan bears (no stop at all|one stop|(\d+) stops)/.exec(all(s))!;
      const cap = most[2] ? Number(most[2]) : most[1] === 'one stop' ? 1 : 0;
      expect(v.saved! - v.extra! - cap * each).toBeGreaterThanOrEqual(0);
      expect(v.saved! - v.extra! - (cap + 1) * each).toBeLessThan(0);
      seen.add(net > 0);
    });
    expect(seen.size).toBe(2);
  });
});
