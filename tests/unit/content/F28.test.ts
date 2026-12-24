import { describe, expect } from 'vitest';
import { pack } from '@/content/F/F28.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/F/F28';
import { answerOf, cap, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const col = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => n(r[1])) as [number, number, number];
/** Hands out a sum of money layer by layer. */
const queue = (money: number, claims: readonly number[]) => {
  let left = money;
  return claims.map((c) => {
    const got = Math.min(left, c);
    left -= got;
    return got;
  });
};

describe('F28 capital stack, collateral and covenants: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'F28.paid-to-the-mezzanine-lender': (q) => queue(rs(q)[0]!, col(q))[1]!,
      'F28.fall-in-value-that-the-senior-lender-can-bear': (q) => {
        const claims = col(q);
        const total = claims.reduce((s, x) => s + x, 0);
        const fall = n(answerOf(q)) / 100;
        // Just before the limit the senior lender is whole, and just after it is not.
        expect(queue(total * (1 - fall + 0.001), claims)[0]).toBeCloseTo(claims[0], 2);
        expect(queue(total * (1 - fall - 0.001), claims)[0]).toBeLessThan(claims[0]);
        return (1 - claims[0] / total) * 100;
      },
      'F28.return-left-for-equity': (q) => {
        const [a, b, e] = col(q);
        const [ra, rb] = pc(q) as [number, number];
        return ((rs(q)[0]! - (a * ra) / 100 - (b * rb) / 100) / e) * 100;
      },
      'F28.loss-of-the-mezzanine-lender': (q) => {
        const claims = col(q);
        const got = queue(claims.reduce((s, x) => s + x, 0) * (1 - pc(q)[0]! / 100), claims);
        expect(got[2]).toBe(0);
        return (1 - got[1]! / claims[1]) * 100;
      },
      'F28.loan-against-a-second-charge': (q) => {
        const [value, first] = rs(q) as [number, number];
        const second = n(answerOf(q));
        expect((first + second) / value).toBeCloseTo(1 - pc(q)[0]! / 100, 9);
        return second;
      },
      'F28.paid-to-unsecured-creditors': (q) => {
        const [loan, plant, other, open] = rs(q) as [number, number, number, number];
        const rate = other / (loan - plant + open);
        const got = n(answerOf(q));
        // The bank's part and theirs use up the other assets.
        expect(got + rate * (loan - plant)).toBeCloseTo(other, 4);
        return rate * open;
      },
      'F28.room-under-an-interest-cover-covenant': (q) => {
        const [loan, profit] = rs(q) as [number, number];
        const room = n(answerOf(q));
        expect((profit - room) / ((loan * pc(q)[0]!) / 100)).toBeCloseTo(cap(q, /at least (\d(?:\.\d)?) times/), 9);
        return room;
      },
      'F28.dividend-under-a-debt-equity-covenant': (q) => {
        const [debt, funds] = rs(q) as [number, number];
        const paid = n(answerOf(q));
        expect(debt / (funds - paid)).toBeCloseTo(cap(q, /more than (\d(?:\.\d+)?) times/), 9);
        return paid;
      },
      'F28.debt-that-falls-due-by-cross-default': (q) => {
        const missed = cap(q, /instalment of ₹ ([\d,]+)/);
        let due = 0;
        for (const [name, balance, clause] of q.prompt.tables![0]!.rows as [string, string, string][]) {
          const limit = /₹ ([\d,]+)/.exec(clause);
          if (name === 'Loan A' || (limit && n(limit[1]!) < missed)) due += n(balance);
        }
        return due;
      },
    },
  });
  financeChecks(templates, pack);
});
