import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P12/C52';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['C52.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const plain = (s: string) => (s.includes('(') || s.startsWith('−') ? -1 : 1) * Number(s.replace(/[₹,%*()−\s]/g, ''));
const find = (text: string, re: RegExp) => plain(re.exec(text)![1]!);

describe('worked by hand from the printed figures', () => {
  it('test, launch or sell: listing all ends of each plan gives the same averages', () => {
    const plans = new Set<boolean>();
    sweep(unit(1), (s) => {
      const t = s.prompt.text;
      const [sale, fee, win, lose, q] = [find(t, /at once for (₹ [\d,]+)/), find(t, /cost of (₹ [\d,]+)/), find(t, /profit of (₹ [\d,]+)/), find(t, /a loss of (₹ [\d,]+)/), find(t, /good with a probability of ([\d.]+\d)/)];
      const [ok, no] = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(Number)) as [number[], number[]];
      expect(ok[0]! + no[0]!).toBeCloseTo(1, 12);
      expect(ok[1]! + no[1]!).toBeCloseTo(1, 12);
      const c = values(s);
      const testPlan = q * ok[0]! * (win - fee) + q * no[0]! * (-lose - fee) + (1 - q) * (sale - fee);
      const success = q * ok[0]! + (1 - q) * ok[1]!;
      const now = success * win - (1 - success) * lose;
      expect(c.test).toBeCloseTo(testPlan, 4);
      expect(c.now).toBeCloseTo(now, 4);
      // Launching after a bad test would be worse than selling, and so would selling now.
      expect(ok[1]! * win - no[1]! * lose).toBeLessThan(sale);
      expect(now).toBeGreaterThan(sale);
      expect(c.most! > fee).toBe(testPlan > now);
      expect(s.answer[2]!.text.includes('test the product first')).toBe(testPlan > now);
      expect(s.answer[3]!.text.includes('is below this')).toBe(testPlan > now);
      plans.add(testPlan > now);
      // Every point that a branch leads to is drawn as a row of its own, so the tree can be copied from the table.
      const tree = s.answer[0]!.tables![0]!.rows;
      const points = tree.map((r) => r[3]!).filter((x) => /[A-Z]/.test(x));
      expect([...new Set(tree.map((r) => r[0]!))].sort()).toEqual(['Square 1', ...points].sort());
      // At each circle of the printed tree the probabilities add up to 1.
      for (const from of ['Circle A', 'Circle B', 'Circle C', 'Circle D']) expect(s.answer[0]!.tables![0]!.rows.filter((r) => r[0] === from).reduce((a, r) => a + Number(r[2]), 0)).toBeCloseTo(1, 9);
    });
    expect(plans.size).toBe(2);
  });

  it('two uncertain things: the table of paths adds up and shows the loss', () => {
    const advice = new Set<string>();
    sweep(unit(2), (s) => {
      const t = s.prompt.text;
      const [rent, price, fixed] = [find(t, /year at (₹ [\d,]+)/), find(t, /them at (₹ [\d,]+)/), find(t, /them is (₹ [\d,]+)/)];
      const rows = s.answer[0]!.tables![0]!.rows.slice(0, 6);
      let [p, ev, loss] = [0, 0, 0];
      for (const r of rows) {
        const share = Number(r[2]!.split('=')[1]);
        const x = plain(r[0]!) * (price - plain(r[1]!));
        expect(plain(r[3]!)).toBe(x);
        expect(plain(r[4]!)).toBe(x - fixed);
        expect(plain(r[5]!)).toBeCloseTo(share * (x - fixed), 4);
        p += share;
        ev += plain(r[5]!);
        if (x < fixed) loss += share;
      }
      const c = values(s);
      expect(p).toBeCloseTo(1, 9);
      expect(ev).toBeCloseTo(c.ev!, 4);
      expect(100 * loss).toBeCloseTo(c.loss!, 6);
      const text = s.answer[1]!.text;
      expect(/should \*\*make/.test(text)).toBe(ev > rent);
      advice.add(/should \*\*(\w+)/.exec(text)![1]!);
    });
    expect(advice.size).toBe(2);
  });

  it('building in stages: at the turning point both ways are worth the same, and both advices come up', () => {
    const advice = new Set<boolean>();
    sweep(unit(3), (s) => {
      const t = s.prompt.text;
      const [cl, cs, ce, p] = [find(t, /now for (₹ [\d,]+)/), find(t, /small one for (₹ [\d,]+)/), find(t, /extended for (₹ [\d,]+)/), find(t, /probability of ([\d.]+\d)/)];
      const [big, ext, small] = s.prompt.tables![0]!.rows.map((r) => r.slice(1)) as [string[], string[], string[]];
      const c = values(s);
      const large = (x: number) => x * plain(big[0]!) + (1 - x) * plain(big[1]!) - cl;
      const staged = (x: number) => x * (plain(ext[0]!) - ce) + (1 - x) * plain(small[1]!) - cs;
      expect(plain(ext[0]!) - ce).toBeGreaterThan(plain(small[0]!));
      expect(large(p)).toBeCloseTo(c.large!, 4);
      expect(staged(p)).toBeCloseTo(c.small!, 4);
      expect(large(c.turn! / 100)).toBeCloseTo(staged(c.turn! / 100), 3);
      expect(100 * p > c.turn!).toBe(large(p) > staged(p));
      expect(s.checkpoints.find((k) => k.id === 'gap')!.label).toContain(large(p) > staged(p) ? 'large' : 'small');
      advice.add(large(p) > staged(p));
    });
    expect(advice.size).toBe(2);
  });

  it('theory: all three second parts come up, with seven points each time', () => {
    const asks = new Set<string>();
    sweep(unit(4), (s) => {
      asks.add(s.answer[1]!.text.split('\n')[0]!);
      expect(s.answer.map((a) => a.text.split('\n').length - 1)).toEqual([4, 3]);
    });
    expect(asks.size).toBe(3);
  });
});
