import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R11';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

deskSuite(units, { theory: ['R11.d2', 'R11.d3'], noAccounts: units.map((u) => u.id) });

describe('worked by hand from the printed figures', () => {
  it('balance of payments: everything adds up to zero, and the cover follows', () => {
    const errors = new Set<boolean>();
    sweep(units[0]!, (s) => {
      const c = values(s);
      const get = (label: string) => Number(s.prompt.tables![0]!.rows.find((r) => r[0]!.startsWith(label))![1]);
      const inflows = ['Goods exported', 'Software', 'Interest and dividends received', 'Money sent', 'Factories', 'Shares', 'Foreign deposits'].reduce((t, l) => t + get(l), 0);
      const outflows = ['Goods imported', 'Services bought', 'Interest and dividends paid', 'Long loans'].reduce((t, l) => t + get(l), 0);
      const [, sign, size] = /came to (minus|plus) \$ (\d+)/.exec(s.prompt.text)!;
      const err = (sign === 'minus' ? -1 : 1) * Number(size);
      errors.add(err > 0);
      expect(inflows - outflows + err - c.rise!).toBe(0);
      expect(c.capital! - c.current! + err).toBe(c.rise);
      const months = Number(/= \*\*([\d.]+) months/.exec(s.answer.map((a) => a.text).join('\n'))![1]);
      expect(Math.abs(months - (c.end! * 12) / get('Goods imported'))).toBeLessThanOrEqual(0.05 + 1e-9);
    });
    expect(errors.size).toBe(2);
  });
});
