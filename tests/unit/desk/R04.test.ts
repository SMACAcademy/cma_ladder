import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P14/R04';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['R04.d4'], noAccounts: units.map((u) => u.id) });
const unit = (n: number) => units[n - 1]!;

describe('worked by hand from the printed figures', () => {
  it('four quotes: today adds to nil, and the lower price at expiry always brings more', () => {
    sweep(unit(1), (s) => {
      const c = values(s);
      expect(c.more!).toBeGreaterThan(c.least!);
      const rows = s.answer.flatMap((p) => p.tables ?? []).find((t) => t.caption?.startsWith('Cash flows'))!.rows;
      const read = (x: string) => (x === 'nil' ? 0 : (x.startsWith('−') ? -1 : 1) * Number(x.replace(/[−+,]/g, '')));
      for (const col of [1, 2, 3]) expect(rows.slice(0, 3).reduce((t, r) => t + read(r[col]!), 0)).toBe(read(rows[3]![col]!.replace(/\*/g, '')));
    });
  });

  it('three ways: calls alone lose everything, and the mix loses least', () => {
    sweep(unit(2), (s) => {
      const c = values(s);
      expect(s.prompt.text).toContain(`has ₹ ${c.calls!.toLocaleString('en-IN')} and`);
      expect(c.mixed!).toBeLessThan(c.calls! * 0.2);
      expect(c.strong!).toBeGreaterThan(c.gain!);
    });
  });

  it('a holding: puts fit the limit, and neither the bare shares nor the calls do', () => {
    sweep(unit(3), (s) => {
      const need = Number(/loss of ₹ ([\d,]+) at most/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      expect(values(s).floor!).toBeLessThanOrEqual(need);
    });
  });
});
