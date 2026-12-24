import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V05';
import type { DeskSheet } from '@/desk/types';
import { bestPlan } from '@/engine/operations/linear';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V05.d4'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string | undefined) => (x === 'none' ? 0 : Number((x ?? '').replace(/[₹,*\s]/g, '')));
const pick = (s: DeskSheet, re: RegExp) => read(re.exec(s.prompt.text)![1]!);
const table = (s: DeskSheet, part: number) => s.answer[part]!.tables![0]!.rows;

describe('worked by hand from the printed figures', () => {
  it('five projects: year by year, no set beats the printed one, and both answers to the partner occur', () => {
    const seen = new Set<boolean>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const k = pick(s, /cost of capital is (\d+)%/);
      const last = pick(s, /years 2 to (\d)/);
      const ps = s.prompt.tables![0]!.rows.map((r) => {
        const [a, b, y] = [read(r[2]), read(r[3]), read(r[4])];
        let v = -a - b / (1 + k / 100);
        for (let t = 2; t <= last; t++) v += y / (1 + k / 100) ** t;
        return { a, b, v };
      });
      // Three-decimal factors: within 0.1% of the money that goes through them.
      table(s, 0).forEach((r, i) => expect(Math.abs(read(r[4]) - ps[i]!.v)).toBeLessThan(0.0015 * (ps[i]!.a + ps[i]!.b) * 2));
      const npv = table(s, 0).map((r) => read(r[4]));
      const [now, next] = [pick(s, /invest ₹ ([\d,]+) now/), pick(s, /now and ₹ ([\d,]+) in a year/)];
      let [top, second] = [0, 0];
      for (let m = 0; m < 32; m++) {
        const x = [0, 1, 2, 3, 4].map((i) => (m >> i) & 1);
        const total = (f: (i: number) => number) => x.reduce((a, on, i) => a + on * f(i), 0);
        if ((x[0]! && x[1]!) || (x[4]! && !x[2]!) || total((i) => ps[i]!.a) > now || total((i) => ps[i]!.b) > next) continue;
        const v = total((i) => npv[i]!);
        if (v > top) [top, second] = [v, top];
        else if (v > second) second = v;
      }
      expect([c.best, c.next]).toEqual([top, second]);
      for (const r of table(s, 2)) expect(read(r[1])).toBeLessThanOrEqual(now);
      expect(table(s, 2).filter((r) => r[4] === 'Yes')).toHaveLength(2);
      seen.add(s.answer[4]!.text.includes('**Accept.**'));
    });
    expect(seen.size).toBe(2);
  });

  it('waiting: the split total lies between the whole one and no limit, and the usual index would do worse', () => {
    const seen = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const ps = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(read) as [number, number, number]);
      const f = Number(/one year is (0\.\d+)/.exec(s.conventions.join(' '))![1]);
      const budget = pick(s, /only ₹ ([\d,]+) for them/);
      const all = ps.reduce((a, p) => a + p[1], 0);
      expect(c.split!).toBeGreaterThan(c.whole!);
      expect(all).toBeGreaterThan(c.split!);
      expect(c.whole! + c.limit!).toBe(all);
      const run = (key: (p: [number, number, number]) => number) => {
        let left = budget;
        return [...ps].sort((x, y) => key(y) - key(x)).reduce((a, p) => { const part = Math.min(1, left / p[0]); left -= part * p[0]; return a + part * p[1] + (1 - part) * p[2] * f; }, 0);
      };
      expect(Math.abs(run((p) => (p[1] - p[2] * f) / p[0]) - c.split!)).toBeLessThan(5);
      expect(run((p) => p[1] / p[0])).toBeLessThanOrEqual(c.split! + 5);
      seen.add(s.answer[4]!.text.includes('**Accept.**'));
    });
    expect(seen.size).toBe(2);
  });

  it('dual prices: they equal the change of the best corner, and all four mixtures of answers occur', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => {
      const c = values(s);
      const [a, b] = s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(Number)) as [number[], number[]];
      const [b0, b1] = [pick(s, /invest ₹ ([\d,]+) lakh now/), pick(s, /now and ₹ ([\d,]+) lakh in a year\. Money/)];
      const best = (p: number, q: number) => bestPlan([{ a: a[0]!, b: b[0]!, sense: '<=', rhs: p }, { a: a[1]!, b: b[1]!, sense: '<=', rhs: q }, { a: 1, b: 0, sense: '<=', rhs: 1 }, { a: 0, b: 1, sense: '<=', rhs: 1 }], [a[2]!, b[2]!], 'max').value;
      expect(best(b0, b1) * 1e5).toBeCloseTo(c.total!, 3);
      expect((best(b0 + 0.1, b1) - best(b0, b1)) * 1e6).toBeCloseTo(c.now!, 1);
      expect((best(b0, b1 + 0.1) - best(b0, b1)) * 1e6).toBeCloseTo(c.next!, 1);
      seen.add(`${s.answer[2]!.text.includes('**It earns')}${s.answer[3]!.text.includes('**Accept.**')}`);
    });
    expect(seen.size).toBe(4);
  });

  it('case: hard and soft limits are told apart by who sets them', () => {
    const seen = new Set<string>();
    sweep(unit(4), (s) => {
      const t = s.answer[1]!.text;
      if (!/(Hard|Soft) rationing/.test(t)) { seen.add(t.slice(0, 20)); return; }
      const outside = /The banks have refused|lenders ask/.test(s.prompt.text);
      expect(t.includes('**Hard rationing.**')).toBe(outside);
      seen.add(String(outside));
    });
    expect(seen.size).toBe(4);
  });
});
