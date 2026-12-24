import { describe, expect, it } from 'vitest';
import { units } from '@/desk/P10/U21';
import { correct } from '@/desk/P10/U21.profit';
import { answerTextOf, sweep, theoryDesk } from './U01.kit';

describe('U21 desk units', () => {
  theoryDesk(units);

  it('corrects a hand-worked case', () => {
    // Loan 80 lakh, security 50 lakh, doubtful 8 months; interest 6 lakh booked, 1 lakh received; drafts 7 less 2, clearing 1 less 4; profit 300 lakh.
    const L = 100_000;
    const r = correct({ balance: 80 * L, security: 50 * L, months: 8, charged: 6 * L, received: L, drafts: [7 * L, 2 * L], clearing: [L, 4 * L], profit: 300 * L });
    expect(r).toEqual({ rate: 25, interest: 5 * L, need: 42.5 * L, held: 12 * L, missing: 30.5 * L, open: 5 * L, after: 259.5 * L });
  });

  it('two firms from ₹ 15,000 crore, and six years of rest', () => {
    const seen = new Set<string>();
    sweep(units[0]!, (s) => {
      const crore = Number(/₹ ([\d,]+) crore/.exec(s.prompt.text)![1]!.replace(/,/g, ''));
      const text = answerTextOf(s);
      expect(text.includes('at least two firms')).toBe(crore >= 15_000);
      seen.add(`${crore >= 15_000}${text.includes('the firm may be considered')}`);
    });
    expect(seen.size).toBe(4);
  });

  it('the four loans hold at least three classes, and every class turns up', () => {
    const all = new Set<string>();
    sweep(units[1]!, (s) => {
      const mine = [...s.answer[0]!.text.matchAll(/\) (Standard|Sub-standard|Doubtful|Loss)\*\*/g)].map((m) => m[1]!);
      expect(mine.length).toBe(4);
      expect(new Set(mine).size).toBeGreaterThanOrEqual(3);
      mine.forEach((c) => all.add(c));
    });
    expect(all.size).toBe(4);
  });
});
