import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A75.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A75';
import { answerOf, build, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const added = (q: McqQuestion, plus: RegExp, less?: RegExp) => rows(q).reduce((s, r) => s + (less?.test(r[0] ?? '') ? -n(r[1]) : plus.test(r[0] ?? '') ? n(r[1]) : 0), 0);

describe('A75 Division II: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A75.total-equity': (q) => added(q, /Equity|Premium|Revaluation/, /losses/),
      'A75.total-of-financial-assets': (q) => added(q, /receivables|Bonds|Loan|deposit|Interest/),
      'A75.current-financial-liabilities': (q) => added(q, /Trade|overdraft|by 31 March|Interest|Dividend/),
      'A75.profit-with-redeemable-preference-shares': (q) => {
        const [shares, before, tax] = rs(q) as [number, number, number];
        return before - (shares / 100) * cap(q, /(\d+)% preference/) - tax;
      },
      'A75.equity-component-of-convertible-debentures': (q) => {
        const issue = rs(q)[0] as number;
        const years = cap(q, /After (\d) years/);
        const market = cap(q, /carry (\d+)% interest/) / 100;
        const coupon = cap(q, /issued (\d+)%/) / 100;
        // From the printed factors, which themselves agree with the rate and the years.
        const [one, all] = [cap(q, /is (0\.\d{3}) when/), cap(q, /and (\d\.\d{3}) when/)];
        expect(Math.abs(one - (1 + market) ** -years)).toBeLessThan(0.00051);
        expect(Math.abs(all - (1 - (1 + market) ** -years) / market)).toBeLessThan(0.00051);
        return Math.round(issue * (1 - one - coupon * all));
      },
      'A75.non-current-borrowings-and-leases': (q) => added(q, /Debentures|Preference|after 31 March/),
      'A75.profit-with-a-discontinued-operation': (q) => {
        const [before, tax, loss, relief] = rs(q) as [number, number, number, number];
        return before - loss - (tax - relief);
      },
      'A75.total-comprehensive-income': (q) => {
        const [profit, gratuity, shares] = rs(q) as [number, number, number];
        return profit - 0.75 * gratuity + (/a gain of/.test(q.prompt.text) ? 0.75 : -0.75) * shares;
      },
      'A75.earnings-per-share-of-continuing-operations': (q) => ((rs(q)[0] as number) - (rs(q)[1] as number)) / cap(q, /shares is ([\d,]+)/),
      'A75.items-never-reclassified': (q) => added(q, /land|on shares/, /gratuity/),
      'A75.items-to-be-reclassified-net-of-tax': (q) => {
        const [bonds, abroad, hedge, , recycled] = rs(q) as [number, number, number, number, number];
        const x = bonds + abroad - hedge - recycled;
        return x - x / 4;
      },
      'A75.gain-moved-within-equity': (q) => (rs(q)[2] as number) - (rs(q)[0] as number),
      'A75.closing-retained-earnings': (q) => added(q, /1 April|Profit/, /gratuity|paid|Transfer/),
      'A75.closing-other-equity': (q) => {
        const [open, profit, oci, dividend, face, price] = rs(q) as [number, number, number, number, number, number];
        return open + profit + (/a gain/.test(q.prompt.text) ? oci : -oci) - dividend + cap(q, /issued ([\d,]+)/) * (price - face);
      },
      'A75.retained-earnings-after-an-old-error': (q) => {
        const [open, wrong, profit, dividend] = rs(q) as [number, number, number, number];
        return open + profit - dividend + (/understated/.test(q.prompt.text) ? 1 : -1) * wrong * 0.75;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('a loan whose breach was forgiven after the year-end is current under Ind AS 1 from 2026-27', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'A75.debt-under-ind-as', seed);
      if (q.prompt.text.includes('April 2027, before the accounts were approved, the bank agreed')) expect(answerOf(q)).toMatch(/^Current/);
      if (q.prompt.text.includes('gave it time until June 2028')) expect(answerOf(q)).toMatch(/^Non-current/);
    }
  });
});
