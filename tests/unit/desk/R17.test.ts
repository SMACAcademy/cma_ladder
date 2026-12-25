import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R17';
import { NEEDS } from '@/desk/P14/R17.theory';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R17.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string) => Number(x.replace(/[₹,%\s*]/g, '').replace('−', '-'));
const pick = (t: string, re: RegExp) => read(re.exec(t)![1]!);

describe('worked by hand from the printed figures', () => {
  it('four ways: the option is never the best way, and it is the worst one only near its exercise price', () => {
    const sides = new Set<boolean>();
    sweep(unit(1), (s) => {
      const [v, t] = [values(s), s.prompt.text];
      const pay = t.includes('will pay **');
      sides.add(pay);
      const n = pick(t, /will (?:pay|receive) \*\*\D+([\d,]+)\*\*/);
      const rows = s.answer[1]!.tables![0]!.rows.map((r) => r.slice(1).map((c) => read(String(c).split(' (')[0]!)));
      for (const [open, fwd, , opt] of rows as [number, number, number, number][]) expect(pay ? opt > Math.min(open, fwd) : opt < Math.max(open, fwd)).toBe(true);
      const bad = (pay ? rows[2] : rows[0]) as number[];
      expect(Math.abs(bad[3]! / n - v.limit! / 1e4)).toBeLessThan(1e-4);
      // At the even point the option, left to lapse, costs what the forward contract costs.
      const z = pay ? 1 : -1;
      expect(Math.abs(v.even! / 1e4 + (z * v.premium!) / 1e4 - rows[0]![1]! / n)).toBeLessThan(2e-4);
      expect(Math.abs(rows[0]![2]! - v.sum!)).toBeLessThan(1);
    });
    expect(sides.size).toBe(2);
  });

  it('the margin account: what went in, less what is left, is the loss', () => {
    const sides = new Set<boolean>();
    sweep(unit(2), (s) => {
      const [v, t] = [values(s), s.prompt.text];
      const pay = t.includes('will pay **');
      sides.add(pay);
      const first = pick(t, /margin of \*\*(₹ [\d,]+)\*\*/);
      expect(first + v.called! - v.end!).toBe(v.loss!);
      const [n, spot, today] = [pick(t, /will (?:pay|receive) \*\*\D+([\d,]+)\*\*/), pick(t, /spot rate of \*\*(₹ [\d.]+)\*\*/), pick(t, /Spot is \*\*(₹ [\d.]+)\*\*/)];
      expect(Math.abs(Math.abs(v.all! - n * spot) - v.loss!)).toBeLessThan(1);
      expect(pay ? spot < today : spot > today).toBe(true);
      expect(Math.abs(v.lots! * 1000 - n)).toBeLessThanOrEqual(500);
    });
    expect(sides.size).toBe(2);
  });

  it('the swap: what both save and the bank keeps is the common gain', () => {
    sweep(unit(3), (s) => {
      const [v, t] = [values(s), s.prompt.text];
      const [n, s0, fee] = [pick(t, /The sum is \*\*\D+([\d,]+)\*\*/), pick(t, /spot rate of \*\*(₹ \d+)\*\*/), pick(t, /It wants \*\*([\d.]+)%/)];
      const home = n * s0;
      expect(Math.abs((2 * v.saved! + v.left!) / home - v.gain! / 1e4)).toBeLessThan(1e-7);
      expect(Math.abs(v.left! / home - fee / 100)).toBeLessThan(1e-7);
      expect(Math.abs(v.pays! - (n * v.own!) / 1e4)).toBeLessThan(1);
    });
  });

  it('needs: every one comes up over the seeds', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => NEEDS.filter((x) => s.prompt.text.includes(x.need)).forEach((x) => seen.add(x.firm)));
    expect(seen.size).toBe(NEEDS.length);
  });
});
