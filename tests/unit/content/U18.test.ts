import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U18.pack';
import { templates } from '@/generators/U/U18';
import { answerOf, build, n, theorySuite } from './U01.suite';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const of = (q: McqQuestion, start: string) => n(rows(q).find((r) => r[0]!.startsWith(start))![1]);
const CRORE = 1_00_00_000;

describe('U18 reporting under the Companies Act and CARO: templates', () => {
  theorySuite(templates, pack, {
    'U18.arrears-of-more-than-six-months': (q) => rows(q).filter((r) => r[2] === '–' && new Date(`${r[1]} UTC`) < new Date('2025-09-30')).reduce((s, r) => s + n(r[3]), 0),
    'U18.cash-loss': (q) => rows(q).reduce((s, r) => (/Net loss/.test(r[0]!) ? s + n(r[1]) : /paid/.test(r[0]!) ? s : s - n(r[1])), 0),
    'U18.unspent-social-money': (q) => of(q, 'To be spent') - of(q, 'Spent') - of(q, 'Left over'),
  });

  it('whether CARO applies follows from the limits in force on 31 March 2026', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'U18.does-the-order-apply', seed);
      const tie = rows(q)[0]![1]!;
      const [capital, reserves, loans, last, revenue] = [of(q, 'Paid-up'), of(q, 'Reserves'), of(q, 'Highest'), of(q, 'Turnover'), of(q, 'Total')];
      const small = tie === 'None' && capital <= 10 * CRORE && last <= 100 * CRORE;
      const within = !/public/.test(tie) && capital + reserves <= CRORE && loans <= CRORE && revenue <= 10 * CRORE;
      const a = answerOf(q);
      expect(a.startsWith('No')).toBe(small || within);
      const reason = small ? 'small company' : within ? 'all three limits' : /public/.test(tie) ? 'public company' : capital + reserves > CRORE ? 'capital and reserves' : loans > CRORE ? 'borrowings' : 'revenue';
      expect(a).toContain(reason);
      seen.add(reason);
    }
    expect(seen.size).toBe(6);
  });

  it('the ten percent test is made for each class', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'U18.ten-percent-discrepancy', seed);
      for (const r of rows(q)) expect(answerOf(q).toLowerCase().includes(r[0]!.toLowerCase())).toBe(Math.abs(n(r[1]) - n(r[2])) / n(r[1]) >= 0.1);
    }
  });

  it('rule 11 on dividend rests on section 123: the separate bank account within five days, not the day of payment', () => {
    const seen = Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, 'U18.rule-11-cases', i + 1)).filter((q) => /dividend on 5 August/.test(q.prompt.text));
    expect(seen.length).toBeGreaterThan(0);
    for (const q of seen) {
      expect(answerOf(q)).toContain('section 123');
      expect(q.explanation).toContain('within five days');
    }
  });
});
