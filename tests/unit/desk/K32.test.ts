import { describe, expect, it } from 'vitest';
import type { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P16/K32';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
type Sheet = ReturnType<typeof deskSheet>;
const num = (x: string | undefined) => Number((x ?? '').replace(/[^\d.]/g, ''));
const cell = (s: Sheet, t: number, r: number, c: number) => s.prompt.tables![t]!.rows[r]![c]!;
const list = (x: string) => [...x.matchAll(/\d[\d,]*/g)].map((m) => num(m[0]));
const all = (s: Sheet) => s.answer.map((p) => p.text).join('\n');
const g = (s: Sheet, re: RegExp) => num(re.exec(s.prompt.text)?.[1]);

describe('K32 written units', () => {
  it('belong to Paper 16, one of them a whole question', () => {
    expect(units.map((u) => u.marks)).toEqual([14, 7, 7, 7]);
    for (const u of units) expect(u.paperId).toBe('P16');
  });

  it('two years: volume, usage and the verdicts worked again', () => {
    const verdicts = new Set<string>();
    sweep(unit(1), (s) => {
      const [s0, s1] = [num(cell(s, 0, 0, 1)), num(cell(s, 0, 0, 2))];
      const up = s.prompt.text.includes('raised all');
      const old = (s1 * 100) / (100 + (up ? 1 : -1) * g(s, /prices by (\d+)%/));
      const v = values(s);
      expect(v.old).toBeCloseTo(old, 4);
      const [kg0, m0] = list(cell(s, 0, 1, 1)) as [number, number];
      const [kg1, m1] = list(cell(s, 0, 1, 2)) as [number, number];
      const [h0, w0] = list(cell(s, 0, 2, 1)) as [number, number];
      const [h1, w1] = list(cell(s, 0, 2, 2)) as [number, number];
      const usage = ((kg0 * old) / s0 - kg1) * (m0 / kg0);
      const pace = ((h0 * old) / s0 - h1) * (w0 / h0);
      expect(usage).toBeGreaterThan(0);
      expect(v.usage).toBeCloseTo(usage, 4);
      expect(v.pace).toBeCloseTo(Math.abs(pace), 4);
      expect(w1 / h1).toBeGreaterThan(w0 / h0);
      const now = s1 - m1 - w1 - num(cell(s, 0, 3, 2)) - num(cell(s, 0, 4, 2));
      expect(v.profit).toBe(now);
      const text = all(s);
      const hire = g(s, /machine for ₹ ([\d,]+) a year/);
      const pays = usage + pace > hire;
      expect(text).toContain(`The machine ${pays ? 'paid' : 'did not pay'} in this year`);
      const contribution = s0 - m0 - w0 - num(cell(s, 0, 3, 1));
      const deal = s1 - old + (old / s0 - 1) * contribution;
      expect(text).toContain(`The ${up ? 'price rise' : 'price cut'} ${deal > 0 ? 'paid' : 'did not pay'}`);
      expect(old < s0).toBe(up);
      verdicts.add(`${pays} ${deal > 0} ${up} ${pace > 0}`);
    });
    expect(verdicts.size).toBeGreaterThanOrEqual(8);
  });

  it('three columns: the steps add up, and the chairman is wrong on materials and wages in both directions', () => {
    const ways = new Set<boolean>();
    sweep(unit(2), (s) => {
      const v = values(s);
      const [planned, sold] = [g(s, /make and sell ([\d,]+)/), g(s, /made and sold ([\d,]+)\./)];
      const [b, a] = [1, 2].map((c) => [0, 1, 2, 3].map((r) => num(cell(s, 0, r, c)))) as [number[], number[]];
      const share = sold / planned;
      const profit = (x: number[]) => x[0]! - x[1]! - x[2]! - x[3]!;
      const steps = [a[0]! - b[0]! * share, ...[1, 2, 3].map((i) => b[i]! * share - a[i]!)];
      expect(profit(b) * share + steps.reduce((x, y) => x + y, 0)).toBeCloseTo(profit(a), 6);
      const dir = sold < planned ? 1 : -1;
      ways.add(sold < planned);
      expect(v.standard! + dir * v.first!).toBeCloseTo(profit(b), 6);
      const sign = /Overhead expenditure variance, (\w+)/.exec(s.checkpoints.find((c) => c.id === 'spending')!.label)![1] === 'favourable' ? 1 : -1;
      expect(sign * v.spending! - dir * v.absorbed!).toBeCloseTo(steps[3]!, 6);
      expect(s.prompt.text.includes('all below the budget')).toBe(dir === 1);
      for (const i of [1, 2]) {
        expect(dir * steps[i]!).toBeLessThan(0);
        expect(dir * (b[i]! - a[i]!)).toBeGreaterThan(0);
      }
      expect(all(s).includes('The costs are lower because less was made')).toBe(dir === 1);
    });
    expect(ways.size).toBe(2);
  });

  it('lost accounts: the actual account leads back to every variance, and the advice to the cost of a well-run month', () => {
    const verdicts: boolean[] = [];
    sweep(unit(3), (s) => {
      const v = values(s);
      const [kg, kr] = list(cell(s, 0, 0, 1)) as [number, number];
      const [h, wr] = list(cell(s, 0, 1, 1)) as [number, number];
      const amounts = s.prompt.tables![1]!.rows.map((r) => num(r[1]) * (r[1]!.includes('favourable') ? 1 : -1));
      expect(v.units! * kg * kr - v.material!).toBe(amounts[1]! + amounts[2]!);
      expect(v.units! * h * wr - v.wages!).toBe(amounts[3]! + amounts[4]!);
      const planned = g(s, /make and sell ([\d,]+)/);
      expect(planned * num(cell(s, 0, 2, 2)) - v.fixed!).toBe(amounts[5]);
      expect(v.units! * num(cell(s, 0, 4, 2)) - v.material! - v.wages! - v.fixed!).toBe(v.profit);
      const state = g(s, /price at ₹ ([\d,]+) a/);
      expect((v.material! + v.wages! + v.fixed!) / v.units!).toBeGreaterThan(state);
      // Standard use and pace at the standard wage. The dearer material and the overheads stay.
      const used = v.units! * kg - amounts[2]! / kr;
      const well = kg * (v.material! / used) + h * wr + v.fixed! / v.units!;
      expect(all(s).includes('If the new operators reach the standard, yes')).toBe(well < state);
      expect(all(s).includes('Ask the state for a higher price as well')).toBe(well > state);
      verdicts.push(well < state);
    });
    expect(verdicts.filter(Boolean).length).toBeGreaterThan(60);
    expect(verdicts.filter((x) => !x).length).toBeGreaterThan(60);
  });

  it('the statement that will not agree: corrected lines lead to the books, whichever way the errors point', () => {
    const ways = new Set<string>();
    sweep(unit(4), (s) => {
      const v = values(s);
      const used = g(s, /([\d,]+) kg were used/);
      const std = g(s, /standard price of ₹ ([\d,]+)\./);
      const usage = (g(s, /used for ([\d,]+) units/) * g(s, /standard of (\d) kg/) - used) * std;
      expect(v.usage).toBe(Math.abs(usage));
      expect(cell(s, 0, 4, 1).includes('favourable')).toBe(usage < 0);
      expect(v.right).toBe(num(cell(s, 0, 8, 1)) + 2 * usage - v.idle!);
      const later = (g(s, /- ([\d,]+) kg of/) - used) * (g(s, /bought at ₹ ([\d,]+),/) - std);
      expect(v.later).toBe(Math.abs(later));
      ways.add(`${usage > 0} ${later > 0}`);
      expect(v.books).toBe(g(s, /show a profit of ₹ ([\d,]+)\./));
      expect(v.right! + later + g(s, /hold ₹ ([\d,]+)/)).toBe(v.books);
    });
    expect(ways.size).toBe(4);
  });
});
