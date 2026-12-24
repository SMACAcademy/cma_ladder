import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/K13';
import type { DeskSheet } from '@/desk/types';
import { line, sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['K13.d5'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
const num = (x: string | undefined) => Number((x ?? 'none').replace(/[₹,%\s]/g, ''));
const read = (s: DeskSheet, re: RegExp) => num(re.exec(s.prompt.text)?.[1]);

describe('answers hold together over many seeds', () => {
  it('has two whole questions', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 14, 7, 7, 7]);
  });

  it('markets: no single price, pair of prices or sharing of units does better', () => {
    const advice = new Set<boolean>();
    sweep(unit(1), (s) => {
      const v = values(s) as Record<string, number>;
      const [c, f, one, plant] = [read(s, /variable cost of ₹ ([\d,]+)/), read(s, /packing add ₹ ([\d,]+)/), read(s, /best single price, ₹ ([\d,]+)/), read(s, /Only ([\d,]+) units/)];
      const [a, ka, b, kb] = [read(s, /at home: P = ([\d,]+)/), read(s, /at home: P = [\d,]+ − Q ÷ (\d+)/), read(s, /abroad: P = ([\d,]+)/), read(s, /abroad: P = [\d,]+ − Q ÷ (\d+)/)];
      const home = (p: number) => Math.max(0, ka * (a - p)) * (p - c);
      const away = (p: number) => Math.max(0, kb * (b - p)) * (p - c - f);
      let [single, h, w] = [0, 0, 0];
      for (let p = c; p <= a; p += 1) {
        single = Math.max(single, home(p) + away(p));
        h = Math.max(h, home(p));
        w = Math.max(w, away(p));
      }
      expect(single).toBeCloseTo(v.c1!, 3);
      expect(home(one) + away(one)).toBeCloseTo(v.c1!, 3);
      expect(h + w).toBeCloseTo(v.c2!, 3);
      let short = 0;
      for (let q = 0; q <= plant; q += 10) short = Math.max(short, q * (a - q / ka - c) + (plant - q) * (b - (plant - q) / kb - c - f));
      expect(short).toBeLessThanOrEqual(v.c3! + 1e-3);
      expect(short).toBeGreaterThan(v.c3! * 0.999);
      const back = read(s, /at a cost of ₹ ([\d,]+) each/);
      const safe = all(s).includes('The plan is safe');
      expect(safe).toBe(back > v.pa! - v.pb!);
      advice.add(safe);
    }, 80);
    expect(advice.size).toBe(2);
  });

  it('rooms: every number of blocks is tried, and the party is accepted only for a gain', () => {
    const [party, plans, over] = [new Set<boolean>(), new Set<string>(), new Set<number>()];
    sweep(unit(2), (s) => {
      const v = values(s) as Record<string, number>;
      const [rooms, low, full, c] = [read(s, /has (\d+) rooms/), read(s, /ahead at ₹ ([\d,]+)/), read(s, /last days and pay ₹ ([\d,]+)/), read(s, /in use costs ₹ ([\d,]+)/)];
      const chance = s.prompt.tables![0]!.rows.map((r) => num(r[1]) / 100);
      const worth = (keep: number) => (rooms - keep) * (low - c) + chance.slice(0, keep / 10).reduce((a, b) => a + 10 * b * (full - c), 0);
      for (const k of [0, 10, 20, 30, 40, 50]) expect(worth(k)).toBeLessThanOrEqual(v.best! + 1e-6);
      expect(worth(v.kept!)).toBeCloseTo(v.best!, 6);
      expect(line(s, /^Expected contribution of the night/, /^Expected/, 1)).toBe(v.best);
      expect(line(s, /^Expected contribution of the night/, /^Expected/, 2)).toBe(v.manager);
      const stay = s.prompt.tables![1]!.rows.map((r) => num(r[1]));
      expect(stay.reduce((a, b) => a + b, 0)).toBe(100);
      const gain = read(s, /asks for (\d+) rooms/) * (read(s, /none, at ₹ ([\d,]+)/) - low) + read(s, /contribution of ₹ ([\d,]+)/);
      expect(Math.abs(gain)).toBe(v.effect);
      expect(all(s).includes('Accept the party.')).toBe(gain > 0);
      party.add(gain > 0);
      plans.add(/“since a sold/.test(s.prompt.text) ? 'none' : read(s, /keep (\d+) rooms for late/) > v.kept! ? 'many' : 'few');
      over.add(num(/So take \*\*(\d)/.exec(all(s))?.[1]));
    });
    expect([party.size, plans.size]).toEqual([2, 3]);
    expect(over.size).toBeGreaterThan(1);
  });

  it('shop: the web page just pays at the least number of sales, and both results come up', () => {
    const results = new Set<boolean>();
    sweep(unit(3), (s) => {
      const v = values(s) as Record<string, number>;
      const [shop, cost] = [read(s, / at ₹ ([\d,]+)\. A shop/), read(s, /maker is ₹ ([\d,]+)/)];
      // Forward again from the maker to the buyer.
      expect((v.maker! * (1 + read(s, /mark-up of (\d+)%/) / 100)) / (1 - read(s, /margin of (\d+)%/) / 100)).toBeCloseTo(shop, 6);
      expect(v.maker! - cost).toBe(v.cs);
      const fixed = read(s, /would cost ₹ ([\d,]+) a year/);
      const share = read(s, /Of these, (\d+)%/) / 100;
      const at = (n: number) => n * v.cw! - n * share * v.cs! - fixed;
      expect(at(v.least!)).toBeGreaterThanOrEqual(-1e-6);
      expect(at(v.least! - 1)).toBeLessThan(0);
      const gain = at(read(s, /sell ([\d,]+) units there/));
      expect(Math.abs(gain)).toBeCloseTo(v.gain!, 6);
      expect(all(s).includes('the page pays, with')).toBe(gain > 0);
      results.add(gain > 0);
    });
    expect(results.size).toBe(2);
  });

  it('better: the recommended rise is the best of the three, and each of them wins at times', () => {
    const wins = new Set<number>();
    sweep(unit(4), (s) => {
      const v = values(s) as Record<string, number>;
      const rows = [1, 2, 3].map((c) => ({
        stay: line(s, /^Yearly result/, /^Buyers/, c),
        each: line(s, /^Yearly result/, /^Contribution per/, c),
        result: line(s, /^Yearly result/, /^Result/, c),
      }));
      const advert = read(s, /spend ₹ ([\d,]+)/);
      for (const x of rows) expect(x.stay * x.each - advert).toBe(x.result);
      expect(Math.max(...rows.map((x) => x.result))).toBe(v.top);
      const i = rows.findIndex((x) => x.result === v.top);
      const rise = num(s.prompt.tables![0]!.rows[i]![0]);
      expect(num(/new version at ₹ ([\d,]+)/.exec(all(s))?.[1])).toBe(read(s, / at ₹ ([\d,]+), with/) + rise);
      expect(rise).toBeLessThan(v.most!);
      expect(rows[i]!.each * v.need! - advert).toBeGreaterThanOrEqual(v.now!);
      expect(rows[i]!.each * (v.need! - 1) - advert).toBeLessThan(v.now!);
      wins.add(i);
    });
    expect(wins.size).toBe(3);
  });

  it('theory: every case comes up', () => {
    const firms = new Set<string>();
    sweep(unit(5), (s) => firms.add(s.prompt.text.split(' asks')[0]!));
    expect(firms.size).toBe(3);
  });
});

describe('K13.d3: sales that the traders may drop', () => {
  it('never lets the shops lose more units than they still sell', () => {
    const kinds = new Set<string>();
    sweep(unit(3), (s) => {
      const left = num(/the ([\d,]+) units that they still sell/.exec(all(s))?.[1]);
      const lost = num(/If ([\d,]+) units a year were lost/.exec(all(s))?.[1]);
      const v = values(s) as Record<string, number>;
      if (Number.isFinite(left)) {
        expect(left * v.cs!).toBeLessThan(v.gain!);
        kinds.add('all');
      }
      if (Number.isFinite(lost)) {
        expect(lost * v.cs!).toBeGreaterThan(v.gain!);
        kinds.add('some');
      }
    });
    expect(kinds.size).toBeGreaterThan(0);
  });
});
