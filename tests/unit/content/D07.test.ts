import { describe, expect, it } from 'vitest';
import { pack } from '@/content/D/D07.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/D/D07';
import { answerOf, build, cap, n, templateSuite } from './C01.suite';
import { dataChecks, numbers, rowsOf } from './D01.kit';

/** The bills are laid out one by one: with both, with the first only, with the second only, with neither. */
const bills = (q: McqQuestion) => {
  const [all, a, b, both] = numbers(q).slice(0, 4) as [number, number, number, number];
  expect(a + b - both).toBeLessThanOrEqual(all);
  const list = Array.from({ length: all }, (_, i) => ({ first: i < a, second: i < both || (i >= a && i < a + b - both) }));
  expect(list.filter((x) => x.second)).toHaveLength(b);
  return list;
};
const share = <X>(list: X[], has: (x: X) => boolean) => list.filter(has).length / list.length;

describe('D07 data analysis and data mining: templates', () => {
  const figures = {
    'D07.support-of-a-rule': (q: McqQuestion) => 100 * share(bills(q), (x) => x.first && x.second),
    'D07.confidence-of-a-rule': (q: McqQuestion) => 100 * share(bills(q).filter((x) => x.first), (x) => x.second),
    'D07.lift-of-a-rule': (q: McqQuestion) => share(bills(q).filter((x) => x.first), (x) => x.second) / share(bills(q), (x) => x.second),
    'D07.cost-for-each-buyer': (q: McqQuestion) => {
      const c = cap(q, /at ₹ (\d+) each/);
      const [x, y] = rowsOf(q).map((r) => (c * n(r[1])) / n(r[2])) as [number, number];
      return x - y;
    },
    'D07.sum-at-a-node': (q: McqQuestion) => {
      const text = /bias of (−?)([\d.]+)\. What/.exec(q.prompt.text)!;
      return rowsOf(q).reduce((t, r) => t + n(r[1]) * n(r[2]), 0) + (text[1] ? -1 : 1) * Number(text[2]);
    },
    'D07.distance-between-two-cases': (q: McqQuestion) => {
      const [a, b] = rowsOf(q) as [string[], string[]];
      return Math.sqrt((n(a[1]) - n(b[1])) ** 2 + (n(a[2]) - n(b[2])) ** 2);
    },
  };
  templateSuite(templates, { atLeast: 20, concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'], figures });
  dataChecks(templates, pack, Object.keys(figures));

  it('the nearest known cases settle the class, and all cases together would settle another', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'D07.vote-of-the-nearest', seed);
      const k = cap(q, /k = (\d)/);
      const rows = rowsOf(q).map((r) => ({ d: n(r[1]), c: r[2]! }));
      expect(new Set(rows.map((r) => r.d)).size).toBe(8);
      const top = (list: typeof rows) => { const by = new Map<string, number>(); list.forEach((r) => by.set(r.c, (by.get(r.c) ?? 0) + 1)); return [...by].sort((a, b) => b[1] - a[1]); };
      const near = top(rows.filter((r) => rows.filter((s) => s.d < r.d).length < k));
      expect(near[0]![0]).toBe(answerOf(q));
      expect(near[0]![1]).toBeGreaterThan(near[1]?.[1] ?? 0);
      expect(top(rows)[0]![0]).not.toBe(answerOf(q));
    }
  });

  it('the description of a tree leaves no doubt which question “if no” belongs to', () => {
    for (let seed = 1; seed <= 200; seed++) expect(build<McqQuestion>(templates, 'D07.which-technique', seed).prompt.text).not.toMatch(/If yes:.*If no:/);
  });

  it('the tree leads to each of its four ends', () => {
    const seen = new Map<string, number>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'D07.follow-the-tree', seed);
      const [limit, late, years] = [cap(q, /income ₹ ([\d,]+) or more/), cap(q, /more than (\d+) late/), cap(q, /for (\d+) years or more/)];
      const [x, l, y] = rowsOf(q)[0]!.map((c) => n(c)) as [number, number, number];
      let end = 'Refuse';
      if (x >= limit && l <= late) end = 'Approve';
      else if (x >= limit) end = 'Send to an officer';
      else if (y >= years) end = 'Offer a smaller loan';
      expect(answerOf(q)).toBe(end);
      seen.set(end, (seen.get(end) ?? 0) + 1);
    }
    expect(seen.size).toBe(4);
    expect(Math.min(...seen.values())).toBeGreaterThan(20);
  });
});
