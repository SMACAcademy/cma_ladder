import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/V24';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['V24.d3'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;
const read = (s: string, re: RegExp) => Number(re.exec(s)![1]!.replace(/,/g, ''));
const num = (s: string | undefined) => Number(s!.replace(/[^\d.]/g, ''));

describe('worked by hand from the printed figures', () => {
  it('expense account: slab by slab, and all sums find their place', () => {
    sweep(unit(1), (s) => {
      const c = values(s);
      const a = read(s.prompt.text, /net assets of ₹ ([\d,]+) crore/);
      const rows = s.prompt.tables![0]!.rows.map((r) => num(r[1]));
      let [left, limit] = [a, 0];
      for (const [w, rate] of [[500, 2.1], [250, 1.9], [1250, 1.6], [3000, 1.5]] as const) { limit += Math.min(left, w) * rate; left = Math.max(0, left - w); }
      expect(c.limit).toBeCloseTo(limit, 6);
      const loads = read(s.prompt.text, /Exit loads of ₹ ([\d,]+) lakh/);
      // All that was charged is either allowed or comes back.
      expect(rows.reduce((x, y) => x + y, 0)).toBeCloseTo(c.total! + c.owed! - loads, 6);
      expect(c.total! / a).toBeGreaterThan(1.7);
      expect(c.total! / a).toBeLessThan(2.6);
    });
  });

  it('run on a scheme: nothing is lost between those who leave and those who stay', () => {
    const over = new Set<boolean>();
    sweep(unit(2), (s) => {
      const c = values(s);
      const t = s.prompt.text;
      const [net, down, u, gone] = [read(t, /net assets of ₹ ([\d,]+) crore/), read(t, /bring ₹ ([\d,]+) crore less/), read(t, /and (\d+) crore units/), read(t, /holders of (\d+)% of/) / 100];
      expect(c.out).toBeCloseTo((net - down) * gone, 6);
      const low = num(/\*\*₹ ([\d.]+)\*\* instead of/.exec(s.answer.map((a) => a.text).join('\n'))![1]);
      // Wait or not, leaving and staying holders share the same net assets.
      expect(Math.abs(c.out! + c.shift! + low * u * (1 - gone) - (net - down))).toBeLessThan(0.006 * u);
      expect(c.sale! + read(t, /this, ₹ ([\d,]+) crore is cash/) + (net - down) / 5).toBeCloseTo(c.out!, 6);
      over.add(c.over! > 10);
    });
    expect(over.size).toBeGreaterThanOrEqual(1);
  });
});
