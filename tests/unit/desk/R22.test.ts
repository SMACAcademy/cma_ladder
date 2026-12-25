import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R22';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R22.d2', 'R22.d3'], noAccounts: units.map((u) => u.id) });

const cell = (x: unknown) => Number(String(x).replace(/[₹,\s]/g, ''));

describe('worked by hand from the printed figures', () => {
  it('tax on coins: each deal alone, and money in less money out', () => {
    sweep(units[0]!, (s) => {
      const v = values(s);
      const rows = s.prompt.tables![0]!.rows.map((r) => ({ cost: cell(r[1]), worth: cell(r[3]) }));
      const tax = rows.reduce((t, r) => t + (r.worth > r.cost ? (r.worth - r.cost) * 0.3 * 1.04 : 0), 0);
      expect(v.tax).toBeCloseTo(tax, 4);
      const [came, spent] = [rows.reduce((t, r) => t + r.worth, 0), rows.reduce((t, r) => t + r.cost, 0)];
      expect(v.tds).toBeCloseTo(came / 100, 4);
      expect(v.balance! + v.tds!).toBeCloseTo(tax, 4);
      expect(v.left).toBeCloseTo(came - spent - cell(/fees of ₹ ([\d,]+)/.exec(s.prompt.text)![1]) - tax, 4);
      expect(v.left).toBeGreaterThan(0);
    });
  });
});
