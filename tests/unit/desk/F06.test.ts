import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/F06';
import { bookUnit } from '@/desk/P11/F06.book';
import { issuesUnit } from '@/desk/P11/F06.issues';
import { deskSuite } from './desk.suite';
import { sweep, values } from './C22.kit';

describe('F06 written questions', () => {
  deskSuite(units, { theory: ['F06.d1'], noAccounts: units.map((u) => u.id) });

  it('theory: both first parts and all three second parts come up', () => {
    const seen = [new Set<string>(), new Set<string>()];
    sweep(issuesUnit, (s) => {
      seen[0]!.add(s.answer[0]!.text.split('\n')[0]!);
      seen[1]!.add(s.answer[1]!.text.split('\n')[0]!);
    });
    expect(seen.map((x) => x.size)).toEqual([2, 3]);
  });

  it('book: what buyers paid for all shares equals what company, investor and agent received', () => {
    sweep(bookUnit, (s) => {
      const v = values(s);
      const n = (re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const offer = (n(/offers (\d+) lakh new/) + n(/investor offers (\d+) lakh/)) * 100_000;
      const bought = n(/buys ([\d,]+) shares/);
      expect((offer + v.extra!) * v.price!).toBe(v.all! + v.sellers! + bought * v.price!);
      const [cap, floor] = [s.prompt.tables![0]!.rows[0]![0]!, s.prompt.tables![0]!.rows[4]![0]!].map(Number) as [number, number];
      expect(cap / floor).toBeLessThanOrEqual(1.2);
      expect(cap / floor).toBeGreaterThanOrEqual(1.05);
    });
  });
});
