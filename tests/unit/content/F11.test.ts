import { describe, expect } from 'vitest';
import { pack } from '@/content/F/F11.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/F/F11';
import { answerOf, at, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** The answer, when the test puts it back into the facts of the question. */
const back = (q: Question, test: (x: number) => void): number => {
  const x = n(answerOf(q as McqQuestion));
  test(x);
  return x;
};
const near = (a: number, b: number) => expect(Math.abs(a - b) / b).toBeLessThan(1e-6);

describe('F11 statements from ratios: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'F11.sales-from-gross-profit': (q) => back(q, (x) => {
        const p = rs(q)[0]!;
        near((100 * p) / (/cost of goods/.test(q.prompt.text) ? x - p : x), pc(q)[0]!);
      }),
      'F11.cost-from-sales-and-markup': (q) => back(q, (x) => near((x * (1 + pc(q)[1]! / 100) * pc(q)[0]!) / 100, rs(q)[0]!)),
      'F11.profit-after-tax-from-margin-and-cover': (q) => {
        const before = (rs(q)[0]! * pc(q)[0]!) / 100;
        const left = before - before / cap(q, /interest (\d) times/);
        return left - (left * pc(q)[1]!) / 100;
      },
      'F11.debtors-from-collection-period': (q) => back(q, (x) => near((x * 12) / (rs(q)[0]! * (1 - pc(q)[0]! / 100)), cap(q, /take ([\d.]+) month/))),
      'F11.closing-stock-from-turnover': (q) => back(q, (x) => {
        const open = / more than/.test(q.prompt.text) ? x - rs(q)[1]! : x + rs(q)[1]!;
        near((rs(q)[0]! * (1 - pc(q)[0]! / 100)) / ((open + x) / 2), cap(q, /is (\d) times/));
      }),
      'F11.creditors-from-velocity': (q) => back(q, (x) => {
        const [sales, rise, bills] = rs(q) as [number, number, number];
        near(((x + bills) * 12) / ((sales * (100 - pc(q)[0]!)) / 100 + rise), cap(q, /takes ([\d.]+) months/));
      }),
      'F11.current-assets-from-working-capital': (q) => back(q, (x) => near(x / (x - rs(q)[0]!), cap(q, /([\d.]+):1/))),
      'F11.stock-from-two-ratios': (q) => back(q, (x) => {
        const owed = rs(q)[0]! / (cap(q, /current ratio of ([\d.]+)/) - 1);
        near((owed + rs(q)[0]! - x - rs(q)[1]!) / owed, cap(q, /quick ratio of ([\d.]+)/));
      }),
      'F11.fixed-assets-without-loans': (q) => back(q, (x) => near(x / (x + rs(q)[0]!), cap(q, /are (\d+)\//) / cap(q, /\/(\d+) of/))),
      'F11.capital-from-reserves-ratio': (q) => back(q, (x) => {
        const funds = x * (1 + cap(q, /are ([\d.]+) times the share/));
        near((funds * pc(q)[1]!) / rs(q)[0]!, pc(q)[0]!);
      }),
      'F11.long-term-debt-inside-total-assets': (q) => back(q, (x) => {
        const [fixed, current] = rs(q) as [number, number];
        near(x / (fixed + current - current / cap(q, /current ratio is ([\d.]+)/) - x), cap(q, /equity ratio is ([\d.]+)/));
      }),
      'F11.funds-from-a-chain-of-ratios': (q) => {
        const [g, net, roe] = pc(q) as [number, number, number];
        const cost = rs(q)[0]! * cap(q, /over (\d) times/);
        const profit = (cost / (100 - g)) * net;
        return (profit / roe) * 100;
      },
      'F11.fixed-assets-from-their-turnover': (q) => back(q, (x) => near((x * cap(q, /is ([\d.]+) times/)) / rs(q)[0]!, (100 - pc(q)[0]!) / pc(q)[0]!)),
      'F11.bank-as-the-missing-current-asset': (q) => back(q, (x) => {
        const [owed, sales] = rs(q) as [number, number];
        const stock = (sales * (100 - pc(q)[0]!)) / 100 / cap(q, /over (\d) times/);
        near((x + stock + (sales / 12) * cap(q, /take ([\d.]+) month/)) / owed, cap(q, /([\d.]+):1/));
      }),
      'F11.reserves-as-the-balancing-figure': (q) => {
        const f = (l: string) => at(q, l);
        const assets = f('Fixed assets at cost') + f('Stock') + f('Debtors') + f('Bank') - f('Depreciation to date');
        return assets - (f('Share capital') + f('Long-term loan') + f('Creditors'));
      },
    },
  });
  intermediateChecks(templates, pack);
});
