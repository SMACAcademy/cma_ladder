import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F15.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/F/F15';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

describe('F15 sources of finance: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F15.long-term-funds-to-raise': (q) => {
        const [fixed, low, peak] = rs(q) as [number, number, number];
        return fixed + peak - (peak - low);
      },
      'F15.cash-from-a-factor': (q) => {
        const [adv, fee] = pc(q) as [number, number];
        return rs(q)[0]! * (adv / 100) - rs(q)[0]! * (fee / 100);
      },
      'F15.cost-of-commercial-paper': (q) => {
        const [face, paid, costs] = rs(q) as [number, number, number];
        const rate = n(answerOf(q)) / 100;
        const days = cap(q, /for (\d+) days/);
        // Simple interest at the answer on the money in hand gives the amount paid back.
        expect(((paid - costs) * (1 + (rate * days) / 365)) / face).toBeCloseTo(1, 4);
        return ((100 * (face - paid + costs)) / (paid - costs) / days) * 365;
      },
      'F15.share-of-an-angel-investor': (q) => {
        const [before, money] = rs(q) as [number, number];
        return 100 / (1 + before / money);
      },
      'F15.founder-after-two-rounds': (q) => {
        const [own, a, b] = pc(q) as [number, number, number];
        // 1,000 shares at the start; each round adds shares until the new ones make up the stated part.
        const one = 1000 / (1 - a / 100);
        return (own * 10 * 100) / (one / (1 - b / 100));
      },
    },
  });
  financeChecks(templates, pack);

  it('a website for shares is never called open to the public in India', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'F15.advice-for-a-start-up', seed);
      if (/through a new website/.test(q.prompt.text)) expect(answerOf(q)).toMatch(/^Not allowed: a private company/);
    }
  });
});
