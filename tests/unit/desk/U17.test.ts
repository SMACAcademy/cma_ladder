import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U17';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

const n = (t: string | undefined) => Number((t ?? '').replace(/\D/g, ''));

describe('the written questions of U17', () => {
  theoryDesk(units);

  it('the profit is put right from the three errors, and the errors pass materiality', () => {
    sweep(units[2]!, (s) => {
      const profit = n(/profit before tax of (₹ [\d,]+)/.exec(s.prompt.text)![1]);
      const limit = n(/materiality at (₹ [\d,]+)/.exec(s.prompt.text)![1]);
      const right = s.prompt.text.split('\n').filter((l) => l.startsWith('- ')).reduce((sum, l) => sum + (/in advance|not yet received/.test(l) ? 1 : -1) * n(l.split('₹')[1]), profit);
      expect(profit - right).toBeGreaterThan(limit);
      expect(answerTextOf(s)).toContain(`would have been ₹ ${right.toLocaleString('en-IN')} instead of`);
    });
  });
});
