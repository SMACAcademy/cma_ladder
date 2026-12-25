import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P11/D03';
import { sweep, values } from './C22.kit';
import { deskSuite } from './desk.suite';

deskSuite(units, { theory: ['D03.d1', 'D03.d3'], noAccounts: units.map((u) => u.id) });

describe('functions and levels', () => {
  it('six tasks, three files and three rules, all taken from the question', () => {
    const firms = new Set<string>();
    sweep(units[0]!, (s) => {
      const [a, b] = [s.answer[0]!.tables![0]!.rows, s.answer[1]!.tables![0]!.rows];
      expect([a.length, b.length, s.answer[2]!.text.match(/^- /gm)!.length]).toEqual([6, 3, 3]);
      expect(a.find((r) => r[0] === 'Aggregation')![2]).toMatch(/join|together|into one|united/);
      expect(a.find((r) => r[0] === 'Summarisation')![2]).toMatch(/reduced to/);
      firms.add(s.prompt.text.split(' ')[0]!);
    });
    expect(firms.size).toBe(4);
  });
});

describe('uses of data in a financial firm', () => {
  it('six uses, one task for real time and one for a batch, and four steps, over all firms', () => {
    const firms = new Set<string>();
    sweep(units[2]!, (s) => {
      const rows = s.answer[0]!.tables![0]!.rows;
      expect(new Set(rows.map((r) => r[0])).size).toBe(6);
      for (const r of rows) expect(s.prompt.text).toContain(`- ${r[2]}.`);
      // Only the possible loss is called risk; every other estimate looks ahead.
      expect(rows.find((r) => r[0] === 'Predictive analytics')![2]).toMatch(/is estimated from/);
      expect(rows.find((r) => r[0] === 'Risk analytics')![2]).not.toMatch(/estimated/);
      expect(s.answer[1]!.text.match(/^- \*\*(Real time|Batch)\*\*/gm)).toHaveLength(2);
      expect(s.answer[2]!.text.match(/^\d\. /gm)).toHaveLength(4);
      firms.add(s.prompt.text.split(' ')[0]!);
    });
    expect(firms.size).toBe(4);
  });
});

describe('boxes: the kinds add to all boxes, and the verdict follows the figures', () => {
  it('over many seeds, with both verdicts', () => {
    const verdicts = new Set<string>();
    sweep(units[1]!, (s) => {
      const v = values(s) as Record<string, number>;
      const boxes = Number(/year ([\d,]+) boxes/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      expect(v.none! + v.one! + v.more!).toBe(boxes);
      const yes = /is worth using/.test(s.answer[2]!.text);
      expect(yes).toBe(v.test! < v.cost!);
      verdicts.add(String(yes));
    });
    expect(verdicts.size).toBe(2);
  });
});
