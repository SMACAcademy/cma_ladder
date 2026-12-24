import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N16';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['N16.d5'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (s: string) => Number(s.replace(/[₹%,*\s+]/g, '').replace('−', '-'));
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const read = (s: DeskSheet, re: RegExp) => num(re.exec(s.prompt.text)![1]!);
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const tables = (s: DeskSheet) => [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])];
const series = (s: DeskSheet) => s.prompt.tables![0]!.rows.flatMap((r) => r.slice(1).map((x) => (x === '–' ? NaN : num(x))));

describe('worked by hand from the printed figures', () => {
  it('no table is wider than seven columns, and no box carries the label “units”', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of tables(s)) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      for (const c of s.checkpoints) expect(c.unit).not.toBe('units');
    });
  });

  it('works: trend, season, forecast and both plans; no mixture is cheaper', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const y = series(s);
      const four = (i: number) => y[i]! + y[i + 1]! + y[i + 2]! + y[i + 3]!;
      const trend = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (four(i) + four(i + 1)) / 8);
      const rise = (trend[7]! - trend[0]!) / 7;
      expect([c.last, c.rise]).toEqual([trend[7], rise]);
      const by = [0, 1, 2, 3].map((q) => [2, 3, 4, 5, 6, 7, 8, 9].filter((i) => i % 4 === q).map((i) => y[i]! - trend[i - 2]!));
      const mean = by.map((d) => sum(d) / d.length);
      const amounts = mean.map((m) => m - sum(mean) / 4);
      expect(sum(amounts)).toBeCloseTo(0, 9);
      const next = amounts.map((a, q) => trend[7]! + rise * (q + 3) + a);
      const can = read(s, /can make ([\d,]+)/);
      const p = next.indexOf(Math.max(...next));
      expect(next.filter((n) => n > can)).toEqual([c.peak]);
      expect(c.season).toBe(amounts[p]);
      const [over, rent, keep] = [read(s, /costs ₹ ([\d,]+) more for/), read(s, /rent is ₹ ([\d,]+)/), read(s, /costs ₹ ([\d,]+) on top/)];
      const short = c.peak! - can;
      expect(can - next[p - 1]!).toBeGreaterThan(short);
      const costs = Array.from({ length: short + 1 }, (_, n) => (n > 0 ? rent + n * keep : 0) + (short - n) * over);
      expect([c.extra, c.store]).toEqual([costs[0], costs[short]]);
      expect(Math.min(...costs)).toBe(Math.min(c.extra!, c.store!));
      const [, tie = '', first = ''] = /= \*\*([\d,]+)\*\* [^*]+\. At this number, both plans cost the same\. From \*\*([\d,]+)\*\* on/.exec(all(s))!;
      const even = num(tie);
      expect(rent + even * keep).toBe(even * over);
      // The store is cheaper from the next whole number on, not at the tie itself.
      expect(num(first)).toBe(even + 1);
      expect(rent + num(first) * keep).toBeLessThan(num(first) * over);
      // Nobody can look back at a quarter of the new year before April.
      const renting = c.store! < c.extra!;
      const advice = s.answer.at(-1)!.text;
      expect(advice.includes('before any quarter of')).toBe(renting && p === 1);
      if (renting && p > 1) expect(advice).toContain('and correct it before the store is rented');
      if (!renting) expect(advice).toMatch(/sales from April on with the forecast and correct it before \D+ begins/);
      seen.add(c.store! < c.extra!);
      expect(all(s).includes('Rent the store and make')).toBe(c.store! < c.extra!);
    });
    expect(seen.size).toBe(2);
  });

  it('staff: line, indices and people, with whole decimals and with rounded ones', () => {
    const more: number[] = [];
    sweep(unit(2), (s) => {
      const c = values(s);
      const y = series(s);
      const x = [-7, -5, -3, -1, 1, 3, 5, 7];
      expect(c.a).toBe(sum(y) / 8);
      expect(c.b).toBe(sum(y.map((v, i) => v * x[i]!)) / 168);
      const pc = y.map((v, i) => (100 * v) / (c.a! + c.b! * x[i]!));
      const mean = [0, 1, 2, 3].map((q) => (pc[q]! + pc[q + 4]!) / 2);
      const idx = mean.map((m) => Math.round((400 * m) / sum(mean)));
      expect(sum(idx)).toBe(400);
      expect(c.index).toBe(idx[0]);
      expect(c.next).toBe(Math.round(((c.a! + 9 * c.b!) * idx[0]!) / 100));
      const [staff, each] = [read(s, /It has (\d+)/), read(s, /each can \D+(\d+)/)];
      expect((c.need! - 1) * each).toBeLessThan(c.next!);
      expect(c.need! * each).toBeGreaterThanOrEqual(c.next!);
      const extra = Math.max(0, c.need! - staff);
      more.push(extra);
      expect(all(s).includes(`**The ${staff} `)).toBe(extra === 0);
      if (extra > 0) expect(all(s)).toContain(`needs **${extra} more**`);
      // The real change, once the season is out.
      const real = Math.round((100 * y[7]!) / idx[3]!) - Math.round((100 * y[6]!) / idx[2]!);
      expect(num(/the change is \*\*([^*]+)\*\*/.exec(all(s))![1]!)).toBe(real);
      expect(Math.abs(y[7]! - y[6]!)).toBe(read(s, /we had ([\d,]+)/));
    });
    expect(more.filter((n) => n === 0).length).toBeGreaterThan(20);
    expect(more.filter((n) => n > 0).length).toBeGreaterThan(20);
  });

  it('hands: chain, indices, and the cheapest staff out of all numbers', () => {
    const places = new Set<number>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const v = series(s);
      const link = [0, 1, 2, 3].map((q) => { const xs = [v[q]!, v[q + 4]!, v[q + 8]!].filter((n) => !Number.isNaN(n)); return sum(xs) / xs.length; });
      const chain = [100];
      for (const q of [1, 2, 3, 0]) chain.push((chain.at(-1)! * link[q]!) / 100);
      const flat = [0, 1, 2, 3].map((q) => chain[q]! - (q * (chain[4]! - 100)) / 4);
      const idx = flat.map((f) => Math.round(f / (sum(flat) / 400)));
      expect(sum(idx)).toBe(400);
      const [year, hand, pay, temp] = [read(s, /gives ([\d,]+)/), read(s, /worker packs ([\d,]+)/), read(s, /staff costs ₹ ([\d,]+)/), read(s, /single quarter costs ₹ ([\d,]+)/)];
      const hands = idx.map((i) => Math.ceil((year / 4) * (i / 100) / hand - 1e-9));
      const cost = (n: number) => 4 * n * pay + sum(hands.map((h) => Math.max(0, h - n))) * temp;
      const plans = Array.from({ length: Math.max(...hands) + 1 }, (_, n) => cost(n));
      expect(c.cost).toBe(Math.min(...plans));
      expect(plans.filter((x) => x === c.cost)).toHaveLength(1);
      expect(plans[c.keep!]).toBe(c.cost);
      expect(c.hands).toBe(Math.max(...hands));
      expect([c.least! * temp > 4 * pay, (c.least! - 1) * temp < 4 * pay]).toEqual([true, true]);
      places.add([...hands].sort((a, b) => a - b).indexOf(c.keep!));
    });
    expect(places.size).toBeGreaterThanOrEqual(3);
  });

  it('campaign: extra units against the region without it, and the advice', () => {
    const seen = new Set<boolean>();
    sweep(unit(4), (s) => {
      const c = values(s);
      const [[s1, s2], [n1, n2], [w1, w2]] = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(num)) as [number[], number[], number[]] as [[number, number], [number, number], [number, number]];
      expect([c.n1, c.n2]).toEqual([(n1 * 100) / s1, (n2 * 100) / s2]);
      expect(c.expected).toBeCloseTo((n1 * w2) / w1, 6);
      const [cost, each] = [read(s, /spent ₹ ([\d,]+)/), read(s, /contribution of ₹ ([\d,]+)/)];
      const net = (n2 - c.expected!) * each - cost;
      expect(c.net).toBeCloseTo(Math.abs(net), 6);
      expect(c.need! * each).toBe(cost);
      seen.add(net > 0);
      expect(all(s).includes('Do not repeat the campaign')).toBe(net < 0);
      expect(Math.abs(n2 - n1)).toBe(read(s, /(?:rose|fell) by ([\d,]+) units/));
      const note = /A note in the file says: (“[^”]+”)/.exec(s.prompt.text)![1]!;
      expect(all(s)).toContain(note);
      if (n2 < n1) expect(all(s).includes('weaker as well')).toBe(w2 / s2 < w1 / s1);
    });
    expect(seen.size).toBe(2);
  });

  it('theory: every fact that the answer uses stands in the list of the case', () => {
    const firms = new Set<string>();
    sweep(unit(5), (s) => {
      firms.add(s.prompt.text.slice(0, 8));
      const told = s.prompt.text.toLowerCase();
      for (const m of all(s).matchAll(/(?:Here|In this case|In the case|The records say that|for example that),? ([^.]+)\./g)) expect(told).toContain(m[1]!.toLowerCase());
    });
    expect(firms.size).toBe(4);
  });
});
