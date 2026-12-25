import { describe } from 'vitest';
import { pack } from '@/content/A/A79.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A79';
import { at, cap, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** Sums in lakhs printed in the text. */
const lk = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+) lakh/g)].map((m) => Number(m[1]!.replace(/,/g, '')));
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
/** Rate on the secured part by the months printed. */
const secured = (q: McqQuestion) => { const m = cap(q, /doubtful for (\d+) months/); return m <= 12 ? 0.25 : m <= 36 ? 0.4 : 1; };

describe('A79 bank assets: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A79.interest-to-recognise': (q) => rows(q).reduce((s, r) => s + n(r[1]) + n(r[4]), 0),
      'A79.interest-to-reverse': (q) => lk(q)[0]! - lk(q)[2]! + lk(q)[1]!,
      // Cash of both years is the income of both years; the income of the first is known.
      'A79.income-from-a-loan-gone-bad': (q) => lk(q)[2]! + lk(q)[4]! - lk(q)[0]!,
      'A79.bad-debt-with-interest-in-suspense': (q) => lk(q)[0]! - (lk(q)[0]! * cap(q, /paid (\d+) paise/)) / 100,
      'A79.provision-on-sub-standard-advances': (q) => (lk(q)[0]! * 3) / 20 + lk(q)[1]! / 4,
      'A79.provision-on-a-doubtful-advance': (q) => lk(q)[0]! - lk(q)[1]! * (1 - secured(q)),
      'A79.provision-on-all-advances': (q) => {
        const [st, sub, d1, d2, d3, loss] = rows(q).map((r) => n(r[1])) as [number, number, number, number, number, number];
        return st / 250 + sub * 0.15 + d1 / 4 + d2 * 0.4 + d3 + loss;
      },
      'A79.provision-with-an-export-guarantee': (q) => {
        const [loan, sec] = lk(q) as [number, number];
        return ((loan - sec) * (100 - cap(q, /covers (\d+)%/))) / 100 + sec * secured(q);
      },
      'A79.provision-with-a-capped-guarantee': (q) => {
        const [loan, sec, limit] = lk(q) as [number, number, number];
        const paid = ((loan - sec) * cap(q, /covers (\d+)%/)) / 100;
        return loan - sec - (paid > limit ? limit : paid) + sec * secured(q);
      },
      'A79.provision-on-standard-advances': (q) => rows(q).reduce((s, r, i) => s + n(r[1]) / [400, 100, 400 / 3, 250][i]!, 0),
      'A79.charge-for-the-year': (q) => lk(q)[2]! + lk(q)[1]! - lk(q)[0]!,
      'A79.net-npa-ratio': (q) => {
        const p = at(q, 'Provisions held on non-performing assets');
        return ((at(q, 'Gross non-performing assets, included above') - p) / (at(q, 'Gross advances') - p)) * 100;
      },
      'A79.provision-coverage-ratio': (q) => (lk(q)[1]! / lk(q)[0]!) * 100,
      'A79.risk-weighted-assets': (q) => rows(q).reduce((s, r) => s + (n(r[1]) * n(r[2])) / 100, 0),
      'A79.risk-weight-outside-the-balance-sheet': (q) => rows(q).reduce((s, r, i) => s + (i === 0 ? n(r[1]) : (n(r[1]) * n(r[2])) / 100), 0),
      'A79.capital-to-risk-weighted-assets': (q) => (rows(q).slice(0, 5).reduce((s, r) => s + n(r[1]), 0) / n(rows(q)[6]![1])) * 100,
      'A79.room-for-new-loans': (q) => {
        // Spare capital over what the present assets need, turned into loans.
        const need = cap(q, /stay at ([\d.]+)%/) / 100;
        const spare = lk(q)[0]! - lk(q)[1]! * need;
        return spare / need / (cap(q, /risk weight of (\d+)%/) / 100);
      },
    },
  });
  intermediateChecks(templates, pack);
});
