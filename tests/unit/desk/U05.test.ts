import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U05';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

describe('the written questions of U05', () => {
  theoryDesk(units);

  it('the three companies are judged by kind and figures', () => {
    const seen = new Set<boolean>();
    sweep(units[0]!, (s) => {
      for (const [i, r] of s.prompt.tables![0]!.rows.entries()) {
        const [capital, turnover, loans, deposits] = r.slice(2).map(Number) as [number, number, number, number];
        const must = r[1] === 'Listed' || turnover >= 200 || loans > 100 || (r[1] === 'Unlisted public' && (capital >= 50 || deposits >= 25));
        const line = s.answer[0]!.text.split('\n')[i + 1]!;
        expect(line).toContain(must ? ': required, since' : ': not required, since');
        // The figure named in the reason stands in the row of the table.
        const named = /(?:reached|was|of) ₹ (\d+) crore/.exec(line);
        if (named) expect(r).toContain(named[1]);
        seen.add(must);
      }
    });
    expect(seen.size).toBe(2);
  });

  it('the private company is exempt only when both figures are low and the filings are made', () => {
    const seen = new Set<string>();
    sweep(units[1]!, (s) => {
      const t = Number(/accounts is ₹ (\d+)/.exec(s.prompt.text)![1]);
      const [top, end] = [Number(/up to ₹ (\d+)/.exec(s.prompt.text)![1]), Number(/owed ₹ (\d+)/.exec(s.prompt.text)![1])];
      expect(end).toBeLessThan(top);
      const exempt = t < 50 && top < 25 && !/not filed/.test(s.prompt.text);
      expect(answerTextOf(s)).toContain(exempt ? 'The company is exempt.' : 'The company is not exempt.');
      seen.add(`${t < 50} ${top < 25} ${/not filed/.test(s.prompt.text)}`);
    });
    expect(seen.size).toBe(4);
  });

  it('risk-based internal audit is set against the older kind on three points', () => sweep(units[2]!, (s) => {
    const t = s.answer[1]!.tables![0]!;
    expect(t.head).toEqual(['Point', 'Older kind', 'Risk-based']);
    expect(t.rows).toHaveLength(3);
    if (/SA 610|work of the internal auditors/.test(s.prompt.text)) expect(answerTextOf(s)).toContain('answers alone for the opinion');
  }));
});
