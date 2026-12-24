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

  it('a draft puts the opinion before its basis', () => {
    for (const unit of [units[2]!, units[3]!]) {
      sweep(unit, (s) => {
        const text = answerTextOf(s);
        const basis = text.search(/\*\*Basis for (Qualified|Adverse|Disclaimer of) Opinion\*\*/);
        const opinion = text.search(/\*\*(Qualified|Adverse|Disclaimer of) Opinion\*\*/);
        expect(opinion).toBeGreaterThan(-1);
        expect(basis).toBeGreaterThan(opinion);
      });
    }
  });

  it('the words of the draft fit the case: missing evidence in one item, a wrong basis, or missing evidence for most assets', () => {
    const seen = new Set<string>();
    sweep(units[3]!, (s) => {
      const text = answerTextOf(s);
      const kind = /foreign company/.test(s.prompt.text) ? 'shares' : /wound up/.test(s.prompt.text) ? 'closing' : 'fire';
      seen.add(kind);
      expect(text.includes('except for the possible effects of')).toBe(kind === 'shares');
      expect(text.includes('do not give a true and fair view')).toBe(kind === 'closing');
      expect(text.includes('We were engaged to audit')).toBe(kind === 'fire');
      expect(text.includes('We have audited')).toBe(kind !== 'fire');
    });
    expect(seen.size).toBe(3);
  });
});
