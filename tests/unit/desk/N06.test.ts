import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N06';
import type { DeskSheet } from '@/desk/types';
import { add, ask } from '../content/N04.kit';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: [], noAccounts: units.map((u) => u.id) });
type T = (number | null)[][];
const unit = (k: number) => units[k - 1]!;
const all = (s: DeskSheet) => s.answer.map((a) => a.text).join('\n');
const n = (c: string | undefined) => Number((c ?? '').replace(/,/g, '').replace('−', '-'));
const grid = (s: DeskSheet, k = 0): T => s.prompt.tables![k]!.rows.map((r) => r.slice(1).map((c) => (c === 'barred' || c === '—' ? null : n(c))));
const orders = (xs: readonly number[]): number[][] => (xs.length === 0 ? [[]] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((o) => [x, ...o])));
/** Every full plan over the longer side, with its total; missing rows bring nothing. */
const plans = (t: T) => orders(t[0]!.map((_, j) => j)).filter((p) => t.every((r, i) => r[p[i]!] !== null)).map((p) => ({ p, total: add(t.map((r, i) => r[p[i]!]!)) }));
const low = (t: T) => Math.min(...plans(t).map((x) => x.total));
const high = (t: T) => Math.max(...plans(t).map((x) => x.total));
/** The tables of the answer named "reduced" or "improved": zeros in bold, one in each row and column. */
const bold = (s: DeskSheet) => s.answer.flatMap((a) => a.tables ?? []).filter((t) => /plan in bold/.test(t.caption ?? '')).map((t) => t.rows.map((r) => r.slice(1).findIndex((c) => c === '**0**')));
const minutes = (c: string) => Number(c.slice(0, 2)) * 60 + Number(c.slice(3));

describe('N06 written units, by a list of all plans', () => {
  it('no table is wider than seven columns, and nothing is left undefined', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])]) {
        expect(t.head.length, u.id).toBeLessThanOrEqual(7);
        for (const r of t.rows) expect(r).toHaveLength(t.head.length);
      }
      expect(JSON.stringify(s)).not.toMatch(/undefined|NaN|Infinity/);
      for (const p of bold(s)) expect([...p].sort()).toEqual(p.map((_, i) => i));
    }, 40);
  });

  it('contracts: just two best plans, and the outside team solved as a fifth row', () => {
    const advice = new Set<boolean>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const [t, hired] = [grid(s), grid(s, 1)[0]!];
      const z = high(t);
      const best = plans(t).filter((x) => x.total === z);
      expect(best).toHaveLength(2);
      const h = Math.max(...t.flat().map((x) => x ?? 0));
      expect([c.profit, c.loss]).toEqual([z * 1000, 5 * h - z]);
      expect(low([...t, [0, 0, 0, 0, 0]].map((r) => r.map((x) => (x === null ? null : h - x))))).toBe(c.loss);
      for (const b of best) expect(all(s)).toContain(`contract **${b.p[4]! + 1}**`);
      expect(c.with).toBe(high([...t, hired]) * 1000);
      const net = c.with! - c.profit! - n(ask(s, /fixed sum of ₹ ([\d,]+)/)[0]);
      expect(c.net).toBe(Math.abs(net));
      advice.add(net > 0);
      expect(all(s)).toContain(net > 0 ? '**Recommendation:** hire' : '**Recommendation:** do not hire');
    }, 80);
    expect(advice.size).toBe(2);
  });

  it('machine: the one that is sold is the one without which the week is cheapest', () => {
    const advice = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const t = grid(s);
      expect([c.before, c.after]).toEqual([low(t.map((r) => r.slice(0, 4))), low(t)]);
      const by = [0, 1, 2, 3].map((k) => low(t.map((r) => r.filter((_, j) => j !== k))));
      expect(by.filter((x) => x === c.after)).toHaveLength(1);
      expect(all(s)).toContain(`machine ${by.indexOf(c.after!) + 1} is sold`);
      const [price, scrap] = [n(ask(s, /on offer for ₹ ([\d,]+)/)[0]), n(ask(s, /sold for ₹ ([\d,]+)/)[0])];
      const gain = (c.before! - c.after!) * 50 * n(ask(s, /used for (\d) years/)[0]) - price + scrap;
      expect(c.gain).toBe(Math.abs(gain));
      advice.add(gain > 0);
      expect(all(s)).toContain(gain > 0 ? '**Advice:** buy' : '**Advice:** do not buy');
    }, 80);
    expect(advice.size).toBe(2);
  });

  it('round: 24 rounds measured, each branch by a list, and the driver followed town by town', () => sweep(unit(3), (s) => {
    const c = values(s);
    const t = grid(s);
    const km = (o: number[]) => add(o.map((x, i) => t[x]![o[(i + 1) % o.length]!]!));
    expect(c.low).toBe(low(t));
    expect(c.round).toBe(Math.min(...orders([1, 2, 3, 4]).map((o) => km([0, ...o]))));
    for (const [, a, b, total] of all(s).matchAll(/Without ([A-E])–([A-E]):\*\* .+? = \*\*(\d+) km/g)) {
      const cut = t.map((r, i) => r.map((x, j) => (i === 'ABCDE'.indexOf(a!) && j === 'ABCDE'.indexOf(b!) ? null : x)));
      expect(low(cut)).toBe(Number(total));
    }
    const way = [0];
    while (way.length < 5) way.push([1, 2, 3, 4].filter((x) => !way.includes(x)).sort((x, y) => t[way.at(-1)!]![x]! - t[way.at(-1)!]![y]!)[0]!);
    expect(c.km).toBe(km(way) - c.round!);
    expect(c.month).toBe(c.km! * n(ask(s, /makes (\d+) trips/)[0]) * n(ask(s, /kilometre costs ₹ (\d+)/)[0]));
  }, 80));

  it('crews: the waits read from the timetable', () => sweep(unit(4), (s) => {
    const c = values(s);
    const [out, back] = s.prompt.tables!.map((t) => t.rows);
    const rest = n(ask(s, /at least (\d) hours/)[0]) * 60;
    const gap = (a: string, b: string) => { let w = minutes(b) - minutes(a); while (w < rest) w += 1440; return w / 60; };
    const y = out!.map((a) => back!.map((b) => gap(a[2]!, b[1]!)));
    const x = out!.map((a) => back!.map((b) => gap(b[2]!, a[1]!)));
    const least = y.map((r, i) => r.map((v, j) => Math.min(v, x[i]![j]!)));
    expect([c.total, c.today]).toEqual([low(least), low(y)]);
    const p = plans(least).filter((v) => v.total === c.total);
    expect(p).toHaveLength(1);
    const moves = p[0]!.p.filter((j, i) => x[i]![j]! < y[i]![j]!).length;
    expect(c.month).toBe((c.today! - c.total!) * n(ask(s, /waiting costs ₹ ([\d,]+)/)[0]) * 30);
    const [pay, once] = [n(ask(s, /waiting costs ₹ ([\d,]+)/)[0]), n(ask(s, /pays ₹ ([\d,]+) once/)[0])];
    const year = c.month! * 12 - moves * once;
    expect(c.year).toBe(Math.abs(year));
    // Fewer moves with other pairs: nothing beats the advice in the first year.
    for (const o of orders([0, 1, 2, 3])) for (let m = 0; m < 16; m++) {
      const goes = o.map((_, i) => (m >> i) % 2 === 1);
      const hours = add(o.map((j, i) => (goes[i] ? x : y)[i]![j]!));
      expect((c.today! - hours) * pay * 360 - goes.filter(Boolean).length * once).toBeLessThanOrEqual(Math.max(0, year));
    }
  }, 80));
});
