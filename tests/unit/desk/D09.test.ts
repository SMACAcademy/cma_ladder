import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/D09';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['D09.d2'], noAccounts: units.map((u) => u.id) });

describe('a software robot', () => {
  it('pays back its cost within the year, month by month', () => {
    sweep(units[0]!, (s) => {
      const v = values(s) as Record<string, number>;
      const n = (re: RegExp) => Number(re.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      let left = -n(/robot costs ₹ ([\d,]+) to/);
      for (let m = 1; m <= 12; m++) {
        left += v.net!;
        expect(left >= -1e-6).toBe(m >= v.months!);
      }
      expect(left).toBeCloseTo(v.first!, 4);
      expect(v.taken!).toBeLessThan(n(/handles ([\d,]+) /));
    });
  });
});

describe('technology for one firm', () => {
  it('advises each kind of cloud in turn, and names three uses', () => {
    const seen = new Set<string>();
    sweep(units[1]!, (s) => {
      seen.add(/Advice: \*\*a (\w+) cloud\*\*/.exec(s.answer[2]!.text)![1]!);
      expect(s.answer[3]!.text.match(/^\d\. /gm)).toHaveLength(3);
    });
    expect([...seen].sort()).toEqual(['hybrid', 'private', 'public']);
  });
});
