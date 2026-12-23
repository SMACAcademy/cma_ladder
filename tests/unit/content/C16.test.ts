import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/C/C16.pack';
import { templates } from '@/generators/C/C16';
import { answerOf, build, n, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
/** Effect of a line on the way from the costing to the financial profit, read from its words alone. */
const effect = (label: string) => (/received|over-absorbed|Notional|Excess of depreciation in the cost/.test(label) ? 1 : -1);
const moved = (q: McqQuestion) => rows(q).reduce((s, r) => s + effect(r[0] ?? '') * n(r[1]), 0);
const text = (x: number) => `${x > 0 ? 'Profit' : 'Loss'} of ₹ ${Math.abs(x).toLocaleString('en-IN')}`;

describe('C16 reconciling costing and financial profit: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'C16.financial-profit-from-costing-profit': (q) => (rs(q)[0] ?? NaN) + moved(q),
      'C16.costing-profit-from-financial-profit': (q) => (rs(q)[0] ?? NaN) - moved(q),
      'C16.the-item-that-explains-the-rest': (q) => {
        const [start = NaN, end = NaN] = rs(q);
        return (end - (start + moved(q))) * (/is higher in the financial/.test(q.prompt.text) ? 1 : -1);
      },
      'C16.effect-of-financial-items': (q) => rows(q).reduce((s, r) => s + (/salaries/.test(r[0] ?? '') ? 0 : (/received/.test(r[0] ?? '') ? -1 : 1) * n(r[1])), 0),
      'C16.notional-rent-and-depreciation': (q) => {
        const [rent = NaN, cost = NaN, fin = NaN, bank = NaN] = rows(q).map((r) => n(r[1]));
        // Profit before the four charges, then only those of the financial books.
        return (rs(q)[0] ?? NaN) + rent + cost - (fin + bank);
      },
      'C16.profit-after-overhead-differences': (q) => {
        const total = (i: number) => rows(q).reduce((s, r) => s + n(r[i]), 0);
        return (rs(q)[0] ?? NaN) + total(2) - total(1);
      },
      'C16.costing-profit-at-normal-output': (q) => {
        const [sales = NaN, prime = NaN, factory = NaN, office = NaN] = rows(q).map((r) => n(r[1]));
        const fixed = rs(q)[2] ?? NaN;
        const units = [...q.prompt.text.matchAll(/([\d,]+) units/g)].map((m) => n(m[1]));
        const [made = NaN, normal = NaN] = units;
        return sales - prime - office - (factory - fixed) - (fixed / normal) * made;
      },
      'C16.profit-with-two-stock-values': (q) => {
        const [open, close] = rows(q);
        return (rs(q)[0] ?? NaN) + (n(open?.[1]) - n(close?.[1])) - (n(open?.[2]) - n(close?.[2]));
      },
      'C16.financial-result-from-a-costing-loss': (q) => text(moved(q) - (rs(q)[0] ?? NaN)),
      'C16.correcting-a-wrong-statement': (q) => {
        const [found = NaN, under = NaN, over = NaN, missed = NaN] = rs(q);
        // Back to the trainee's figure without the three items, then each one as it should be.
        return found - under + over - under + over + missed;
      },
    },
  });
  levelSuite(templates, pack);

  it('the two directions always give opposite answers', () => {
    const seen = new Map<string, string>();
    const item = (q: McqQuestion) => q.prompt.text.split('\n')[0] ?? '';
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'C16.from-costing-profit', seed);
      seen.set(item(q), answerOf(q));
    }
    const opposite: Record<string, string> = { 'Add it': 'Deduct it', 'Deduct it': 'Add it' };
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'C16.from-financial-profit', seed);
      const other = seen.get(item(q));
      if (other) expect(answerOf(q), item(q)).toBe(opposite[other] ?? other);
    }
    expect(seen.size).toBeGreaterThan(10);
  });
});
