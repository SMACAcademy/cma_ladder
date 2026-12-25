import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V06';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V06.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string | undefined) => {
  const t = (x ?? '').replace(/[₹,*%\s]/g, '');
  return t === 'none' ? 0 : /^\(.*\)$/.test(t) ? -Number(t.slice(1, -1)) : Number(t);
};
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);
const conv = (s: DeskSheet) => s.conventions.join(' ');
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** Present value of a level sum, year by year. */
const level = (rate: number, years: number) => add(Array.from({ length: years }, (_, i) => (1 + rate / 100) ** -(i + 1)));

describe('worked by hand from the printed figures', () => {
  it('two statements: columns add up, the factors fit the rates, and both kinds of advice occur', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const rows = s.answer[1]!.tables![0]!.rows;
      for (const col of [1, 2]) {
        expect(read(rows[0]![col]) + read(rows[1]![col])).toBe(read(rows[2]![col]));
        expect(add(rows.slice(3, 10).map((r) => read(r[col])))).toBe(read(rows[10]![col]));
      }
      expect([read(rows[2]![2]), read(rows[10]![2])]).toEqual([c.social, c.benefit]);
      const years = pick(s, /run for (\d+) years/);
      const [fk, k, fs, r] = /(\d\.\d{3}) at the firm’s rate of (\d+)%, (\d\.\d{3}) at the social rate of (\d+)%/.exec(conv(s))!.slice(1).map(Number) as [number, number, number, number];
      expect(level(k, years)).toBeCloseTo(fk, 3);
      expect(level(r, years)).toBeCloseTo(fs, 3);
      const good = s.answer[3]!.text.includes('**Approve');
      // The sum that closes the gap brings the result to nil.
      const [own, all] = [read(rows[10]![1]) * fk - read(rows[2]![1]), c.benefit! * fs - c.social!];
      expect(good).toBe(all > 0 && own < 0);
      expect(Math.abs((good ? own : all) + c.gap! * (good ? fk : fs))).toBeLessThan(5);
      seen.add(good);
    });
    expect(seen.size).toBe(2);
  });

  it('road: the gain is the area under the demand line, and building as well as not building occurs', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const [run, min] = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(Number)) as [number[], number[]];
      const hour = pick(s, /time is valued at ₹ (\d+)\./);
      const cost = (i: number) => run[i]! + (min[i]! / 60) * hour;
      const [old, all] = [pick(s, /it, ([\d,]+) trips a year/), pick(s, /there would be ([\d,]+)\./)];
      const parts = 1000;
      let area = 0;
      for (let i = 0; i < parts; i++) area += (all - ((all - old) * (i + 0.5)) / parts) * ((cost(0) - cost(1)) / parts);
      expect(Math.abs(area - c.old! - c.fresh!)).toBeLessThan(1);
      const table = s.answer[1]!.tables![0]!.rows.map((r) => read(r[1]));
      expect(add(table.slice(0, -1))).toBe(table.at(-1));
      expect(table.at(-1)).toBe(c.net);
      const [rate, years] = [Number(/discount: (\d+)%/.exec(conv(s))![1]), Number(/for (\d+) years/.exec(conv(s))![1])];
      const f = Number(/years: (\d+\.\d{3})/.exec(conv(s))![1]);
      expect(level(rate, years)).toBeCloseTo(f, 3);
      const good = s.answer[5]!.text.includes('**Build it.**');
      expect(good).toBe(c.net! > c.need!);
      seen.add(good);
    });
    expect(seen.size).toBe(2);
  });

  it('stages: weighted gains and the premium give the same total, and the result turns in some cases only', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const groups = s.prompt.tables![0]!.rows.map((r) => ({ gain: read(r[1]), saves: read(r[2]) / 100, weight: Number(r[3]) }));
      const [r, a, k] = [pick(s, /yields (\d+)% a year/) / 100, pick(s, /good\. (\d+)% of the yield/) / 100, pick(s, /discount is (\d+)%/) / 100];
      let [capital, worth] = [1, 0];
      for (let t = 1; t <= 4000; t++) { worth += (capital * r * (1 - a)) / (1 + k) ** t; capital *= 1 + a * r; }
      const total = add(groups.map((g) => g.gain * (g.weight + g.saves * (worth - 1))));
      const economic = add(groups.map((g) => g.gain));
      expect(Math.abs(Math.abs(total) - c.total!)).toBeLessThan(2);
      expect(Math.abs(economic)).toBe(c.economic);
      expect(s.answer[4]!.text.includes('turn the result round')).toBe(total * economic < 0);
      seen.add(`${total > 0}${economic > 0}`);
    });
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });

  it('case: all three second parts occur, and the claim on a rate of 15% holds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => seen.add(s.answer[1]!.text.split('\n')[0]!));
    expect(seen.size).toBe(3);
    expect(1.15 ** -30).toBeLessThan(0.02);
  });
});
