import { toDecimals } from '@/engine/math/round';
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/F/F19.pack';
import { templates } from '@/generators/F/F19';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { add, col, financeChecks, yearsToRecover } from './finance.kit';

describe('F19 payback and accounting rate of return: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'F19.payback-with-equal-flows': (q) => {
        const [cost, profit, dep] = rs(q) as [number, number, number];
        expect(dep * cap(q, /last (\d+) years/)).toBe(cost);
        return yearsToRecover(cost, Array.from({ length: 12 }, () => profit + dep));
      },
      'F19.payback-in-years-and-months': (q) => {
        const m = Math.round(yearsToRecover(rs(q)[0]!, col(q, 'Cash inflow')) * 12);
        return `${Math.floor(m / 12)} years and ${m % 12} months`;
      },
      'F19.cash-needed-for-a-payback-limit': (q) => {
        const x = n(answerOf(q));
        const [limit, life] = [cap(q, /within (\d) years/), cap(q, /lasts (\d+) years/)];
        const dep = rs(q)[0]! / life;
        const flow = x - (x - dep) * (pc(q)[0]! / 100);
        expect(flow * limit).toBeCloseTo(rs(q)[0]!, 4);
        return x;
      },
      'F19.payback-from-profits-before-tax': (q) => {
        const [cost, scrap] = rs(q) as [number, number];
        const dep = (cost - scrap) / 5;
        return yearsToRecover(cost, col(q, 'Cash profit').map((x) => x - ((x - dep) * pc(q)[0]!) / 100));
      },
      'F19.payback-reciprocal': (q) => (rs(q)[1]! / rs(q)[0]!) * 100,
      'F19.how-far-the-reciprocal-is-out': (q) => {
        const [cost, yearly] = rs(q) as [number, number];
        const years = cap(q, /for (\d+) years\. A/);
        // Search for the rate that clears the debt, without the table.
        let [low, high] = [0.1, 60];
        for (let i = 0; i < 60; i += 1) {
          const mid = (low + high) / 2;
          if ((yearly * (1 - (1 + mid / 100) ** -years)) / (mid / 100) > cost) low = mid;
          else high = mid;
        }
        const rate = Math.round(low);
        expect(Math.abs(low - rate)).toBeLessThan(0.05);
        return `It is ${toDecimals((yearly / cost) * 100 - rate, 1)} points too high`;
      },
      'F19.cash-after-payback': (q) => add(col(q, 'Cash inflow')) + rs(q)[1]! - rs(q)[0]!,
      'F19.average-yearly-profit': (q) => {
        const [cost, scrap] = rs(q) as [number, number];
        const cash = col(q, 'Cash profit');
        const dep = (cost - scrap) / cash.length;
        return add(cash.map((x) => (x - dep) * (1 - pc(q)[0]! / 100))) / cash.length;
      },
      'F19.return-on-the-first-investment': (q) => (add(col(q, 'Profit after tax')) / 4 / (rs(q)[0]! + rs(q)[1]!)) * 100,
      'F19.return-on-the-average-investment': (q) => {
        const [profit, cost, scrap, wc] = rs(q) as [number, number, number, number];
        return (profit / ((cost + wc + scrap + wc) / 2)) * 100;
      },
      'F19.return-from-cash-flows': (q) => {
        const [cost, scrap] = rs(q) as [number, number];
        return ((add(col(q, 'Cash flow after tax')) / 5 - (cost - scrap) / 5) / ((cost + scrap) / 2)) * 100;
      },
      'F19.from-one-base-to-the-other': (q) => {
        const [cost, scrap] = rs(q) as [number, number];
        return (((pc(q)[0]! / 100) * (cost + scrap)) / 2 / cost) * 100;
      },
      'F19.cash-profit-for-a-wanted-return': (q) => {
        const x = n(answerOf(q));
        const [cost, scrap] = rs(q) as [number, number];
        const [target, tax] = pc(q) as [number, number];
        const profit = (x - (cost - scrap) / cap(q, /after (\d) years/)) * (1 - tax / 100);
        expect((profit / ((cost + scrap) / 2)) * 100).toBeCloseTo(target, 6);
        return x;
      },
    },
  });
  financeChecks(templates, pack);

  it('every question that asks for a rate on the average investment says what that average is', () => {
    let asked = 0;
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const q = build<McqQuestion>(templates, t.id, 7);
      if (!q.conventions?.length || !/on the average investment|average investment in|average investment, /.test(q.prompt.text) || !rs(q).length || t.difficulty === 'easy') continue;
      asked += 1;
      expect(q.conventions.join(' '), t.id).toContain('the middle of its first and its last value');
    }
    expect(asked).toBeGreaterThanOrEqual(3);
  });
});
