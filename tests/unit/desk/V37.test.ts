import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V37';
import type { DeskSheet } from '@/desk/types';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V37.d3'], noAccounts: units.map((u) => u.id) });
const unit = (k: number) => units[k - 1]!;
const read = (x: string | undefined) => Number((x ?? '').replace('−', '-').replace(/[₹,*%+\s]/g, ''));
const rows = (s: DeskSheet) => s.prompt.tables![0]!.rows.map((r) => r.slice(1).map(read));

describe('worked by hand from the printed figures', () => {
  it('the event study: totals by share instead of by day, and all three verdicts', () => {
    const seen = new Map<string, number>();
    sweep(unit(1), (s) => {
      const c = values(s);
      const xs = rows(s);
      const betas = [...s.prompt.text.matchAll(/([\d.]+) for [A-Z]/g)].map((m) => Number(m[1]));
      expect(betas).toHaveLength(3);
      const part = (days: number[]) => betas.reduce((t, b, k) => t + days.reduce((u, i) => u + xs[i]![k]! - b * xs[i]![3]!, 0), 0) / 3;
      expect(part([0, 1]) * 1000).toBeCloseTo(c.before!, 4);
      expect(part([2]) * 1000).toBeCloseTo(c.now!, 4);
      expect(part([3, 4]) * 1000).toBeCloseTo(c.after!, 4);
      const cost = Number(/each sale costs ([\d.]+)%/.exec(s.prompt.text)![1]);
      expect(Math.abs(3 * part([3, 4]) * 1000 - 6 * cost * 1000)).toBeCloseTo(c.net!, 4);
      // The days named under (c) are those beyond 0.6 points.
      const named = s.answer[3]!.text.split('beyond it on ')[1]!.split('. On the other')[0]!;
      [0, 1, 2, 3, 4].forEach((i) => expect(named.includes(`Day ${['−2', '−1', '0', '+1', '+2'][i]}`)).toBe(Math.abs(part([i])) > 0.6 + 1e-9));
      const word = /The price was quick|The news leaked|The price was slow/.exec(s.answer[5]!.text)![0];
      expect(word).toBe(part([3, 4]) > 1.5 ? 'The price was slow' : part([0, 1]) > 1.5 ? 'The news leaked' : 'The price was quick');
      seen.set(word, (seen.get(word) ?? 0) + 1);
    });
    expect([...seen.values()].every((x) => x > 30)).toBe(true);
    expect(seen.size).toBe(3);
  });

  it('the streaks: three kinds of advice', () => {
    const seen = new Map<string, number>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const [u, d, runs, sd, top, bottom] = rows(s).map((r) => r[0]!) as [number, number, number, number, number, number];
      expect((2 * u * d) / (u + d) + 1).toBeCloseTo(c.expected!, 9);
      const p = 2 * u * d;
      expect(Math.sqrt((p * (p - u - d)) / ((u + d) ** 2 * (u + d - 1)))).toBeCloseTo(sd, 1);
      const z = (runs - c.expected!) / sd;
      expect(Math.abs(Math.abs(z) * 100 - c.z!)).toBeLessThanOrEqual(0.51);
      expect((top / bottom) * 100).toBeCloseTo(c.r!, 6);
      const strong = Math.abs(z) > 1.96;
      expect(top / bottom > 2 / Math.sqrt(u + d)).toBe(strong);
      const word = /do not rush|do not trade on it|drop the plan/.exec(s.answer[3]!.text)![0];
      expect(word === 'drop the plan').toBe(!strong);
      seen.set(word, (seen.get(word) ?? 0) + 1);
    });
    expect(seen.size).toBe(3);
    expect([...seen.values()].every((x) => x > 20), JSON.stringify([...seen])).toBe(true);
  });

  it('the case: each remark turns up', () => {
    const seen = new Set<string>();
    sweep(unit(3), (s) => { for (const m of s.answer[1]!.text.matchAll(/\d\. \*\*(.+?)\.\*\*/g)) seen.add(m[1]!); });
    expect(seen.size).toBe(8);
  });
});
