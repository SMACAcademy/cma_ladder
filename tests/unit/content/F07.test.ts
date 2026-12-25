import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/F/F07.pack';
import { templates } from '@/generators/F/F07';
import { answerOf, build, cap, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const CR = 1e7;

describe('F07 trading, depositories, insider trading and credit rating: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F07.money-to-pay-after-netting': (q) => {
        const [p, s] = rs(q) as [number, number];
        const [a, b] = [cap(q, /buy ([\d,]+) shares/), cap(q, /sell ([\d,]+) of/)];
        return (a - b) * p + b * (p - s);
      },
      'F07.cost-of-shares-not-delivered': (q) => {
        const missing = cap(q, /sells ([\d,]+) shares/) - cap(q, /only ([\d,]+) of/);
        return missing * rs(q)[1]! - missing * rs(q)[0]!;
      },
      'F07.loss-that-an-insider-avoided': (q) => {
        const n = cap(q, /holds ([\d,]+) shares/);
        return n * rs(q)[1]! - n * rs(q)[2]!;
      },
      'F07.yearly-saving-from-a-better-rating': (q) => {
        const size = cap(q, /raise ₹ ([\d,]+) crore/) * CR;
        const [low, high] = pc(q) as [number, number];
        return Math.round((size / 100) * high - (size / 100) * low - cap(q, /costs ₹ ([\d,]+\d)/));
      },
      'F07.shares-to-deliver-after-the-days-trades': (q) => {
        const rows = q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((x) => Number(x.replace(/,/g, ''))) as [number, number]);
        return rows.reduce((t, [, s]) => t + s, 0) - rows.reduce((t, [b]) => t + b, 0);
      },
      'F07.highest-penalty-for-an-insider': (q) => {
        const profit = cap(q, /buys ([\d,]+) shares/) * (rs(q)[1]! - rs(q)[0]!);
        return profit * 3 > 25 * CR ? profit * 3 : 25 * CR;
      },
      'F07.yield-that-makes-up-for-default': (q) => {
        const [safe, back] = pc(q) as [number, number];
        const fail = cap(q, /that (\d+) of 100/);
        return (100 * (100 + safe) - fail * back) / (100 - fail) - 100;
      },
    },
  });
  financeChecks(templates, pack);

  it('a cousin is not called a relative under the rules on insider trading', () => {
    // The definition of 2024 names spouse, parents, siblings, children and some of their spouses.
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'F07.cases-of-insiders', seed);
      expect(JSON.stringify(q)).not.toMatch(/Relatives count as connected/);
      if (/tells a cousin/.test(q.prompt.text)) expect(answerOf(q)).toBe('Yes, passing it on is barred as well');
    }
  });
});
