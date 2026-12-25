import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P16/N17';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['N17.d5'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const num = (s: string) => Number(s.replace(/[₹%,*\s+]/g, '').replace('−', '-'));
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const read = (s: DeskSheet, re: RegExp) => num(re.exec(s.prompt.text)![1]!);
const all = (s: DeskSheet) => s.answer.map((p) => p.text).join('\n');
const tables = (s: DeskSheet) => [...(s.prompt.tables ?? []), ...s.answer.flatMap((p) => p.tables ?? [])];
const col = (s: DeskSheet, i: number) => s.prompt.tables![0]!.rows.map((r) => num(r[i]!));

describe('worked by hand from the printed figures', () => {
  it('no table is wider than seven columns, and no sign stands alone', () => {
    for (const u of units) sweep(u, (s) => {
      for (const t of tables(s)) expect(t.head.length, u.id).toBeLessThanOrEqual(7);
      expect(all(s) + tables(s).flatMap((t) => t.rows.flat()).join(' ')).not.toMatch(/(^|[\s(])-\d|NaN|undefined/);
    });
  });

  it('price: normal equations, fit, offer and its margin of error', () => {
    const seen = new Set<string>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const [x, z, y] = [col(s, 1), col(s, 2), col(s, 3)];
      const left = y.map((v, i) => v - c.b0! - c.b1! * x[i]! - c.b2! * z[i]!);
      // Least squares: the residuals add up to nil, also when multiplied by each cause.
      expect([sum(left), sum(left.map((e, i) => e * x[i]!)), sum(left.map((e, i) => e * z[i]!))].map((v) => v + 0)).toEqual([0, 0, 0]);
      expect(c.left).toBe(sum(left.map((e) => e * e)));
      const mean = sum(y) / 6;
      const share = 1 - c.left! / sum(y.map((v) => (v - mean) ** 2));
      expect(num(/r² = .+= \*\*([\d.]+)%/.exec(all(s))![1]!)).toBeCloseTo(100 * share, 1);
      const alone = sum(x.map((v, i) => (v - sum(x) / 6) * y[i]!)) / sum(x.map((v) => (v - sum(x) / 6) ** 2));
      expect(read(s, /rise by (−?[\d.]+) hours/)).toBeCloseTo(alone, 1);
      const [offer, rate] = [read(s, /fixed price of ₹ ([\d,]+)/), read(s, /customers at ₹ ([\d,]+)/)];
      const said = /\*\*(Take P|Take P, but the gain is not safe|Leave P)\.\*\*/.exec(all(s))![1]!;
      const worst = Math.max(...left.map(Math.abs));
      expect(said).toBe(offer < c.worth! ? 'Leave P' : offer / rate - c.hours! > worst ? 'Take P' : 'Take P, but the gain is not safe');
      seen.add(said);
      // At the tie, P is worth just as much as other work, so it pays only below it.
      if (said === 'Leave P') expect(all(s)).toContain(`At ${offer / rate} hours, both would bring the same. P is worth taking only if it takes fewer`);
      expect(s.prompt.text).not.toMatch(/ 1 (rooms|floors|walls|doors|trees|hedges|costumes|masks)/);
      const [, far = '', near = ''] = /\*\*Q:\*\* .+ with (\d+) \D+ and (\d+) /.exec(s.prompt.text)!;
      expect(Number(far)).toBeGreaterThan(2 * Math.max(...x));
      expect(Number(near) >= Math.min(...z) && Number(near) <= Math.max(...z)).toBe(true);
    });
    expect(seen.size).toBe(3);
  });

  it('shelf: both runs, their cost, the units on top and the order', () => {
    const seen = new Set<string>();
    let split = 0;
    sweep(unit(2), (s) => {
      const c = values(s);
      const y = col(s, 1);
      const run = (part: number) => { let f = read(s, /week 1 was ([\d,]+)/); const e = y.map((v) => { const x = v - f; f += x / part; return Math.round(x * 1e6) / 1e6; }); return { e, f: Math.round(f * 1e6) / 1e6 }; };
      const [A, B] = [run(2), run(5)];
      const [buy, sell, extra] = [read(s, /costs ₹ ([\d,]+) and/), read(s, /sells for ₹ ([\d,]+)/), read(s, /order (\d+) /)];
      const bill = (e: number[], more = 0) => sum(e.map((x) => (x > more ? (x - more) * (sell - buy) : (more - x) * buy)));
      expect([c.a7, c.b7, c.ca, c.cb]).toEqual([A.f, B.f, bill(A.e), bill(B.e)]);
      const quick = c.ca! < c.cb!;
      const best = quick ? A : B;
      expect(c.more).toBe(bill(best.e, extra));
      const follow = c.more! < bill(best.e);
      expect(c.order).toBe(best.f + (follow ? extra : 0));
      expect(all(s)).toContain(`Use constant **${quick ? 'A' : 'B'}** ${follow ? 'and follow' : 'and order without'}`);
      // The plan that was not worked out must not be the best one.
      expect(bill((quick ? B : A).e, extra)).toBeGreaterThan(Math.min(c.ca!, c.cb!, c.more!));
      const abs = (e: number[]) => sum(e.map(Math.abs));
      if (abs(A.e) < abs(B.e) !== quick) split++;
      seen.add(`${quick} ${follow}`);
    });
    expect(seen.size).toBe(4);
    expect(split).toBeGreaterThan(5);
  });

  it('fit: the line of the program, the usual weeks and the value of a spot', () => {
    const seen = new Set<boolean>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [x, y] = [col(s, 1), col(s, 2)];
      const line = (use: number[]) => { const [mx, my] = [sum(use.map((i) => x[i]!)) / use.length, sum(use.map((i) => y[i]!)) / use.length]; const b = sum(use.map((i) => (x[i]! - mx) * (y[i]! - my))) / sum(use.map((i) => (x[i]! - mx) ** 2)); return { a: my - b * mx, b }; };
      const every = line([0, 1, 2, 3, 4, 5, 6]);
      const usual = [0, 1, 2, 3, 4, 5, 6].filter((i) => s.prompt.tables![0]!.rows[i]![3] === 'no');
      const some = line(usual);
      const [, a = '', b = ''] = /y = ([\d.]+) \+ ([\d.]+)x\*\*/.exec(s.prompt.text)!;
      expect(Math.abs(Number(a) - every.a)).toBeLessThan(0.0501);
      expect(Math.abs(Number(b) - every.b)).toBeLessThan(0.0501);
      expect([c.a, c.b].map((v) => v)).toEqual([Math.round(some.a), Math.round(some.b)]);
      const [spot, gain] = [read(s, /spot costs ₹ ([\d,]+)/), read(s, /contribution of ₹ ([\d,]+)/)];
      expect(c.worth).toBe(c.b! * gain);
      expect(Number(b) * gain).toBeGreaterThan(spot);
      const pays = c.worth! > spot;
      seen.add(pays);
      const tried = usual.map((i) => x[i]!);
      expect(all(s)).toContain(`buy **${pays ? Math.max(...tried) : Math.min(...tried)} spots**`);
      expect(read(s, /“With (\d+) spots/)).toBeGreaterThan(Math.max(...x));
    });
    expect(seen.size).toBe(2);
  });

  it('chain: both sides of each equation agree, and the advice is the best order that fits', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => {
      const c = values(s);
      const [[aa, ba], [ab, bb]] = [col(s, 1), col(s, 2)] as [[number, number], [number, number]];
      const [, d1 = '', d2 = ''] = /now take \D+([\d,]+) crore and \D+([\d,]+) crore a year\./.exec(s.prompt.text)!;
      const [P, Q] = [read(s, /Order P:\*\* \D+([\d,]+) crore/), read(s, /Order Q:\*\* \D+([\d,]+) crore/)];
      const [k1, k2] = [read(s, /goods for ₹ ([\d,]+) crore a year at most/), read(s, /at most, the .+? for ₹ ([\d,]+) crore/)];
      const [gp, gq] = [...s.prompt.text.matchAll(/would add ₹ ([\d.]+) crore/g)].map((m) => Number(m[1])) as [number, number];
      const ok = (a: number, b: number, x: number, y: number) => { expect(a - aa * a - ab * b).toBeCloseTo(x, 6); expect(b - ba * a - bb * b).toBeCloseTo(y, 6); };
      ok(c.a!, c.b!, num(d1), num(d2));
      ok(c.pa!, c.pb!, num(d1) + P, num(d2));
      ok(c.qa!, c.qb!, num(d1), num(d2) + Q);
      const [fp, fq] = [c.pa! <= k1 && c.pb! <= k2, c.qa! <= k1 && c.qb! <= k2];
      expect(fp || fq).toBe(true);
      const best = fp && (!fq || gp > gq) ? 'P' : 'Q';
      expect(/\*\*Sign order ([PQ])/.exec(all(s))![1]).toBe(best);
      seen.add(`${fp} ${fq} ${best}`);
    });
    expect(seen.size).toBe(4);
  });

  it('theory: each case and each second part comes up, and the facts of the answer stand in the case', () => {
    const kinds = new Set<string>();
    sweep(unit(5), (s) => {
      kinds.add(s.prompt.text.slice(0, 7) + s.answer[1]!.text.slice(0, 14));
      const told = s.prompt.text.toLowerCase();
      expect(told).toContain(/Two causes are known: ([^.]+) and /.exec(all(s))![1]!.toLowerCase());
      const facts = [...s.answer[0]!.text.matchAll(/\*\*(?:A leading|Historical)[^*]+\*\* (?:There are no figures for something new\. )?([^.]+)\./g)].map((m) => m[1]!.toLowerCase());
      expect(facts).toHaveLength(2);
      for (const f of facts) expect(told).toContain(f);
    });
    expect(kinds.size).toBe(12);
    // A series that turns two weeks earlier cannot forecast a whole year.
    sweep(unit(5), (s) => expect(s.prompt.text).not.toContain('in the coming year'));
  });
});
