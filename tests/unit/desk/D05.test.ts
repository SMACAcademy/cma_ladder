import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/D05';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['D05.d1'], noAccounts: units.map((u) => u.id) });

describe('a page planned for its readers', () => {
  it('six points, four things to weigh, six steps, and four firms', () => {
    const firms = new Set<string>();
    sweep(units[0]!, (s) => {
      expect(s.answer[1]!.tables![0]!.rows).toHaveLength(6);
      expect(s.answer[2]!.text.match(/^\d\. (Objective|Audience|Technology|Skills): /gm)).toHaveLength(4);
      expect(s.answer[3]!.text.match(/^\d\. /gm)).toHaveLength(6);
      firms.add(s.prompt.text.split(' ')[0]!);
    });
    expect(firms.size).toBe(4);
  });
});

describe('a dashboard', () => {
  it('weights add to 100, the pace closes the year, and the score lies between its parts', () => {
    sweep(units[1]!, (s) => {
      const v = values(s) as Record<string, number>;
      const n = (x: string) => Number(x.replace(/[^\d.]/g, ''));
      expect(s.prompt.tables![0]!.rows.reduce((t, r) => t + n(r[1]!), 0)).toBe(100);
      const months = Number(/after (\d+) months/.exec(s.prompt.text)![1]);
      const [year, sold] = [/planned at ₹ ([\d,]+)/, /sales of ₹ ([\d,]+)/].map((re) => n(re.exec(s.prompt.text)![1]!)) as [number, number];
      expect(sold + v.pace! * (12 - months)).toBeCloseTo(year, 4);
      expect(v.score!).toBeGreaterThan(v.sales!);
      expect(v.score!).toBeLessThan(v.cust!);
    });
  });
});
