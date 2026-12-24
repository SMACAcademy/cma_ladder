import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U10.pack';
import { templates } from '@/generators/U/U10';
import { answerOf, build, theorySuite } from './U01.suite';

const num = (re: RegExp, s: string) => Number((re.exec(s)?.[1] ?? 'x').replace(/,/g, ''));
const dates = (s: string) => [...s.matchAll(/\d+ [A-Z][a-z]+ \d{4}/g)].map((m) => Date.parse(`${m[0]} UTC`));

describe('U10 rights, duties and liabilities: templates', () => {
  theorySuite(templates, pack, {
    'U10.highest-fine': (q) => { const pay = num(/audit is ₹ ([\d,]+)/, q.prompt.text); return /deceive nobody/.test(q.prompt.text) ? Math.min(500_000, 4 * pay) : Math.min(2_500_000, 8 * pay); },
    'U10.members-for-a-class-action': (q) => Math.min(100, 0.05 * num(/has ([\d,]+) members/, q.prompt.text)),
  });

  it('a fraud: the body and the Government follow from committee and amount, the days from the step', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const a = build<McqQuestion>(templates, 'U10.whom-to-tell', seed);
      const key = answerOf(a);
      expect(key.startsWith('The audit committee')).toBe(!/neither has nor needs/.test(a.prompt.text));
      expect(/and then the Central/.test(key), a.prompt.text).toBe(num(/company of ₹ ([\d,]+)/, a.prompt.text) >= 10_000_000);
      seen.add(key);
      const b = build<McqQuestion>(templates, 'U10.last-day-in-a-fraud', seed);
      const days = (dates(answerOf(b))[0]! - dates(b.prompt.text)[0]!) / 86_400_000;
      expect(days).toBe(/learnt of it/.test(b.prompt.text) ? 2 : /No reply/.test(b.prompt.text) ? 45 : 15);
      seen.add(String(days));
    }
    expect(seen.size).toBe(7);
  });

  it('the calendar of a fraud: each report is judged by its own limit', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'U10.calendar-of-a-fraud', seed);
      const [l, t, r, s] = dates(q.prompt.text);
      const [late1, late2] = [t! - l! > 2 * 86_400_000, s! - r! > 15 * 86_400_000];
      expect(answerOf(q)).toMatch(late1 ? (late2 ? /^Both reports came/ : /^Only the first/) : late2 ? /^Only the report/ : /in time$/);
      seen.add(answerOf(q));
    }
    expect(seen.size).toBe(4);
  });

  it('keys agree with words of the case, read apart from the bank', () => {
    const want: [string, RegExp, RegExp][] = [
      ['U10.which-right', /cash book|rented store|invoices of March/, /^Access to books/],
      ['U10.which-right', /80%|associate/, /group companies$/],
      ['U10.which-right', /newspaper|general meeting/, /^Notice/],
      ['U10.which-matter', /flat that is worth|no interest/, /^Loans given/],
      ['U10.which-matter', /holiday|School fees/, /^Personal/],
      ['U10.which-matter', /security deposits|repayment dates/, /^Loans shown/],
      ['U10.which-matter', /₹ 140|two thirds/, /^Securities sold/],
      ['U10.which-liability', /prison|prosecutes|criminal court/, /^Criminal/],
      ['U10.which-liability', /claim the loss|claims the loss|make the auditor pay/, /^Civil/],
      ['U10.which-liability', /disciplinary|ICAI/, /^Professional/],
      ['U10.which-liability', /clever forgery|market has collapsed/, /^No liability/],
    ];
    const seen = new Set<string>();
    for (const [id, scene, key] of want) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        if (scene.test(q.prompt.text.split('\n')[0]!)) { expect(answerOf(q), q.prompt.text).toMatch(key); seen.add(`${id}${key}`); }
      }
    }
    expect(seen.size).toBe(want.length);
  });

  it('a scene comes back only after at least twelve cases', () => {
    for (const id of ['U10.fraud-cases', 'U10.who-pays', 'U10.contract-and-secrecy', 'U10.access-cases', 'U10.inquiry-cases', 'U10.meeting-cases']) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 400; seed++) seen.add(build<McqQuestion>(templates, id, seed).prompt.text);
      expect(seen.size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
