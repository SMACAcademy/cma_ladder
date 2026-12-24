import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/D07';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['D07.d2'], noAccounts: units.map((u) => u.id) });

describe('association rules', () => {
  it('the rule with the higher confidence is the one with the lift below 1', () => {
    sweep(units[0]!, (s) => {
      const v = values(s) as Record<string, number>;
      const n = (x: string) => Number(x.replace(/[^\d.]/g, ''));
      const all = n(/has studied ([\d,]+) bills/.exec(s.prompt.text)![1]!);
      const [, B, C, both, bothC] = s.prompt.tables![0]!.rows.map((r) => n(r[1]!)) as [number, number, number, number, number];
      expect(v.confC!).toBeGreaterThan(v.conf!);
      expect(v.conf! / ((100 * B) / all)).toBeGreaterThan(1.3);
      expect(v.confC! / ((100 * C) / all)).toBeLessThan(1);
      expect(v.chance! + v.extra!).toBe(both);
      expect(bothC).toBeLessThan(v.chanceC!);
    });
  });
});

describe('data mining for one firm', () => {
  it('four steps, two limits, and four cases', () => {
    const seen = new Set<string>();
    sweep(units[1]!, (s) => {
      expect(s.answer[1]!.text.match(/^\d\. /gm)).toHaveLength(4);
      expect(s.answer[3]!.text.match(/^\d\. /gm)).toHaveLength(2);
      seen.add(/\*\*(A decision tree|Association rules|K-nearest neighbour|A neural network)\*\*/.exec(s.answer[2]!.text)![1]!);
    });
    expect(seen.size).toBe(4);
  });
});
