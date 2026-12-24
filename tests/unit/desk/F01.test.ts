import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F01';
import { aimsUnit } from '@/desk/P11/F01.aims';
import { plansUnit } from '@/desk/P11/F01.plans';
import { deskSuite } from './desk.suite';
import { cells, sweep, values } from './C22.kit';

const num = (s: string) => Number(s.replace(/[₹,\s]/g, ''));

describe('F01 written questions', () => {
  deskSuite(units, { theory: ['F01.d1'], noAccounts: units.map((u) => u.id) });

  it('theory: both first parts and all three second parts come up', () => {
    const [a, b] = [new Set<string>(), new Set<string>()];
    sweep(aimsUnit, (s) => {
      a.add(/\n\(a\) (.{8})/.exec(s.prompt.text)![1]!);
      b.add(/\n\(b\) (.{8})/.exec(s.prompt.text)![1]!);
    });
    expect([a.size, b.size]).toEqual([2, 3]);
  });

  it('plans: a fund of the present value pays out each plan’s cash and ends near nil', () => {
    sweep(plansUnit, (s) => {
      const v = values(s);
      const rows = cells(s).map((r) => r.split(' | ').map(num));
      const [low, high] = [...s.prompt.text.matchAll(/want (\d+)% a year/g)].map((m) => Number(m[1])) as [number, number];
      for (const [i, rate, start] of [[0, low, v.va!], [1, high, v.vb!]] as const) {
        const left = rows.reduce((x, r) => x * (1 + rate / 100) - r[i]!, start);
        expect(Math.abs(left)).toBeLessThan(start * 0.01);
      }
      const outlay = num(/needs (₹ [\d,]+) today/.exec(s.prompt.text)![1]!);
      expect(v.va!).toBeGreaterThan(outlay);
      expect(v.vb!).toBeLessThan(outlay);
    });
  });
});
