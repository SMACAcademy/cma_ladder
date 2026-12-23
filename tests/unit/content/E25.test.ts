import { describe, expect, it } from 'vitest';
import { pack } from '@/content/E/E25.pack';
import { templates } from '@/generators/E/E25';
import { creditCreated, loanInRound, totalDeposits } from '@/generators/E/E25.math';
import { KIND_SCENES, LIMIT_ITEMS, SERVICE_SCENES, SIDE_SORT } from '@/generators/E/E25.words';
import { answerText, builderFor, checkFigures, num, nums, rowsOf, topicSuite } from './E24.suite';

describe('E25 commercial banks and credit creation', () => {
  topicSuite(pack, templates, true);
});

describe('E25 figures reworked from the printed question', () => {
  it('helpers give hand-worked results', () => {
    expect(totalDeposits(100000, 0.2)).toBe(500000);
    expect(creditCreated(100000, 0.2)).toBe(400000);
    expect(loanInRound(100000, 0.2, 3)).toBeCloseTo(51200, 6);
  });

  it('first loan, multiplier, total and created', () => {
    checkFigures(templates, 'E25.first-loan', (q) => {
      const [D, r] = nums(q.prompt.text) as [number, number];
      return { answer: Math.round((D * (100 - r)) / 100), key: D };
    });
    checkFigures(templates, 'E25.multiplier', (q) => {
      const [r] = nums(q.prompt.text) as [number];
      return { answer: 100 / r, key: (100 - r) / r };
    }, 0.0051);
    checkFigures(templates, 'E25.total-deposits', (q) => {
      const [D, r] = nums(q.prompt.text) as [number, number];
      return { answer: (D * 100) / r, key: D + (D * (100 - r)) / 100 };
    });
    checkFigures(templates, 'E25.credit-created', (q) => {
      const [r, D] = nums(q.prompt.text) as [number, number];
      return { answer: (D * (100 - r)) / r, key: (D * 100) / r };
    });
  });

  it('rounds, ratio worked backwards, change in ratio and extra reserves', () => {
    checkFigures(templates, 'E25.round', (q) => {
      const [D, r] = nums(q.prompt.text) as [number, number];
      const n = q.prompt.text.includes('**second**') ? 2 : 3;
      return { answer: Math.round(D * (1 - r / 100) ** n), key: D * (1 - r / 100) ** (n - 1) };
    });
    checkFigures(templates, 'E25.find-ratio', (q) => {
      const [D, L] = nums(q.prompt.text) as [number, number];
      return { answer: (100 * D) / (D + L), key: (100 * D) / L };
    }, 0.0051);
    checkFigures(templates, 'E25.ratio-change', (q) => {
      const [D, r1, r2] = nums(q.prompt.text) as [number, number, number];
      return { answer: (100 * D) / r1 - (100 * D) / r2, key: (100 * D) / r2 };
    });
    checkFigures(templates, 'E25.extra-reserves', (q) => {
      const [r, e, D] = nums(q.prompt.text) as [number, number, number];
      return { answer: (100 * D) / (r + e), key: (100 * D) / r };
    });
  });

  it('overdraft and balance sheet', () => {
    checkFigures(templates, 'E25.overdraft-interest', (q) => {
      const [limit, rate, used, months] = nums(q.prompt.text) as [number, number, number, number];
      return { answer: (((used * rate) / 100) * months) / 12, key: (((limit * rate) / 100) * months) / 12 };
    });
    checkFigures(templates, 'E25.missing-loans', (q) => {
      const v = rowsOf(q).map((r) => num(r[1])) as [number, number, number, number, number, number, number];
      const loans = v[0] + v[1] + v[2] + v[3] - v[4] - v[5] - v[6];
      return { answer: loans, key: loans - v[0] - v[1] };
    });
    checkFigures(templates, 'E25.after-loan', (q) => {
      const [total, loan, drawn] = nums(q.prompt.text) as [number, number, number];
      return { answer: total + loan - drawn, key: total - drawn };
    });
  });

  it('word banks are keyed as planned', () => {
    expect(SIDE_SORT.filter((s) => s.in).map((s) => s.text)).toEqual(expect.arrayContaining(['Share capital', 'Savings deposits of the public', 'Money borrowed from the RBI']));
    expect(SIDE_SORT.filter((s) => !s.in).map((s) => s.text)).toContain('Loans given to customers');
    expect(SERVICE_SCENES.find((s) => s.text.includes('locker'))?.is).toBe('utility');
    expect(SERVICE_SCENES.find((s) => s.text.includes('dividends'))?.is).toBe('agency');
    expect(KIND_SCENES.filter((s) => s.text.includes('one vote')).every((s) => s.is === 'coop')).toBe(true);
    expect(LIMIT_ITEMS.filter((s) => s.in)).toHaveLength(5);
    expect(answerText(builderFor(templates)('E25.limits', 1)).length).toBeGreaterThan(0);
  });
});
