import { describe, expect, it } from 'vitest';
import type { DeskSheet } from '@/desk/types';
import { units } from '@/desk/P14/V12';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V12.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const read = (s: string, re: RegExp) => Number(re.exec(s)![1]!.replace(/,/g, ''));
const num = (s: string) => Number(s.replace(/[,%]/g, ''));
const column = (s: DeskSheet, t: number, c: number) => s.prompt.tables![t]!.rows.map((r) => num(r[c]!));
/** A hundred slips: the draw is the slip with this number. */
const slips = (values: readonly number[], chances: readonly number[]) => values.flatMap((v, i) => Array<number>(chances[i]!).fill(v));
const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const sd = (xs: readonly number[]) => Math.sqrt(Math.max(0, mean(xs.map((x) => (x / 1e5) ** 2)) - mean(xs.map((x) => x / 1e5)) ** 2)) * 1e5;

describe('worked by hand from the printed figures', () => {
  it('five runs: every mixture of the three factors gives the expected NPV and the worst loss, and the rule decides', () => {
    const seen = { go: 0, stop: 0 };
    sweep(unit(1), (s) => {
      const c = values(s);
      const [out, cash, factor] = [slips(column(s, 0, 0), column(s, 0, 1)), slips(column(s, 1, 0), column(s, 1, 1)), slips(column(s, 2, 2), column(s, 2, 1))];
      const npvs = s.prompt.tables![3]!.rows.map((r) => cash[Number(r[2])]! * factor[Number(r[3])]! - out[Number(r[1])]!);
      expect(Math.abs(Math.max(...npvs) - c.best!)).toBeLessThan(1);
      expect(Math.abs(Math.min(...npvs) + c.loss!)).toBeLessThan(1);
      expect(Math.abs(mean(npvs) - c.mean!)).toBeLessThan(2);
      expect(Math.abs(sd(npvs) - c.sd!)).toBeLessThan(5);
      let [sum, worst] = [0, 0];
      column(s, 0, 0).forEach((o, i) => column(s, 1, 0).forEach((x, j) => column(s, 2, 2).forEach((f, k) => {
        sum += (column(s, 0, 1)[i]! * column(s, 1, 1)[j]! * column(s, 2, 1)[k]! * (x * f - o)) / 1e6;
        worst = Math.min(worst, x * f - o);
      })));
      expect(Math.abs(sum - c.long!)).toBeLessThan(2);
      expect(Math.abs(worst + c.worst!)).toBeLessThan(1);
      const go = -worst <= read(s.prompt.text, /value of up to ₹ ([\d,]+)/);
      expect(s.answer[4]!.text.includes('**Go ahead')).toBe(go);
      seen[go ? 'go' : 'stop'] += 1;
    });
    expect(Math.min(seen.go, seen.stop)).toBeGreaterThan(50);
  });

  it('linked years: the four paths give the expected NPV, and the link makes two poor years more likely', () => {
    sweep(unit(2), (s) => {
      const c = values(s);
      const out = read(s.prompt.text, /would spend ₹ ([\d,]+) on/);
      const [y1, y2] = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(num)) as [number[], number[]];
      const chance = s.prompt.tables![1]!.rows.map((r) => r.slice(1).map((x) => num(x) / 100));
      const npv = (a: number, b: number) => y1[a]! * y1[2]! + y2[b]! * y2[2]! - out;
      let long = 0;
      for (const a of [0, 1]) for (const b of [0, 1]) long += chance[0]![a]! * chance[a + 1]![b]! * npv(a, b);
      expect(Math.abs(long - c.long!)).toBeLessThan(2);
      const runs = s.prompt.tables![2]!.rows.map((r) => { const a = Number(r[1]) < 100 * chance[0]![0]! - 1e-9 ? 0 : 1; return npv(a, Number(r[2]) < 100 * chance[a + 1]![0]! - 1e-9 ? 0 : 1); });
      expect(Math.abs(mean(runs) - c.mean!)).toBeLessThan(2);
      expect(Math.abs(Math.max(...runs) - c.best!)).toBeLessThan(1);
      expect(Math.abs(npv(0, 0) + c.worst!)).toBeLessThan(1);
      expect(c.both!).toBeCloseTo(100 * chance[0]![0]! * chance[1]![0]!, 8);
      expect(c.both!).toBeGreaterThan(100 * chance[0]![0]! ** 2);
    });
  });

  it('two machines: averages and spreads agree, and both machines win at times', () => {
    const seen = { A: 0, B: 0 };
    sweep(unit(3), (s) => {
      const c = values(s);
      const price = read(s.prompt.text, /sells for ₹ ([\d,]+)/);
      expect(s.prompt.text).not.toContain('boats');
      const A = read(s.conventions[0]!, /is worth ₹ ([\d.]+) today/);
      const deck = slips(column(s, 1, 0), column(s, 1, 1));
      const units_ = column(s, 2, 1).map((n) => deck[n]!);
      const of = (m: number) => { const [o, v, f] = column(s, 0, m) as [number, number, number]; return units_.map((u) => u * price * A - u * v * A - f * A - o); };
      const [a, b] = [of(1), of(2)];
      expect(Math.abs(mean(a) - c.ma!)).toBeLessThan(2);
      expect(Math.abs(mean(b) - c.mb!)).toBeLessThan(2);
      expect(Math.abs(sd(a) - c.sa!)).toBeLessThan(5);
      expect(Math.abs(sd(b) - c.sb!)).toBeLessThan(5);
      expect(Math.abs(Math.min(...b) + c.loss!)).toBeLessThan(1);
      const pick = /\*\*Choose Machine ([AB])\.\*\*/.exec(s.answer[4]!.text)![1] as 'A' | 'B';
      expect(pick).toBe(c.loss! <= read(s.prompt.text, /value of up to ₹ ([\d,]+)/) ? 'B' : 'A');
      seen[pick] += 1;
    });
    expect(Math.min(seen.A, seen.B)).toBeGreaterThan(50);
  });
});
