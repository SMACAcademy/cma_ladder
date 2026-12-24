import { describe, expect, it } from 'vitest';
import type { DeskSheet } from '@/desk/types';
import { units } from '@/desk/P12/C51';
import { pairCount } from '@/desk/P12/C51.budget';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['C51.d5'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const plain = (s: string): number => (s === 'Nil' ? 0 : s.startsWith('(') ? -plain(s.slice(1, -1)) : Number(s.replace(/[₹,%*\s]/g, '')));
const body = (s: DeskSheet, caption: RegExp) => s.answer.flatMap((p) => p.tables ?? []).find((t) => caption.test(t.caption ?? ''))!.rows.map((r) => r.slice(1).map(plain));
const text = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('worked by hand from the printed figures', () => {
  it('daily order: every day of the records is gone through, piece by piece', () => {
    const advice = new Set<boolean>();
    sweep(unit(1), (s) => {
      const [, c, p, r] = /at ₹ (\d+) each and sells them at ₹ (\d+)\..+?at ₹ (\d+) each\./.exec(s.prompt.text)!.map(Number);
      const rows = s.prompt.tables![0]!.rows.map((x) => x.map(plain) as [number, number]);
      const diary = rows.flatMap(([n, k]) => Array.from({ length: k }, () => n));
      const day = (b: number, n: number) => Math.min(b, n) * p! + (b - Math.min(b, n)) * r! - b * c!;
      const average = rows.map(([b]) => add(diary.map((n) => day(b, n))) / diary.length);
      body(s, /^Profit/).forEach((row, i) => expect(row.at(-1)).toBeCloseTo(average[i]!, 6));
      const v = values(s);
      expect(v.best).toBeCloseTo(Math.max(...average), 6);
      expect(v.known).toBeCloseTo(add(diary.map((n) => day(n, n))) / diary.length, 6);
      expect(Number(/so \*\*(\d+) /.exec(text(s))![1])).toBe(rows[average.indexOf(Math.max(...average))]![0]);
      const fee = Number(/asks ₹ ([\d,]+) a day/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      expect(/should \*\*accept\*\*/.test(text(s))).toBe(fee < v.known! - v.best!);
      // Part (d) buys as long as the chance of a sale is above the limit, and stops at the same order.
      const steps = [...text(s).matchAll(/Up to (\d+): .+?(buy|leave) them/g)].map((m) => [Number(m[1]), m[2]] as const);
      expect(steps.filter((x) => x[1] === 'buy').at(-1)?.[0] ?? rows[0]![0]).toBe(rows[average.indexOf(Math.max(...average))]![0]);
      // The average demand is not the number to buy each day.
      expect(text(s)).toContain('If each day’s demand were known, exactly that number would be bought');
      advice.add(fee < v.worth!);
    }, 60);
    expect(advice.size).toBe(2);
  });

  it('two measures: profit and regret of every plan make the same total', () => sweep(unit(2), (s) => {
    const all = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(plain));
    const [w, t] = [all.at(-1)!.map((x) => Math.round(x * 10)), all.slice(0, -1)];
    expect(add(w)).toBe(10);
    // Ten years in which each event comes as often as its probability says.
    const years = w.flatMap((k, j) => Array.from({ length: k }, () => j));
    const mean = t.map((r) => add(years.map((j) => r[j]!)) / 10);
    const miss = t.map((r) => add(years.map((j) => Math.max(...t.map((o) => o[j]!)) - r[j]!)) / 10);
    body(s, /^Both/).forEach((r, i) => { expect(r).toEqual([mean[i], miss[i], values(s).all]); expect(r[0]! + r[1]!).toBe(r[2]); });
    expect(body(s, /^Regrets/).map((r) => r[3])).toEqual(miss);
    expect(miss.indexOf(Math.min(...miss))).toBe(mean.indexOf(Math.max(...mean)));
    expect(values(s).worth).toBe(Math.min(...miss));
  }));

  it('budget: the six results and their weights give the expected profit and the chance of a loss', () => {
    const chances = new Set<number>();
    sweep(unit(3), (s) => {
      const price = plain(/at ₹ ([\d,]+) each/.exec(s.prompt.text)![1]!);
      const fixed = plain(/cost is ₹ ([\d,]+)/.exec(s.prompt.text)![1]!);
      const rows = s.answer[0]!.tables![0]!.rows.slice(0, 6).map((r) => r.map(plain));
      for (const [u, v, c, r] of rows) { expect(c).toBe(u! * (price - v!)); expect(r).toBe(c! - fixed); }
      expect(add(rows.map((r) => r[4]!))).toBeCloseTo(100, 6);
      expect(add(rows.map((r) => (r[3]! * r[4]!) / 100))).toBeCloseTo(values(s).profit!, 4);
      expect(add(rows.map((r) => r[5]!))).toBeCloseTo(values(s).profit!, 4);
      expect(add(rows.filter((r) => r[3]! < 0).map((r) => r[4]!))).toBeCloseTo(values(s).loss!, 6);
      chances.add(values(s).loss!);
    });
    expect(chances.size).toBeGreaterThan(6);
  });

  it('spread: the deviations follow from the squared distances, and the bolder plan earns more', () => {
    expect(pairCount).toBeGreaterThan(60);
    const seen = new Set<string>();
    sweep(unit(4), (s) => {
      const [a, b, p] = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(plain)) as [number[], number[], number[]];
      const v = values(s);
      for (const [x, m, d, c] of [[a, v.meanA, v.sdA, v.cvA], [b, v.meanB, v.sdB, v.cvB]] as [number[], number, number, number][]) {
        expect(add(x.map((y, j) => y * p[j]!))).toBeCloseTo(m, 4);
        expect(add(x.map((y, j) => p[j]! * (y - m) ** 2)) / d ** 2).toBeCloseTo(1, 8);
        expect((c / 100) * m).toBeCloseTo(d, 4);
      }
      expect(v.meanB).toBeGreaterThan(v.meanA!);
      expect(v.cvB).toBeGreaterThan(v.cvA!);
      seen.add(`${a} ${b}`);
    });
    expect(seen.size).toBeGreaterThan(30);
  });

  it('theory: each of the three second parts comes up, and its three points answer it', () => {
    const seen = new Set<string>();
    sweep(unit(5), (s) => seen.add(/\n\(b\) (.{12})/.exec(s.prompt.text)![1]!));
    expect(seen.size).toBe(3);
  });
});
