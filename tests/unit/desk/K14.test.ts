import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K14';
import type { DeskSheet } from '@/desk/types';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['K14.d5'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
const read = (s: DeskSheet, re: RegExp) => Number((re.exec(s.prompt.text)?.[1] ?? 'none').replace(/,/g, ''));

describe('answers hold together over many seeds', () => {
  it('has one whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([7, 14, 7, 7, 7]);
  });

  it('rules: the least price turns a loss into a gain, and the company saves what is left', () => {
    const extra = new Set<boolean>();
    sweep(unit(1), (s) => {
      const v = values(s) as Record<string, number>;
      const at = (l: RegExp, c: number) => line(s, /^Change in the profit/, l, c);
      expect(at(/^Marginal cost$/, 5)).toBe(-v.lost!);
      for (const l of [/^Marginal cost$/, /^Marginal cost plus/, /^Full cost/, /^Outside price/]) {
        expect(at(l, 5) > 0).toBe(at(l, 1) > v.least!);
        expect(at(l, 3) - at(l, 4)).toBeCloseTo(at(l, 5), 6);
      }
      // Buying only the shortfall outside, if that were allowed, beats the order exactly when the answer says so.
      const months = read(s, /next (\d+) months/);
      const short = read(s, /needs ([\d,]+) prepared/) - (read(s, /can prepare ([\d,]+)/) - read(s, /uses ([\d,]+) of them/));
      const unitCost = read(s, /ones at ₹ ([\d,]+)/) + read(s, /freight of ₹ ([\d,]+)/);
      const better = v.lost! > short * months * (unitCost - v.mc!);
      expect(all(s).includes('Ask the outside firm as well')).toBe(better);
      extra.add(better);
    });
    expect(extra.has(true)).toBe(true);
  });

  it('demand: full supply beats every smaller supply, whatever the outside price', () => {
    sweep(unit(2), (s) => {
      const v = values(s) as Record<string, number>;
      const rows = s.prompt.tables![0]!.rows.map((r) => r.map((c) => Number(c.replace(/[₹,\s]/g, ''))));
      const [cap, mc, need] = [read(s, /can make ([\d,]+)/), read(s, /marginal cost of ₹ ([\d,]+)/), read(s, /needs ([\d,]+) a year/)];
      const [buy, lorry] = [read(s, /outside at ₹ ([\d,]+)/), read(s, /year at ₹ ([\d,]+)/)];
      const gain = (sent: number) => Math.max(...rows.map(([p, u]) => Math.min(u!, cap - sent) * (p! - mc))) + sent * (buy - mc) + (sent === need ? lorry : 0) - v.most!;
      let top = -1;
      for (let sent = 0; sent < need; sent += 100) top = Math.max(top, gain(sent));
      expect(gain(need)).toBe(v.full);
      expect(v.full!).toBeGreaterThan(top);
      expect(top).toBeGreaterThanOrEqual(v.plan!);
    });
  });

  it('quotation: the statement adds up, and the quotation is above the outside offer', () => {
    sweep(unit(3), (s) => {
      const v = values(s) as Record<string, number>;
      const t = (l: RegExp) => line(s, /^Least price of a special/, l);
      expect(t(/^Marginal cost/) + t(/^Contribution lost/) + t(/^Depreciation/)).toBe(t(/^Least price/));
      const [quote, out] = [read(s, /manager quotes ₹ ([\d,]+)/), read(s, /delivered, at ₹ ([\d,]+)/)];
      expect(quote).toBeGreaterThan(out);
      expect(out).toBeGreaterThan(v.least!);
    });
  });

  it('service: the bills of both years, and one unit more costs the variable cost under the two-part charge', () => {
    sweep(unit(4), (s) => {
      const v = values(s) as Record<string, number>;
      const t = (l: RegExp, c: number) => line(s, /^Charge to/, l, c);
      for (const [c, k] of [[1, 'one'], [2, 'two']] as const) expect(t(/^Variable/, c) + t(/^Fixed/, c)).toBe(v[k]);
      expect(v.one! + v.use! + v.waste!).toBe(v.two);
    });
  });

  it('the article before a product or a part is right', () => {
    for (const k of [1, 2, 3, 4]) sweep(unit(k), (s) => expect(`${s.prompt.text} ${all(s)}`).not.toMatch(/\b[Aa] [aeio]\w+/));
  });

  it('theory: every case comes up', () => {
    const firms = new Set<string>();
    sweep(unit(5), (s) => firms.add(s.prompt.text.split(' is run')[0]!));
    expect(firms.size).toBe(3);
  });
});

describe('worked by hand from the printed figures (seed 11)', () => {
  it('rules', () => {
    // 140 + 60 + 16 = 216; 400 short a month × 6 × 200; 6,000 units.
    expect(values(deskSheet(unit(1), 11))).toEqual({ mc: 216, lost: 480_000, out: 324_000, least: 296, gain: 444_000 });
  });
  it('demand', () => {
    // 17,000 × 120 against 10,000 × 160; lorry 12 a unit; plan 3,000 × 144.
    expect(values(deskSheet(unit(2), 11))).toEqual({ most: 2_040_000, least: 304, top: 416, plan: 432_000, full: 1_120_000, lost: 688_000 });
  });
  it('quotation', () => {
    // 1,050 × 120; 36,000 + 27,000; 480 + 54; 3,500 × 24.
    expect(values(deskSheet(unit(3), 11))).toEqual({ lost: 126_000, tool: 63_000, least: 534, gain: 84_000 });
  });
  it('service', () => {
    // 2,60,000 with 2/5 of 16,80,000, then half of 17,20,000; the fee is half of 16,80,000.
    expect(values(deskSheet(unit(4), 11))).toEqual({ one: 932_000, two: 1_120_000, use: 168_000, waste: 20_000, bill: 1_100_000 });
  });
});

describe('K14.d2: reasons that fit the figures', () => {
  it('allows the five listed prices only, and blames outside sales only when a smaller transfer beats the plan', () => {
    const kinds = new Set<boolean>();
    sweep(unit(2), (s) => {
      expect(s.conventions.join(' ')).toContain('One of the five prices');
      const none = /No other part supply does better/.test(all(s));
      expect(all(s).includes('it sells units outside that would save the company more')).toBe(!none);
      kinds.add(none);
    });
    expect(kinds.size).toBe(2);
  });
});
