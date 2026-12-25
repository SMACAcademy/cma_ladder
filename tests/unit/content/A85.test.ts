import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A85.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A85';
import { at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const has = (q: McqQuestion, s: string) => q.prompt.text.includes(s);
/** Adds the lines of the table whose label passes. */
const sum = (q: McqQuestion, ok: (label: string) => boolean) => q.prompt.tables![0]!.rows.filter((r) => ok(r[0]!)).reduce((t, r) => t + n(r[1]), 0);
/** Lines whose cause lies in the year that has ended. */
const OLD = /of 2026|of 31 March|year 2026-27/;
const MONTHS: Record<string, number> = { '1 July 2026': 9, '1 October 2026': 6, '1 January 2027': 3 };

describe('A85 events after the reporting period: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'A85.claim-settled-before-approval': (q) => (has(q, 'fall against') ? 1 : -1) * (rs(q)[1]! - rs(q)[0]!),
      'A85.customer-who-went-bankrupt': (q) => rs(q)[0]! * (1 - pc(q)[0]! / 100) - rs(q)[1]!,
      'A85.price-that-moved-in-april': (q) => cap(q, /(?:US\$ |bought )([\d,]+)/) * (has(q, 'US$') ? cap(q, /dollar cost ₹ ([\d,]+) on 31 March/) : cap(q, /price was ₹ ([\d,]+) on 31 March/)),
      'A85.stock-sold-and-stock-lost': (q) => rs(q)[0]! - rs(q)[1]! + rs(q)[2]! - rs(q)[3]!,
      'A85.price-of-a-machine-agreed-later': (q) => {
        const m = Object.entries(MONTHS).find(([d]) => has(q, d))![1];
        return rs(q)[1]! - (rs(q)[1]! / (cap(q, /over (\d+) years/) * 12)) * m;
      },
      'A85.invented-sales-found-in-may': (q) => rs(q)[0]! - rs(q)[0]! * (1 - pc(q)[0]! / 100),
      'A85.retained-earnings-and-dividends': (q) => sum(q, () => true) - 2 * sum(q, (l) => l.includes('declared by')) - sum(q, (l) => l.includes('recommended')),
      'A85.before-or-after-approval': (q) => sum(q, (l) => !l.startsWith('Goods sold in April') && !l.includes('June')),
      'A85.effects-that-are-only-disclosed': (q) => sum(q, (l) => !OLD.test(l)),
      'A85.profit-after-all-events': (q) => rs(q)[0]! - sum(q, (l) => OLD.test(l) || l.startsWith('Refund')) + 2 * sum(q, (l) => l.startsWith('Refund')),
      'A85.loan-with-a-broken-covenant': (q) => {
        const late = has(q, 'On 20 April') || has(q, 'six months') || has(q, 'another bank');
        return (late ? rs(q)[0]! : rs(q)[1]!) + rs(q)[2]!;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('a loan is current as often as not', () => {
    let whole = 0;
    for (let s = 1; s <= 200; s++) if (build<McqQuestion>(templates, 'A85.loan-with-a-broken-covenant', s).working[0]!.text.startsWith('The whole')) whole++;
    expect(whole).toBeGreaterThan(60);
    expect(whole).toBeLessThan(140);
  });

  it('retained earnings are read from the table', () => {
    const q = build<McqQuestion>(templates, 'A85.retained-earnings-and-dividends', 1);
    expect(at(q, 'Retained earnings on 1 April 2026')).toBeGreaterThan(0);
  });

  it('a question on a broken covenant names its year, as the rule changed on 1 April 2026', () => {
    for (let seed = 1; seed <= 40; seed++) expect(build<McqQuestion>(templates, 'A85.loan-with-a-broken-covenant', seed).conventions).toContain('The year began on 1 April 2026.');
    const cases = Array.from({ length: 200 }, (_, s) => build<McqQuestion>(templates, 'A85.judge-the-case', s + 1)).filter((q) => has(q, 'covenant'));
    const right = (year: string) => new Set(cases.filter((q) => has(q, `shown on 31 March ${year}`)).map((q) => q.options.find((o) => o.id === q.answer)!.text));
    expect([...right('2026')]).toEqual(['As non-current, as the bank agreed before the approval']);
    expect([...right('2027')]).toEqual(['As current, with a note on the waiver of April']);
  });

  it('has twelve cases or more to judge', () => {
    for (const id of ['A85.judge-the-case', 'A85.going-concern-or-not']) {
      const seen = new Set(Array.from({ length: 300 }, (_, s) => build<McqQuestion>(templates, id, s + 1).prompt.text));
      expect(seen.size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
