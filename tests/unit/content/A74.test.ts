import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A74.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A74';
import { answerOf, at, build, cap, has, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
/** Adds the lines whose label matches one pattern and deducts those that match the other. */
const added = (q: McqQuestion, plus: RegExp, less?: RegExp) => rows(q).reduce((s, r) => s + (less?.test(r[0] ?? '') ? -n(r[1]) : plus.test(r[0] ?? '') ? n(r[1]) : 0), 0);
const date = (s: string | undefined) => new Date(`${s} UTC`);
const END = date('31 March 2027').getTime();

describe('A74 balance sheet: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A74.total-of-current-assets': (q) => added(q, /Inventories|Trade receivables|current account|Insurance|Interest accrued/),
      'A74.total-of-non-current-assets': (q) => added(q, /Plant, at cost|shed|landlord|software|October 2028/, /Accumulated depreciation/),
      'A74.carrying-amount-of-plant': (q) => {
        const x = rows(q).map((r) => n(r[1])) as [number, number, number, number, number, number, number];
        // Opening net, additions, less book value sold, less depreciation of the year.
        return x[0] - x[4] + x[1] - (x[2] - x[6]) - x[5];
      },
      'A74.current-assets-with-a-long-cycle': (q) => {
        const cycle = cap(q, /cycle is (\d+)/);
        return rows(q).reduce((s, r) => s + (n(r[1]) <= 12 || (n(r[1]) <= cycle && !/Loan|deposit/.test(r[0] ?? '')) ? n(r[2]) : 0), 0);
      },
      'A74.share-capital-in-the-balance-sheet': (q) => {
        const [shares, unpaid] = [cap(q, /issued ([\d,]+)/), cap(q, /unpaid on ([\d,]+)/)];
        const [, called, each, forfeited] = rs(q) as [number, number, number, number];
        return (shares - unpaid) * called + unpaid * (called - each) + forfeited;
      },
      'A74.reserves-and-surplus': (q) => added(q, /1 April|Profit|Securities Premium/, /Interim/),
      'A74.reserves-with-a-loss': (q) => {
        const [reserve, before, loss] = rs(q) as [number, number, number];
        return `Reserves and Surplus: minus ${inr(before + loss - reserve)}`;
      },
      'A74.term-loan-in-two-parts': (q) => {
        const each = (rs(q)[0] as number) / cap(q, /in (\d+) equal/);
        const a = /quarterly/.test(q.prompt.text) ? 4 : /half-yearly/.test(q.prompt.text) ? 2 : 1;
        const left = cap(q, /in (\d+) equal/) - cap(q, /was the (\d+)/);
        expect(left).toBeGreaterThan(a);
        return /under long-term/.test(q.prompt.text) ? each * left - each * a : each * a;
      },
      'A74.short-term-borrowings': (q) => added(q, /Cash credit|due by|director|public/),
      'A74.other-current-liabilities': (q) => added(q, /Interest|Dividend|Calls|GST|machine/),
      'A74.current-liabilities-after-correction': (q) => {
        const [draft, maturity, dividend, advance] = rs(q) as [number, number, number, number];
        return draft - dividend - advance + maturity;
      },
      'A74.shareholders-funds-after-correction': (q) => {
        const [draft, unpaid, formation, pending, dividend] = rs(q) as [number, number, number, number, number];
        return draft + dividend - (unpaid + formation + pending);
      },
      'A74.receivables-in-an-age-group': (q) => {
        const name = /column “([^”]+)”/.exec(q.prompt.text)?.[1];
        const days = (r: string[]) => (END - date(r[1]).getTime()) / 86_400_000;
        const group = (d: number) => (d < 0 ? 'not due' : d < 183 ? 'less than 6 months' : d <= 365 ? '6 months to 1 year' : d <= 730 ? '1 to 2 years' : 'more');
        return rows(q).reduce((s, r) => s + (group(days(r)) === name ? n(r[2]) : 0), 0);
      },
      'A74.ratio-that-needs-an-explanation': (q) => rows(q).filter((r) => n(r[2]) / n(r[1]) > 1.25 || n(r[2]) / n(r[1]) < 0.75)[0]?.[0] ?? '',
      'A74.contingent-liabilities': (q) => added(q, /Claim|Guarantee|Bills/),
      'A74.amount-of-commitments': (q) => {
        const [contract, done, , uncalled] = rs(q) as [number, number, number, number];
        return cap(q, /holds ([\d,]+)/) * uncalled + contract - done;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('only one ratio moves by more than 25%', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'A74.ratio-that-needs-an-explanation', seed);
      const moves = rows(q).map((r) => Math.abs(n(r[2]) / n(r[1]) - 1));
      expect(moves.filter((m) => m > 0.25)).toHaveLength(1);
      expect(moves.filter((m) => m > 0.235 && m < 0.265)).toHaveLength(0);
    }
  });

  it('current maturities go to short-term borrowings and security deposits to other non-current assets', () => {
    const find = (id: string, text: string) => {
      for (let seed = 1; seed <= 300; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        if (q.prompt.text.includes(text)) return answerOf(q);
      }
      return '';
    };
    expect(find('A74.head-of-a-liability', 'within the next twelve months')).toBe('Short-term borrowings');
    expect(find('A74.head-of-an-asset', 'Security deposit')).toBe('Other non-current assets');
    const q = build<McqQuestion>(templates, 'A74.total-of-current-assets', 1);
    expect(has(q, 'Inventories') && at(q, 'Inventories')).toBeGreaterThan(0);
  });
});
